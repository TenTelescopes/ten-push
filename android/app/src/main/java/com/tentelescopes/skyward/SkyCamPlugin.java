package com.tentelescopes.skyward;

import android.Manifest;
import android.content.Context;
import android.graphics.ImageFormat;
import android.hardware.camera2.CameraAccessException;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CameraMetadata;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.CaptureResult;
import android.hardware.camera2.TotalCaptureResult;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.Image;
import android.media.ImageReader;
import android.os.Handler;
import android.os.HandlerThread;
import android.util.Base64;
import android.util.Range;
import android.util.Size;
import android.view.Surface;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Build 302: the camera star finder's camera on Android (Camera2), answering the same calls as the iPhone's
 * SkyCamPlugin.swift so docs/js/camera.js (NativeSkyCamera) works unchanged:
 *   open({ focus })              → camera description (exposure and ISO limits, field of view, raw: false, manual)
 *   setExposure({ seconds, iso }) → clamped to what the phone allows other apps; the values set come back
 *   frame()                      → next preview frame: brightness, one byte per pixel, upright (portrait), ≤ 480 px
 *   close(), status()
 * No RAW yet: frames are the camera's processed YUV brightness, with noise reduction and sharpening turned off.
 * Phones without manual sensor control keep automatic exposure (setExposure answers manual: false).
 * The eyepiece camera on Android does not use this plug-in (it uses Chrome's camera, webcam.js).
 */
@CapacitorPlugin(name = "SkyCam", permissions = { @Permission(strings = { Manifest.permission.CAMERA }, alias = "camera") })
public class SkyCamPlugin extends Plugin {
    private static final int MAX_SIDE = 480;
    private static final double LONGEST = 2.0;            // seconds; longer frames make the live view too slow to aim with

    private HandlerThread thread;
    private Handler handler;
    private CameraManager manager;
    private CameraCharacteristics chars;
    private String cameraId;
    private CameraDevice device;
    private CameraCaptureSession session;
    private ImageReader reader;
    private CaptureRequest.Builder builder;

    private boolean manual = false;
    private Range<Long> expRange;
    private Range<Integer> isoRange;
    private float minFocus = 0f;
    private int sensorOrientation = 90;
    private double fovLong = 0;                           // degrees across the picture's long side
    private Size size;
    private String cameraName = "Android camera";

    private volatile long lastExposureNs = 0;
    private volatile int lastIso = 0;
    private volatile int skip = 0;
    private volatile long frames = 0;
    private volatile long lastFrameAt = 0;
    private long setExposureNs = 0;
    private PluginCall exposureCall = null;
    private final List<PluginCall> waiting = new ArrayList<>();
    private final List<String> events = new ArrayList<>();

    private void note(String s) {
        synchronized (events) { events.add(s); if (events.size() > 40) events.remove(0); }
    }

    private void ensureThread() {
        if (thread == null) { thread = new HandlerThread("SkyCam"); thread.start(); handler = new Handler(thread.getLooper()); }
    }

    @PluginMethod
    public void open(PluginCall call) {
        if (getPermissionState("camera") != PermissionState.GRANTED) { requestPermissionForAlias("camera", call, "cameraPermission"); return; }
        doOpen(call);
    }

    @PermissionCallback
    private void cameraPermission(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) doOpen(call);
        else call.reject("Camera access was not allowed. Turn it on in Settings › Apps › Ten Push › Permissions.");
    }

    private void doOpen(final PluginCall call) {
        ensureThread();
        final float focus = call.getFloat("focus", 1.0f);
        handler.post(() -> {
            try {
                if (device != null) { applyFocus(focus); call.resolve(describe()); return; }
                manager = (CameraManager) getContext().getSystemService(Context.CAMERA_SERVICE);
                cameraId = null;
                for (String id : manager.getCameraIdList()) {                     // the first back camera is the main lens
                    CameraCharacteristics c = manager.getCameraCharacteristics(id);
                    Integer facing = c.get(CameraCharacteristics.LENS_FACING);
                    if (facing != null && facing == CameraCharacteristics.LENS_FACING_BACK) { cameraId = id; chars = c; break; }
                }
                if (cameraId == null) { call.reject("No back camera found."); return; }
                int[] caps = chars.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES);
                manual = false;
                if (caps != null) for (int k : caps) if (k == CameraMetadata.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR) manual = true;
                expRange = chars.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE);
                isoRange = chars.get(CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE);
                Float mf = chars.get(CameraCharacteristics.LENS_INFO_MINIMUM_FOCUS_DISTANCE);
                minFocus = mf == null ? 0f : mf;
                Integer so = chars.get(CameraCharacteristics.SENSOR_ORIENTATION);
                sensorOrientation = so == null ? 90 : so;
                StreamConfigurationMap map = chars.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
                size = pickSize(map.getOutputSizes(ImageFormat.YUV_420_888));
                android.util.SizeF phys = chars.get(CameraCharacteristics.SENSOR_INFO_PHYSICAL_SIZE);
                float[] fl = chars.get(CameraCharacteristics.LENS_INFO_AVAILABLE_FOCAL_LENGTHS);
                if (phys != null && fl != null && fl.length > 0 && fl[0] > 0) {
                    // Width of the sensor area this output uses: a 4:3 output on a 4:3 sensor uses all of it.
                    double longMm = Math.max(phys.getWidth(), phys.getHeight());
                    double sensorAspect = Math.max(phys.getWidth(), phys.getHeight()) / Math.min(phys.getWidth(), phys.getHeight());
                    double outAspect = (double) Math.max(size.getWidth(), size.getHeight()) / Math.min(size.getWidth(), size.getHeight());
                    if (outAspect < sensorAspect) longMm *= outAspect / sensorAspect;     // output narrower than the sensor: cropped at the sides
                    fovLong = 2 * Math.toDegrees(Math.atan(longMm / (2 * fl[0])));
                }
                cameraName = "Android camera " + cameraId + (manual ? "" : " (no manual exposure)");
                reader = ImageReader.newInstance(size.getWidth(), size.getHeight(), ImageFormat.YUV_420_888, 3);
                reader.setOnImageAvailableListener(this::onImage, handler);
                manager.openCamera(cameraId, new CameraDevice.StateCallback() {
                    @Override public void onOpened(CameraDevice d) { device = d; startSession(call, focus); }
                    @Override public void onDisconnected(CameraDevice d) { note("camera disconnected"); d.close(); device = null; }
                    @Override public void onError(CameraDevice d, int error) { note("camera error " + error); d.close(); device = null; call.reject("Could not start the camera (error " + error + ")."); }
                }, handler);
            } catch (SecurityException e) {
                call.reject("Camera access was not allowed.");
            } catch (Exception e) {
                call.reject("Could not start the camera: " + e.getMessage());
            }
        });
    }

    /** A 4:3 size with its long side as close to 1280 as offered: plenty for the solver once averaged down to 480. */
    private Size pickSize(Size[] sizes) {
        Size best = sizes[0]; double bestScore = 1e9;
        for (Size s : sizes) {
            int lo = Math.min(s.getWidth(), s.getHeight()), hi = Math.max(s.getWidth(), s.getHeight());
            double aspect = (double) hi / lo, score = Math.abs(aspect - 4.0 / 3.0) * 4000 + Math.abs(hi - 1280);
            if (hi < 640) score += 10000;
            if (score < bestScore) { bestScore = score; best = s; }
        }
        return best;
    }

    private void startSession(final PluginCall call, final float focus) {
        try {
            builder = device.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW);
            builder.addTarget(reader.getSurface());
            builder.set(CaptureRequest.NOISE_REDUCTION_MODE, CaptureRequest.NOISE_REDUCTION_MODE_OFF);
            builder.set(CaptureRequest.EDGE_MODE, CaptureRequest.EDGE_MODE_OFF);
            setFocusOn(builder, focus);
            device.createCaptureSession(Arrays.asList(reader.getSurface()), new CameraCaptureSession.StateCallback() {
                @Override public void onConfigured(CameraCaptureSession s) {
                    session = s;
                    try { repeat(); skip = 3; frames = 0; note("opened " + cameraName + ", " + size.getWidth() + "x" + size.getHeight()); call.resolve(describe()); }
                    catch (Exception e) { call.reject("Could not start the camera: " + e.getMessage()); }
                }
                @Override public void onConfigureFailed(CameraCaptureSession s) { call.reject("The camera could not be set up."); }
            }, handler);
        } catch (CameraAccessException e) {
            call.reject("Could not start the camera: " + e.getMessage());
        }
    }

    private void setFocusOn(CaptureRequest.Builder b, float focus) {
        if (minFocus > 0) {
            // The app's focus runs 0..1 with 1 = as far as the lens goes (as on the iPhone). Camera2 counts in dioptres: 0 = infinity.
            float f = Math.max(0f, Math.min(1f, focus));
            b.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_OFF);
            b.set(CaptureRequest.LENS_FOCUS_DISTANCE, (1f - f) * minFocus);
        }
    }

    private void applyFocus(float focus) throws CameraAccessException {
        if (builder == null) return;
        setFocusOn(builder, focus); repeat();
    }

    private void repeat() throws CameraAccessException {
        session.setRepeatingRequest(builder.build(), new CameraCaptureSession.CaptureCallback() {
            @Override public void onCaptureCompleted(CameraCaptureSession s, CaptureRequest r, TotalCaptureResult res) {
                Long e = res.get(CaptureResult.SENSOR_EXPOSURE_TIME); Integer i = res.get(CaptureResult.SENSOR_SENSITIVITY);
                if (e != null) lastExposureNs = e; if (i != null) lastIso = i;
                // setExposure answers once a frame with the new exposure has been taken
                if (exposureCall != null && e != null && setExposureNs > 0 && Math.abs(e - setExposureNs) <= setExposureNs * 0.05) {
                    PluginCall c = exposureCall; exposureCall = null; skip = 2;
                    JSObject o = describe(); o.put("confirmed", true); c.resolve(o);
                }
            }
        }, handler);
    }

    @PluginMethod
    public void setExposure(final PluginCall call) {
        final boolean auto = call.getBoolean("auto", false);
        final Double seconds = call.getDouble("seconds");
        final Float isoArg = call.getFloat("iso");
        if (handler == null) { call.reject("The camera is not open."); return; }
        handler.post(() -> {
            if (session == null || builder == null) { call.reject("The camera is not open."); return; }
            try {
                if (auto || !manual) {
                    builder.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                    repeat(); skip = 3;
                    JSObject o = describe(); o.put("auto", true); o.put("confirmed", true);
                    if (!manual) { o.put("state", "this phone does not let apps set the exposure"); note("setExposure: no manual sensor, automatic exposure kept"); }
                    call.resolve(o); return;
                }
                long lo = expRange.getLower(), hi = Math.min(expRange.getUpper(), (long) (LONGEST * 1e9));
                long ns = Math.max(lo, Math.min(hi, (long) ((seconds == null ? hi / 1e9 : seconds) * 1e9)));
                int iso = Math.max(isoRange.getLower(), Math.min(isoRange.getUpper(), Math.round(isoArg == null ? isoRange.getUpper() : isoArg)));
                builder.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_OFF);
                builder.set(CaptureRequest.SENSOR_EXPOSURE_TIME, ns);
                builder.set(CaptureRequest.SENSOR_FRAME_DURATION, ns);   // a frame can't be shorter than its exposure; the camera rounds up as needed
                builder.set(CaptureRequest.SENSOR_SENSITIVITY, iso);
                if (exposureCall != null) { JSObject o = describe(); o.put("confirmed", false); o.put("state", "replaced by a newer setting"); exposureCall.resolve(o); }
                exposureCall = call; setExposureNs = ns;
                repeat();
                // If no frame confirms it, answer anyway after the exposure plus a little, rather than leaving the app waiting.
                handler.postDelayed(() -> {
                    if (exposureCall == call) {
                        exposureCall = null; skip = 2; note("exposure " + ns / 1e9 + " s not confirmed");
                        JSObject o = describe(); o.put("confirmed", false); o.put("state", state()); call.resolve(o);
                    }
                }, ns / 1_000_000 * 2 + 800);
            } catch (Exception e) {
                call.reject("Could not set the exposure: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void frame(final PluginCall call) {
        if (handler == null) { call.reject("The camera is not open."); return; }
        handler.post(() -> { if (session == null) call.reject("The camera is not open."); else waiting.add(call); });
    }

    private void onImage(ImageReader r) {
        Image img = r.acquireLatestImage();
        if (img == null) return;
        try {
            frames++; lastFrameAt = System.currentTimeMillis();
            if (skip > 0) { skip--; return; }
            if (waiting.isEmpty()) return;
            Image.Plane y = img.getPlanes()[0];
            ByteBuffer buf = y.getBuffer();
            int rowStride = y.getRowStride(), pixStride = y.getPixelStride();
            int fw = img.getWidth(), fh = img.getHeight();
            int k = Math.max(1, (int) Math.ceil(Math.max(fw, fh) / (double) MAX_SIDE));
            int ow = fw / k, oh = fh / k;
            byte[] small = new byte[ow * oh];
            for (int oy = 0; oy < oh; oy++) {
                for (int ox = 0; ox < ow; ox++) {
                    int s = 0;
                    for (int yy = 0; yy < k; yy++) {
                        int row = (oy * k + yy) * rowStride + ox * k * pixStride;
                        for (int xx = 0; xx < k; xx++) s += buf.get(row + xx * pixStride) & 0xff;
                    }
                    small[oy * ow + ox] = (byte) (s / (k * k));
                }
            }
            // Turn it upright for a phone held in portrait (the sensor is mounted sideways, usually 90°).
            int rot = ((sensorOrientation % 360) + 360) % 360, W = ow, H = oh;
            byte[] out = small;
            if (rot == 90 || rot == 270) {
                out = new byte[ow * oh]; W = oh; H = ow;
                for (int sy = 0; sy < oh; sy++) for (int sx = 0; sx < ow; sx++) {
                    int dx = rot == 90 ? (oh - 1 - sy) : sy, dy = rot == 90 ? sx : (ow - 1 - sx);
                    out[dy * W + dx] = small[sy * ow + sx];
                }
            } else if (rot == 180) {
                out = new byte[ow * oh];
                for (int i = 0; i < out.length; i++) out[i] = small[out.length - 1 - i];
            }
            JSObject o = new JSObject();
            o.put("width", W); o.put("height", H); o.put("bits", 8); o.put("block", k);
            o.put("exposure", lastExposureNs / 1e9); o.put("iso", lastIso);
            o.put("data", Base64.encodeToString(out, Base64.NO_WRAP));
            List<PluginCall> calls = new ArrayList<>(waiting); waiting.clear();
            for (PluginCall c : calls) c.resolve(o);
        } finally {
            img.close();
        }
    }

    @PluginMethod
    public void close(final PluginCall call) {
        if (handler == null) { call.resolve(); return; }
        handler.post(() -> {
            for (PluginCall c : waiting) c.reject("The camera was closed.");
            waiting.clear();
            if (exposureCall != null) { exposureCall.reject("The camera was closed."); exposureCall = null; }
            try { if (session != null) session.close(); } catch (Exception ignored) {}
            if (device != null) device.close();
            if (reader != null) reader.close();
            session = null; device = null; reader = null; builder = null;
            call.resolve();
        });
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject o = new JSObject(); o.put("state", state());
        JSArray a = new JSArray(); synchronized (events) { for (String e : events) a.put(e); }
        o.put("events", a); call.resolve(o);
    }

    /** Not on Android: the RAW path. camera.js only asks when open() said raw: true. */
    @PluginMethod
    public void raw(PluginCall call) { call.reject("This camera does not offer RAW."); }

    private String state() {
        long ago = lastFrameAt == 0 ? -1 : (System.currentTimeMillis() - lastFrameAt);
        return (session != null ? "running" : "stopped") + ", " + frames + " frames" + (ago >= 0 ? ", last " + ago + " ms ago" : "")
            + ", exposure " + (lastExposureNs / 1e6) + " ms, ISO " + lastIso;
    }

    private JSObject describe() {
        JSObject o = new JSObject();
        double maxT = expRange == null ? 0.1 : Math.min(expRange.getUpper() / 1e9, LONGEST);
        o.put("minExposure", expRange == null ? 0.0001 : expRange.getLower() / 1e9);
        o.put("maxExposure", manual ? maxT : 0.1);
        o.put("minISO", isoRange == null ? 100 : isoRange.getLower());
        o.put("maxISO", isoRange == null ? 800 : isoRange.getUpper());
        o.put("exposure", lastExposureNs / 1e9); o.put("iso", lastIso);
        o.put("sensorWidth", size == null ? 0 : size.getWidth()); o.put("sensorHeight", size == null ? 0 : size.getHeight());
        o.put("fieldOfView", fovLong);
        o.put("raw", false);
        o.put("manual", manual);
        o.put("camera", cameraName);
        o.put("lens", cameraId); o.put("lensKind", "wide");
        o.put("manualFocus", minFocus > 0);
        o.put("platform", "android");
        return o;
    }

    @Override
    protected void handleOnDestroy() {
        try { if (session != null) session.close(); if (device != null) device.close(); if (reader != null) reader.close(); } catch (Exception ignored) {}
        if (thread != null) thread.quitSafely();
    }
}
