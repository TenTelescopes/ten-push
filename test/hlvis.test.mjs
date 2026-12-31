import assert from 'node:assert/strict';
import { Sky } from '../docs/js/astro.js';
import { highlightHere, kmBetween } from '../docs/js/hlvis.js';
const ok = (name, f) => { f(); console.log('ok  ', name); };
const at = (lat, lon) => { const s = new Sky(); s.setSite(lat, lon, 0); return s; };
const res = (sky) => (t) => sky.objects.find((o) => o.label === t || o.id === t);
const item = (target, look, start, end) => ({ target, look, start, end });
const REG = 'Southern Ontario';
ok('distance: Toronto to Guelph is short, to Sydney is far', () => { assert.ok(kmBetween([43.65, -79.38], [43.55, -80.25]) < 100); assert.ok(kmBetween([43.65, -79.38], [-33.87, 151.2]) > 15000); });
ok('Orion Nebula in January: shown in Guelph and Sydney, hidden far north', () => {
  const it = item('M42', 'telescope', '2027-01-01T21:00:00-05:00', '2027-01-07T23:59:00-05:00');
  for (const [la, lo, want] of [[43.55, -80.25, true], [-33.87, 151.2, true], [69.6, 18.9, false]]) { const s = at(la, lo); assert.equal(highlightHere(it, s, REG, res(s)).show, want, `${la}`); }
});
ok('a far northern object is hidden from Sydney (Polaris)', () => {
  const s = at(-33.87, 151.2); assert.equal(highlightHere(item('Polaris', 'eye', '2027-01-01T21:00:00-05:00', '2027-01-03T23:00:00-05:00'), s, REG, res(s)).show, false);
});
ok('no target: always kept; far flag set away from Ontario', () => {
  const g = at(43.55, -80.25), l = at(51.5, -0.1);
  assert.deepEqual(highlightHere({ look: 'any', start: '2027-01-01T18:00:00-05:00' }, g, REG, res(g)), { show: true, far: false });
  assert.equal(highlightHere({ look: 'any', start: '2027-01-01T18:00:00-05:00' }, l, REG, res(l)).far, true);
});
ok('unknown target text: kept', () => { const s = at(43.55, -80.25); assert.equal(highlightHere(item('Nonsense 9', 'eye', '2027-01-01T21:00:00-05:00'), s, REG, res(s)).show, true); });
