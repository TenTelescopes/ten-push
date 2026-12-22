// Build 269 (asked for: "align and stack exposures … Maximum of 5 minutes of 1 second exposures. Continuously stacking as
// each frame comes in and showing a modestly corrected preview as the exposure is going along").
//
// Lining frames up: phase correlation. Both frames' brightness is shrunk to a power-of-two square, windowed (so the
// edges don't dominate), Fourier-transformed; the normalised cross-power spectrum, transformed back, has a sharp peak at
// the shift between them. It works on anything with detail: the Moon's craters, a planet's disc, a star field. Shift
// only: over a few minutes an alt-az telescope's field turns by a degree or so at most, small next to the drift of an
// untracked telescope (about 15″ of sky a second, many pixels once magnified).
// A frame is set aside when the peak is weak (blur, cloud, the target gone), when it has moved more than 40% of the
// picture (not the same view), or when it is much softer than the frames before it (a moment of unsteady air).
// Frames are added at their shift (bilinear); each stack pixel keeps how many frames reached it, so the edges of a
// drifting view stay right. The preview is the mean, gently stretched: black at the 0.5th percentile of brightness,
// white at the 99.95th, then a mild gamma, the same for all three colours so the colours keep their balance.

/** In-place radix-2 FFT of rows of length n (re, im: Float64Array). inverse: true for the inverse transform (unscaled). */
function fft1(re, im, n, off, stride, inverse) {
  for (let i = 1, j = 0; i < n; i++) {                       // bit reversal
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { const a = off + i * stride, b = off + j * stride; let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = off + (i + k) * stride, b = off + (i + k + len / 2) * stride;
        const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
export function fft2(re, im, n, inverse = false) {
  for (let y = 0; y < n; y++) fft1(re, im, n, y * n, 1, inverse);
  for (let x = 0; x < n; x++) fft1(re, im, n, x, n, inverse);
}

/** Brightness of an RGB (3 bytes/px) or grey (1 byte/px) picture, shrunk by block averaging into an N×N square (padded), windowed. */
export function prep(px, w, h, ch, N) {
  const k = Math.max(1, Math.ceil(Math.max(w, h) / N)), sw = Math.floor(w / k), sh = Math.floor(h / k), ox = (N - sw) >> 1, oy = (N - sh) >> 1;
  const out = new Float64Array(N * N); let mean = 0;
  const small = new Float64Array(sw * sh);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    let s = 0;
    for (let yy = 0; yy < k; yy++) for (let xx = 0; xx < k; xx++) { const i = ((y * k + yy) * w + x * k + xx) * ch; s += ch === 3 ? px[i] + px[i + 1] + px[i + 2] : px[i]; }
    small[y * sw + x] = s / (k * k); mean += small[y * sw + x];
  }
  mean /= sw * sh;
  for (let y = 0; y < sh; y++) {
    const wy = 0.5 - 0.5 * Math.cos((2 * Math.PI * (y + 0.5)) / sh);
    for (let x = 0; x < sw; x++) { const wx = 0.5 - 0.5 * Math.cos((2 * Math.PI * (x + 0.5)) / sw); out[(y + oy) * N + x + ox] = (small[y * sw + x] - mean) * wx * wy; }
  }
  return { a: out, k };
}

/**
 * Shift of `cur` against `ref` (both from prep, same N) in shrunk pixels, with sub-pixel refinement:
 * { dx, dy, peak } where peak is the correlation peak's height over the mean of the surface (bigger is surer).
 */
export function phaseShift(ref, cur, N) {
  const ar = Float64Array.from(ref), ai = new Float64Array(N * N), br = Float64Array.from(cur), bi = new Float64Array(N * N);
  fft2(ar, ai, N); fft2(br, bi, N);
  const r = new Float64Array(N * N), im = new Float64Array(N * N);
  for (let i = 0; i < N * N; i++) {                          // R = B · conj(A) / |B · conj(A)|
    const x = br[i] * ar[i] + bi[i] * ai[i], y = bi[i] * ar[i] - br[i] * ai[i], m = Math.hypot(x, y) || 1;
    r[i] = x / m; im[i] = y / m;
  }
  fft2(r, im, N, true);
  let best = 0, bi2 = 0, sum = 0;
  for (let i = 0; i < N * N; i++) { const v = r[i]; sum += Math.abs(v); if (v > best) { best = v; bi2 = i; } }
  const py = Math.floor(bi2 / N), px = bi2 % N, at = (x, y) => r[((y + N) % N) * N + ((x + N) % N)];
  const sub = (m, c, p) => { const d = m - 2 * c + p; return d ? 0.5 * (m - p) / d : 0; };
  let dx = px + sub(at(px - 1, py), best, at(px + 1, py)), dy = py + sub(at(px, py - 1), best, at(px, py + 1));
  if (dx > N / 2) dx -= N; if (dy > N / 2) dy -= N;
  return { dx, dy, peak: best / (sum / (N * N)) };
}

/** Sharpness: mean squared difference between neighbouring pixels' brightness (bigger is sharper). */
export function sharpnessRGB(px, w, h, ch) {
  let s = 0, n = 0; const L = (i) => (ch === 3 ? px[i * 3] + px[i * 3 + 1] + px[i * 3 + 2] : px[i]);
  for (let y = 1; y < h - 1; y += 2) for (let x = 1; x < w - 1; x += 2) { const i = y * w + x, gx = L(i + 1) - L(i - 1), gy = L(i + w) - L(i - w); s += gx * gx + gy * gy; n++; }
  return n ? s / n : 0;
}

/**
 * Build 269 (asked for: tell the user how long the target takes to drift across, and suggest two-thirds of that).
 * Seconds for the sky to drift across the camera's view, from the optics: the eyepiece's true field (apparent field ÷
 * magnification), the part of it the phone's lens sees (whichever is narrower, the eyepiece's apparent field or the
 * lens's own field across the picture's short side), the part of the picture used (crop), and the sky's drift, 15.04″
 * of sky a second at the celestial equator, times cos(declination). Short side: the drift may go either way.
 */
export function driftAcross({ scopeFl, epFl, afov, lensFov, crop = 1, dec = 0 }) {
  if (!(scopeFl > 0 && epFl > 0 && afov > 0)) return null;
  const mag = scopeFl / epFl, shortLens = lensFov ? (2 * Math.atan(0.75 * Math.tan((lensFov * Math.PI) / 360)) * 180) / Math.PI : afov;
  // afocal: the phone's lens sees the eyepiece's apparent field one to one, so the picture's short side spans
  // shortLens × crop apparent degrees; the eyepiece's circle may be smaller than that (Build 273)
  const span = shortLens * crop, seen = (Math.min(afov, span) / mag) * 3600;   // arcseconds of sky across the view
  const rate = 15.041 * Math.max(0.05, Math.cos((dec * Math.PI) / 180));        // arcseconds a second
  // pxPerRad(shortSidePixels): picture pixels per radian of true sky
  return { seconds: seen / rate, mag, field: seen / 3600, pxPerRad: (side) => (side / span) * mag * (180 / Math.PI) };
}
/** Seconds to cross a w×h view through the middle along the drift (vx, vy pixels a second), or null. */
export function crossTime(vx, vy, w, h) {
  const v = Math.hypot(vx, vy); if (!(v > 0.01)) return null;
  const ux = Math.abs(vx) / v, uy = Math.abs(vy) / v;
  return Math.min(ux > 1e-6 ? w / ux : Infinity, uy > 1e-6 ? h / uy : Infinity) / v;
}

export class Stacker {
  /** w, h, ch: the frames' size and channels (3 = RGB, 1 = grey). opts: { N (correlation size), minPeak, softer } */
  constructor(w, h, ch = 3, opts = {}) {
    Object.assign(this, { w, h, ch, N: opts.N || 256, minPeak: opts.minPeak || 60, softer: opts.softer || 0.6 });
    this.sum = new Float32Array(w * h * ch); this.cnt = new Uint16Array(w * h);
    this.ref = null; this.k = 1; this.n = 0; this.tried = 0; this.why = {}; this.sharp = []; this.last = null; this.path = [];   // path: recent [frame no., dx, dy] of used frames
  }
  /** Add one frame (Uint8Array, w×h×ch). Returns { used, why?, dx, dy, peak }. */
  add(px) {
    this.tried++;
    const s = sharpnessRGB(px, this.w, this.h, this.ch);
    const p = prep(px, this.w, this.h, this.ch, this.N);
    // Nothing has matched the first frame in a while: it was probably a bad one (a cloud, a bump). Start again from this one.
    if (this.ref && this.n === 1 && this.tried > 6) { this.sum.fill(0); this.cnt.fill(0); this.ref = null; this.anchor = null; this.n = 0; this.path = []; this.sharp = []; }
    if (!this.ref) { this.ref = p.a; this.k = p.k; this.anchor = { a: p.a, dx: 0, dy: 0, n: 1 }; this._acc(px, 0, 0); this.sharp.push(s); this.path.push([this.tried, 0, 0]); this.last = { used: true, dx: 0, dy: 0, peak: Infinity }; return this.last; }
    // Compared with a recent good frame whose place is known (the anchor, renewed every 8 stacked frames), not with the
    // first: as the target drifts, the first frame overlaps less and less and the match weakens (measured: scores fell
    // from 150 to 45 over 55 px of drift), while each hand-over adds only a small error.
    const sh = phaseShift(this.anchor.a, p.a, this.N), dx = this.anchor.dx + sh.dx * this.k, dy = this.anchor.dy + sh.dy * this.k;
    const med = this.sharp.length ? [...this.sharp].sort((a, b) => a - b)[this.sharp.length >> 1] : s;
    // Where the drift says this frame should be: a straight line through the recent used frames (an untracked
    // telescope drifts smoothly). Blank or cloudy frames give random shifts; measured: real matches score 120 or more,
    // blank noisy frames 15 to 94 (Build 269 test), so both the score and the place have to agree.
    const P = this.path.slice(-8); let px0 = 0, py0 = 0;
    if (P.length >= 2) { const [a, b] = [P[0], P[P.length - 1]], f = (this.tried - b[0]) / Math.max(1, b[0] - a[0]); px0 = b[1] + (b[1] - a[1]) * f; py0 = b[2] + (b[2] - a[2]) * f; } else if (P.length) { px0 = P[0][1]; py0 = P[0][2]; }
    const off = Math.hypot(dx - px0, dy - py0), room = Math.max(20, 0.12 * Math.max(this.w, this.h));
    let why = null;
    // Until the drift is known (3 used frames), the score alone decides, strictly; after that, the place decides, with a
    // low floor on the score (blank frames scored 10–11 in the tests; good ones stayed above 40 even far from the anchor).
    if (P.length < 3 ? sh.peak < this.minPeak : (sh.peak < 25 || off > room)) why = 'not matched';
    else if (Math.abs(dx) > 0.4 * this.w || Math.abs(dy) > 0.4 * this.h) why = 'moved too far';
    else if (this.sharp.length >= 3 && s < this.softer * med) why = 'blurred';
    this.last = { used: !why, why, dx, dy, peak: sh.peak };
    if (why) { this.why[why] = (this.why[why] || 0) + 1; return this.last; }
    this._acc(px, dx, dy); this.sharp.push(s); if (this.sharp.length > 20) this.sharp.shift();
    this.path.push([this.tried, dx, dy]); if (this.path.length > 20) this.path.shift();
    if (this.n - this.anchor.n >= 8) this.anchor = { a: p.a, dx, dy, n: this.n };
    return this.last;
  }
  /** Add px moved back by (dx, dy) so it lines up with the first frame (bilinear). */
  _acc(px, dx, dy) {
    const { w, h, ch, sum, cnt } = this; this.n++;
    for (let y = 0; y < h; y++) {
      const sy = y + dy, y0 = Math.floor(sy), fy = sy - y0; if (y0 < 0 || y0 + 1 >= h) continue;
      for (let x = 0; x < w; x++) {
        const sx = x + dx, x0 = Math.floor(sx), fx = sx - x0; if (x0 < 0 || x0 + 1 >= w) continue;
        const a = (y0 * w + x0) * ch, b = a + ch, c = a + w * ch, d = c + ch, o = (y * w + x) * ch;
        const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy;
        for (let k = 0; k < ch; k++) sum[o + k] += px[a + k] * wa + px[b + k] * wb + px[c + k] * wc + px[d + k] * wd;
        cnt[y * w + x]++;
      }
    }
  }
  /** The stack as RGBA bytes for a canvas, gently stretched. stretch: false for the plain mean. */
  render(stretch = true, shade = true) {
    const { w, h, ch, sum, cnt } = this, out = new Uint8ClampedArray(w * h * 4), mean = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) { const c = cnt[i] || 1; for (let k = 0; k < 3; k++) mean[i * 3 + k] = cnt[i] ? sum[i * ch + (ch === 3 ? k : 0)] / c : 0; }
    let lo = 0, hi = 255;
    if (stretch) {
      const L = []; for (let i = 0; i < w * h; i += 7) if (cnt[i]) L.push((mean[i * 3] + mean[i * 3 + 1] + mean[i * 3 + 2]) / 3);
      L.sort((a, b) => a - b);
      if (L.length > 20) { lo = L[Math.floor(L.length * 0.005)]; hi = Math.max(lo + 8, L[Math.min(L.length - 1, Math.floor(L.length * 0.9995))]); }
    }
    const g = stretch ? 1 / 1.3 : 1, span = hi - lo;
    // Build 269: where the edges of the sensor cut in (pixels fewer than 90% of the frames reached), shown darker
    const full = 0.9 * this.n;
    for (let i = 0; i < w * h; i++) {
      const dim = shade && this.n > 1 && cnt[i] < full ? 0.45 : 1;
      for (let k = 0; k < 3; k++) { const v = Math.max(0, (mean[i * 3 + k] - lo) / span); out[i * 4 + k] = 255 * dim * Math.min(1, Math.pow(v, g)); }
      out[i * 4 + 3] = 255;
    }
    return out;
  }
}

// ---- tap to meter (Build 270; asked for: "can we tap on an area to determine exposure?")
// The live frames are gamma-encoded brightness (0–255). Metering aims the brightest part of the tapped spot at about
// 80% (200), just under clipping, so the Moon's limb, a planet or a star keeps its detail; the rest of the picture
// falls where it falls. A clipped spot (250+) gives no measure of how far over it is, so that step is a fixed 3 stops, and 5 stops when the last reading was clipped too.
export const METER_AIM = 200, METER_LO = 170, METER_HI = 228;
const GAMMA = 2.2;

/** Brightest 3×3-averaged level within radius r of (x, y): a single hot pixel doesn't count, a star does. */
export function spotPeak(px, w, h, x, y, r) {
  let best = 0;
  const x0 = Math.max(1, Math.floor(x - r)), x1 = Math.min(w - 2, Math.ceil(x + r));
  const y0 = Math.max(1, Math.floor(y - r)), y1 = Math.min(h - 2, Math.ceil(y + r));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    if ((i - x) * (i - x) + (j - y) * (j - y) > r * r) continue;
    let s = 0;
    for (let b = -1; b <= 1; b++) { const o = (j + b) * w + i; s += px[o - 1] + px[o] + px[o + 1]; }
    if (s > best) best = s;
  }
  return best / 9;
}

/**
 * Next exposure from a metered peak. lim: {minT, maxT, minISO, maxISO}. Prefers a short shutter (down to 1/60 s) at
 * low ISO, then raises ISO to 400 before lengthening the shutter, then lengthens it to maxT (1 s at most), then
 * raises ISO to the top. Returns {t, iso, done, why}: why is 'ok', 'brightest' (can't go shorter) or 'darkest'.
 */
export function nextExposure(t, iso, peak, lim, clippedBefore = false) {
  if (peak >= METER_LO && peak <= METER_HI) return { t, iso, done: true, why: 'ok' };
  let k = peak >= 250 ? (clippedBefore ? 1 / 32 : 1 / 8) : peak < 4 ? 16 : Math.pow(METER_AIM / peak, GAMMA);
  k = Math.min(16, Math.max(1 / 32, k));
  const E = t * iso * k, PREF_T = 1 / 60, MID_ISO = Math.min(lim.maxISO, Math.max(lim.minISO, 400));
  let nt, ni;
  if (E / lim.minISO <= PREF_T) { ni = lim.minISO; nt = E / ni; }
  else if (E / PREF_T <= MID_ISO) { nt = PREF_T; ni = E / nt; }
  else if (E / MID_ISO <= lim.maxT) { ni = MID_ISO; nt = E / ni; }
  else { nt = lim.maxT; ni = Math.min(lim.maxISO, E / nt); }
  let why = null;
  if (nt < lim.minT) { nt = lim.minT; why = 'brightest'; }
  if (nt >= lim.maxT && ni >= lim.maxISO && k > 1) why = 'darkest';
  const same = Math.abs(nt - t) / t < 0.02 && Math.abs(ni - iso) / iso < 0.02;
  return { t: nt, iso: ni, done: same && !!why, why: why || 'more' };
}

// ---- the target's path from the sky (Build 273; asked for: "the arrow should be based on the alt az coordinates. if
// it's close to the pole it will be quite curved and shorter distance so we need to represent that somehow")
// The telescope stays put while the target follows its daily circle round the pole. Seen from where the telescope
// points, that is a curve: nearly straight near the celestial equator, tightly bent near the pole, where it also
// covers less sky in the same time. altAzAt(date) gives the target's {alt, az} in degrees (az from north through
// east). The path is in the plane of the sky at the starting point: x to the right (increasing azimuth, as you face
// the target), y up (towards overhead), in radians (gnomonic projection).
const D2R = Math.PI / 180;
const hvec = (c) => { const a = c.alt * D2R, z = c.az * D2R; return [Math.cos(a) * Math.sin(z), Math.cos(a) * Math.cos(z), Math.sin(a)]; };
/** Points {t (s), x, y} for t = 0 … seconds after `now`, n + 1 of them, in the sky's plane at the moment `ref`. */
export function skyPath(altAzAt, now, seconds, n = 24, ref = now) {
  const c0 = altAzAt(new Date(ref)), v0 = hvec(c0), a = c0.alt * D2R, z = c0.az * D2R;
  const right = [Math.cos(z), -Math.sin(z), 0], up = [-Math.sin(a) * Math.sin(z), -Math.sin(a) * Math.cos(z), Math.cos(a)];
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = (seconds * i) / n, v = hvec(altAzAt(new Date(now + t * 1000))), d = v[0] * v0[0] + v[1] * v0[1] + v[2] * v0[2];
    pts.push({ t, x: (v[0] * right[0] + v[1] * right[1] + v[2] * right[2]) / d, y: (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / d });
  }
  return pts;
}
/** Seconds until the target is `field` radians from where it started (a field's width), or null if not within the path. */
export function pathCross(pts, field) {
  for (let i = 1; i < pts.length; i++) {
    const d1 = Math.hypot(pts[i].x - pts[0].x, pts[i].y - pts[0].y);
    if (d1 >= field) { const d0 = Math.hypot(pts[i - 1].x - pts[0].x, pts[i - 1].y - pts[0].y); return pts[i - 1].t + ((field - d0) / (d1 - d0)) * (pts[i].t - pts[i - 1].t); }
  }
  return null;
}
/**
 * The sky path in picture pixels (y down), turned and scaled: mirror (a star diagonal flips the picture), theta (the
 * camera's turn, radians) and k (pixels per radian). Returns [[dx, dy], …] from the start.
 */
export function toPicture(pts, { theta, k, mirror }) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return pts.map((p) => { const a = (p.x - pts[0].x) * (mirror ? -1 : 1), b = -(p.y - pts[0].y); return [k * (a * c - b * s), k * (a * s + b * c)]; });
}
/**
 * The camera's turn and scale from a measured drift (vx, vy pixels a second, picture y down) and the sky path's first
 * step. Returns {theta, k, mirror}.
 */
export function orientFrom(vx, vy, pts, mirror) {
  const dt = pts[1].t - pts[0].t, a = ((pts[1].x - pts[0].x) / dt) * (mirror ? -1 : 1), b = -(pts[1].y - pts[0].y) / dt;
  return { theta: Math.atan2(vy, vx) - Math.atan2(b, a), k: Math.hypot(vx, vy) / Math.hypot(a, b), mirror };
}
/** Steady drift: every sample within 20° of the median direction and 35% of the median speed. */
export function steadyDrift(vs) {
  if (vs.length < 4) return null;
  const med = (f) => vs.map(f).sort((p, q) => p - q)[vs.length >> 1], vx = med((v) => v[0]), vy = med((v) => v[1]), sp = Math.hypot(vx, vy);
  if (!(sp > 0.05)) return null;
  const ang = Math.atan2(vy, vx);
  for (const v of vs) {
    const s2 = Math.hypot(v[0], v[1]); let da = Math.abs(Math.atan2(v[1], v[0]) - ang); if (da > Math.PI) da = 2 * Math.PI - da;
    if (da > 20 * D2R || Math.abs(s2 - sp) > 0.35 * sp) return null;
  }
  return { vx, vy };
}

// ---- shake from the phone's motion sensors (Build 274; asked for: "the motion sensors can corroborate the vibration
// detection"). devicemotion gives rotationRate (degrees a second) and acceleration without gravity (m/s²). On a
// telescope at rest the phone reads only sensor noise (a few tenths of a degree a second); a hand, a tap on the tube
// or footsteps read far more, and they show at once, before the picture has had time to show it.
export const SHAKE = { rot: 0.8, acc: 0.25, stillRot: 0.35, stillAcc: 0.1, span: 1500 };
export class ShakeMeter {
  constructor() { this.s = []; this.lastShake = -Infinity; this.lastT = -Infinity; }
  /** t (ms), rot (°/s, magnitude), acc (m/s², magnitude; null where the phone doesn't give it) */
  add(t, rot, acc) {
    this.s.push([t, rot, acc]); this.lastT = t;
    while (this.s.length && t - this.s[0][0] > 4000) this.s.shift();
    const st = this.state(t); if (st === 'shaking') this.lastShake = t;
  }
  rms(now, span = SHAKE.span) {
    let r = 0, a = 0, n = 0, na = 0;
    for (const [t, rot, acc] of this.s) if (now - t <= span) { r += rot * rot; n++; if (acc != null) { a += acc * acc; na++; } }
    return n ? { rot: Math.sqrt(r / n), acc: na ? Math.sqrt(a / na) : 0, n } : null;
  }
  /** 'shaking', 'settling', 'still', or null (no readings in the last second: sensors off or not on this phone). */
  state(now) {
    if (now - this.lastT > 1000) return null;
    const m = this.rms(now, 400), q = this.rms(now);
    if (!m || !q) return null;
    if (m.rot > SHAKE.rot || m.acc > SHAKE.acc) return 'shaking';
    if (q.n >= 5 && q.rot < SHAKE.stillRot && q.acc < SHAKE.stillAcc) return 'still';
    return 'settling';
  }
  /** Did it shake at any time from t0 to t1 (ms)? */
  shookBetween(t0, t1) { return this.lastShake >= t0 && this.lastShake <= t1 + 100; }
}
