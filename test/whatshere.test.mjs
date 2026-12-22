// Builds 277–278: What's here? — coverage of the whole sky, the Sun warning, Jupiter's moons and the Moon's terminator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); } };
const { Sky } = await import('../docs/js/astro.js');
const H = await import('../docs/js/whatshere.js');
await H.loadHere();

test('there are lots of notes', () => { assert.ok(H.countNotes() >= 3000, `${H.countNotes()}`); });

test('every part of the sky gets a note (a 10° grid, above and below the horizon)', async () => {
  const sky = new Sky(); sky.setSite(43.55, -80.25);
  const date = new Date('2026-12-23T05:00:00Z');   // midnight in Guelph: the Sun well down
  let n = 0;
  for (let alt = -80; alt <= 89; alt += 10) for (let az = 0; az < 360; az += 10) {
    const r = await H.whatsHere({ sky, alt, az, date });
    assert.ok(r && r.text && r.text.length > 20, `nothing at ${alt}/${az}`); assert.ok(r.head.startsWith(alt < -1 ? 'Below' : 'In'), r.head); n++;
  }
  assert.ok(n > 600);
});

test('near the Sun: only the warning', async () => {
  const sky = new Sky(); sky.setSite(43.55, -80.25);
  const date = new Date('2026-12-22T17:30:00Z'), s = sky.sunAltAz(date);
  const r = await H.whatsHere({ sky, alt: s.alt + 2, az: s.az + 3, date });
  assert.equal(r.id, 'sun'); assert.match(r.text, /filter/);
});

test("Io crosses Jupiter every 1.77 days, for about 2¼ hours", () => {
  const t0 = new Date('2026-12-20T00:00:00Z'), starts = [], ends = [];
  let prev = H.galileans(t0).moons.Io.transit;
  for (let m = 10; m <= 5 * 1440; m += 10) {
    const now = H.galileans(new Date(t0.getTime() + m * 60000)).moons.Io.transit;
    if (now && !prev) starts.push(m); if (!now && prev) ends.push(m); prev = now;
  }
  assert.ok(starts.length >= 2, `starts ${starts}`);
  for (let i = 1; i < starts.length; i++) assert.ok(Math.abs((starts[i] - starts[i - 1]) / 60 - 42.46) < 1, `gap ${(starts[i] - starts[i - 1]) / 60} h`);
  const dur = (ends.find((e) => e > starts[0]) - starts[0]) / 60;
  assert.ok(dur > 1.5 && dur < 2.7, `duration ${dur} h`);
});

test('the terminator: first quarter shows the middle of the Moon, full shows the western edge', () => {
  const feats = [{ n: 'mid', lon: 0, lat: 0 }, { n: 'east', lon: 60, lat: 0 }, { n: 'west', lon: -70, lat: 0 }];
  const fq = H.onTerminator(feats, { waxing: true, colong: 0 }).map((f) => f.n);
  const crescent = H.onTerminator(feats, { waxing: true, colong: 300 }).map((f) => f.n);   // morning line at +60
  const nearFull = H.onTerminator(feats, { waxing: true, colong: 70 }).map((f) => f.n);    // morning line at −70
  assert.deepEqual(fq, ['mid']); assert.deepEqual(crescent, ['east']); assert.deepEqual(nearFull, ['west']);
});

test('directions read naturally', () => {
  assert.equal(H.direction(40, 180, 40, 180.5).words, 'right here');
  assert.match(H.direction(40, 180, 50, 180).words, /fist straight up/);
  assert.match(H.direction(40, 180, 43, 176).words, /a little up and to the left/);
});
