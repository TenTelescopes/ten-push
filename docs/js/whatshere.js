// Build 277 (asked for: "a what is here button in observe mode … at least 3000 responses to 'What's here?' button
// presses. Funny little stories are good. Famous things and people are good. … Every region of space should have a
// response. Planets should be tracked. Phases of the moon should be tracked and give interesting features for that
// day. The galilean moons should also be tracked … Make sure you use my voice.")
//
// One press, one note about wherever the phone points. Candidates come from layers, nearest and liveliest first:
//   the Sun (a warning, nothing else) › the Moon (today's age, craters on tonight's sunrise or sunset line) › planets
//   (phase, distance, Saturn's ring tilt; Jupiter's four big moons: tonight's line-up and any transit, shadow,
//   eclipse or hiding in the next few hours) › catalogue objects and bright stars in or near the view › asterisms ›
//   historic spots (supernovae, discoveries, deep fields) › the kind of sky (Milky Way plane, dust lane, galactic
//   heart or pole, ecliptic, equator, circumpolar, low down, under your feet) › the constellation › little stories.
// Things a few degrees off are offered with a direction: "About a fist up and to the left is…".
// Each note has an id; notes already seen are skipped (kept on the phone) until every one nearby has been read.
// The texts are in data/here-*.js, loaded on the first press. Everything is worked out on the phone: no internet.

import * as A from '../vendor/astronomy.mjs';
import { altAzToJ2000, constellationAt } from './locate.js';
import { CON_FULL } from '../data/bounds.js';
import { activeShowers } from './transients.js';
import { DIST, ROUGH, ANCHORS, SHOWER_FROM, ALGOL } from '../data/here/tonight.js';

const D = Math.PI / 180, AU_KM = 149597870.7, RJ = 71492, C_AU_DAY = 173.1446327;
let DATA = null;
export async function loadHere() {
  if (DATA) return DATA;
  const [s, o, m] = await Promise.all([import('../data/here-sky.js'), import('../data/here-obj.js'), import('../data/here-move.js')]);
  DATA = { ...s, ...o, ...m };
  return DATA;
}
/** How many notes there are in all (the request was for at least 3000). */
export function countNotes(d = DATA) {
  const n = (x) => (Array.isArray(x) ? x.length : Object.values(x).reduce((a, v) => a + (Array.isArray(v) ? v.length : v.t ? v.t.length : 0), 0));
  return n(d.CON) + n(d.ZONE) + n(d.STORY) + d.PT.reduce((a, p) => a + p.t.length, 0) + n(d.OBJ) + d.STAR.reduce((a, s) => a + s.t.length, 0) + n(d.AST)
    + d.MOON_DAY.reduce((a, v) => a + v.length, 0) + d.MOON_FEAT.reduce((a, f) => a + f.t.length, 0) + n(d.MOON) + n(d.PLANET) + n(d.GAL) + d.SUN.length;
}

// ---- geometry
const vec = (ra, dec) => [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sep = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / D;
let GAL = null;
/** Galactic longitude and latitude (degrees) of a J2000 direction. */
export function galactic(ra, dec) {
  if (!GAL) GAL = A.Rotation_EQJ_GAL().rot;
  const v = vec(ra, dec), g = [0, 1, 2].map((j) => GAL[0][j] * v[0] + GAL[1][j] * v[1] + GAL[2][j] * v[2]);
  return { l: (Math.atan2(g[1], g[0]) / D + 360) % 360, b: Math.asin(Math.max(-1, Math.min(1, g[2]))) / D };
}
/** Ecliptic latitude (degrees) of a J2000 direction (obliquity 23.44°). */
export function eclipticLat(ra, dec) { const v = vec(ra, dec), e = 23.4393 * D; return Math.asin(v[2] * Math.cos(e) - v[1] * Math.sin(e)) / D; }

/** "a little up and to the left" / "about two fists down and to the right" from (alt, az) to (alt2, az2). */
export function direction(alt, az, alt2, az2) {
  let dAz = ((az2 - az + 540) % 360) - 180;
  const x = dAz * Math.cos(((alt + alt2) / 2) * D), y = alt2 - alt, d = Math.hypot(x, y);
  if (d < 1.2) return { d, words: 'right here' };
  const a = (Math.atan2(y, x) / D + 360) % 360;
  const way = ['to the right', 'up and to the right', 'straight up', 'up and to the left', 'to the left', 'down and to the left', 'straight down', 'down and to the right'][Math.round(a / 45) % 8];
  const f = d / 10, how = d < 5 ? 'a little' : f < 1.4 ? 'about a fist' : f < 2.5 ? 'about two fists' : f < 3.5 ? 'about three fists' : `about ${Math.round(f)} fists`;
  return { d, words: `${how} ${way}` };
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- the Moon
/** Age in days, lit fraction, waxing, and colongitude (where the sunrise line sits on the Moon). */
export function moonState(date) {
  const ph = A.MoonPhase(date), ill = A.Illumination('Moon', date);
  // Colongitude from the phase angle (0 new, 90 first quarter, 180 full): first quarter puts sunrise on the central
  // meridian (colongitude 0). Libration moves it by a few degrees: fine for "on the line tonight".
  const colong = (ph + 270) % 360;
  return { phase: ph, age: (ph / 360) * 29.530589, lit: ill.phase_fraction, waxing: ph < 180, colong };
}
const wrap180 = (x) => ((x + 540) % 360) - 180;
/** Features within `win` degrees of longitude of tonight's terminator (sunrise line when waxing, sunset when waning). */
export function onTerminator(feats, ms, win = 9) {
  const line = ms.waxing ? wrap180(-ms.colong) : wrap180(180 - ms.colong);
  return feats.filter((f) => Math.abs(f.lon) < 88 && Math.abs(wrap180(f.lon - line)) <= win);
}

// ---- Jupiter's big four
const MOONS = ['Io', 'Europa', 'Ganymede', 'Callisto'];
/** Where each Galilean moon is, seen from Earth: east/north offsets in Jupiter radii, and in front / behind / shadowed. */
export function galileans(date) {
  const t0 = A.MakeTime(date), J = A.GeoVector('Jupiter', t0, true), dist = Math.hypot(J.x, J.y, J.z);
  const t = t0.AddDays(-dist / C_AU_DAY);                   // the moons as they were when the light left them
  const jm = A.JupiterMoons(t), H = A.HelioVector('Jupiter', t);
  const u = [J.x / dist, J.y / dist, J.z / dist], hl = Math.hypot(H.x, H.y, H.z), s = [H.x / hl, H.y / hl, H.z / hl];
  const e0 = [-u[1], u[0], 0], el = Math.hypot(e0[0], e0[1]), e = [e0[0] / el, e0[1] / el, 0];
  const n = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
  const R = RJ / AU_KM, out = {};
  [jm.io, jm.europa, jm.ganymede, jm.callisto].forEach((m, i) => {
    const p = [m.x, m.y, m.z], along = dot(p, u), perp = Math.hypot(p[0] - along * u[0], p[1] - along * u[1], p[2] - along * u[2]) / R;
    const sAlong = dot(p, s), sPerp = Math.hypot(p[0] - sAlong * s[0], p[1] - sAlong * s[1], p[2] - sAlong * s[2]) / R;
    out[MOONS[i]] = {
      east: dot(p, e) / R, north: dot(p, n) / R,
      transit: along < 0 && perp < 1, hidden: along > 0 && perp < 1,
      shadowOn: sAlong < 0 && sPerp < 1,                        // its shadow is on Jupiter's cloud tops
      eclipsed: sAlong > 0 && sPerp < 1,                         // it is in Jupiter's shadow
    };
  });
  return { moons: out, distAU: dist };
}
/** Changes in the next `hours` hours: [{ moon, what, start (true) / end, inMin }]. */
export function galileanEvents(date, hours = 6, stepMin = 2) {
  const ev = [], keys = ['transit', 'hidden', 'shadowOn', 'eclipsed'];
  let prev = galileans(date).moons;
  for (let m = stepMin; m <= hours * 60; m += stepMin) {
    const cur = galileans(new Date(date.getTime() + m * 60000)).moons;
    for (const k of MOONS) for (const w of keys) if (cur[k][w] !== prev[k][w]) ev.push({ moon: k, what: w, start: cur[k][w], inMin: m });
    prev = cur;
  }
  return ev;
}
const hm = (min) => (min < 60 ? `${Math.round(min)} minutes` : `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')} min`);

// ---- seen notes (kept on the phone, so a press brings something new)
const SEEN_KEY = 'ten-push-here-seen-v1';
const seenSet = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (e) { return new Set(); } };
const keepSeen = (s) => { try { localStorage.setItem(SEEN_KEY, JSON.stringify([...s].slice(-6000))); } catch (e) { /* storage full or off */ } };

/**
 * The note for a press. ctx: { sky, alt, az, date, lat }. Returns { head, text, id, left } (left: notes nearby not
 * yet seen), or null before the sky is ready.
 */
export async function whatsHere(ctx) {
  const d = await loadHere();
  const { sky, alt, az } = ctx, date = ctx.date || new Date(), lat = ctx.lat ?? sky.lat;
  const eq = altAzToJ2000(sky, alt, az, date), here = vec(eq.ra, eq.dec), con = constellationAt(eq.ra, eq.dec);
  const g = galactic(eq.ra, eq.dec), eb = eclipticLat(eq.ra, eq.dec);
  const cands = [];   // { id, w, text, th } — th: the thing it's about (for "What's nearby" and "More about M38")
  const things = new Map();   // th → { th, label, key, sep, words }
  const thing = (th, label, key, s2, words) => { const o = things.get(th); if (!o || s2 < o.sep) things.set(th, { th, label, key: key || (o && o.key) || null, sep: s2, words }); };
  const add = (id, w, text, th) => { if (text) cands.push({ id, w, text, th: th || null }); };
  const at = (ra, dec) => sky.altAzRaDec(ra, dec, date);
  const byLabel = new Map();   // one entry per name in "What's nearby", even when two lists have notes for it
  const near = (ra, dec, r, idBase, texts, w, label, th, key) => {
    const s2 = sep(here, vec(ra, dec)); th = th || idBase;
    if (label) { const k = label.toLowerCase().replace(/^the /, ''); if (byLabel.has(k)) th = byLabel.get(k); else byLabel.set(k, th); }
    if (s2 <= r) { texts.forEach((t, i) => add(`${idBase}:${i}`, w, t, th)); if (label) thing(th, label, key, s2, 'in view'); }
    else if (s2 <= r + 9 && label) { const p = at(ra, dec), dir = direction(alt, az, p.alt, p.az); texts.forEach((t, i) => add(`${idBase}:${i}`, w * 0.35, `${cap(dir.words)} is ${label}. ${t}`, th)); thing(th, label, key, s2, dir.words); }
  };

  // the Sun: never anything else
  const sun = sky.sunAltAz(date);
  if (sun.alt > -4) {
    const sd = sep(vec(az, alt), vec(sun.az, sun.alt));
    if (sd < 25) return { head: 'Careful: the Sun', text: d.SUN[Math.floor(Math.random() * d.SUN.length)], id: 'sun', left: 0 };
  }

  // the Moon and the planets (their places tonight)
  for (const body of ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
    let p; try { p = sky.raDecJ2000(body, date); } catch (e) { continue; }
    const s2 = sep(here, vec(p.ra, p.dec)), r = body === 'Moon' ? 4 : 3;
    if (s2 > r + 9) continue;
    const dir = s2 > r ? (() => { const q = at(p.ra, p.dec); return direction(alt, az, q.alt, q.az).words; })() : null;
    const pre = (t) => (dir ? `${cap(dir)} is ${body === 'Moon' ? 'the Moon' : body}. ${t}` : t), w = dir ? 3 : 12, th = `pl:${body}`;
    thing(th, body === 'Moon' ? 'the Moon' : body, `pl:${body}`, s2, dir || 'in view');
    const add0 = add, addT = (id, ww, text) => add0(id, ww, text, th);
    if (body === 'Moon') {
      const ms = moonState(date), day = Math.min(29, Math.floor(ms.age));
      const fill = (t) => t.replace('{age}', ms.age.toFixed(1)).replace('{lit}', Math.round(ms.lit * 100));
      (d.MOON_DAY[day] || []).forEach((t, i) => addT(`md:${day}:${i}`, w, pre(fill(t))));
      d.MOON.any.forEach((t, i) => addT(`mo:${i}`, w * 0.5, pre(fill(t))));
      if (!dir) {
        for (const f of onTerminator(d.MOON_FEAT, ms)) f.t.forEach((t, i) => addT(`mf:${f.n}:${i}`, w * 1.5, `${ms.waxing ? 'The Sun is rising on' : 'The Sun is setting on'} ${f.n} tonight, right along the shadow line. ${t}`));
        if (ms.lit > 0.93) d.MOON.full.forEach((t, i) => addT(`mfull:${i}`, w, t));
      }
      continue;
    }
    const dyn = planetNote(body, date, sky);
    if (dyn) dyn.forEach((t, i) => addT(`pd:${body}:${i}:${t.length}`, w * 1.2, pre(t)));
    (d.PLANET[body] || []).forEach((t, i) => addT(`pl:${body}:${i}`, w, pre(t)));
    if (body === 'Jupiter' && !dir) for (const t of jupiterMoonsNow(date, d)) addT(`gal:${t.id}`, w * 1.5, t.text);
  }

  // catalogue objects with notes, by label or id
  for (const o of sky.objects) {
    const texts = d.OBJ[o.label] || d.OBJ[o.id]; if (!texts || o.planet) continue;
    const r = Math.max(1.2, (o.maj || 0) / 60);
    near(o.ra, o.dec, r, `o:${o.label}`, texts, 8, `${o.label}${o.name && o.name !== o.label ? `, ${o.name}` : ''}`, null, o.key);
  }
  for (const s of d.STAR) near(s.ra, s.dec, 1.2, `s:${s.n}`, s.t, 7, s.n, null, catAt(sky, s.ra, s.dec));
  for (const o of sky.objects) {
    if (o.t !== 'AS') continue; const texts = d.AST[o.label] || d.AST[o.id]; if (!texts) continue;
    near(o.ra, o.dec, Math.max(1.5, (o.maj || 60) / 120), `a:${o.label}`, texts, 5, `the ${o.label}`, null, o.key);
  }
  for (const p of d.PT) near(p.ra, p.dec, p.r, `p:${p.id}`, p.t, 6, p.label);

  // Build 280: notes that are only true tonight
  tonightNotes({ sky, date, eq, alt, near, add, thing, con, lat });

  // the kind of sky
  const Z = (k, w) => (d.ZONE[k] || []).forEach((t, i) => add(`z:${k}:${i}`, w, t));
  const lng = g.l, lat2 = g.b, ab = Math.abs(lat2);
  if (alt < -1) Z('ground', 6);
  else if (alt < 12) Z('low', 2.5);
  else if (alt > 78) Z('zenith', 2.5);
  if (ab < 6) {
    Z('plane', 3);
    if ((lng < 14 || lng > 346) && ab < 8) Z('heart', 6);
    else if (Math.abs(lng - 180) < 18) Z('anticenter', 4);
    if (lng > 15 && lng < 85 && ab < 5) Z('rift', 4);
    if (lng > 255 && lng < 315) Z('southarm', 3);
  } else if (ab > 65) Z(lat2 > 0 ? 'ngp' : 'sgp', 5);
  else if (ab > 25) Z('sparse', 2);
  else Z('mid', 2);
  if (Math.abs(eb) < 7) Z('ecliptic', 2.5);
  if (Math.abs(eq.dec) < 4) Z('equator', 2);
  if (lat >= 0 ? eq.dec > 90 - lat : eq.dec < -90 - lat) Z(Math.abs(eq.dec) > 80 ? 'pole' : 'circumpolar', 3.5);
  else if (lat >= 0 ? eq.dec < -(90 - lat) + 12 : eq.dec > 90 + lat - 12) Z('southern', 3);
  const ck = con && con.startsWith('SER') ? 'SER' : con;     // Serpens comes in two halves
  (d.CON[ck] || []).forEach((t, i) => add(`c:${ck}:${i}`, 2.5, t, `c:${ck}`));
  thing(`c:${ck}`, CON_FULL[con] || ck, null, 0, 'all around you');
  (d.STORY[ck] || []).forEach((t, i) => add(`st:${ck}:${i}`, 1.5, t));
  d.STORY.any.forEach((t, i) => add(`st:any:${i}`, 0.4, t));

  // pick, nearest and most specific first: what's in view (the object or star you're on, the Moon, a planet, Jupiter's
  // moons, a historic spot) › the kind of sky, the constellation and things off to one side › general stories.
  // Weighted at random within a group, never one already seen; once all here are read, they come round again.
  const thingList = [...things.values()].filter((t) => cands.some((c) => c.th === t.th)).sort((a, b) => a.sep - b.sep)
    .map((t) => ({ ...t, n: cands.filter((c) => c.th === t.th).length }));
  if (ctx.focus) { const f = cands.filter((c) => c.th === ctx.focus); if (f.length) { cands.length = 0; cands.push(...f); } }
  if (ctx.listOnly) return { head: headLine(con, g, eb, eq, lat, alt), things: thingList, con, gal: g };
  const seen = seenSet(), tier = (c) => (c.w >= 5 ? 0 : c.w >= 1 ? 1 : 2);
  let pool = [];
  for (let k = 0; k < 3 && !pool.length; k++) pool = cands.filter((c) => tier(c) === k && !seen.has(c.id));
  if (!pool.length) { for (const c of cands) seen.delete(c.id); pool = cands.filter((c) => tier(c) === Math.min(...cands.map(tier))); }
  const unseenAll = cands.filter((c) => !seen.has(c.id)).length;
  let tot = pool.reduce((a, c) => a + c.w, 0), r = Math.random() * tot, pick = pool[pool.length - 1];
  for (const c of pool) { r -= c.w; if (r <= 0) { pick = c; break; } }
  seen.add(pick.id); keepSeen(seen);
  const head = headLine(con, g, eb, eq, lat, alt);
  const focus = ctx.focus && thingList.find((t) => t.th === ctx.focus);
  // Build 285 (asked for: "Should be option to point here"): what this note is about, if the app can point at it
  const own = pick.th && things.get(pick.th), about = own && own.key ? { label: own.label, key: own.key, words: own.words } : mentioned(sky, pick.text, here);
  return { head, text: pick.text, id: pick.id, left: Math.max(0, unseenAll - 1), con, gal: g, things: thingList, focus: focus || null, about: about || null };
}

// ---- Build 285: which catalogue object a note is about, so "Show me" can point at it
/** The catalogue object (not a planet) within 0.3° of a position, or null. */
function catAt(sky, ra, dec) {
  const v = vec(ra, dec); let best = null, bs = 0.3;
  for (const o of sky.objects) { if (o.planet || o.twin || o.ra == null) continue; const s2 = sep(v, vec(o.ra, o.dec)); if (s2 < bs) { bs = s2; best = o.key; } }
  return best;
}
let NAMES = null;
/** The catalogue object a note names first (by label or common name), if it is within 40° of the view (planets: anywhere). */
function mentioned(sky, text, here) {
  if (!NAMES) {
    NAMES = [];
    for (const o of sky.objects) {
      if (o.twin) continue;
      for (const n of [o.label, o.name]) if (n && n.length >= 3 && !/^(Moon)$/.test(n)) NAMES.push({ n, o, re: new RegExp(`(^|[^A-Za-z0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9])`) });
    }
  }
  let best = null;
  for (const x of NAMES) {
    if (!text.includes(x.n)) continue;
    const m = x.re.exec(text); if (!m) continue;
    const i = m.index;
    if (best && (i > best.i || (i === best.i && x.n.length <= best.n.length))) continue;
    if (!x.o.planet && (x.o.ra == null || sep(here, vec(x.o.ra, x.o.dec)) > 40)) continue;
    best = { i, n: x.n, o: x.o };
  }
  return best ? { label: best.n, key: best.o.key, words: null } : null;
}

// ---- Build 280: notes only true tonight
const fmtT = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fmtDT = (t, now) => { const d = new Date(t), n = new Date(now); const same = d.toDateString() === n.toDateString(); const tmr = new Date(n.getTime() + 86400000).toDateString() === d.toDateString(); return `${same ? 'today' : tmr ? 'tomorrow' : d.toLocaleDateString([], { weekday: 'long' })} at ${fmtT(t)}`; };
/** "around 1983, about 7 years before the Hubble Space Telescope launched" */
export function lightLeft(ly, year) {
  const y = Math.round(year - ly), ago = Math.round(year) - y, yy = y > 0 ? `${y}` : `${1 - y} BC`;
  if (ly < 30) return `around ${y}. So you're seeing it as it was about ${Math.round(ly)} years ago`;
  let best = null; for (const [ay, what] of ANCHORS) { const dd = Math.abs(ay - y); if (dd <= 40 && (!best || dd < best.dd)) best = { ay, what, dd }; }
  if (!best) return `around ${yy}, about ${ago.toLocaleString('en-CA')} years ago`;
  const n = Math.round(Math.abs(best.ay - y));
  return `around ${y}, ${n <= 2 ? 'about the year' : `about ${n} years ${y < best.ay ? 'before' : 'after'}`} ${best.what}`;
}
/** Algol: { tMin (next or current minimum, ms), inEclipse, hoursFromMin } */
export function algolState(date) {
  const P = ALGOL.p * 86400000, t = date.getTime(), k = Math.round((t - ALGOL.t0) / P), near = ALGOL.t0 + k * P, h = (t - near) / 3600000;
  const next = h > 5 ? near + P : near;
  return { tMin: next, inEclipse: Math.abs(h) <= 5, hoursFromMin: h, deep: Math.abs(h) <= 2 };
}
/** When a J2000 direction is highest, sets and rises: { up, circ, never, toTransitH, toSetH, toRiseH, maxAlt } */
export function riseSet(sky, ra, dec, date) {
  const lst = (A.SiderealTime(date) + sky.lon / 15 + 48) % 24;
  let ha = ((lst - ra / 15) % 24 + 36) % 24 - 12;                          // hours, −12…12 (negative: still climbing)
  const phi = sky.lat * D, del = dec * D, h0 = -0.57 * D;
  const c = (Math.sin(h0) - Math.sin(phi) * Math.sin(del)) / (Math.cos(phi) * Math.cos(del));
  const k = 1.0027379, H0 = c < -1 ? 99 : c > 1 ? -1 : Math.acos(c) / D / 15;
  const toTransitH = (ha < 0 ? -ha : 24 - ha) / k;
  return { circ: c < -1, never: c > 1, up: Math.abs(ha) < H0, ha, toTransitH, toSetH: H0 < 99 && ha < H0 ? (H0 - ha) / k : null, toRiseH: H0 > 0 && H0 < 99 && Math.abs(ha) >= H0 ? (((-H0 - ha) % 24) + 24) % 24 / k : null, maxAlt: 90 - Math.abs(sky.lat - dec) };
}
function tonightNotes({ sky, date, eq, alt, near, add, thing, con, lat }) {
  const now = date.getTime(), night = new Date(now - 12 * 3600000).toISOString().slice(0, 10), year = date.getFullYear() + (date.getMonth() + 0.5) / 12;
  // 1. the light from the stars here left them when…
  for (const o of sky.stars) {
    const ly = DIST[o.id]; if (!ly) continue;
    const rough = ROUGH.has(o.id) ? (ly >= 500 ? ' Distances that far out are rough, so give or take a century.' : ' That distance is good to a few decades either way.') : '';
    near(o.ra, o.dec, 1.2, `o:${o.label}:ly`, [`The light from ${o.label} hitting your eye tonight left it ${lightLeft(ly, year)}. ${o.label} is about ${ly < 20 ? ly : Math.round(ly)} light-years away.${rough}`], 8, o.label, `o:${o.label}`, o.key);
  }
  // 2. meteor showers going on now
  const sunDown = sky.sunAltAz(date).alt < -12;
  for (const sh of activeShowers(date)) {
    const days = sh.daysFromPeak, from = SHOWER_FROM[sh.id], zp = Math.round(sh.zhr), zn = Math.max(1, Math.round(sh.zhrNow));
    const when = Math.abs(days) < 1 ? `Tonight is the peak: up to about ${zp} an hour under a perfectly dark sky, fewer from town or with the Moon up.`
      : days < 0 ? `The peak is in about ${Math.round(-days)} day${Math.round(-days) === 1 ? '' : 's'}. Right now, maybe ${zn} an hour at best.`
        : `The peak was about ${Math.round(days)} day${Math.round(days) === 1 ? '' : 's'} ago. Now maybe ${zn} an hour at best.`;
    const t = [`This is the radiant of the ${sh.name}, the spot their meteors seem to fly out from. ${when}${from ? ` The bits come from ${from}.` : ''} Don't stare right here: the long-tailed ones show up 30° or more away.`];
    near(sh.ra, sh.dec, 4, `ms:${sh.id}:${night}`, t, 7, `the ${sh.name} radiant`, `ms:${sh.id}`, `ms:${sh.id}`);
    if (Math.abs(days) < 1.5 && sh.zhr >= 10 && sunDown) {
      const p = sky.altAzRaDec(sh.ra, sh.dec, date);
      add(`msn:${sh.id}:${night}`, 2.2, `Meteor alert: the ${sh.name} ${Math.abs(days) < 1 ? 'peak tonight' : days < 0 ? 'peak in the next day or so' : 'peaked yesterday'}. Their radiant is ${p.alt > 0 ? `${Math.round(p.alt)}° up in the ${['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(p.az / 45) % 8]}` : 'below the horizon right now, so wait until it rises'}. Give your eyes 20 minutes in the dark and look about halfway up.`, `ms:${sh.id}`);
    }
  }
  // 3. Algol, the Demon Star
  const algol = sky.stars.find((o) => o.id === 'Algol');
  if (algol) {
    const a = algolState(date), mins = Math.round(Math.abs(a.hoursFromMin) * 60);
    const t = a.inEclipse
      ? `Algol, the Demon Star, is in eclipse right now: its dimmer companion is passing in front of it. ${a.hoursFromMin < 0 ? `It's still fading, and it'll be faintest ${fmtDT(a.tMin, now)}, at about a third of its usual brightness.` : `It was faintest about ${mins < 90 ? `${mins} minutes` : `${Math.round(mins / 60)} hours`} ago and is brightening again.`} Compare it with Almach in Andromeda, which normally matches it. Times are good to about 15 minutes.`
      : `Algol is at full brightness now. Its next eclipse is faintest ${fmtDT(a.tMin, now)}. The whole dip takes about 10 hours, and at the bottom it's only a third as bright. Times are good to about 15 minutes.`;
    near(algol.ra, algol.dec, 1.2, `o:Algol:ecl:${Math.round(a.tMin / 600000)}`, [t], a.inEclipse ? 9 : 6, 'Algol', 'o:Algol', algol.key);
    if (a.deep && sunDown && sky.altAzRaDec(algol.ra, algol.dec, date).alt > 10) add(`algol:${Math.round(a.tMin / 600000)}`, 1.2, `Tonight's bonus: Algol in Perseus is in the middle of an eclipse right now, about a third of its usual brightness. Have a look, then look again tomorrow night to see the difference.`, 'o:Algol');
  }
  // 4. rising, highest, setting (for the spot you're pointing at)
  const rs = riseSet(sky, eq.ra, eq.dec, date), id = `rs:${Math.round(eq.ra / 10)}:${Math.round(eq.dec / 10)}:${night}`, H = 3600000;
  const hrs = (h) => (h < 1 ? `${Math.round(h * 60)} minutes` : `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')} min`);
  if (alt < -1) { if (rs.toRiseH != null) add(id, 3, `This part of the sky rises ${fmtDT(now + rs.toRiseH * H, now)}, in about ${hrs(rs.toRiseH)}.`); }
  else if (rs.circ) { if (rs.ha < 0 && rs.toTransitH < 8) add(id, 2.5, `This part of the sky never sets from here, but it's still climbing. It's highest ${fmtDT(now + rs.toTransitH * H, now)}, ${Math.round(rs.maxAlt)}° up.`); }
  else if (rs.ha < -0.3) add(id, 3, `This part of the sky is still climbing. It'll be highest ${fmtDT(now + rs.toTransitH * H, now)}, about ${Math.round(Math.min(90, rs.maxAlt))}° up. Higher is better: less air to look through, so a sharper view.`);
  else if (rs.toSetH != null && rs.toSetH < 2) add(id, 4, `This part of the sky sets in about ${hrs(rs.toSetH)}, ${fmtDT(now + rs.toSetH * H, now)}. Catch it now!`);
  else if (rs.toSetH != null) add(id, 2.5, `This part of the sky is past its highest and slowly sinking. It sets ${fmtDT(now + rs.toSetH * H, now)}.`);
}

function headLine(con, g, eb, eq, lat, alt) {
  const bits = [`In ${CON_FULL[con] || con}`];
  if (alt < -1) bits[0] = `Below the horizon, in ${CON_FULL[con] || con}`;
  const ab = Math.abs(g.b);
  if (ab < 6) bits.push((g.l < 14 || g.l > 346) ? 'heart of the Milky Way' : 'in the Milky Way');
  else if (ab > 65) bits.push(g.b > 0 ? 'near the galaxy\'s north pole' : 'near the galaxy\'s south pole');
  if (Math.abs(eb) < 7) bits.push('on the planets\' highway');
  if (lat >= 0 ? eq.dec > 90 - lat : eq.dec < -90 - lat) bits.push('never sets here');
  return bits.join(' · ');
}

// ---- planets, worked out for tonight
function planetNote(body, date, sky) {
  const t = A.MakeTime(date), out = [];
  try {
    const gv = A.GeoVector(body, t, true), dist = Math.hypot(gv.x, gv.y, gv.z), km = dist * AU_KM, lm = (dist * AU_KM) / 299792.458 / 60;
    const ill = A.Illumination(body, t), el = A.Elongation(body, t);
    const lt = lm < 60 ? `${Math.round(lm)} minutes` : `${(lm / 60).toFixed(1)} hours`;
    out.push(`${body} is ${km > 1e9 ? `${(km / 1e9).toFixed(2)} billion` : `${Math.round(km / 1e6)} million`} km away tonight, so the light you're catching left it about ${lt} ago.`);
    if (body === 'Venus' || body === 'Mercury') out.push(`Tonight ${body} is ${Math.round(ill.phase_fraction * 100)}% lit, a ${ill.phase_fraction < 0.45 ? 'crescent' : ill.phase_fraction < 0.55 ? 'half-moon shape' : ill.phase_fraction < 0.95 ? 'gibbous shape' : 'nearly full disk'}, and ${Math.round(el.elongation)}° from the Sun in the ${el.visibility === 'morning' ? 'morning' : 'evening'} sky. A telescope shows the phase.`);
    if (body === 'Mars') out.push(`Mars is ${Math.round(ill.phase_fraction * 100)}% lit tonight and ${(ill.mag).toFixed(1)} magnitude${ill.mag < -1 ? ', brighter than almost every star' : ''}. ${dist < 0.7 ? 'It\'s close this time round: look for the white polar cap and dark markings.' : 'It\'s far off just now, so it shows as a small orange dot; the close approaches every 26 months are when it shows detail.'}`);
    if (body === 'Saturn') {
      const p = vec(40.589, 83.537), u = [gv.x / dist, gv.y / dist, gv.z / dist], b = Math.asin(dot(p, u)) / D;
      const tilt = Math.abs(b);
      out.push(`Saturn's rings are tipped ${tilt.toFixed(1)}° toward us tonight, showing their ${b < 0 ? 'north' : 'south'} face. ${tilt < 3 ? 'That\'s nearly edge-on: they can almost vanish into a thin line.' : tilt < 10 ? 'Still a narrow ellipse after going edge-on in 2025; they open up more each year.' : 'Wide open: look for the Cassini Division, the dark gap between the A and B rings.'}`);
    }
    if (body === 'Jupiter') out.push(`Jupiter is ${(ill.mag).toFixed(1)} magnitude tonight. Look for the two dark belts across the middle. Even a Skyward 150 shows them, and the four big moons strung out on either side.`);
  } catch (e) { /* this body not available */ }
  return out;
}

function jupiterMoonsNow(date, d) {
  const out = [], { moons } = galileans(date);
  const order = Object.entries(moons).filter(([, m]) => !m.hidden && !m.eclipsed).sort((a, b) => a[1].east - b[1].east);
  // west → east as listed; east is to the left in the sky with north up (your telescope may flip or turn it)
  const line = [...order.filter(([, m]) => m.east < 0).map(([k]) => k), '●', ...order.filter(([, m]) => m.east >= 0).map(([k]) => k)];
  out.push({ id: `line:${line.join('')}`, text: `Tonight's line-up, west to east: ${line.join(' · ')} (● is Jupiter). Your telescope may flip or turn that, but the order stays the same. ${line.length < 5 ? 'One of them is missing because it\'s hiding behind Jupiter or in its shadow right now.' : 'All four are out.'}` });
  for (const [k, m] of Object.entries(moons)) {
    const say = (w) => (d.GAL[`${k}:${w}`] || d.GAL[`any:${w}`] || []);
    if (m.transit) say('transit').forEach((t, i) => out.push({ id: `${k}:transit:${i}`, text: t.replace(/\{m\}/g, k) }));
    if (m.shadowOn) say('shadow').forEach((t, i) => out.push({ id: `${k}:shadow:${i}`, text: t.replace(/\{m\}/g, k) }));
    if (m.hidden) say('hidden').forEach((t, i) => out.push({ id: `${k}:hidden:${i}`, text: t.replace(/\{m\}/g, k) }));
    if (m.eclipsed) say('eclipsed').forEach((t, i) => out.push({ id: `${k}:eclipsed:${i}`, text: t.replace(/\{m\}/g, k) }));
    const far = Math.abs(m.east);
    (d.GAL[k] || []).forEach((t, i) => out.push({ id: `${k}:fact:${i}`, text: `${k} is ${far.toFixed(1)} Jupiter-radii ${m.east >= 0 ? 'east' : 'west'} of the planet tonight. ${t}` }));
  }
  const ev = galileanEvents(date, 6);
  const word = { transit: ['starts crossing in front of Jupiter', 'finishes crossing Jupiter'], shadowOn: ['\'s shadow lands on Jupiter', '\'s shadow slides off Jupiter'], hidden: ['slips behind Jupiter', 'comes out from behind Jupiter'], eclipsed: ['goes dark in Jupiter\'s shadow', 'pops back out of Jupiter\'s shadow'] };
  for (const e of ev.slice(0, 4)) {
    const w = word[e.what][e.start ? 0 : 1], s = `${e.moon}${w.startsWith('\'') ? '' : ' '}${w}`;
    out.push({ id: `ev:${e.moon}:${e.what}:${e.start}:${Math.round(e.inMin / 30)}`, text: `Coming up in about ${hm(e.inMin)}: ${s}. ${e.what === 'shadowOn' && e.start ? 'A shadow transit is a sharp black dot on the cloud tops, easier to see than the moon itself. Worth staying up for!' : e.what === 'eclipsed' && !e.start ? 'Watch the spot beside Jupiter: the moon fades back in over a minute or two, like someone turning up a dimmer.' : 'Times are good to a few minutes.'}` });
  }
  return out;
}
