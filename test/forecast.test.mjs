import assert from 'node:assert/strict';
import { hourlyForecast, worldForecast, humidTransp, ecccMayCover, hoursBetween, outlook, seeingWord, transpAdj } from '../docs/js/forecast.js';
const ok = (name, f) => Promise.resolve(f()).then(() => console.log('ok  ', name));
const H = (h) => new Date(Date.UTC(2026, 11, 1, h));
const rows = (spec) => spec.map(([h, cloud, seeing, transp]) => ({ t: H(h), cloud, seeing, transp }));
const noMoon = () => ({ up: false, frac: 0 }), fullMoon = () => ({ up: true, frac: 0.98 });

await ok('scales: seeing words and haze adjustment', () => {
  assert.equal(seeingWord(2), 'poor'); assert.equal(seeingWord(3), 'average'); assert.equal(seeingWord(5), 'good'); assert.equal(seeingWord(0), null);
  assert.ok(transpAdj(1) < transpAdj(3) && transpAdj(3) === 0 && transpAdj(5) > 0);
});
await ok('clouded out', () => { const o = outlook(rows([[23, 95, 0, 0], [24, 90, 0, 0], [25, 100, 0, 0]]), { moonUp: noMoon, nelm: 6 }); assert.equal(o.kind, 'cloudy'); });
await ok('clear, dark, steady: everything', () => {
  const o = outlook(rows([[23, 5, 4, 4], [24, 0, 4, 4], [25, 10, 5, 4], [26, 0, 4, 5]]), { moonUp: noMoon, nelm: 6.3 });
  assert.equal(o.kind, 'clear'); assert.ok(o.best.some((b) => /galaxies/.test(b))); assert.ok(o.best.some((b) => /planets/.test(b)));
});
await ok('clearing later, bright Moon: no galaxies, start at the clear spell', () => {
  const o = outlook(rows([[23, 90, 0, 0], [24, 80, 0, 0], [25, 10, 3, 3], [26, 5, 3, 3], [27, 0, 3, 3]]), { moonUp: fullMoon, nelm: 6.3 });
  assert.equal(o.kind, 'partly'); assert.equal(o.from.getTime(), H(25).getTime()); assert.ok(!o.best.some((b) => /galaxies/.test(b)));
});
await ok('city sky with haze: no galaxies', () => {
  const o = outlook(rows([[23, 0, 3, 2], [24, 0, 3, 2], [25, 0, 3, 2]]), { moonUp: noMoon, nelm: 5.0 }); assert.ok(!o.best.some((b) => /galaxies/.test(b)));
});
await ok('fetching: HRDPS first, RDPS cloud when HRDPS has no value, nulls survive', async () => {
  const seen = [];
  const fake = async (url) => { seen.push(url); const L = /layers=([^&]+)/.exec(url)[1];
    const v = { 'HRDPS.CONTINENTAL_NT': null, RDPS_10km_TotalCloudCover: 20, RDPS_10km_SeeingIndex: 3, RDPS_10km_SkyTransparencyIndex: 4, 'HRDPS.CONTINENTAL_TT': null, RDPS_10km_AirTemp_2m: -12, 'HRDPS.CONTINENTAL_TD': -13, 'HRDPS.CONTINENTAL_WSPD': 5 }[L];
    return { ok: true, json: async () => ({ features: v == null ? [] : [{ properties: { value: v } }] }) }; };
  const r = await hourlyForecast(43.5, -80.2, hoursBetween(H(23), H(25)), { fetchFn: fake, storage: null });
  assert.equal(r.length, 3); assert.equal(r[0].cloud, 20); assert.equal(r[0].seeing, 3); assert.equal(r[0].transp, 4);
  assert.equal(r[0].temp, -12); assert.equal(r[0].dew, -13); assert.equal(r[0].wind, 18);   // RDPS temperature when HRDPS has none; wind m/s → km/h
  assert.ok(seen.some((u) => u.includes('HRDPS.CONTINENTAL_NT')) && seen.some((u) => u.includes('RDPS_10km_TotalCloudCover')));
  const none = await hourlyForecast(43.5, -80.2, hoursBetween(H(23), H(24)), { fetchFn: async () => { throw new Error('offline'); }, storage: null });
  assert.equal(none, null);
});

// Build 175: Environment Canada beyond North America, decided by the server
await ok('outside the model area: one request, nothing returned, remembered for a day', async () => {
  const mem = new Map(), storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  let n = 0; const empty = async () => { n++; return { ok: true, json: async () => ({ features: [] }) }; };
  const hrs = hoursBetween(H(23), H(25)), t0 = H(20).getTime();
  assert.equal(await hourlyForecast(19.6, -156, hrs, { fetchFn: empty, storage, now: t0 }), null); assert.equal(n, 1);
  assert.equal(await hourlyForecast(19.6, -156, hrs, { fetchFn: empty, storage, now: t0 + 3600000 }), null); assert.equal(n, 1);   // remembered
  let k = 0; const bare = async () => { k++; return { ok: true, json: async () => ({}) }; };   // what GeoMet actually sends for Hawaii
  assert.equal(await hourlyForecast(19.6, -155.9, hrs, { fetchFn: bare, storage, now: t0 }), null); assert.equal(k, 1);
  let m = 0; const dead = async () => { m++; throw new Error('offline'); };
  assert.equal(await hourlyForecast(51.5, -0.1, hrs, { fetchFn: dead, storage, now: t0 }), null); assert.ok(m > 1);   // a failed request is not "outside"
  assert.ok(ecccMayCover(4.6, -74.1) && ecccMayCover(59.9, 10.7) && ecccMayCover(82.5, -62.3));   // Bogotá, Oslo, Alert
  assert.ok(!ecccMayCover(-12, -77) && !ecccMayCover(35.7, 139.7));                                  // Lima, Tokyo
});

// Build 176: Open-Meteo for the rest of the world
await ok('world forecast: cloud, clear air from humidity aloft, no seeing; one request; saved', async () => {
  assert.equal(humidTransp(5, 5), 5); assert.equal(humidTransp(40, 40), 3); assert.equal(humidTransp(90, 90), 1); assert.equal(humidTransp(null, 5), null);
  const hrs = hoursBetween(H(12), H(14)), times = hrs.map((t) => t.toISOString().slice(0, 16));
  const urls = [], mem = new Map(), storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const fake = async (u) => { urls.push(u); return { ok: true, json: async () => ({ hourly: { time: times, cloud_cover: [10, 30, 90], cloud_cover_low: [0, 0, 80],
    cloud_cover_mid: [5, 10, 40], cloud_cover_high: [10, 30, 60], temperature_2m: [8, 7, 6], dew_point_2m: [2, 3, 5], wind_speed_10m: [12, 10, 8],
    relative_humidity_500hPa: [5, 50, 90], relative_humidity_700hPa: [5, 50, 90] } }) }; };
  const r = await worldForecast(35.7, 139.7, hrs, { fetchFn: fake, storage, now: H(10).getTime() });
  assert.equal(urls.length, 1); assert.ok(urls[0].includes('start_hour=2026-12-01T12:00') && urls[0].includes('end_hour=2026-12-01T14:00'));
  assert.ok(r.world); assert.deepEqual(r.map((x) => x.cloud), [10, 30, 90]);
  assert.deepEqual(r.map((x) => x.seeing), [null, null, null]); assert.deepEqual(r.map((x) => x.transp), [5, 2, 0]);   // 0 under cloud
  assert.equal(r[0].layers.high, 10); assert.equal(r[0].temp, 8); assert.equal(r[0].wind, 12);
  const again = await worldForecast(35.7, 139.7, hrs, { fetchFn: async () => { throw new Error('no'); }, storage, now: H(10).getTime() + 1800000 });
  assert.ok(again.world && !again.cached && again[1].cloud === 30);   // saved copy, no request
  const m = mergeApple(r, { hours: [{ t: H(12), cloud: 50 }] }, hrs);
  assert.ok(m.world); assert.equal(m[0].cloud, 30); assert.equal(m[0].cl.om, 10);   // averaged with Apple, Open-Meteo named
  assert.equal(await worldForecast(35.7, 139.7, hrs, { fetchFn: async () => ({ ok: false }), storage: null }), null);
});

// Build 119: saved copies and no data connection
await ok('no connection: a saved forecast under 12 hours old is used and marked cached; older is dropped', async () => {
  const mem = new Map(), storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const good = async (url) => ({ ok: true, json: async () => ({ features: [{ properties: { value: /Seeing|Transparency/.test(url) ? 3 : 10 } }] }) });
  const dead = async () => { throw new Error('offline'); };
  const hrs = hoursBetween(H(23), H(26)), t0 = Date.now();
  const f = await hourlyForecast(43.5, -80.2, hrs, { fetchFn: good, storage, now: t0 });
  assert.equal(f.cached, false); assert.equal(f.at, t0);
  let n = 0; const count = async (u) => { n++; return good(u); };
  const fresh = await hourlyForecast(43.5, -80.2, hrs, { fetchFn: count, storage, now: t0 + 30 * 60000 });
  assert.equal(n, 0); assert.equal(fresh.cached, false);                                     // under 90 min: no fetch
  const off = await hourlyForecast(43.5, -80.2, hrs, { fetchFn: dead, storage, online: false, now: t0 + 5 * 3600000 });
  assert.equal(off.cached, true); assert.equal(off.at, t0); assert.equal(off.length, hrs.length);     // phone says offline: saved copy
  const failed = await hourlyForecast(43.5, -80.2, hrs, { fetchFn: dead, storage, now: t0 + 3 * 3600000 });
  assert.equal(failed.cached, true);                                                           // every request failed: saved copy
  const later = await hourlyForecast(43.5, -80.2, hrs.slice(1), { fetchFn: dead, storage, online: false, now: t0 + 3600000 });
  assert.equal(later.length, hrs.length - 1);                                                              // later in the night: same copy, fewer hours
  assert.equal(await hourlyForecast(43.5, -80.2, hrs, { fetchFn: dead, storage, online: false, now: t0 + 13 * 3600000 }), null);   // over 12 h
});

// Build 111: Apple Weather extras (iPhone app)
import { mergeApple } from '../docs/js/forecast.js';
await ok('Apple Weather: merged by hour, fills missing cloud, warns of dew, gusts and high cloud', () => {
  const base = rows([[23, null, 3, 3], [24, 5, 3, 3], [25, 0, 3, 3]]);
  const ap = { hours: [23, 24, 25].map((h, i) => ({ t: H(h), temp: 4 - i * 2, dew: 1, cloud: 10, wind: 10, gust: i === 2 ? 32 : 15, high: 50 })) };
  const m = mergeApple(base, ap, base.map((r) => r.t));
  assert.equal(m[0].cloud, 10); assert.equal(m[0].cloudSrc, 'apple'); assert.equal(m[1].cloud, 7.5); assert.equal(m[1].cloudSrc, 'both');   // Build 158: Apple's cloud is averaged in
  const o = outlook(m, { moonUp: noMoon, nelm: 6 });
  assert.equal(o.kind, 'clear'); assert.equal(o.extra.wind, 32); assert.ok(o.extra.dew && o.extra.dew.from.getTime() === H(24).getTime());
  assert.equal(o.extra.highCloud, 50); assert.equal(o.extra.warn.length, 4);   // dew, cold (3.7 °C, feels lower), gusts, high cloud
});
await ok('Apple Weather alone (outside Canada): rows from Apple, no seeing', () => {
  const hrs = [H(23), H(24), H(25)];
  const m = mergeApple(null, { hours: hrs.map((t) => ({ t, temp: 10, dew: 2, cloud: 20, wind: 5 })) }, hrs);
  const o = outlook(m, { moonUp: noMoon, nelm: 6 });
  assert.equal(o.kind, 'clear'); assert.equal(o.seeing, null); assert.equal(o.extra.warn.length, 0);
});

import { feelsLike, coldWord, comfort } from '../docs/js/forecast.js';
await ok('cold: Environment Canada wind chill, warnings and dressing advice', () => {
  assert.equal(Math.round(feelsLike(-20, 30)), -33); assert.equal(feelsLike(-5, 3), -5); assert.equal(feelsLike(15, 30), 15);
  assert.match(coldWord(-30), /freeze/); assert.equal(coldWord(8), null);
  const R = [23, 24, 25].map((h, i) => ({ t: H(h), cloud: 5, seeing: 3, transp: 3, temp: -15 - i, dew: -25, wind: 20 }));
  const o = outlook(R, { moonUp: noMoon, nelm: 6 });
  assert.equal(o.extra.cold.temp, -17); assert.ok(o.extra.cold.feels < -25); assert.equal(o.extra.cold.dressFor, Math.round(o.extra.cold.feels - 10));
  assert.ok(o.extra.warn.some((w) => /Dress for about -3\d°C/.test(w)), o.extra.warn.join(' / '));
  assert.ok(!o.extra.dew);                                           // 8–10° above the dew point: dry
  assert.equal(comfort({ ap: { temp: 2, dew: 1, wind: 4 } }).gap, 1);   // Apple Weather fills in
});

// Build 158: cloud is a blend of opinions, so one clear square in a broken deck no longer reads as a great hour
import { blendCloud } from '../docs/js/forecast.js';
await ok('cloud blend: mean of the opinions, area in place of the single square, split when 50 points apart', () => {
  assert.deepEqual(blendCloud({ pt: 5 }), { cloud: 5, split: false, n: 1 });
  assert.equal(blendCloud({ pt: 5, area: 81, reg: 88 }).cloud, 84.5); assert.equal(blendCloud({ pt: 5, area: 81, reg: 88 }).split, false);
  assert.equal(blendCloud({ pt: 0, area: 0, reg: 90 }).cloud, 45); assert.equal(blendCloud({ pt: 0, area: 0, reg: 90 }).split, true);
  assert.equal(blendCloud({ pt: 10, reg: 20, apple: 90 }).cloud, 40); assert.equal(blendCloud({}).cloud, null);
});
await ok('a clear square in a broken deck (Guelph, Nov 30): the squares around and the regional model overrule it', async () => {
  const seen = [];
  // Hour 0: 5% over the spot, 100% all round, 88% regional. Hour 1: 99% over the spot (no look around needed), 91% regional.
  const fake = async (url) => { seen.push(url); const L = /layers=([^&]+)/.exec(url)[1], hr = /time=[^&]*T(\d\d)/.exec(url)[1] === '23' ? 0 : 1;
    const bb = /bbox=([-\d.]+),([-\d.]+)/.exec(url), centre = Math.abs(+bb[1] + 0.05 - 43.55) < 1e-6 && Math.abs(+bb[2] + 0.05 + 80.27) < 1e-6;
    const v = L === 'HRDPS.CONTINENTAL_NT' ? (hr === 0 ? (centre ? 5 : 100) : 99) : L === 'RDPS_10km_TotalCloudCover' ? (hr === 0 ? 88 : 91) : /Seeing|Transparency/.test(L) ? 3 : 1;
    return { ok: true, json: async () => ({ features: [{ properties: { value: v } }] }) }; };
  const r = await hourlyForecast(43.55, -80.27, hoursBetween(H(23), H(24)), { fetchFn: fake, storage: null });
  assert.equal(r[0].cl.pt, 5); assert.equal(r[0].cl.area, 81); assert.equal(r[0].cloud, 84.5); assert.equal(r[0].cloudSplit, false);
  assert.equal(r[1].cl.area, null); assert.equal(r[1].cloud, 95);
  assert.equal(seen.filter((u) => u.includes('HRDPS.CONTINENTAL_NT')).length, 2 + 4);          // four more squares, only for the hour that looked clear
  const o = outlook(r, { moonUp: noMoon, nelm: 6 }); assert.equal(o.kind, 'cloudy');
});
await ok('models disagree: a clear high-resolution model against a cloudy regional one is flagged, not called clear', async () => {
  const fake = async (url) => { const L = /layers=([^&]+)/.exec(url)[1];
    return { ok: true, json: async () => ({ features: [{ properties: { value: L === 'HRDPS.CONTINENTAL_NT' ? 0 : L === 'RDPS_10km_TotalCloudCover' ? 90 : 3 } }] }) }; };
  const r = await hourlyForecast(43.55, -80.27, hoursBetween(H(23), H(25)), { fetchFn: fake, storage: null });
  assert.equal(r[0].cloud, 45); assert.equal(r[0].cloudSplit, true);
  const o = outlook(r, { moonUp: noMoon, nelm: 6 }); assert.equal(o.kind, 'cloudy'); assert.match(o.text, /disagree/);
});

// Build 171: the saved copy is offered straight away, up to 12 hours old
import { savedForecast } from '../docs/js/forecast.js';
await ok('saved forecast: returned up to 12 hours old, cut to the hours asked for, null after', async () => {
  const mem = new Map(), storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const fake = async () => ({ ok: true, json: async () => ({ features: [{ properties: { value: 10 } }] }) });
  const hrs = hoursBetween(H(23), H(27)), t0 = Date.now();
  await hourlyForecast(43.55, -80.27, hrs, { fetchFn: fake, storage, now: t0 });
  const later = savedForecast(43.55, -80.27, hrs.slice(2), { storage, now: t0 + 3 * 3600e3 });
  assert.equal(later.length, hrs.length - 2); assert.equal(later.at, t0);
  assert.equal(savedForecast(43.55, -80.27, hrs, { storage, now: t0 + 13 * 3600e3 }), null);
  assert.equal(savedForecast(43.56, -80.27, hrs, { storage, now: t0 }), null);
});
