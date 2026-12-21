import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Stacker, phaseShift, prep, driftAcross, crossTime } from '../docs/js/eyestack.js';

// a test "Moon": a bright disc with darker craters, on black; grey or RGB
function scene(w, h, cx, cy, ch = 3, noise = 0, seed = 1) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const craters = [[-20, -10, 8], [15, 12, 6], [5, -25, 5], [-10, 20, 7]];
  const px = new Uint8Array(w * h * ch);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x - cx, Y = y - cy; let v = Math.hypot(X, Y) < 45 ? 200 : 10;
    for (const [a, b, r] of craters) if (Math.hypot(X - a, Y - b) < r) v -= 90;
    v += (rnd() - 0.5) * noise;
    for (let k = 0; k < ch; k++) px[(y * w + x) * ch + k] = Math.max(0, Math.min(255, v * (k === 0 ? 1 : k === 1 ? 0.95 : 0.85)));
  }
  return px;
}
test('phase correlation finds a known shift to a fraction of a pixel', () => {
  const a = prep(scene(200, 160, 100, 80, 1), 200, 160, 1, 256), b = prep(scene(200, 160, 113, 71, 1), 200, 160, 1, 256);
  const s = phaseShift(a.a, b.a, 256);
  assert.ok(Math.abs(s.dx - 13) < 0.6 && Math.abs(s.dy + 9) < 0.6, JSON.stringify(s));
  assert.ok(s.peak > 6);
});
test('a drifting, noisy target stacks back into one sharp picture', () => {
  const st = new Stacker(200, 160, 3, { N: 128 });
  for (let i = 0; i < 40; i++) { const r = st.add(scene(200, 160, 60 + i * 2, 90 - i * 0.8, 3, 60, i + 1)); assert.ok(r.used, `frame ${i}: ${r.why}`); if (i) assert.ok(Math.abs(r.dx - i * 2) < 1.2 && Math.abs(r.dy + i * 0.8) < 1.2, `frame ${i}: ${r.dx},${r.dy}`); }
  const img = st.render(false), at = (x, y) => img[(y * 200 + x) * 4];
  assert.ok(at(60 - 20, 90 - 10) < at(60 + 30, 90), 'crater darker than the plain disc in the stack');
});
test('blank, noisy frames in the middle of a drift are set aside as not matched', () => {
  const st = new Stacker(200, 160, 3, { N: 128 }); let aside = 0;
  for (let i = 0; i < 20; i++) {
    const blank = i % 5 === 4, f = blank ? scene(200, 160, -500, -500, 3, 70, i + 1) : scene(200, 160, 70 + i * 3, 90 - i, 3, 40, i + 1);
    const r = st.add(f); if (blank) { assert.equal(r.used, false, `blank frame ${i} was used`); assert.equal(r.why, 'not matched'); aside++; } else assert.ok(r.used, `frame ${i}: ${r.why}`);
  }
  assert.equal(st.n, 20 - aside);
});
test('a bad first frame does not spoil the stack', () => {
  const st = new Stacker(200, 160, 3, { N: 128 });
  st.add(new Uint8Array(200 * 160 * 3).fill(12));
  for (let i = 0; i < 12; i++) st.add(scene(200, 160, 90 + i, 80, 3, 20, i + 1));
  assert.ok(st.n >= 5, `only ${st.n} stacked`);
});
test('frames that are blank, or the target gone, are set aside', () => {
  const st = new Stacker(200, 160, 3, { N: 128 });
  for (let i = 0; i < 4; i++) st.add(scene(200, 160, 100 + i, 80, 3, 20, i + 1));
  const blank = new Uint8Array(200 * 160 * 3).fill(12);
  const r = st.add(blank); assert.equal(r.used, false, JSON.stringify(r));
  assert.equal(st.n, 4);
});

test('drift across the view from the optics', () => {
  // Skyward 150 (750 mm), 23 mm eyepiece of 62°: 32.6×, true field 1.90°; target on the equator drifts 15.04″/s
  const d = driftAcross({ scopeFl: 750, epFl: 23, afov: 62, dec: 0 });
  assert.ok(Math.abs(d.mag - 32.6) < 0.1 && Math.abs(d.seconds - 1.9014 * 3600 / 15.041) < 2, JSON.stringify(d));   // about 7 min 35 s
  const p = driftAcross({ scopeFl: 750, epFl: 23, afov: 62, dec: 60 });
  assert.ok(Math.abs(p.seconds - 2 * d.seconds) < 2);                                    // half as fast at 60°
  assert.ok(driftAcross({ scopeFl: 750, epFl: 23, afov: 62, crop: 0.15 }).seconds < 0.16 * d.seconds);
});
test('crossing time along the drift', () => {
  assert.equal(crossTime(4, 0, 400, 300), 100);
  assert.ok(Math.abs(crossTime(3, 3, 400, 300) - 100) < 1e-9);   // diagonal: 300 px tall → 424 px of path at 4.24 px/s
  assert.equal(crossTime(0, 0, 400, 300), null);
});
