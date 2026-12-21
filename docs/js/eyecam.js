// Build 267 (asked for: "a feature where we can take pictures at the eyepiece … manually control focus", "disable the
// automatic switching of cameras but perhaps allow manual switching between cameras as well as manual focus that can
// be overridden with a best guess focus by the camera").
//
// Afocal photography: the eyepiece sends out parallel light, so a camera focused at infinity, held where the eye goes,
// sees what the eye sees. Two things make "infinity" a setting to find rather than a number: Apple says a lens position
// of 1.0 "doesn't represent focus at infinity" (one developer found about 0.81 on an iPhone 13's main lens), and the
// telescope was focused for the observer's own eye. So the screen offers: one lens at a time, chosen by the user (each
// is a single physical camera, so iOS never switches by itself); a focus slider kept per lens; "Let the camera try"
// (one autofocus scan on the middle, then locked there); a magnified middle with a sharpness number to judge by; manual
// exposure; and a delayed shutter so the tap doesn't shake the picture. Photos go to Photos (add-only permission).
// Needs the iPhone app, or (Build 271) Chrome on Android through docs/js/webcam.js: a web page cannot set an iPhone
// camera's focus or exposure, but Chrome on Android can, where the phone allows it.

import { Stacker, prep, phaseShift, driftAcross, crossTime, spotPeak, nextExposure } from './eyestack.js';
// Build 269 (asked for: "cap the exposure times at 1 second, but for the moon and planets we need to be able to do
// shorter exposures", "align and stack exposures … Maximum of 5 minutes of 1 second exposures. Continuously stacking …
// a modestly corrected preview … Progress bar and current focus and exposure settings as well").
const MAX_T = 1, STACK_LENGTHS = [10, 30, 60, 120, 300];   // seconds; 5 minutes at most
// Build 272 (asked for: "stacking can be enabled or disabled. when not stacking it should offer to take many photos.
// Exposure can be overridden."): stacking on or off; off takes a series of separate full-size photos; the exposure
// sliders and presets stay live during either, each frame or photo taking what is set when it is taken.
const SERIES_COUNTS = [5, 10, 25, 50, 100], SERIES_GAPS = [0, 2, 5, 10], SAVE_S = 0.7;   // seconds a photo takes to save, roughly
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtT = (s) => (s >= 0.5 ? `${s.toFixed(1)} s` : `1/${Math.round(1 / s)} s`);
const PRESETS = [   // starting points only; the sliders take it from there
  { id: 'moon', name: 'Moon', t: 1 / 250, iso: 'min' },
  { id: 'planet', name: 'Planet', t: 1 / 60, iso: 'mid' },
  { id: 'star', name: 'Bright star', t: 1 / 4, iso: 'mid' },
];
const lensLabel = (l, wide) => {
  if (l.short) return l.short;                               // Android in Chrome: cameras numbered, kinds unknown
  if (l.kind === 'wide') return '1×';
  if (!wide || !l.fieldOfView || !wide.fieldOfView) return l.kind === 'ultrawide' ? '0.5×' : 'Tele';
  const z = Math.tan((wide.fieldOfView * Math.PI) / 360) / Math.tan((l.fieldOfView * Math.PI) / 360);
  return `${z < 1 ? z.toFixed(1) : Math.round(z)}×`;
};
/** Sharpness of a grey picture: mean squared difference between neighbours (bigger is sharper). */
export function sharpness(px, w, h) {
  let s = 0, n = 0;
  for (let y = 1; y < h - 1; y += 1) for (let x = 1; x < w - 1; x += 1) { const i = y * w + x, gx = px[i + 1] - px[i - 1], gy = px[i + w] - px[i - w]; s += gx * gx + gy * gy; n++; }
  return n ? s / n : 0;
}

let live = null;   // { stop } while the camera runs

// Build 268 (asked for: "allow the user to take a shot at infinity during daylight or twilight with each camera and
// store its infinity focus value to come back as the default value at night"). st.inf[lensId] = { pos, kind, at }:
// the lens position the camera's own autofocus found on something far away, in daylight when it can see detail.
// Focus changed by hand is kept per lens for the rest of that night (st.focus[lensId] = { pos, night }); a new night
// starts each lens at its infinity (or 1.0, the old default, when it has none).
const nightOf = (t = Date.now()) => new Date(t - 12 * 3600e3).toDateString();
export const infinityFor = (st, kind) => { const v = st && st.inf && Object.values(st.inf).find((x) => x.kind === kind); return v ? v.pos : null; };
const startFocus = (st, id) => { const f = st.focus && st.focus[id]; if (f && typeof f === 'object' && f.night === nightOf()) return f.pos; const i = st.inf && st.inf[id]; return i ? i.pos : undefined; };

export function closeEyecam() { if (live) { live.stop = true; const p = live.plug; live = null; try { p.close(); } catch (e) { /* already closed */ } } }

/**
 * Draw and run the screen in `el`. ctx: { plug (the SkyCam plug-in or null), st (saved settings object), save, toast,
 * nlog, back (HTML for the Back button), bindBack(el), target (name of the current target or null) }.
 */
export async function renderEyecam(el, ctx) {
  const { plug, st, save, toast, nlog } = ctx;
  const where = (plug && plug.where) || 'Photos';           // Android in Chrome: downloaded
  if (!plug) {
    el.innerHTML = `${ctx.back}<h2>Eyepiece camera</h2>
      <p>Taking pictures through the eyepiece needs the Ten Push iPhone app, or Chrome on an Android phone. On an iPhone, a web page can't set the camera's focus or exposure.</p>`;
    ctx.bindBack(el); return;
  }
  st.focus = st.focus || {}; st.inf = st.inf || {}; st.timer = st.timer ?? 3; st.mag = !!st.mag;
  const light = ctx.sunAlt != null && ctx.sunAlt > -6;      // daylight or twilight: detail far away for the autofocus to see
  el.innerHTML = `${ctx.back}<h2>Eyepiece camera</h2>
    <p class="small muted" style="margin:2px 0 8px">Hold or clamp the phone with its camera where your eye goes at the eyepiece${ctx.target ? `, with ${ctx.target} in view` : ''}. A phone clamp for the eyepiece makes this much easier.</p>
    <div class="ecview"><canvas id="ec-cv" width="480" height="640"></canvas><div id="ec-sharp" class="ecsharp"></div></div>
    <div class="seg" id="ec-lens" role="group" aria-label="Lens"></div>
    <div class="btnrow"><button id="ec-mag" class="${st.mag ? 'on' : ''}" aria-pressed="${st.mag}">${st.mag ? 'Whole picture' : 'Magnify the middle'}</button></div>
    <${light ? 'div' : 'details'} class="card" id="ec-infc">${light ? '<b>Find infinity for this lens</b>' : '<summary><b>Infinity for this lens</b> <span class="muted small" id="ec-infs"></span></summary>'}
      <p class="small" style="margin:4px 0">${light ? 'Good light for it now. ' : 'Best done in daylight or twilight, when the camera can see detail far away. '}Without the telescope, point the phone at something far away: a building, treetops or a hill at least a few hundred metres off, not open sky. The camera focuses on it and the app keeps that as this lens's infinity, its starting focus at night.</p>
      <div class="btnrow"><button id="ec-inf" class="${light ? 'primary' : ''}">Find infinity now</button><button id="ec-infhere">Use the current focus</button></div>
      <p class="muted small" id="ec-infv" style="margin:4px 0 0"></p>
    </${light ? 'div' : 'details'}>
    <div class="card">
      <b>Focus</b> <span class="muted small" id="ec-fval"></span>
      <div class="ecrow"><button id="ec-fm" class="mini" aria-label="Focus nearer">−</button><input id="ec-focus" type="range" min="0" max="1" step="0.001" aria-label="Focus, near to far"><button id="ec-fp" class="mini" aria-label="Focus farther">+</button></div>
      <div class="btnrow"><button id="ec-af">Let the camera try</button><button id="ec-goinf">Back to infinity</button></div>
      <p class="muted small" style="margin:4px 0 0">Start with "Let the camera try", then nudge with − and + while the middle is magnified, until the sharpness number is highest. Or lock the phone's focus and turn the telescope's focuser instead.</p>
    </div>
    <div class="card">
      <b>Exposure</b> <span class="muted small" id="ec-tval"></span>
      <div class="seg" id="ec-pre">${PRESETS.map((p) => `<button data-pre="${p.id}">${p.name}</button>`).join('')}</div>
      <label class="row"><span>Shutter</span><input id="ec-t" type="range" min="0" max="1" step="0.001" aria-label="Shutter time"></label>
      <label class="row"><span>ISO</span><input id="ec-iso" type="range" min="0" max="1" step="0.001" aria-label="ISO"></label>
      <p class="muted small" style="margin:4px 0 0">Or tap the picture on what you want exposed right (the Moon, a planet, a star): the app sets it bright but not blown out.</p>
    </div>
    <div class="card" id="ec-stackc">
      <b>Many shots</b>
      <div class="ecrow"><span class="small">Stacking</span><div class="seg" id="ec-mode" role="group" aria-label="Stacking" style="flex:1"><button data-mode="stack" class="${st.series ? '' : 'on'}" aria-pressed="${!st.series}">On</button><button data-mode="series" class="${st.series ? 'on' : ''}" aria-pressed="${!!st.series}">Off</button></div></div>
      <p class="muted small" id="ec-modeis" style="margin:2px 0 6px"></p>
      <div id="ec-stackopts" class="${st.series ? 'hidden' : ''}"><div class="seg" id="ec-len" role="group" aria-label="How long to stack">${STACK_LENGTHS.map((s) => `<button data-len="${s}" class="${(st.len || 60) === s ? 'on' : ''}">${s < 60 ? `${s} s` : `${s / 60} min`}</button>`).join('')}</div></div>
      <div id="ec-seropts" class="${st.series ? '' : 'hidden'}">
        <div class="seg" id="ec-count" role="group" aria-label="How many photos">${SERIES_COUNTS.map((n) => `<button data-count="${n}" class="${(st.count || 10) === n ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="seg" id="ec-gap" role="group" aria-label="Time between photos" style="margin-top:6px">${SERIES_GAPS.map((n) => `<button data-gap="${n}" class="${(st.gap || 0) === n ? 'on' : ''}">${n ? `${n} s apart` : 'Back to back'}</button>`).join('')}</div>
      </div>
      <p class="small muted" id="ec-lennow" style="margin:2px 0 0"></p>
      <p class="small" id="ec-drift" style="margin:6px 0 2px"></p>
      <div class="btnrow"><button id="ec-uselen" class="mini hidden"></button></div>
      <div class="ecprog hidden" id="ec-prog"><i id="ec-bar"></i></div>
      <p class="small" id="ec-stat" style="margin:4px 0"></p>
      <p class="small muted" id="ec-set" style="margin:0"></p>
      <div class="btnrow"><button id="ec-stack" class="primary"></button></div>
      <p class="muted small" style="margin:4px 0 0">The Earth's turning carries the target across the view, and your telescope doesn't follow it. So before you start, watch the arrow on the picture: it shows which way the target drifts. The dashed box is the part of the picture that stays in view for the whole run at the length you've picked: push the telescope so the target sits inside the box, just in from the edge it's coming from, and it drifts across the middle while the run goes on. You can change the exposure while it runs; each frame or photo takes what's set then.</p>
      <p class="muted small" id="ec-modehelp" style="margin:4px 0 0"></p>
    </div>
    <div class="actionbar"><button id="ec-snap" class="primary wide">Take photo</button><button id="ec-timer">${st.timer ? `${st.timer} s delay` : 'No delay'}</button></div>
    <p id="ec-msg" class="small muted" aria-live="polite"></p>`;
  ctx.bindBack(el);
  const $ = (s) => el.querySelector(s), msg = (t) => { $('#ec-msg').textContent = t; };
  let info = null, lenses = [], busy = false;
  closeEyecam();
  const me = { stop: false, plug }; live = me;
  const withTime = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`the camera did not answer (${what})`)), ms))]);

  // exposure sliders work on a log scale between the lens's own limits
  const tFrom = (v) => Math.exp(Math.log(info.minExposure) + v * (Math.log(Math.min(info.maxExposure, 1)) - Math.log(info.minExposure)));
  const tTo = (t) => (Math.log(t) - Math.log(info.minExposure)) / (Math.log(Math.min(info.maxExposure, 1)) - Math.log(info.minExposure));
  const isoFrom = (v) => info.minISO + v * (info.maxISO - info.minISO), isoTo = (i) => (i - info.minISO) / (info.maxISO - info.minISO);
  const showExp = () => { $('#ec-tval').textContent = `${fmtT(info.exposure)} · ISO ${Math.round(info.iso)}`; $('#ec-t').value = tTo(info.exposure); $('#ec-iso').value = isoTo(info.iso); };
  const expose = async (t, iso) => {
    t = Math.min(t, MAX_T);                                  // never longer than 1 s (Build 269)
    const r = await withTime(plug.setExposure({ seconds: t, iso }), 8000 + 2000 * t, 'exposure');
    info.exposure = r.exposure; info.iso = r.iso; st.t = r.exposure; st.iso = r.iso; save(); showExp();
    if (st.series) { showLen(); showDrift(); }   // the series' length depends on the shutter
  };
  const showFocus = (pos) => { $('#ec-focus').value = pos; $('#ec-fval').textContent = `lens at ${pos.toFixed(3)} (0 near, 1 far)`; };
  const setFocus = async (pos) => {
    pos = Math.min(1, Math.max(0, pos));
    const r = await withTime(plug.setFocus({ position: pos }), 4000, 'focus');
    st.focus[info.lens] = { pos: r.lensPosition, night: nightOf() }; save(); showFocus(r.lensPosition);
  };
  const showInf = () => {
    const i = info && st.inf[info.lens], txt = i ? `Saved: ${i.pos.toFixed(3)}, ${new Date(i.at).toLocaleDateString([], { month: 'short', day: 'numeric' })}` : 'Not found yet for this lens: it starts at 1.000, the far end, which Apple says is not quite infinity.';
    $('#ec-infv').textContent = txt; if ($('#ec-infs')) $('#ec-infs').textContent = i ? i.pos.toFixed(3) : 'not set';
    $('#ec-goinf').disabled = !i || !info.manualFocus;
  };
  const keepInf = (pos, how) => { st.inf[info.lens] = { pos, kind: info.lensKind, at: Date.now(), how }; save(); showInf(); nlog('eyecam-infinity', { lens: info.lensKind, pos, how }); };

  const openLens = async (id) => {
    busy = true; msg('Opening the camera…');
    try {
      info = await withTime(plug.open({ lens: id || st.lens || undefined, focus: startFocus(st, id || st.lens) }), 20000, 'open');
      st.lens = info.lens; save();
      const l = await plug.lenses(); lenses = l.lenses || [];
      const wide = lenses.find((x) => x.kind === 'wide');
      $('#ec-lens').innerHTML = lenses.map((x) => `<button data-lens="${x.id}" class="${x.id === info.lens ? 'on' : ''}" aria-pressed="${x.id === info.lens}" title="${x.name}">${lensLabel(x, wide)}</button>`).join('');
      $('#ec-lens').querySelectorAll('[data-lens]').forEach((b) => b.onclick = () => { if (!busy && b.dataset.lens !== info.lens) openLens(b.dataset.lens); });
      const fixed = !info.manualFocus;
      ['#ec-focus', '#ec-fm', '#ec-fp'].forEach((s) => { $(s).disabled = fixed; });
      $('#ec-af').disabled = !info.autoFocus;
      showFocus(info.lensPosition); showInf();
      ['#ec-inf', '#ec-infhere'].forEach((s) => { $(s).disabled = fixed; });
      if (st.t && st.iso) await expose(Math.min(st.t, info.maxExposure), Math.min(Math.max(st.iso, info.minISO), info.maxISO)); else await expose(1 / 250, info.minISO);
      nlog('eyecam-open', { lens: info.lensKind, camera: info.camera, focus: info.lensPosition, fixedFocus: fixed });
      msg(fixed ? `${info.camera}: this lens has fixed focus. Focus with the telescope's focuser.` : '');
    } catch (e) { msg(`Could not open the camera: ${e.message || e}`); }
    busy = false;
  };

  // live view: grey preview frames, whole or the magnified middle, with a sharpness number
  const cv = $('#ec-cv'), g = cv.getContext('2d'); let best = 0, lastPos = null;
  // ---- drift (Build 269): measured from live frames about a second apart; else estimated from the optics
  let drift = null, prevD = null; const vs = [];
  const optics = () => { const o = ctx.optics || {}; return driftAcross({ scopeFl: o.scopeFl, epFl: o.epFl, afov: o.afov, lensFov: info && info.fieldOfView, crop: st.mag ? 0.15 : 1, dec: ctx.targetDec ?? 0 }); };
  const seriesLen = () => (st.count || 10) * ((info ? info.exposure : 0.1) + (st.gap || 0) + SAVE_S) - (st.gap || 0);
  const lenNow = () => (st.series ? seriesLen() : st.len || 60);
  const showDrift = () => {
    const est = optics(), cross = drift ? drift.cross : est ? est.seconds : null;
    if (!cross) { $('#ec-drift').textContent = ''; $('#ec-uselen').classList.add('hidden'); return; }
    const rec = Math.max(5, Math.min(300, Math.round(0.66 * cross)));
    $('#ec-drift').innerHTML = `The target crosses the view in about <b>${mmss(cross)}</b> ${drift ? '(measured from the picture)' : `(worked out from your ${ctx.optics ? `${Math.round(est.mag)}× view` : 'telescope'}${ctx.targetDec == null ? ', target on the celestial equator, the fastest case' : ''})`}. ${st.series ? 'Keep the whole run under' : 'Best stack: up to'} <b>${mmss(rec)}</b>, two-thirds of that${cross * 0.66 > 300 ? ', and 5 minutes at most' : ''}.`;
    if (drift) { const L = lenNow(); if (Math.abs(drift.vx * L) >= drift.w || Math.abs(drift.vy * L) >= drift.h) $('#ec-drift').innerHTML += ` <b>At ${mmss(L)} the target drifts right out of the view: nothing would stay in every frame.</b> Pick a shorter stack, or nudge the telescope back during it.`; }
    const u = $('#ec-uselen'); u.textContent = `Use ${mmss(rec)}`; u.classList.toggle('hidden', !!st.series || rec === lenNow()); u.onclick = () => { st.len = rec; save(); el.querySelectorAll('[data-len]').forEach((x) => x.classList.toggle('on', +x.dataset.len === rec)); showLen(); showDrift(); };
    showLen();
  };
  const showLen = () => { const l = lenNow(); $('#ec-lennow').textContent = st.series ? `About ${mmss(Math.max(1, l))} for all of them at the current exposure.` : STACK_LENGTHS.includes(l) ? '' : `Stack length: ${mmss(l)}`; };
  const measureDrift = (px, w, h) => {
    const now = performance.now(), p = prep(px, w, h, 1, 128);
    if (prevD && prevD.w === w && prevD.h === h && now - prevD.t > 700) {
      const s = phaseShift(prevD.a, p.a, 128), dt = (now - prevD.t) / 1000;
      if (s.peak > 25) { vs.push([(s.dx * p.k) / dt, (s.dy * p.k) / dt]); if (vs.length > 5) vs.shift(); }
      prevD = { a: p.a, t: now, w, h };
      if (vs.length >= 3) {
        const med = (k) => [...vs].map((v) => v[k]).sort((a, b) => a - b)[vs.length >> 1], vx = med(0), vy = med(1), c = crossTime(vx, vy, w, h);
        drift = c ? { vx, vy, cross: c, w, h } : null; showDrift();
      }
    } else if (!prevD || prevD.w !== w || now - prevD.t > 700) prevD = { a: p.a, t: now, w, h };
  };
  /** The arrow (drift direction) and the dashed box (stays in every frame for the chosen length), over the live view. */
  const overlay = (w, h) => {
    if (!drift || drift.w !== w || drift.h !== h) return;
    // what is in view now and still in view after L seconds of drift D: p and p + D both inside the picture
    const L = lenNow(), Dx = drift.vx * L, Dy = drift.vy * L, x0 = Math.max(0, -Dx), x1 = Math.min(w, w - Dx), y0 = Math.max(0, -Dy), y1 = Math.min(h, h - Dy);
    g.save(); g.lineWidth = Math.max(2, w / 160); g.strokeStyle = 'rgba(255,210,90,0.9)'; g.fillStyle = 'rgba(255,210,90,0.9)';
    if (x1 > x0 && y1 > y0) { g.setLineDash([w / 40, w / 60]); g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.setLineDash([]); }
    const v = Math.hypot(drift.vx, drift.vy), ux = drift.vx / v, uy = drift.vy / v, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.18;
    g.beginPath(); g.moveTo(cx - ux * R, cy - uy * R); g.lineTo(cx + ux * R, cy + uy * R); g.stroke();
    const a = Math.atan2(uy, ux), hd = R * 0.3; g.beginPath(); g.moveTo(cx + ux * R, cy + uy * R); g.lineTo(cx + ux * R - hd * Math.cos(a - 0.45), cy + uy * R - hd * Math.sin(a - 0.45)); g.lineTo(cx + ux * R - hd * Math.cos(a + 0.45), cy + uy * R - hd * Math.sin(a + 0.45)); g.closePath(); g.fill();
    g.restore();
  };
  const paint = (f) => {
    const bin = atob(f.data), n = f.width * f.height, px = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) px[i] = bin.charCodeAt(i);
    if (cv.width !== f.width || cv.height !== f.height) { cv.width = f.width; cv.height = f.height; }
    const img = g.createImageData(f.width, f.height);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const v = px[i]; img.data[j] = v; img.data[j + 1] = v; img.data[j + 2] = v; img.data[j + 3] = 255; }
    g.putImageData(img, 0, 0);
    return px;
  };
  // ---- tap to meter (Build 270): the circle shows the spot being metered, for a few seconds after
  let spot = null;
  const drawSpot = (w, h) => {
    if (!spot || spot.w !== w || spot.h !== h || performance.now() > spot.until) return;
    g.save(); g.lineWidth = Math.max(2, w / 200); g.strokeStyle = 'rgba(120,220,255,0.95)';
    g.beginPath(); g.arc(spot.x, spot.y, spot.r, 0, 2 * Math.PI); g.stroke(); g.restore();
  };
  const pct = (v) => `${Math.round((v / 255) * 100)}%`;
  const meter = async (x, y) => {
    busy = true;
    const w = cv.width, h = cv.height, r = Math.max(8, 0.06 * Math.min(w, h));
    spot = { x, y, r, w, h, until: Infinity };
    const lim = { minT: info.minExposure, maxT: Math.min(MAX_T, info.maxExposure), minISO: info.minISO, maxISO: info.maxISO };
    const grab = async () => {
      const f = await withTime(plug.frame({ crop: st.mag ? 0.15 : 1 }), 4000 + 1000 * (info.exposure || 0), 'frame');
      const px = paint(f); drawSpot(f.width, f.height); return { px, f };
    };
    let res = null, peak = 0, clipped = false;
    try {
      for (let step = 1; step <= 8 && !me.stop; step++) {
        msg(`Metering the spot you tapped… (step ${step})`);
        if (step > 1) await grab();                     // a frame already on its way used the old exposure
        const { px, f } = await grab();
        if (f.width !== w || f.height !== h) throw new Error('the picture changed size');
        peak = spotPeak(px, w, h, x, y, r);
        res = nextExposure(info.exposure, info.iso, peak, lim, clipped); clipped = peak >= 250;
        if (res.done) break;
        await expose(res.t, res.iso);
      }
      const set = `${fmtT(info.exposure)} · ISO ${Math.round(info.iso)}`;
      msg(res && res.why === 'ok' ? `Metered on the spot you tapped: its brightest part is at ${pct(peak)}, bright but not blown out. ${set}.`
        : res && res.why === 'brightest' ? `Still too bright at the shortest shutter and lowest ISO (${set}): its brightest part is at ${pct(peak)}. A Moon filter or a smaller aperture would help.`
        : res && res.why === 'darkest' ? `Too faint to fill: ${set} is as far as it goes (1 second at most). Stacking will bring it up.`
        : `Got close: ${set}, brightest part at ${pct(peak)}. Tap again to refine.`);
      nlog('eyecam-meter', { peak: Math.round(peak), exposure: info.exposure, iso: info.iso, why: res && res.why, lens: info.lensKind });
    } catch (e) { msg(`Metering stopped: ${e.message || e}`); }
    spot.until = performance.now() + 4000; busy = false;
  };
  cv.addEventListener('click', (e) => {
    if (stacking) { msg('Tap to meter before you start. While it runs, use the shutter and ISO sliders or a preset.'); return; }
    if (!info || busy) return;
    const b = cv.getBoundingClientRect();
    meter(((e.clientX - b.left) * cv.width) / b.width, ((e.clientY - b.top) * cv.height) / b.height);
  });
  const loop = async () => {
    while (!me.stop) {
      if (busy || !info) { await new Promise((r) => setTimeout(r, 200)); continue; }
      try {
        const f = await withTime(plug.frame({ crop: st.mag ? 0.15 : 1 }), 4000 + 1000 * (info.exposure || 0), 'frame');
        if (me.stop) break;
        const px = paint(f);
        measureDrift(px, f.width, f.height); overlay(f.width, f.height); drawSpot(f.width, f.height);
        if (st.mag) {
          if (lastPos !== f.lensPosition) { lastPos = f.lensPosition; }
          const sh = sharpness(px, f.width, f.height); best = Math.max(best, sh);
          $('#ec-sharp').textContent = `Sharpness ${Math.round(sh)}${best > sh * 1.05 ? ` · best so far ${Math.round(best)}` : ' · best so far'}`;
        } else $('#ec-sharp').textContent = '';
      } catch (e) { msg(`Live view stopped: ${e.message || e}`); await new Promise((r) => setTimeout(r, 1000)); }
    }
  };

  $('#ec-mag').onclick = () => { st.mag = !st.mag; best = 0; spot = null; save(); const b = $('#ec-mag'); b.classList.toggle('on', st.mag); b.setAttribute('aria-pressed', st.mag); b.textContent = st.mag ? 'Whole picture' : 'Magnify the middle'; };
  $('#ec-focus').onchange = (e) => setFocus(+e.target.value).catch((x) => msg(x.message || String(x)));
  $('#ec-fm').onclick = () => setFocus(+$('#ec-focus').value - 0.005).catch((x) => msg(x.message || String(x)));
  $('#ec-fp').onclick = () => setFocus(+$('#ec-focus').value + 0.005).catch((x) => msg(x.message || String(x)));
  $('#ec-af').onclick = async () => {
    if (busy) return; busy = true; msg('The camera is focusing on the middle of the picture…');
    try {
      const r = await withTime(plug.autoFocus(), 8000, 'autofocus');
      st.focus[info.lens] = { pos: r.lensPosition, night: nightOf() }; save(); showFocus(r.lensPosition); best = 0;
      msg(r.found ? `The camera settled at ${r.lensPosition.toFixed(3)}. Fine-tune with − and + if the magnified middle can be sharper.` : `The camera couldn't find anything sharp (too dark or nothing in the middle?). Focus is held at ${r.lensPosition.toFixed(3)}: set it by hand.`);
      nlog('eyecam-autofocus', { found: r.found, lensPosition: r.lensPosition, lens: info.lensKind });
    } catch (e) { msg(`Autofocus failed: ${e.message || e}`); }
    busy = false;
  };
  $('#ec-inf').onclick = async () => {
    if (busy || !info) return; busy = true; msg('Focusing on whatever is in the middle of the picture…');
    try {
      // a daylight scene is far too bright (or a twilight one too dark) for the night settings: the camera's own
      // exposure while it focuses, then back to the user's
      await withTime(plug.setExposure({ auto: true }), 4000, 'exposure'); await new Promise((r) => setTimeout(r, 1200));
      let r; try { r = await withTime(plug.autoFocus(), 8000, 'autofocus'); } finally { await expose(st.t || info.exposure, st.iso || info.iso).catch(() => {}); }
      if (r.found) { keepInf(r.lensPosition, 'autofocus'); st.focus[info.lens] = { pos: r.lensPosition, night: nightOf() }; save(); showFocus(r.lensPosition); msg(`Saved ${r.lensPosition.toFixed(3)} as this lens's infinity. At night it starts there.`); }
      else msg(`The camera couldn't find anything sharp to focus on (${r.lensPosition.toFixed(3)}). Point it at a building or treetops far away, with some light on them, and try again. Nothing was saved.`);
    } catch (e) { msg(`Could not find infinity: ${e.message || e}`); }
    busy = false;
  };
  $('#ec-infhere').onclick = () => { if (!info) return; const pos = +$('#ec-focus').value; keepInf(pos, 'by hand'); msg(`Saved ${pos.toFixed(3)} as this lens's infinity.`); };
  $('#ec-goinf').onclick = () => { const i = info && st.inf[info.lens]; if (i) setFocus(i.pos).then(() => { best = 0; }).catch((x) => msg(x.message || String(x))); };
  $('#ec-t').onchange = (e) => expose(tFrom(+e.target.value), info.iso).catch((x) => msg(x.message || String(x)));
  $('#ec-iso').onchange = (e) => expose(info.exposure, isoFrom(+e.target.value)).catch((x) => msg(x.message || String(x)));
  el.querySelectorAll('[data-pre]').forEach((b) => b.onclick = () => {
    const p = PRESETS.find((x) => x.id === b.dataset.pre); if (!p || !info) return;
    const iso = p.iso === 'min' ? info.minISO : Math.min(info.maxISO, Math.max(info.minISO, 400));
    expose(Math.min(p.t, info.maxExposure), iso).catch((x) => msg(x.message || String(x)));
  });
  // ---- stacking (Build 269)
  let stacking = null;
  const lockControls = (on) => { el.querySelectorAll('#ec-lens button, #ec-mag, #ec-focus, #ec-fm, #ec-fp, #ec-af, #ec-goinf, #ec-inf, #ec-infhere, #ec-snap, #ec-len button, #ec-mode button, #ec-count button, #ec-gap button').forEach((b) => { b.disabled = on; }); };
  const settingsLine = () => { const l = lenses.find((x) => x.id === info.lens), wide = lenses.find((x) => x.kind === 'wide'); return `${l ? lensLabel(l, wide) : ''} lens · focus ${(+$('#ec-focus').value).toFixed(3)} · ${fmtT(info.exposure)} · ISO ${Math.round(info.iso)}${st.mag ? ' · middle only' : ''}`; };
  el.querySelectorAll('[data-len]').forEach((b) => b.onclick = () => { st.len = +b.dataset.len; save(); el.querySelectorAll('[data-len]').forEach((x) => x.classList.toggle('on', x === b)); showLen(); showDrift(); });
  $('#ec-mag').addEventListener('click', () => { drift = null; prevD = null; vs.length = 0; showDrift(); });   // a different view: measure again
  const showMode = () => {
    el.querySelectorAll('[data-mode]').forEach((x) => { const on = (x.dataset.mode === 'series') === !!st.series; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    $('#ec-stackopts').classList.toggle('hidden', !!st.series); $('#ec-seropts').classList.toggle('hidden', !st.series);
    $('#ec-modeis').textContent = st.series ? 'Separate full-size photos, one after another, each saved as it is.' : 'Many exposures lined up and added together into one picture: smoother, more detail.';
    $('#ec-modehelp').textContent = st.series ? `Each photo goes to ${where} as it's taken. Good for picking the sharpest moments of the Moon or a planet later, or for stacking on a computer.` : `In the stack, edges fewer frames reached are shaded. Frames the app can't line up (a bump, a cloud, the target gone) or that are much blurrier than the rest are set aside. The finished stack goes to ${where}.`;
    if (!stacking) $('#ec-stack').textContent = st.series ? 'Start the photos' : 'Start stacking';
    showLen(); showDrift();
  };
  el.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { if (stacking) return; st.series = b.dataset.mode === 'series'; save(); showMode(); });
  el.querySelectorAll('[data-count]').forEach((b) => b.onclick = () => { st.count = +b.dataset.count; save(); el.querySelectorAll('[data-count]').forEach((x) => x.classList.toggle('on', x === b)); showLen(); showDrift(); });
  el.querySelectorAll('[data-gap]').forEach((b) => b.onclick = () => { st.gap = +b.dataset.gap; save(); el.querySelectorAll('[data-gap]').forEach((x) => x.classList.toggle('on', x === b)); showLen(); showDrift(); });
  const runSeries = async () => {
    const n = st.count || 10, gap = st.gap || 0, run = stacking = { stop: false }; busy = true; lockControls(true);
    const b = $('#ec-stack'); b.textContent = 'Stop'; b.disabled = false; $('#ec-prog').classList.remove('hidden'); $('#ec-bar').style.width = '0%';
    let done = 0;
    nlog('eyecam-series-start', { count: n, gap, lens: info.lensKind, exposure: info.exposure, iso: info.iso, focus: +$('#ec-focus').value });
    try {
      for (let s = st.timer; s > 0 && !run.stop && !me.stop; s--) { $('#ec-stat').textContent = `Hands off… ${s}`; await new Promise((r) => setTimeout(r, 1000)); }
      while (done < n && !run.stop && !me.stop) {
        $('#ec-stat').textContent = `Taking ${done + 1} of ${n}…`; $('#ec-set').textContent = settingsLine();
        await withTime(plug.snap(), 15000 + 1000 * (info.exposure || 0), 'photo');
        done++; $('#ec-bar').style.width = `${(100 * done / n).toFixed(1)}%`;
        $('#ec-stat').textContent = `${done} of ${n} taken`;
        for (let w = gap; w > 0 && done < n && !run.stop && !me.stop; w--) { $('#ec-stat').textContent = `${done} of ${n} taken · next in ${w} s`; await new Promise((r) => setTimeout(r, 1000)); }
      }
      msg(`${done} photo${done === 1 ? '' : 's'} saved to ${where}${done < n ? ` (stopped at ${done} of ${n})` : ''}.`); if (done) toast(`${done} photo${done === 1 ? '' : 's'} saved`);
    } catch (e) { msg(`The photos stopped after ${done}: ${e.message || e}`); }
    nlog('eyecam-series', { taken: done, of: n });
    stacking = null; busy = false; lockControls(false); if (!info.manualFocus) ['#ec-focus', '#ec-fm', '#ec-fp', '#ec-inf', '#ec-infhere'].forEach((s) => { $(s).disabled = true; });
    $('#ec-prog').classList.add('hidden'); showMode();
  };
  $('#ec-stack').onclick = async () => {
    if (stacking) { stacking.stop = true; return; }
    if (busy || !info) return;
    if (st.series) return runSeries();
    const len = Math.min(300, lenNow()), run = stacking = { stop: false }; busy = true; lockControls(true);
    const b = $('#ec-stack'); b.textContent = 'Stop'; b.disabled = false; $('#ec-prog').classList.remove('hidden');
    const t0 = performance.now(); let S = null, lastNote = '', E0 = 0, light = 0;
    nlog('eyecam-stack-start', { seconds: len, lens: info.lensKind, exposure: info.exposure, iso: info.iso, focus: +$('#ec-focus').value, middle: st.mag });
    try {
      while (!run.stop && !me.stop) {
        const el2 = (performance.now() - t0) / 1000; if (el2 >= len) break;
        const fe = info.exposure, E = info.exposure * info.iso;   // what is set as this frame is asked for
        const f = await withTime(plug.rgbFrame({ crop: st.mag ? 0.15 : 1, max: 960 }), 4000 + 2000 * info.exposure, 'colour frame');
        if (run.stop || me.stop) break;
        const bin = atob(f.data), px = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);
        // the exposure was changed during the stack: bring this frame to the first frame's brightness (gamma 2.2)
        if (!E0) E0 = E; else if (Math.abs(E / E0 - 1) > 0.02) { const k = Math.pow(E0 / E, 1 / 2.2); for (let i = 0; i < px.length; i++) px[i] = Math.min(255, Math.round(px[i] * k)); }
        if (!S || S.w !== f.width || S.h !== f.height) S = new Stacker(f.width, f.height, 3);
        const r = S.add(px);
        if (!r.used) lastNote = `last set aside: ${r.why}`; else light += fe;
        if (cv.width !== S.w || cv.height !== S.h) { cv.width = S.w; cv.height = S.h; }
        g.putImageData(new ImageData(S.render(true), S.w, S.h), 0, 0);
        const t = Math.min(len, (performance.now() - t0) / 1000), aside = S.tried - S.n;
        $('#ec-bar').style.width = `${(100 * t / len).toFixed(1)}%`;
        $('#ec-stat').textContent = `${S.n} frame${S.n === 1 ? '' : 's'} stacked${aside ? ` · ${aside} set aside` : ''} · ${mmss(t)} of ${mmss(len)}${lastNote && aside ? ` (${lastNote})` : ''}`;
        $('#ec-set').textContent = settingsLine();
        $('#ec-sharp').textContent = `${light.toFixed(light < 10 ? 2 : 0)} s of light stacked`;
      }
      if (S && S.n) {
        const out = document.createElement('canvas'); out.width = S.w; out.height = S.h; out.getContext('2d').putImageData(new ImageData(S.render(true), S.w, S.h), 0, 0);
        const data = out.toDataURL('image/png').split(',')[1];
        await withTime(plug.savePhoto({ data }), 15000, 'save');
        const why = Object.entries(S.why).map(([k, v]) => `${v} ${k}`).join(', ');
        msg(`Stacked ${S.n} frame${S.n === 1 ? '' : 's'} (${light.toFixed(1)} s of light)${why ? `; set aside: ${why}` : ''}. Saved to ${where}.`); toast(`Stack saved to ${where}`);
        nlog('eyecam-stack', { stacked: S.n, tried: S.tried, setAside: S.why, seconds: (performance.now() - t0) / 1000, size: [S.w, S.h] });
      } else msg('Nothing was stacked: no frame could be used. Is the target in view, and in focus?');
    } catch (e) { msg(`Stacking stopped: ${e.message || e}`); nlog('eyecam-stack', { error: String(e.message || e) }); }
    stacking = null; busy = false; lockControls(false); if (!info.manualFocus) ['#ec-focus', '#ec-fm', '#ec-fp', '#ec-inf', '#ec-infhere'].forEach((s) => { $(s).disabled = true; });
    $('#ec-prog').classList.add('hidden'); showMode();
  };
  $('#ec-timer').onclick = () => { st.timer = st.timer === 3 ? 10 : st.timer === 10 ? 0 : 3; save(); $('#ec-timer').textContent = st.timer ? `${st.timer} s delay` : 'No delay'; };
  $('#ec-snap').onclick = async () => {
    if (busy || !info) return; busy = true; const b = $('#ec-snap');
    try {
      for (let s = st.timer; s > 0 && !me.stop; s--) { b.textContent = `Hands off… ${s}`; await new Promise((r) => setTimeout(r, 1000)); }
      b.textContent = 'Taking it…';
      const r = await withTime(plug.snap(), 15000 + 1000 * (info.exposure || 0), 'photo'), fpos = +$('#ec-focus').value;
      toast(`Saved to ${where}`); msg(`Saved to ${where} (${r.width} × ${r.height}), ${fmtT(info.exposure)} at ISO ${Math.round(info.iso)}, lens at ${fpos.toFixed(3)}.`);
      nlog('eyecam-photo', { lens: info.lensKind, exposure: info.exposure, iso: info.iso, focus: fpos });
    } catch (e) { msg(`The photo failed: ${e.message || e}`); }
    b.textContent = 'Take photo'; busy = false;
  };
  await openLens(st.lens);
  showMode();
  loop();
}
