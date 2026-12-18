// Build 265 (asked for: save the small, steady difference between the phone's compass and the real sky, "a trend
// table that slowly corrects the sensors", without letting strong errors skew it). Every alignment that passes the
// app's checks is a free measurement: the object's true direction minus what the compass said at that moment. That
// difference is mostly constant for one phone on one telescope (the phone's sensor, metal near it, magnetic
// declination), so it is learned per telescope and phone position, and used before the next night's alignment.
// Guarding against bad readings, in layers:
//   1. only trusted samples go in (the caller's job: checks passed, not forced, telescope below 70°, sensors settled);
//   2. medians, not means: a night's value is the middle of its samples, and one wild reading can't move it;
//   3. a gate: a night more than GATE° from the learned value is not used, unless the next night agrees with it
//      (two such nights in a row within AGREE° of each other mean something really changed: then they replace it);
//   4. slow steps: each night moves the value a third of the way, at most STEP° (the first night sets it);
//   5. one record per telescope and phone position (the metal round the phone changes with either).
export const GATE = 25, AGREE = 10, STEP = 3, KEEP = 20;
const wrap180 = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
/** Middle value of angles near each other (each taken relative to the first, so 359° and 1° are 2° apart). */
export function medianAngle(xs) {
  if (!xs.length) return null;
  const ref = xs[0], d = xs.map((x) => wrap180(x - ref)).sort((a, b) => a - b), m = d.length >> 1;
  return wrap180(ref + (d.length % 2 ? d[m] : (d[m - 1] + d[m]) / 2));
}
export const emptyLearn = () => ({ off: null, nights: 0, hist: [], pend: [], open: null });
/**
 * Fold one finished night's value into the record. Returns { rec, used, why } (why: 'first' | 'step' | 'gated' |
 * 'replaced'), so the night log can say what happened.
 */
export function foldNight(rec, night, med) {
  const r = { ...emptyLearn(), ...rec, hist: [...((rec && rec.hist) || [])], pend: [...((rec && rec.pend) || [])] };
  let used = true, why;
  if (r.off == null) { r.off = med; r.nights = 1; why = 'first'; r.pend = []; }
  else {
    const d = wrap180(med - r.off);
    if (Math.abs(d) <= GATE) { r.off = wrap180(r.off + Math.max(-STEP, Math.min(STEP, d / 3))); r.nights++; r.pend = []; why = 'step'; }
    else {
      r.pend.push(med);
      const last = r.pend.slice(-2);
      if (last.length === 2 && Math.abs(wrap180(last[1] - last[0])) <= AGREE) { r.off = medianAngle(last); r.nights = 2; r.pend = []; why = 'replaced'; }
      else { used = false; why = 'gated'; }
    }
  }
  r.hist.push({ night, med: Math.round(med * 10) / 10, used, why }); if (r.hist.length > KEEP) r.hist.shift();
  return { rec: r, used, why };
}
/** How much the used nights agree: the median distance of their values from the learned one (degrees), or null. */
export function spread(rec) {
  if (!rec || rec.off == null) return null;
  const d = rec.hist.filter((h) => h.used).map((h) => Math.abs(wrap180(h.med - rec.off))).sort((a, b) => a - b);
  return d.length < 2 ? null : d[d.length >> 1];
}
/** Add a sample for tonight; a sample on a new night first folds the night before. Returns { rec, folded }. */
export function addSample(rec, night, err) {
  let r = { ...emptyLearn(), ...rec }, folded = null;
  if (r.open && r.open.night !== night) { folded = closeNight(r); r = folded.rec; }
  r.open = r.open && r.open.night === night ? { night, s: [...r.open.s, err] } : { night, s: [err] };
  return { rec: r, folded };
}
/** Fold the open night, if it is over (or `force`). Returns { rec, used, why } or null when nothing was folded. */
export function closeNight(rec, today = null) {
  if (!rec || !rec.open || !rec.open.s.length || (today && rec.open.night === today)) return null;
  const { night, s } = rec.open, out = foldNight({ ...rec, open: null }, night, medianAngle(s));
  out.night = night; out.n = s.length; return out;
}
