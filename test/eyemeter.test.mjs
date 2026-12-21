import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spotPeak, nextExposure, METER_LO, METER_HI } from '../docs/js/eyestack.js';

const lim = { minT: 1 / 8000, maxT: 1, minISO: 50, maxISO: 3200 };

test('spot peak finds a small star near the tap and ignores a lone hot pixel', () => {
  const w = 100, h = 100, px = new Uint8Array(w * h).fill(10);
  px[5 * w + 5] = 255;                                         // hot pixel far from the tap
  for (let j = 48; j <= 50; j++) for (let i = 60; i <= 62; i++) px[j * w + i] = 180;   // 3×3 star
  assert.equal(Math.round(spotPeak(px, w, h, 55, 50, 10)), 180);
  assert.ok(spotPeak(px, w, h, 5, 5, 3) < 50);
});

test('a camera that follows the model meters a blown-out Moon down into range', () => {
  // simulated sensor: gamma-encoded level of a surface of brightness B at exposure t·iso
  const B = 400000, level = (t, iso) => Math.min(255, 255 * Math.pow(Math.min(1, (B * t * iso) / 1e5), 1 / 2.2));
  let t = 1, iso = 800, steps = 0, r;
  let clip = false;
  do { const L0 = level(t, iso); r = nextExposure(t, iso, L0, lim, clip); clip = L0 >= 250; t = r.t; iso = r.iso; steps++; } while (!r.done && steps < 8);
  const L = level(t, iso);
  assert.ok(L >= METER_LO && L <= METER_HI, `level ${L}`);
  assert.ok(steps <= 5, `steps ${steps}`);
  assert.ok(t <= 1 / 60, `short shutter for a bright target: ${t}`);
  assert.equal(iso, 50);
});

test('a faint target ends at 1 s and the highest ISO, flagged as darkest', () => {
  let t = 1 / 250, iso = 50, r;
  for (let i = 0; i < 10; i++) { r = nextExposure(t, iso, 5, lim); if (r.done) break; t = r.t; iso = r.iso; }
  assert.equal(r.why, 'darkest'); assert.equal(t, 1); assert.equal(iso, 3200);
});

test('never longer than the limit given', () => {
  const r = nextExposure(0.5, 3200, 1, { ...lim, maxT: 1 });
  assert.ok(r.t <= 1);
});
