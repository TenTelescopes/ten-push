// Phone motion sensors via the W3C DeviceOrientation API (works inside the Capacitor WebView on iOS and Android).
//  - 'deviceorientation'          : gyro+accelerometer fusion, horizontal reference arbitrary (relative frame)
//  - 'deviceorientationabsolute'  : Android, magnetometer-referenced (magnetic north)
//  - event.webkitCompassHeading   : iOS, magnetic heading of the phone's top edge
// Both compass sources are reduced to one number: the offset between the relative frame and magnetic north.
import { rotFromEuler, mulMV, altAzFromVec, wrap180, wrap360, D2R, R2D } from './model.js';

export class Sensors {
  constructor() {
    this.R = null; this.Rabs = null; this.t = 0; this.compassOffsetSamples = []; this.listeners = new Set();
    this.count = 0; this.rateHz = 0; this._rateT0 = 0; this._rateN = 0; this.hasCompass = false; this.compassSource = null;
    this.compassAccuracy = null; this.started = false; this.lastEuler = null; this.motionEvents = 0; this.gyroEvents = 0;
  }
  static needsPermission() { return typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; }
  async start() {
    if (this.started) return true;
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') throw new Error('This device does not report orientation.');
    if (Sensors.needsPermission()) {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') throw new Error('Motion access was denied. Enable it in Settings for this app.');
      try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); } catch (e) { /* optional */ }
    }
    window.addEventListener('deviceorientation', (e) => this._onRel(e));
    window.addEventListener('deviceorientationabsolute', (e) => this._onAbs(e));
    // Gyroscope detection: phones without a gyro deliver devicemotion with rotationRate null (or all-null fields).
    window.addEventListener('devicemotion', (e) => {
      this.motionEvents++; this.motionAt = performance.now();
      const rr = e.rotationRate;
      if (rr && (rr.alpha != null || rr.beta != null || rr.gamma != null)) this.gyroEvents++;
      // Build 187: gravity straight from the accelerometer, lightly smoothed (about 0.1 s), for tilt. Unlike the
      // three DeviceOrientation angles it has no trouble with the phone upright (pointing straight up or down).
      const g = e.accelerationIncludingGravity;
      if (g && g.x != null && g.y != null && g.z != null) {
        const v = [g.x, g.y, g.z], k = this.accG ? 0.2 : 1;
        this.accG = this.accG ? this.accG.map((a, i) => a + k * (v[i] - a)) : v; this.accAt = performance.now();
      }
    });
    this.started = true;
    this._startNative();
    return true;
  }
  /**
   * iPhone app (Build 113): the SkyMotion plug-in gives north, east and up in the phone's own axes from Core Motion,
   * the way sky apps do it, so the compass no longer depends on how iOS reports a single heading for a tilted phone.
   * Used for the compass offset only; the web's DeviceOrientation still drives the motion itself.
   */
  _startNative() {
    try {
      const C = typeof window !== 'undefined' && window.Capacitor;
      if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.isPluginAvailable || !C.isPluginAvailable('SkyMotion')) return;
      const P = C.Plugins.SkyMotion;
      P.addListener('motion', (d) => this._onNative(d));
      P.start({ hz: 30 }).then((r) => { this.nativeFrame = r && r.frame; }).catch((e) => { console.log('SkyMotion: ' + (e && e.message)); });
    } catch (e) { /* plug-in not built in: the web compass is used */ }
  }
  _onNative(d) {
    if (!this.R || !d || !d.E || !d.N || !d.U) return;
    this.upN = d.U; this.upNAt = performance.now();      // Core Motion's up, in the phone's axes (as Apple's Level uses)
    const now = performance.now(), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // the phone axis closest to horizontal gives the best-defined direction
    const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].reduce((b, a) => (Math.abs(dot(a, d.U)) < Math.abs(dot(b, d.U)) ? a : b));
    const trueAz = Math.atan2(dot(ax, d.E), dot(ax, d.N)) * R2D + (d.frame === 'magnetic' && typeof d.decl === 'number' ? d.decl : 0);
    const relAz = altAzFromVec(mulMV(this.R, ax)).az;
    if (!this.nativeAt || this.compassSource !== this._nativeName(d)) this.compassOffsetSamples = [];     // switching from the web compass: start clean
    this.nativeAt = now; this.compassSource = this._nativeName(d);
    this.compassCal = { '-1': 'not calibrated', 0: 'calibration low', 1: 'calibration medium', 2: 'calibration high' }[d.acc] || null;   // Core Motion's own words, not degrees
    this._pushCompass(wrap180(trueAz - relAz), now);
  }
  _nativeName(d) { return d.frame === 'true' ? 'iPhone Core Motion, true north' : typeof d.decl === 'number' ? 'iPhone Core Motion, magnetic + declination' : 'iPhone Core Motion, magnetic north (no declination yet)'; }
  _onRel(e) {
    if (e.alpha == null || e.beta == null || e.gamma == null) return;
    const now = performance.now();
    this.R = rotFromEuler(e.alpha, e.beta, e.gamma); this.t = now; this.lastEuler = [e.alpha, e.beta, e.gamma];
    if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0 && !(this.nativeAt && now - this.nativeAt < 1500)) {   // the native reading wins while it is coming in
      // iOS: a magnetic heading, clockwise from north. Flat-ish, it is the heading of the phone's top edge; held up
      // (as on a telescope, camera looking along the tube) it follows the back of the phone, the way the Compass app
      // does. Which one is in use is decided from the data: as the phone turns, the right axis gives a steady offset
      // between the compass and the gyro frame and the wrong one wanders. Until there is enough movement to tell,
      // the tilt decides (top edge more than 45° up or down → the back). (Build 112: it used the top edge only, which
      // on a telescope put the guess on the wrong side of the sky.)
      const h = e.webkitCompassHeading, top = altAzFromVec(mulMV(this.R, [0, 1, 0])), back = altAzFromVec(mulMV(this.R, [0, 0, -1]));
      const C = this._axisC || (this._axisC = { top: [], back: [] });
      const add = (k, off) => { const a = C[k]; a.push([now, off]); while (a.length && now - a[0][0] > 4000) a.shift(); };
      if (Math.abs(top.alt) < 80) add('top', wrap180(h - top.az));
      if (Math.abs(back.alt) < 80) add('back', wrap180(h - back.az));
      const spread = (a) => { if (a.length < 15) return null; let s = 0, c = 0; for (const [, v] of a) { s += Math.sin(v * D2R); c += Math.cos(v * D2R); } return 1 - Math.hypot(s, c) / a.length; };
      const st = spread(C.top), sb = spread(C.back);
      let use = Math.abs(top.alt) > 45 ? 'back' : 'top';
      if (st != null && sb != null && Math.max(st, sb) > 0.01) { if (st * 4 < sb) use = 'top'; else if (sb * 4 < st) use = 'back'; }
      const off = use === 'top' ? (Math.abs(top.alt) < 80 ? wrap180(h - top.az) : null) : (Math.abs(back.alt) < 80 ? wrap180(h - back.az) : null);
      if (off != null) { if (this.compassAxis && this.compassAxis !== use) this.compassOffsetSamples = []; this.compassAxis = use; this._pushCompass(off, now); }
      this.compassAccuracy = e.webkitCompassAccuracy ?? null; this.compassSource = 'iOS compass';
    }
    this._tickRate(now);
    for (const f of this.listeners) f(this);
  }
  _onAbs(e) {
    if (e.alpha == null) return;
    this.Rabs = rotFromEuler(e.alpha, e.beta, e.gamma); this.compassSource = 'Android rotation vector';
    if (this.R) {
      // Compare the same physical axis in both frames; use whichever axis is most horizontal.
      const axis = [[0, 1, 0], [1, 0, 0], [0, 0, 1]].reduce((best, a) => Math.abs(mulMV(this.R, a)[2]) < Math.abs(mulMV(this.R, best)[2]) ? a : best);
      const azAbs = altAzFromVec(mulMV(this.Rabs, axis)).az, azRel = altAzFromVec(mulMV(this.R, axis)).az;
      this._pushCompass(wrap180(azAbs - azRel), performance.now());
    }
  }
  _pushCompass(off, now) {
    this.hasCompass = true; this.compassOffsetSamples.push([now, off]);
    while (this.compassOffsetSamples.length && now - this.compassOffsetSamples[0][0] > 1500) this.compassOffsetSamples.shift();
  }
  /** Relative-frame -> magnetic north offset (deg), circular mean of the last 1.5 s. Null if no compass. */
  compassOffset() {
    if (!this.compassOffsetSamples.length) return null;
    let s = 0, c = 0; for (const [, v] of this.compassOffsetSamples) { s += Math.sin(v * D2R); c += Math.cos(v * D2R); }
    return wrap180(Math.atan2(s, c) * R2D);
  }
  _tickRate(now) {
    this._rateN++; if (!this._rateT0) this._rateT0 = now;
    if (now - this._rateT0 > 2000) { this.rateHz = this._rateN * 1000 / (now - this._rateT0); this._rateT0 = now; this._rateN = 0; }
  }
  /** true = gyro confirmed, false = motion events arrive without rotation rates, null = can't tell yet. */
  hasGyro() { if (this.gyroEvents > 0) return true; return this.motionEvents >= 20 ? false : null; }
  on(f) { this.listeners.add(f); return () => this.listeners.delete(f); }
  /**
   * Readings are current. Build 295: Chromium (Android's WebView and Chrome) sends deviceorientation only when an
   * angle changes by 0.1° or more, so a phone held still on a telescope goes quiet and looked like "No sensor data".
   * devicemotion keeps coming at a steady rate while the sensors run, so it counts too: still means unchanged.
   */
  fresh() { if (!this.R) return false; const now = performance.now(); return now - this.t < 1000 || (this.motionAt != null && now - this.motionAt < 1000); }
  /**
   * Build 187: which way is up, in the phone's own axes (x right edge, y top edge, z out of the screen), for tilt.
   * Best first: the iPhone app's Core Motion; then the accelerometer (its sign differs between browsers, so it is
   * checked against the orientation angles, which are good enough to tell up from down); then the angles alone.
   * A phone axis a is asin(a · up) above the horizon.
   */
  upVec() {
    const now = performance.now(), n = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((x) => x / l); };
    if (this.upN && now - this.upNAt < 500) return n(this.upN);
    const r = this.R ? [this.R[2][0], this.R[2][1], this.R[2][2]] : null;
    if (this.accG && now - this.accAt < 500 && r) {
      const g = n(this.accG), d = g[0] * r[0] + g[1] * r[1] + g[2] * r[2];
      if (Math.abs(d) > 0.9) this.accSign = d > 0 ? 1 : -1;
      if (this.accSign) return g.map((x) => x * this.accSign);
    }
    return r;
  }
}

/** Simulated sensor source for testing in a desktop browser (keyboard / on-screen nudges). */
export class SimSensors extends Sensors {
  constructor() { super(); this.alpha = 0; this.beta = 30; this.gamma = 0; this.noise = 0.05; this.drift = 0; this.trueOffset = 0; }
  hasGyro() { return this.simGyro ?? true; }
  async start() {
    this.started = true; const t0 = performance.now();
    this._timer = setInterval(() => {
      const n = () => (Math.random() - 0.5) * 2 * this.noise; const el = (performance.now() - t0) / 60000;
      const a = this.alpha + this.drift * el + (this.bend || 0) * (this.beta / 90) ** 2 + n(), b = this.beta + n(), g = this.gamma + n(); // bend: simulated altitude-dependent azimuth error (°)
      this._onRel({ alpha: wrap360(a), beta: b, gamma: g });
      this._onAbs({ alpha: wrap360(this.alpha + n() - this.trueOffset), beta: b, gamma: g }); // compass: no gyro drift; magnetic offset = trueOffset
    }, 1000 / 30);
    return true;
  }
}
