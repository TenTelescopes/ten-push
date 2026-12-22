import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skyPath, pathCross, toPicture, orientFrom, steadyDrift } from '../docs/js/eyestack.js';

const D = Math.PI / 180;
// a sky for tests: hour angle grows 15.041″ a second; latitude 43.5° (Guelph)
const skyFor = (dec, ha0, lat = 43.5) => (date) => {
  const H = (ha0 + ((date.getTime() / 1000) * 15.041) / 3600) * D, d = dec * D, f = lat * D;
  const alt = Math.asin(Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(f) * Math.cos(H));
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H));
  return { alt: alt / D, az: ((az / D) + 360) % 360 };
};

test('near the equator the path is almost straight at the sidereal rate', () => {
  const p = skyPath(skyFor(0, -20), 0, 600, 20), end = p[20];
  const dist = Math.hypot(end.x, end.y) / D * 3600;                         // arcseconds
  assert.ok(Math.abs(dist - 600 * 15.041) < 100, `dist ${dist}`);
  const mid = p[10], chordMid = { x: end.x / 2, y: end.y / 2 };
  assert.ok(Math.hypot(mid.x - chordMid.x, mid.y - chordMid.y) / D * 3600 < 30); // bows less than 30″ over 2.5°
});

test('near the pole the path is curved and covers less sky', () => {
  const p = skyPath(skyFor(80, 0), 0, 6 * 3600, 60), end = p[60];
  const chord = Math.hypot(end.x, end.y) / D;                               // 6 h round a 10° circle: chord ≈ 14.1°
  assert.ok(Math.abs(chord - 14.1) < 0.6, `chord ${chord}`);
  let arc = 0; for (let i = 1; i < p.length; i++) arc += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  assert.ok(arc / D > chord * 1.08, 'longer along the curve than straight across');
  // crossing a 0.5° field near the pole takes far longer than at the equator
  const slow = pathCross(skyPath(skyFor(80, 0), 0, 3600, 120), 0.5 * D), fast = pathCross(skyPath(skyFor(0, 0), 0, 3600, 120), 0.5 * D);
  assert.ok(Math.abs(fast - 120) < 3, `equator ${fast}`); assert.ok(slow > fast * 5, `pole ${slow}`);
});

test('orientation from a measured drift puts the path back on the measured line', () => {
  const p = skyPath(skyFor(20, -30), 0, 120, 12);
  for (const mirror of [false, true]) {
    const o = orientFrom(3, -4, p, mirror), pic = toPicture(p, o), dt = p[1].t;
    assert.ok(Math.abs(pic[1][0] / dt - 3) < 1e-6 && Math.abs(pic[1][1] / dt + 4) < 1e-6);
  }
});

test('a wobbling hand is not a steady drift; the sky is', () => {
  assert.equal(steadyDrift([[5, 0], [0, 6], [-4, 1], [3, 3]]), null);
  assert.ok(steadyDrift([[2, 1], [2.1, 1.05], [1.9, 0.95], [2, 1.1], [2.05, 1]]));
});
