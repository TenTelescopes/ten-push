// Build 271 (asked for: "yes, let's try to add that android code"): the eyepiece camera in Chrome on Android.
//
// The same calls as the iPhone app's SkyCam plug-in (native/ios/SkyCamPlugin.swift), built on the browser's camera:
// getUserMedia for the picture and MediaStreamTrack.applyConstraints for focus and exposure (W3C "MediaStream Image
// Capture": exposureTime "is in 100 microsecond units", focusDistance "usually represents distance in meters").
// Chrome on Android offers these where the phone's camera does; iPhone Safari does not, so this is Android only.
// What each phone allows differs (Chrome reports it in track.getCapabilities()), so `open` says plainly what is missing.
// Lenses: Chrome lists the back cameras as separate devices; it can't always say which is wide or tele, so they're
// numbered, and some phones only list one. Photos and stacks are downloaded (a web page can't write to the gallery
// directly); Android shows Downloads in the gallery.

const HUNDRED_US = 1e-4;                 // seconds per exposureTime unit
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };

/** True where this module can run: a browser (not the iPhone app) that exposes the camera-control calls, on Android. */
export function webCamPossible() {
  try {
    return /Android/i.test(navigator.userAgent) && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
      && typeof MediaStreamTrack !== 'undefined' && 'getCapabilities' in MediaStreamTrack.prototype;
  } catch (e) { return false; }
}

/** Focus position 0 (nearest) … 1 (farthest) ↔ metres, linear in dioptres (1/metres), like a focus ring. */
export function posToMetres(p, min, max) {
  const dn = 1 / Math.max(min, 1e-3), df = max && isFinite(max) ? 1 / max : 0;
  const d = dn + (df - dn) * Math.min(1, Math.max(0, p));
  return d <= 1e-6 ? (isFinite(max) ? max : 1e6) : 1 / d;
}
export function metresToPos(m, min, max) {
  const dn = 1 / Math.max(min, 1e-3), df = max && isFinite(max) ? 1 / max : 0, d = m > 0 ? 1 / m : 0;
  return Math.min(1, Math.max(0, (d - dn) / (df - dn)));
}

export function makeWebCam() {
  let stream = null, track = null, video = null, caps = {}, devId = null, kind = 'wide', name = '', pos = 1, t = 1 / 60, iso = 100;
  let work = null, wg = null;
  const fd = () => caps.focusDistance || null, ex = () => caps.exposureTime || null;
  const has = (k, v) => Array.isArray(caps[k]) && caps[k].includes(v);

  const backCams = async () => {
    const all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
    const back = all.filter((d) => /back|rear|environment/i.test(d.label));
    return back.length ? back : all;
  };
  const describe = () => {
    const e = ex(), i = caps.iso;
    return {
      camera: name, lens: devId, lensKind: kind, lensPosition: pos,
      manualFocus: !!fd() && has('focusMode', 'manual'), autoFocus: has('focusMode', 'single-shot') || has('focusMode', 'continuous'),
      minExposure: e ? Math.max(e.min, 1) * HUNDRED_US : 1 / 8000, maxExposure: e ? Math.min(e.max * HUNDRED_US, 1) : 1 / 30,
      minISO: i ? i.min : 100, maxISO: i ? i.max : 100, exposure: t, iso, web: true,
    };
  };
  const apply = async (c) => { await track.applyConstraints({ advanced: [c] }); };
  /** Wait for a frame taken after now: the video's own frame callback where there is one. */
  const freshFrame = async () => {
    if (video.requestVideoFrameCallback) { await new Promise((r) => video.requestVideoFrameCallback(() => r())); await new Promise((r) => video.requestVideoFrameCallback(() => r())); }
    else await sleep(Math.max(70, t * 1000 + 40));
  };
  const grab = (crop, maxSide) => {
    const vw = video.videoWidth, vh = video.videoHeight; if (!vw) throw new Error('the camera has not started');
    const c = Math.min(1, Math.max(0.05, crop || 1)), sw = Math.round(vw * c), sh = Math.round(vh * c), sx = (vw - sw) >> 1, sy = (vh - sh) >> 1;
    const k = Math.min(1, maxSide / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    if (!work) { work = document.createElement('canvas'); wg = work.getContext('2d', { willReadFrequently: true }); }
    work.width = w; work.height = h; wg.imageSmoothingEnabled = true; wg.imageSmoothingQuality = 'high';
    wg.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
    return { w, h, d: wg.getImageData(0, 0, w, h).data };
  };
  // Build 296: in the Android app the WebView drops downloads, so the picture goes to the system share sheet
  // (Photos, Files, Drive…) through Capacitor's Filesystem and Share plug-ins instead.
  const C = typeof window !== 'undefined' && window.Capacitor;
  const androidApp = !!(C && C.isNativePlatform && C.isNativePlatform() && C.getPlatform && C.getPlatform() === 'android' && C.Plugins && C.Plugins.Filesystem && C.Plugins.Share);
  const download = async (blob, ext) => {
    if (androidApp) {
      const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
      const name = `TenPush-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${ext}`;
      const w = await C.Plugins.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
      try { await C.Plugins.Share.share({ title: 'Ten Push picture', files: [w.uri], dialogTitle: 'Save or share the picture' }); } catch (e) { if (!/cancel/i.test(String((e && e.message) || e))) throw e; }
      return;
    }
    const a = document.createElement('a'), u = URL.createObjectURL(blob), d = new Date();
    a.href = u; a.download = `TenPush-${d.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${ext}`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  };

  return {
    where: androidApp ? 'the place you choose in the share sheet' : 'your Downloads',
    async lenses() {
      const L = await backCams();
      return { lenses: L.map((d, i) => ({ id: d.deviceId, name: d.label || `Back camera ${i + 1}`, kind: d.deviceId === devId ? kind : 'other', short: L.length > 1 ? `Cam ${i + 1}` : '1×', current: d.deviceId === devId })) };
    },
    async open(a = {}) {
      this.close();
      const want = { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } };
      // permission first (labels and device ids are hidden until the camera is allowed), then the chosen lens
      if (!a.lens) stream = await navigator.mediaDevices.getUserMedia({ video: { ...want, facingMode: { ideal: 'environment' } }, audio: false });
      else stream = await navigator.mediaDevices.getUserMedia({ video: { ...want, deviceId: { exact: a.lens } }, audio: false });
      track = stream.getVideoTracks()[0];
      const s = track.getSettings(); devId = s.deviceId || a.lens || null; name = track.label || 'Back camera';
      const L = await backCams(); kind = L.length && L[0].deviceId === devId ? 'wide' : 'other';
      caps = track.getCapabilities ? track.getCapabilities() : {};
      if (!ex() || !has('exposureMode', 'manual')) {
        this.close();
        throw new Error("this phone's browser doesn't let a web page set the camera's exposure, so long exposures of the sky aren't possible here");
      }
      video = document.createElement('video'); video.muted = true; video.playsInline = true; video.srcObject = stream;
      await video.play(); for (let i = 0; i < 50 && !video.videoWidth; i++) await sleep(50);
      if (fd() && has('focusMode', 'manual')) {
        pos = a.focus != null ? a.focus : 1;
        await apply({ focusMode: 'manual', focusDistance: posToMetres(pos, fd().min, fd().max) }).catch(() => {});
      }
      return describe();
    },
    async setFocus(a) {
      const f = fd(); if (!f) throw new Error('this camera has fixed focus');
      pos = Math.min(1, Math.max(0, a.position));
      await apply({ focusMode: 'manual', focusDistance: posToMetres(pos, f.min, f.max) });
      return { lensPosition: pos };
    },
    async autoFocus() {
      const f = fd(), mode = has('focusMode', 'single-shot') ? 'single-shot' : 'continuous';
      await apply({ focusMode: mode }); await sleep(1800);
      const m = track.getSettings().focusDistance;
      if (f && m != null) { pos = metresToPos(m, f.min, f.max); await apply({ focusMode: 'manual', focusDistance: posToMetres(pos, f.min, f.max) }).catch(() => {}); return { lensPosition: pos, found: true }; }
      return { lensPosition: pos, found: false };
    },
    async setExposure(a) {
      if (a.auto) { await apply({ exposureMode: 'continuous' }); return { ...describe(), auto: true }; }
      const e = ex(), i = caps.iso;
      const units = Math.min(e.max, Math.max(e.min, Math.round(a.seconds / HUNDRED_US)));
      const c = { exposureMode: 'manual', exposureTime: units };
      if (i && a.iso != null) c.iso = Math.min(i.max, Math.max(i.min, Math.round(a.iso)));
      await apply(c);
      const s = track.getSettings();
      t = (s.exposureTime || units) * HUNDRED_US; iso = s.iso || c.iso || iso;
      return { ...describe(), confirmed: true };
    },
    async frame(a = {}) {
      await freshFrame();
      const { w, h, d } = grab(a.crop, 480), px = new Uint8Array(w * h);
      for (let i = 0, j = 0; i < px.length; i++, j += 4) px[i] = Math.round(0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]);
      return { width: w, height: h, bits: 8, block: video.videoWidth * Math.min(1, Math.max(0.05, a.crop || 1)) / w, crop: Math.min(1, Math.max(0.05, a.crop || 1)), lensPosition: pos, exposure: t, iso, data: b64(px) };
    },
    async rgbFrame(a = {}) {
      await freshFrame();
      const { w, h, d } = grab(a.crop, a.max || 960), px = new Uint8Array(w * h * 3);
      for (let i = 0, j = 0, k = 0; i < w * h; i++, j += 4, k += 3) { px[k] = d[j]; px[k + 1] = d[j + 1]; px[k + 2] = d[j + 2]; }
      return { width: w, height: h, channels: 3, lensPosition: pos, exposure: t, iso, data: b64(px) };
    },
    /** A full-size frame of the video, at the manual settings (a separate still capture could reset them on some phones). */
    async snap() {
      await freshFrame();
      const c = document.createElement('canvas'); c.width = video.videoWidth; c.height = video.videoHeight; c.getContext('2d').drawImage(video, 0, 0);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.95));
      await download(blob, 'jpg');
      return { saved: true, width: c.width, height: c.height };
    },
    async savePhoto(a) {
      const bin = atob(a.data), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
      await download(new Blob([u], { type: 'image/png' }), 'png');
      return { saved: true };
    },
    close() {
      if (stream) stream.getTracks().forEach((x) => x.stop());
      if (video) { video.srcObject = null; }
      stream = null; track = null; video = null;
    },
    async status() { return { state: track ? track.readyState : 'closed', events: [] }; },
  };
}
