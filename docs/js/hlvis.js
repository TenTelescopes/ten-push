// Build 298: is a "This week's highlights" item worth showing where the user is?
// The feed is written for one region (Southern Ontario). Each item's `target` (catalogue id, planet, the Moon or a meteor
// shower's radiant) is checked from the user's own location: the best height it reaches in the dark during the item's
// time window, sampled every 20 minutes. Too low to see well, and the item is left out. Items with no target are kept.
import { compassName } from './astro.js';

export const HL_MIN_ALT = { eye: 15, binoculars: 15, telescope: 20, any: 15 };   // degrees; lower is lost in haze and houses
const REGION_CENTRE = { 'Southern Ontario': [43.6, -80.0] };                     // where the feed's times and heights are written for
export const FAR_KM = 600;

export function kmBetween([a1, o1], [a2, o2]) {
  const r = Math.PI / 180, x = Math.sin((a2 - a1) * r / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin((o2 - o1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, x)));
}

/** Best altitude of `o` between start and end, counting only times the Sun is below -12° (-6° for bright planets). */
export function bestView(o, startIso, endIso, sky, { step = 20 } = {}) {
  const t0 = Date.parse(startIso), t1raw = Date.parse(endIso || ''), t1 = isNaN(t1raw) ? t0 + 6 * 3600e3 : t1raw;
  if (isNaN(t0) || !(t1 >= t0)) return null;
  const sunMax = o.mag != null && o.mag < 1 ? -6 : -12;
  let best = { alt: -90, az: null, at: null };
  for (let t = t0; t <= Math.min(t1, t0 + 8 * 864e5); t += step * 60e3) {
    const d = new Date(t);
    if (sky.sunAlt(d) > sunMax) continue;
    const p = sky.altAz(o, d);
    if (p.alt > best.alt) best = { alt: p.alt, az: p.az, at: d };
  }
  return best;
}

/** { show, alt, dir, at, far } for one feed item. `resolve(target)` turns the feed's target text into a sky object. */
export function highlightHere(item, sky, region, resolve) {
  const c = REGION_CENTRE[region], far = c && sky.lat != null ? kmBetween(c, [sky.lat, sky.lon]) > FAR_KM : false;
  const o = item.target ? resolve(item.target) : null;
  if (!o) return { show: true, far };
  const v = bestView(o, item.start, item.end, sky);
  if (!v || v.at == null) return { show: !v, far, alt: v ? -90 : null };   // never dark in the window: hide; bad dates: keep
  return { show: v.alt >= (HL_MIN_ALT[item.look] ?? 15), alt: Math.round(v.alt), dir: compassName(v.az), at: v.at, far };
}
