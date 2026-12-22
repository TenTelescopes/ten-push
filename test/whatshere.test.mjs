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

// ---- Build 280: notes only true tonight, "What's nearby", "More about …"
test('Algol: matches published minima (2025 Dec 20 21:38, 2026 Jan 27 04:14, 2026 Dec 25 18:50 UT) to 15 minutes', () => {
  for (const t of ['2025-12-20T21:38:00Z', '2026-01-27T04:14:00Z', '2026-12-25T18:50:00Z']) {
    const s = H.algolState(new Date(Date.parse(t) - 3600000));             // an hour before: in eclipse, minimum ahead
    assert.ok(s.inEclipse, t); assert.ok(Math.abs(s.tMin - Date.parse(t)) < 15 * 60000, `${t} vs ${new Date(s.tMin).toISOString()}`);
  }
  assert.equal(H.algolState(new Date('2026-12-21T14:00:00Z')).inEclipse, false);   // halfway between: full brightness
});

test('light left: the year and a nearby moment in history', () => {
  assert.match(H.lightLeft(43, 2026.9), /^around 1984, about 6 years before the Hubble Space Telescope launched/);
  assert.match(H.lightLeft(8.6, 2026.9), /^around 2018\. So you're seeing it as it was about 9 years ago/);
  assert.match(H.lightLeft(2600, 2026.9), /^around 57\d BC, about 2,600 years ago/);
});

test('rising and setting: Sirius is highest about 12:58 am EST on Dec 23, about 30° up from Guelph', () => {
  const sky = new Sky(); sky.setSite(43.55, -80.25);
  const now = new Date('2026-12-23T03:00:00Z'), r = H.riseSet(sky, 101.29, -16.72, now);
  const tr = now.getTime() + r.toTransitH * 3600000, want = Date.parse('2026-12-23T05:58:00Z');
  assert.ok(Math.abs(tr - want) < 8 * 60000, new Date(tr).toISOString()); assert.ok(Math.abs(r.maxAlt - 29.7) < 0.5); assert.ok(r.up);
});

test("What's nearby lists named things nearest first, and More about … stays on one of them", async () => {
  const sky = new Sky(); sky.setSite(43.55, -80.25);
  const date = new Date('2026-12-23T03:00:00Z'), o = sky.objects.find((x) => x.id === 'Algol'), p = sky.altAz(o, date);
  const L = await H.whatsHere({ sky, alt: p.alt, az: p.az, date, listOnly: true });
  assert.ok(L.things.length >= 5); assert.equal(L.things.filter((t) => t.label === 'Algol').length, 1, 'one Algol, not two');
  for (let i = 1; i < L.things.length; i++) assert.ok(L.things[i].sep >= L.things[i - 1].sep);
  const m34 = L.things.find((t) => t.label === 'M34'); assert.ok(m34 && m34.key && m34.words !== 'in view');
  for (let i = 0; i < 5; i++) { const r = await H.whatsHere({ sky, alt: p.alt, az: p.az, date, focus: m34.th }); assert.match(r.text, /M34/); assert.equal(r.focus.label, 'M34'); }
});
