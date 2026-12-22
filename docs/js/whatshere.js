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
  const cands = [];   // { id, w, text }
  const add = (id, w, text) => { if (text) cands.push({ id, w, text }); };
  const at = (ra, dec) => sky.altAzRaDec(ra, dec, date);
  const near = (ra, dec, r, idBase, texts, w, label) => {
    const s2 = sep(here, vec(ra, dec));
    if (s2 <= r) texts.forEach((t, i) => add(`${idBase}:${i}`, w, t));
    else if (s2 <= r + 9 && label) { const p = at(ra, dec), dir = direction(alt, az, p.alt, p.az); texts.forEach((t, i) => add(`${idBase}:${i}`, w * 0.35, `${cap(dir.words)} is ${label}. ${t}`)); }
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
    const pre = (t) => (dir ? `${cap(dir)} is ${body === 'Moon' ? 'the Moon' : body}. ${t}` : t), w = dir ? 3 : 12;
    if (body === 'Moon') {
      const ms = moonState(date), day = Math.min(29, Math.floor(ms.age));
      const fill = (t) => t.replace('{age}', ms.age.toFixed(1)).replace('{lit}', Math.round(ms.lit * 100));
      (d.MOON_DAY[day] || []).forEach((t, i) => add(`md:${day}:${i}`, w, pre(fill(t))));
      d.MOON.any.forEach((t, i) => add(`mo:${i}`, w * 0.5, pre(fill(t))));
      if (!dir) {
        for (const f of onTerminator(d.MOON_FEAT, ms)) f.t.forEach((t, i) => add(`mf:${f.n}:${i}`, w * 1.5, `${ms.waxing ? 'The Sun is rising on' : 'The Sun is setting on'} ${f.n} tonight, right along the shadow line. ${t}`));
        if (ms.lit > 0.93) d.MOON.full.forEach((t, i) => add(`mfull:${i}`, w, t));
      }
      continue;
    }
    const dyn = planetNote(body, date, sky);
    if (dyn) dyn.forEach((t, i) => add(`pd:${body}:${i}:${t.length}`, w * 1.2, pre(t)));
    (d.PLANET[body] || []).forEach((t, i) => add(`pl:${body}:${i}`, w, pre(t)));
    if (body === 'Jupiter' && !dir) for (const t of jupiterMoonsNow(date, d)) add(`gal:${t.id}`, w * 1.5, t.text);
  }

  // catalogue objects with notes, by label or id
  for (const o of sky.objects) {
    const texts = d.OBJ[o.label] || d.OBJ[o.id]; if (!texts || o.planet) continue;
    const r = Math.max(1.2, (o.maj || 0) / 60);
    near(o.ra, o.dec, r, `o:${o.label}`, texts, 8, `${o.label}${o.name && o.name !== o.label ? `, ${o.name}` : ''}`);
  }
  for (const s of d.STAR) near(s.ra, s.dec, 1.2, `s:${s.n}`, s.t, 7, s.n);
  for (const o of sky.objects) {
    if (o.t !== 'AS') continue; const texts = d.AST[o.label] || d.AST[o.id]; if (!texts) continue;
    near(o.ra, o.dec, Math.max(1.5, (o.maj || 60) / 120), `a:${o.label}`, texts, 5, `the ${o.label}`);
  }
  for (const p of d.PT) near(p.ra, p.dec, p.r, `p:${p.id}`, p.t, 6, p.label);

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
  (d.CON[ck] || []).forEach((t, i) => add(`c:${ck}:${i}`, 2.5, t));
  (d.STORY[ck] || []).forEach((t, i) => add(`st:${ck}:${i}`, 1.5, t));
  d.STORY.any.forEach((t, i) => add(`st:any:${i}`, 0.4, t));

  // pick, nearest and most specific first: what's in view (the object or star you're on, the Moon, a planet, Jupiter's
  // moons, a historic spot) › the kind of sky, the constellation and things off to one side › general stories.
  // Weighted at random within a group, never one already seen; once all here are read, they come round again.
  const seen = seenSet(), tier = (c) => (c.w >= 5 ? 0 : c.w >= 1 ? 1 : 2);
  let pool = [];
  for (let k = 0; k < 3 && !pool.length; k++) pool = cands.filter((c) => tier(c) === k && !seen.has(c.id));
  if (!pool.length) { for (const c of cands) seen.delete(c.id); pool = cands.filter((c) => tier(c) === Math.min(...cands.map(tier))); }
  const unseenAll = cands.filter((c) => !seen.has(c.id)).length;
  let tot = pool.reduce((a, c) => a + c.w, 0), r = Math.random() * tot, pick = pool[pool.length - 1];
  for (const c of pool) { r -= c.w; if (r <= 0) { pick = c; break; } }
  seen.add(pick.id); keepSeen(seen);
  const head = headLine(con, g, eb, eq, lat, alt);
  return { head, text: pick.text, id: pick.id, left: Math.max(0, unseenAll - 1), con, gal: g };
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
