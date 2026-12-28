// Tonight's weather for observing, from Environment and Climate Change Canada's forecast models (Build 107).
//
// Point values come from MSC GeoMet (WMS GetFeatureInfo, JSON), which browsers may call directly:
//   HRDPS.CONTINENTAL_NT            total cloud cover %, 2.5 km grid, about 48 h ahead
//   RDPS_10km_TotalCloudCover       total cloud cover %, 10 km grid, about 3.5 days ahead (used beyond the HRDPS)
//   RDPS_10km_SeeingIndex           seeing (steadiness), 0–5: 0 cloudy, 1 very bad, 2 poor, 3 average, 4 good, 5 excellent
//   RDPS_10km_SkyTransparencyIndex  transparency (haze, from the humidity of the whole air column), same 0–5 scale
// Scales from ECCC's "Seeing Forecast" and "Sky Transparency Forecast" pages. The seeing forecast was calibrated with
// 28–35 cm telescopes; ECCC notes it can read slightly pessimistic for smaller ones. Transparency ignores smoke, dust
// and other aerosols.
//
// Cloud is a blend, not one number (Build 158). The HRDPS draws individual gaps in broken cloud, but where and when
// each gap falls is not predictable to a 2.5 km square and an hour, so one square can read 5% inside a deck that is
// 100% all round (seen at Guelph on Nov 30, 2026, when the app called 11 PM a great hour). So: the RDPS cloud is
// always fetched as a second opinion; when the HRDPS square over the spot is under 50%, four more squares about
// 15 km north, east, south and west are fetched and averaged with it; the hour's cloud is the mean of the opinions
// (HRDPS area, RDPS, and Apple Weather in the iPhone app), flagged `cloudSplit` when they are 50 points or more apart.
// Licence: ECCC Data Servers End-use Licence; the attribution below must be shown with the data.

export const ATTRIB = 'Data Source: Environment and Climate Change Canada';
export const LICENCE_URL = 'https://eccc-msc.github.io/open-data/licence/readme_en/';
const BASE = 'https://geo.weather.gc.ca/geomet?service=WMS&version=1.3.0&request=GetFeatureInfo&crs=EPSG:4326&width=11&height=11&i=5&j=5&info_format=application/json';
export const SCALE = ['cloudy', 'very bad', 'poor', 'average', 'good', 'excellent'];

const hourISO = (t) => new Date(Math.round(t / 3600000) * 3600000).toISOString().replace('.000', '');

/** One value at a point and hour, or null (no data, out of range, offline). With `none`, an answer that has no value
 * there (outside the model's area) returns that marker instead of null, so it can be told from a failed request. */
async function point(layer, lat, lon, t, fetchFn = fetch, none = null) {
  const d = 0.05, url = `${BASE}&layers=${layer}&query_layers=${layer}&bbox=${lat - d},${lon - d},${lat + d},${lon + d}&time=${hourISO(t)}`;
  try {
    const r = await fetchFn(url); if (!r.ok) return null;
    const j = await r.json(), f = j && j.features && j.features[0];
    if (!f && j && typeof j === 'object') return none;   // outside the area GeoMet answers {} (seen for Hawaii, Dec 8) or an empty list
    const v = f && f.properties ? f.properties.value : null;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  } catch (e) { return null; }
}

/**
 * One cloud number from several opinions: `pt` the HRDPS square over the spot, `area` its average with the squares
 * about 15 km round it (when fetched), `reg` the 10 km RDPS, `apple` Apple Weather. Returns { cloud, split, n }:
 * the mean of the opinions that exist (area in place of pt), and whether they are 50 points or more apart.
 */
export function blendCloud({ pt = null, area = null, reg = null, apple = null } = {}) {
  const v = [area != null ? area : pt, reg, apple].filter((x) => x != null);
  if (!v.length) return { cloud: null, split: false, n: 0 };
  return { cloud: v.reduce((a, b) => a + b, 0) / v.length, split: Math.max(...v) - Math.min(...v) >= 50, n: v.length };
}
export const AREA_KM = 15, AREA_BELOW = 50;

/** Run promises a few at a time (be gentle with a free public service). */
async function pool(jobs, n = 6, tick = null) {
  const out = new Array(jobs.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => { while (i < jobs.length) { const k = i++; out[k] = await jobs[k](); if (tick) tick(); } }));
  return out;
}

/**
 * Hourly forecast for the given hours (Dates) at a place: [{ t, cloud %, seeing 0–5, transp 0–5 }] (each may be null),
 * or null when nothing at all came back. The array also carries `at` (ms, when it was fetched) and `cached` (true when
 * it is a saved copy used because there is no data connection).
 *
 * Saved in localStorage per place and night (keyed by the night's last hour, which stays the same as the night goes on):
 * - under 90 minutes old and online: used as is, no fetch;
 * - offline (the phone says so, or every request failed): a saved copy up to 12 hours old is used and marked cached;
 * - older than 12 hours: dropped, and with no connection there is no forecast. (Build 119)
 */
export const FRESH_MS = 90 * 60000, KEEP_MS = 12 * 3600000;
/**
 * Build 175: where to ask Environment Canada at all. Checked against GeoMet on Dec 8, 2026: the 10 km model (cloud,
 * seeing, transparency) answered from Alert (82° N) to Bogotá, Panama and Barbados, and across the Atlantic in Nuuk,
 * Reykjavik, London and Oslo; it had nothing in Hawaii, Madrid or Lima. The 2.5 km model covers Canada and the northern
 * US (Seattle, Chicago, New York) but not Denver or Atlanta. Inside this box the first request checks the spot.
 */
export const ecccMayCover = (lat, lon) => lat >= 0 && lon >= -170 && lon <= 45;
const OUT = 'out', OUT_MS = 24 * 3600000;
const areaKey = (lat, lon) => `fcarea:${lat.toFixed(1)},${lon.toFixed(1)}`;
/** The cache key: one entry per place and night. */
const fcKeyOf = (lat, lon, hours, pre = 'fc4') => `${pre}:${lat.toFixed(2)},${lon.toFixed(2)}:${hourISO(hours[hours.length - 1])}`;   // fc4: Build 158, blended cloud
/**
 * Build 171: the saved copy for these hours, up to 12 hours old, cut to the hours asked for, with `at`; or null. The app
 * shows it straight away while a fresh forecast loads, so the strip appears at once on every opening.
 */
export function savedForecast(lat, lon, hours, { storage = (typeof localStorage !== 'undefined' ? localStorage : null), now = Date.now(), pre = 'fc4' } = {}) {
  if (!hours.length || lat == null || lon == null) return null;
  try {
    const c = storage && JSON.parse(storage.getItem(fcKeyOf(lat, lon, hours, pre)) || 'null'); if (!c || !(now - c.at < KEEP_MS)) return null;
    const want = new Set(hours.map(hourISO)), rows = c.rows.map((r) => ({ ...r, t: new Date(r.t) })).filter((r) => want.has(hourISO(r.t)));
    return rows.length ? Object.assign(rows, { at: c.at }) : null;
  } catch (e) { return null; }
}
export async function hourlyForecast(lat, lon, hours, { onProgress = null, fetchFn = fetch, storage = (typeof localStorage !== 'undefined' ? localStorage : null),
  online = (typeof navigator === 'undefined' || navigator.onLine !== false), now = Date.now() } = {}) {
  if (!hours.length || lat == null || lon == null) return null;
  const key = fcKeyOf(lat, lon, hours);
  const c = savedForecast(lat, lon, hours, { storage, now });   // later in the night the first hours have passed
  if (c && now - c.at < FRESH_MS && online) return Object.assign(c, { cached: false });
  if (!online) return c ? Object.assign(c, { cached: true }) : null;
  // Is this spot inside the model's area? One request answers it, and an answer of "outside" is remembered for a day.
  try { const o = storage && JSON.parse(storage.getItem(areaKey(lat, lon)) || 'null'); if (o && now - o.at < OUT_MS) return null; } catch (e) { /* blocked */ }
  // (Asked for the coming hour, which every model run has, so a night beyond the last run can't look like "outside".)
  if (await point('RDPS_10km_TotalCloudCover', lat, lon, new Date(now + 3600000), fetchFn, OUT) === OUT) {
    try { if (storage) storage.setItem(areaKey(lat, lon), JSON.stringify({ at: now })); } catch (e) { /* full or blocked */ }
    return null;
  }
  const jobs = [];
  for (const t of hours) {
    jobs.push(() => point('HRDPS.CONTINENTAL_NT', lat, lon, t, fetchFn));
    jobs.push(() => point('RDPS_10km_TotalCloudCover', lat, lon, t, fetchFn));
    jobs.push(() => point('RDPS_10km_SeeingIndex', lat, lon, t, fetchFn));
    jobs.push(() => point('RDPS_10km_SkyTransparencyIndex', lat, lon, t, fetchFn));
    // Build 114: the comfort side. Temperature and dew point at 2 m (°C) and wind at 10 m (m/s), HRDPS first, then RDPS.
    // Layer names checked against GeoMet on Nov 25, 2026.
    const two = (a, b) => async () => { const x = await point(a, lat, lon, t, fetchFn); return x != null ? x : point(b, lat, lon, t, fetchFn); };
    jobs.push(two('HRDPS.CONTINENTAL_TT', 'RDPS_10km_AirTemp_2m'));
    jobs.push(two('HRDPS.CONTINENTAL_TD', 'RDPS_10km_DewPoint_2m'));
    jobs.push(two('HRDPS.CONTINENTAL_WSPD', 'RDPS_10km_WindSpeed_10m'));
  }
  // Build 266: progress for the screen ("46 of 115 readings"), since a night is about 115 separate requests
  // (the total counts the most the 15 km look-round can add, so it never grows)
  let done = 0, total = jobs.length + hours.length * 4; const tick = onProgress ? () => { done++; try { onProgress(done, total); } catch (e) { /* display only */ } } : null;
  const v = await pool(jobs, 6, tick), N = 7;
  // Hours the HRDPS square calls fairly clear: look about 15 km round before believing it.
  const dLat = AREA_KM / 111.2, dLon = dLat / Math.max(0.2, Math.cos(lat * Math.PI / 180));
  const near = [[dLat, 0], [0, dLon], [-dLat, 0], [0, -dLon]], want = hours.map((t, k) => k).filter((k) => v[N * k] != null && v[N * k] < AREA_BELOW);
  const nb = await pool(want.flatMap((k) => near.map(([a, b]) => () => point('HRDPS.CONTINENTAL_NT', lat + a, lon + b, hours[k], fetchFn))), 6, tick);
  const rows = hours.map((t, k) => {
    const pt = v[N * k], reg = v[N * k + 1], w = want.indexOf(k);
    const round = w < 0 ? [] : nb.slice(4 * w, 4 * w + 4).filter((x) => x != null);
    const area = round.length ? (pt + round.reduce((a, b) => a + b, 0)) / (round.length + 1) : null;
    const b = blendCloud({ pt, area, reg });
    return { t, cloud: b.cloud, cloudSplit: b.split, cl: { pt, area, reg }, seeing: v[N * k + 2], transp: v[N * k + 3], temp: v[N * k + 4], dew: v[N * k + 5], wind: v[N * k + 6] != null ? v[N * k + 6] * 3.6 : null };
  });
  if (rows.every((r) => r.cloud == null && r.seeing == null && r.transp == null)) return c ? Object.assign(c, { cached: true }) : null;   // nothing came back: the saved copy, if any
  try { if (storage) storage.setItem(key, JSON.stringify({ at: now, rows })); } catch (e) { /* full or blocked */ }
  return Object.assign(rows, { at: now, cached: false });
}

/**
 * Build 176: the rest of the world, from Open-Meteo (open-meteo.com, free for non-commercial use, CC BY 4.0), used where
 * Environment Canada's models have nothing. One request a night instead of about 115: cloud (total, and low / middle /
 * high), temperature, dew point and wind, and the relative humidity at 500 and 700 hPa (about 5.5 and 3 km up), from
 * Open-Meteo's best model for the spot.
 *
 * Open-Meteo has no seeing or transparency forecast, so on Dec 8, 2026 candidates were checked against Environment
 * Canada's own forecasts at the same points and hours across North America (cloud under 60%):
 * - Seeing from the jet-stream wind (200 hPa): no relation at all (correlation -0.03 over 59 points; scoring worse than
 *   saying "poor" everywhere). Dropped: outside Environment Canada's area there is no seeing figure.
 * - Clear air from haze (CAMS aerosol optical depth): no relation either (-0.08). Dropped.
 * - Clear air from humidity aloft: fitted on 24 points (Dec 9, 05 UTC), then checked on 48 others (Dec 10, 04 UTC, a
 *   different grid): correlation -0.76; within one step of Environment Canada in 45 of 48, mean gap 0.56 steps
 *   (saying "good" everywhere: 0.96). Environment Canada's transparency is largely a water-vapour forecast, which fits.
 *   Mix = 0.8 x humidity at 500 hPa + 0.2 x at 700 hPa: under 10% excellent, 30 good, 45 average, 65 poor, more very bad.
 *   Only checked in North America in December; elsewhere it is unverified.
 * Clear air is 0 (cloudy) at 75% cloud or more, as Environment Canada's is under cloud.
 */
export const OM_URL = 'https://api.open-meteo.com/v1/forecast';
export const OM_ATTRIB = 'Weather data by Open-Meteo.com', OM_LICENCE = 'https://open-meteo.com/en/licence';
export const humidTransp = (rh500, rh700) => { if (rh500 == null || rh700 == null) return null; const m = 0.8 * rh500 + 0.2 * rh700; return m < 10 ? 5 : m < 30 ? 4 : m < 45 ? 3 : m < 65 ? 2 : 1; };
export async function worldForecast(lat, lon, hours, { fetchFn = fetch, storage = (typeof localStorage !== 'undefined' ? localStorage : null),
  online = (typeof navigator === 'undefined' || navigator.onLine !== false), now = Date.now() } = {}) {
  if (!hours.length || lat == null || lon == null) return null;
  const c = savedForecast(lat, lon, hours, { storage, now, pre: 'fcw' }), tag = (x, cached) => Object.assign(x, { cached, world: true });
  if (c && now - c.at < FRESH_MS && online) return tag(c, false);
  if (!online) return c ? tag(c, true) : null;
  const q = `latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&timezone=GMT&start_hour=${hourISO(hours[0]).slice(0, 16)}&end_hour=${hourISO(hours[hours.length - 1]).slice(0, 16)}`;
  let w = null;
  try { const r = await fetchFn(`${OM_URL}?${q}&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,dew_point_2m,wind_speed_10m,relative_humidity_500hPa,relative_humidity_700hPa`); w = r.ok ? await r.json() : null; } catch (e) { w = null; }
  if (!w || !w.hourly || !w.hourly.time) return c ? tag(c, true) : null;
  const ix = new Map(w.hourly.time.map((t, i) => [t.slice(0, 13), i])), num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
  const rows = hours.map((t) => {
    const i = ix.get(hourISO(t).slice(0, 13)), g = (n) => (i == null || !w.hourly[n] ? null : num(w.hourly[n][i]));
    const cloud = g('cloud_cover'), rh5 = g('relative_humidity_500hPa'), rh7 = g('relative_humidity_700hPa');
    return { t, cloud, cloudSplit: false, cl: null, layers: { low: g('cloud_cover_low'), mid: g('cloud_cover_mid'), high: g('cloud_cover_high') },
      seeing: null, transp: cloud != null && cloud >= 75 ? 0 : humidTransp(rh5, rh7), rh: rh5 != null && rh7 != null ? 0.8 * rh5 + 0.2 * rh7 : null,
      temp: g('temperature_2m'), dew: g('dew_point_2m'), wind: g('wind_speed_10m') };
  });
  if (rows.every((r) => r.cloud == null)) return c ? tag(c, true) : null;
  try { if (storage) storage.setItem(fcKeyOf(lat, lon, hours, 'fcw'), JSON.stringify({ at: now, rows })); } catch (e) { /* full or blocked */ }
  return Object.assign(rows, { at: now, cached: false, world: true });
}

/** Whole hours from `from` to `to` (inclusive of the first). */
export function hoursBetween(from, to) {
  const out = []; let t = Math.ceil(from.getTime() / 3600000) * 3600000;
  for (; t <= to.getTime() && out.length < 16; t += 3600000) out.push(new Date(t));
  return out;
}

/**
 * Apple Weather hours from the iPhone app's SkyWeather plug-in, or null (web app, no WeatherKit, offline, refused).
 * Rows: { t, temp °C, dew °C, hum %, cloud %, low/mid/high % (iOS 18+), wind and gust km/h, vis km, pop % }.
 * Cached like the Environment Canada forecast (90 minutes per place and night), so a night costs a call or two.
 */
export async function appleHourly(plugin, lat, lon, from, to, { storage = (typeof localStorage !== 'undefined' ? localStorage : null) } = {}) {
  if (!plugin || !plugin.hourly || lat == null || lon == null) return null;
  const key = `wk:${lat.toFixed(2)},${lon.toFixed(2)}:${hourISO(from)}:${hourISO(to)}`;
  try { const c = storage && JSON.parse(storage.getItem(key) || 'null'); if (c && Date.now() - c.at < 90 * 60000) return { ...c.v, hours: c.v.hours.map((h) => ({ ...h, t: new Date(h.t) })) }; } catch (e) { /* ignore */ }
  try {
    const r = await plugin.hourly({ lat, lon, from: +from, to: +to });
    if (!r || !Array.isArray(r.hours) || !r.hours.length) return null;
    const v = { hours: r.hours.map((h) => ({ ...h, t: new Date(h.t) })), attribution: r.attribution || null };
    try { if (storage) storage.setItem(key, JSON.stringify({ at: Date.now(), v })); } catch (e) { /* full or blocked */ }
    return v;
  } catch (e) { return null; }
}

/**
 * Put Apple's hours beside Environment Canada's: same hour → extra fields on the row (`ap`). Apple's total cloud is
 * one more opinion in the blend (Build 158; `cloudSrc` 'both'), or the only one where Environment Canada has none
 * (outside its area; 'apple'). Without Environment Canada rows, Apple's hours become the rows (no seeing or
 * transparency then).
 */
export function mergeApple(rows, apple, hours) {
  if (!apple || !apple.hours) return rows;
  const byHour = new Map(apple.hours.map((h) => [Math.round(h.t / 3600000), h]));
  const base = rows || hours.map((t) => ({ t, cloud: null, seeing: null, transp: null }));
  const out = base.map((r) => { const h = byHour.get(Math.round(r.t / 3600000)); if (!h) return r;
    if (r.cloud == null || h.cloud == null) return { ...r, cloud: r.cloud != null ? r.cloud : h.cloud ?? null, cloudSrc: r.cloud != null ? (rows && rows.world ? 'om' : 'eccc') : 'apple', ap: h };
    const cl = { ...(r.cl || (rows && rows.world ? { om: r.cloud } : { pt: r.cloud })), apple: h.cloud }, b = blendCloud({ ...cl, pt: cl.pt ?? cl.om });
    return { ...r, cloud: b.cloud, cloudSplit: b.split, cl, cloudSrc: 'both', ap: h }; });
  return out.some((r) => r.cloud != null || r.ap) ? (rows && rows.world ? Object.assign(out, { world: true }) : out) : rows;
}

/** Temperature, dew point, wind (km/h) and gust for a row: Environment Canada's, or Apple Weather's where it has none. */
export const comfort = (r) => {
  const ap = r.ap || {};
  const temp = r.temp != null ? r.temp : ap.temp ?? null, dew = r.dew != null ? r.dew : ap.dew ?? null;
  const wind = r.wind != null ? r.wind : ap.wind ?? null, gust = ap.gust ?? null;
  return { temp, dew, wind, gust, gap: temp != null && dew != null ? Math.max(0, temp - dew) : null, feels: feelsLike(temp, wind) };
};
/** Environment Canada's wind chill (°C), for 10 °C or colder with wind of 5 km/h or more; otherwise the air temperature. */
export function feelsLike(T, V) {
  if (T == null) return null;
  if (V == null || T > 10 || V < 5) return T;
  const v = V ** 0.16; return 13.12 + 0.6215 * T - 11.37 * v + 0.3965 * T * v;
}
/** How cold it feels, in words, using Environment Canada's wind-chill bands. */
export function coldWord(f) {
  if (f == null || f > 5) return null;
  return f <= -40 ? 'dangerously cold: exposed skin freezes in minutes' : f <= -28 ? 'severely cold: exposed skin can freeze in 10 to 30 minutes' : f <= -10 ? 'very cold' : f <= 0 ? 'cold' : 'chilly';
}

const median = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

/** Steady-air word from the forecast's seeing index (1–2 poor, 3 average, 4–5 good). */
export const seeingWord = (i) => (i == null || i === 0 ? null : i <= 2 ? 'poor' : i === 3 ? 'average' : 'good');
/**
 * How much haze takes off the naked-eye limit, by transparency index. ECCC's page gives about 6.5–7.2 for very dry
 * skies against 5.5–6.5 for humid ones: roughly a magnitude across the scale. Our light-pollution map is an average
 * night, so "medium" counts as no change.
 */
export const transpAdj = (i) => (i == null || i === 0 ? 0 : [0, -0.8, -0.4, 0, 0.15, 0.3][i]);

/**
 * The night in plain words.
 * rows: hourlyForecast rows. moonUp(t) → { up, frac }. nelm: the sky's moonless naked-eye limit (map or check).
 * Returns { kind: 'clear'|'partly'|'cloudy', from, to, seeing, transp, text, best: [..], hints: [..] }.
 */
export function outlook(rows, { moonUp, nelm, fromCheck = false, restOfNight = false, levelOf = null } = {}) {
  const ok = rows.filter((r) => r.cloud != null);
  if (!ok.length) return null;
  const clear = (r) => r.cloud < 35 && !r.cloudSplit;                       // an hour the forecasts dispute is not a clear hour (Build 158)
  // Longest run of clear hours.
  let best = null, cur = null;
  for (const r of ok) { if (clear(r)) { cur = cur ? { ...cur, to: r.t, n: cur.n + 1 } : { from: r.t, to: r.t, n: 1 }; if (!best || cur.n > best.n) best = cur; } else cur = null; }
  const nClear = ok.filter(clear).length;
  if (!best || best.n < 2 && nClear < 2) {
    const someGaps = ok.some((r) => r.cloud < 60);
    const split = ok.some((r) => r.cloudSplit);
    return { kind: 'cloudy', text: someGaps ? `Mostly cloudy, with only short breaks in the forecast${split ? ' (the forecasts disagree about when)' : ''}.` : 'Clouded out: the forecast has cloud all night.', best: [], hints: ['Cloud forecasts are least sure about thin high cloud and the exact timing of clearing; it can be worth a look outside.'] };
  }
  const win = ok.filter((r) => r.t >= best.from && r.t <= best.to);
  const pos = (x) => (x > 0 ? x : null);                                     // 0 means "cloudy here", not a rating
  const see = median(win.map((r) => pos(r.seeing))), tr = median(win.map((r) => pos(r.transp)));
  const moonHours = win.filter((r) => { const m = moonUp(r.t); return m.up && m.frac > 0.4; }).length;
  const brightMoon = moonHours >= win.length / 2;
  const effNelm = nelm + (fromCheck ? 0 : transpAdj(tr));
  const out = [];
  if (seeingWord(see) === 'good') out.push('planets and close doubles at high power');
  if (!brightMoon && effNelm >= 5.3 && (tr == null || tr >= 3)) out.push('galaxies and nebulae');
  if (!out.length || brightMoon || effNelm < 4.8) out.push(brightMoon ? 'the Moon, planets, doubles and bright clusters' : 'planets, doubles, clusters and the brighter showpieces');
  const kind = best.n >= Math.max(2, ok.length * 0.75) ? 'clear' : 'partly';
  const hhmm = (t) => t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  // Build 294: hour labels as on the tiles ("5 AM–6 AM" is the 5 and 6 AM tiles), never past the last tile.
  const hr = (t) => t.toLocaleTimeString([], { hour: 'numeric' });
  const span = (a, b) => (a.getTime() === b.getTime() ? `around ${hr(a)}` : `${hr(a)}–${hr(b)}`);
  // Build 294: the best hours by the same score as the tiles' faces (levelOf: 0 great … 3 clouded out). When they fall
  // outside the clear run and score better than it, the summary leads with them, so words and tiles agree.
  let peak = null;
  if (levelOf) {
    const lv = ok.map((r) => ({ r, l: levelOf(r) })), minL = Math.min(...lv.map((x) => x.l));
    if (minL < 3) { let c = null; for (const x of lv) { if (x.l === minL) { c = c ? { ...c, to: x.r.t, n: c.n + 1 } : { from: x.r.t, to: x.r.t, n: 1, lvl: minL }; if (!peak || c.n > peak.n) peak = c; } else c = null; } }
    const wl = win.map((r) => levelOf(r)).sort((a, b) => a - b), winL = wl.length ? wl[Math.floor((wl.length - 1) / 2)] : 3;
    if (peak && !(peak.lvl < winL && (peak.to < best.from || peak.from > best.to))) peak = null;
  }
  const LV = ['great', 'good', 'so-so'];
  const window = kind === 'clear' && best.n === ok.length ? (restOfNight ? 'Clear for the rest of the night' : 'Clear all night')
    : `${peak ? `Best ${span(peak.from, peak.to)} (${LV[peak.lvl]}). ` : ''}Clear ${span(best.from, best.to)}`;
  const bits = [];
  if (see != null && see > 0) bits.push(`${SCALE[see]} steadiness (seeing)`);
  if (tr != null && tr > 0) bits.push(`${SCALE[tr] === 'average' ? 'medium' : SCALE[tr]} transparency`);
  if (brightMoon) bits.push('a bright Moon up');
  const hints = [];
  // Apple Weather extras (iPhone app): dew, wind, thin high cloud.
  const ap = win.map((r) => r.ap).filter(Boolean), extra = { warn: [] };
  // Dew and cold: Environment Canada's temperature and dew point (or Apple Weather's in the iPhone app).
  const cf = win.map((r) => ({ r, c: comfort(r) }));
  const dewHour = cf.find((x) => x.c.gap != null && x.c.gap <= 2.5);
  if (dewHour) {
    const frost = dewHour.c.temp <= 0.5;
    extra.dew = { from: dewHour.r.t, frost };
    extra.warn.push(`${frost ? 'Frost' : 'Dew'} likely from about ${hhmm(dewHour.r.t)}: if you step away for more than about 20 minutes, cover the scope and the eyepieces.`);
    hints.push(`${frost ? 'Frost' : 'Dew'} forecast: the air is within ${dewHour.c.gap.toFixed(0)}° of its dew point by ${hhmm(dewHour.r.t)}. On a clear night a telescope cools below the air, so the finder, the eyepieces and the small mirror fog first. If you step away for more than about 20 minutes, cover the scope and the eyepieces. On a wet night a dew shield (a tube of foam or card sticking out past the end) slows it down, and a hair dryer on low clears fogged glass.`);
  }
  const coldest = cf.filter((x) => x.c.feels != null).sort((a, b) => a.c.feels - b.c.feels)[0];
  if (coldest) {
    const f = coldest.c.feels, T = coldest.c.temp;
    extra.cold = { feels: f, temp: T, at: coldest.r.t, dressFor: Math.round(f - 10) };
    const w = coldWord(f);
    if (f <= 5) extra.warn.push(`${w ? w[0].toUpperCase() + w.slice(1) : 'Cold'}: down to ${Math.round(T)}°C${Math.round(f) < Math.round(T) ? `, feeling like ${Math.round(f)}°C in the wind` : ''} by ${hhmm(coldest.r.t)}. Dress for about ${Math.round(f - 10)}°C: you stand still at a telescope.`);
  }
  if (ap.length) {
    const gust = Math.max(...ap.map((h) => Math.max(h.gust || 0, h.wind || 0)));
    if (gust >= 25) {
      extra.wind = Math.round(gust);
      extra.warn.push(`Gusts to ${Math.round(gust)} km/h: the view will shake at high power.`);
      hints.push(`Gusty (up to ${Math.round(gust)} km/h): a light telescope shakes at high power. Use low power, set up in the lee of the house or the car, and lower the scope a little so the tube catches less wind.`);
    }
    const highs = ap.map((h) => h.high).filter((x) => x != null);
    const hi = median(highs);
    if (hi != null && hi >= 40) {
      extra.highCloud = Math.round(hi);
      extra.warn.push('Possible thin high cloud: faint galaxies may fade.');
      hints.push('Thin high cloud in Apple\'s forecast: it can look clear to the eye but dims faint galaxies and nebulae and puts haloes round bright stars. Good for the Moon, planets, doubles and bright clusters.');
    }
  }
  if (tr != null && tr <= 2) hints.push('Hazy air dims faint things before it bothers bright ones: a night for clusters, doubles and planets.');
  if (seeingWord(see) === 'poor') hints.push('Unsteady air (poor seeing) blurs planets at high power. Stay at medium power, or wait: the air often settles later in the night.');
  if (seeingWord(see) === 'good' && tr != null && tr <= 3) hints.push('Steady air (good seeing) often comes with a little haze — the same calm, moist air. Good news for planets and doubles.');
  hints.push('Transparency is how clear the air is, which matters for faint galaxies and nebulae. Seeing is how steady it is, which matters for detail on planets and close doubles. The two rarely peak together: crisp nights after a cold front are often unsteady, and calm, slightly hazy nights are often the steadiest.');
  return { kind, from: best.from, to: new Date(best.to.getTime() + 3600000), last: best.to, peak: peak ? { from: peak.from, last: peak.to, to: new Date(peak.to.getTime() + 3600000), n: peak.n, lvl: peak.lvl } : null, seeing: see, transp: tr, brightMoon, effNelm, extra,
    text: `${window}${bits.length ? ', with ' + bits.join(', ') : ''}.`, best: out, hints };
}
