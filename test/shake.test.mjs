import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShakeMeter } from '../docs/js/eyestack.js';

test('sensor noise on a still telescope reads still; a hand reads shaking; it settles after', () => {
  const m = new ShakeMeter(); let t = 0, s = 1;
  const noise = () => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * 0.3; };
  for (; t < 3000; t += 20) m.add(t, Math.abs(0.1 + noise()), Math.abs(0.03 + noise() / 10));
  assert.equal(m.state(t - 20), 'still');
  for (let k = 0; k < 30; k++, t += 20) m.add(t, 3 + 2 * Math.sin(k), 0.5);       // a hand / a tap on the tube
  assert.equal(m.state(t - 20), 'shaking'); const shook = t - 20;
  for (let k = 0; k < 30; k++, t += 20) m.add(t, Math.abs(0.1 + noise()), 0.03);  // 0.6 s later
  assert.equal(m.state(t - 20), 'settling');
  for (let k = 0; k < 80; k++, t += 20) m.add(t, Math.abs(0.1 + noise()), 0.03);
  assert.equal(m.state(t - 20), 'still');
  assert.ok(m.shookBetween(shook - 500, shook + 500)); assert.ok(!m.shookBetween(shook + 1000, t));
});

test('no readings: unknown', () => { const m = new ShakeMeter(); assert.equal(m.state(5000), null); m.add(0, 0.1, 0); assert.equal(m.state(5000), null); });
