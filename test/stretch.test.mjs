// Build 282: "Brighter" / "Brightest" lift a faint glow on screen (the saved photo is untouched).
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { stretchLUT } = await import('../docs/js/eyecam.js');
test('a faint glow 6 levels above a dark sky stands out much more', () => {
  const W = 200, H = 150, d = new Uint8ClampedArray(W * H * 4); let s = 7;
  for (let i = 0; i < W * H; i++) { s = (s * 16807) % 2147483647; const x = i % W, y = (i / W) | 0, glow = Math.hypot(x - 100, y - 75) < 25 ? 6 : 0; const v = 12 + glow + (s / 2147483647 - 0.5) * 6; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  assert.equal(stretchLUT(d, 0), null);
  const a = stretchLUT(d, 1), b = stretchLUT(d, 2);
  assert.ok(a[18] - a[12] >= 18, `brighter: ${a[18] - a[12]}`); assert.ok(b[18] - b[12] > a[18] - a[12], 'brightest more than brighter');
  for (const L of [a, b]) for (let v = 1; v < 256; v++) assert.ok(L[v] >= L[v - 1], 'never reverses');
});
