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

import { Stacker, prep, phaseShift, driftAcross, crossTime, spotPeak, nextExposure, skyPath, pathCross, toPicture, orientFrom, steadyDrift, ShakeMeter } from './eyestack.js';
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
  // Build 282 (asked for: "Add nebula or galaxy, some kind of faint object setting"): the longest shutter the camera
  // allows and a high ISO; stacking then averages the grain away. Also brightens the screen view.
  { id: 'faint', name: 'Faint fuzzy', t: 30, iso: 'high' },
];
// Build 282 (asked for: "allow them to change the display settings so that they can see faint fuzzies a little more
// clearly"): a stretch for the screen only. The background is pulled down to black and the faint end lifted (a gamma
// curve), so a dim glow shows; the saved photo and the stack's arithmetic are untouched.
const VIEWS = [{ id: 0, name: 'Normal' }, { id: 1, name: 'Brighter' }, { id: 2, name: 'Brightest' }];
export function stretchLUT(data, level) {
  if (!level) return null;
  const hist = new Uint32Array(256); let n = 0;
  for (let i = 0; i < data.length; i += 4 * 17) { hist[data[i + 1]]++; n++; }        // the green channel of every 17th pixel
  let bg = 0, c = 0; while (bg < 255 && c + hist[bg] < n * 0.25) c += hist[bg++];   // a quarter of the picture is darker: the sky
  const gam = level === 1 ? 0.55 : 0.35, lut = new Uint8ClampedArray(256), span = Math.max(8, 255 - bg);
  for (let v = 0; v < 256; v++) lut[v] = v <= bg ? 0 : Math.round(255 * Math.pow((v - bg) / span, gam));
  return lut;
}
function applyStretch(img, level) {
  const lut = stretchLUT(img.data, level); if (!lut) return img;
  const d = img.data; for (let i = 0; i < d.length; i += 4) { d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]]; }
  return img;
}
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

export function closeEyecam() { if (live) { live.stop = true; try { live.cleanup && live.cleanup(); } catch (e) { /* already gone */ } const p = live.plug; live = null; try { p.close(); } catch (e) { /* already closed */ } } }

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
    <div class="ecstage">
      <div class="ecview" id="ec-view"><canvas id="ec-cv" width="480" height="640"></canvas><div id="ec-sharp" class="ecsharp"></div><div id="ec-still" class="ecstill"></div>
        <div class="ecfsbar"><button id="ec-fs11" class="mini" aria-pressed="false">1:1</button><button id="ec-fsx" class="mini" aria-label="Leave full screen">✕</button></div>
        <div class="ecread" id="ec-read"></div><button id="ec-fsx2" class="ecfsexit">Exit full screen</button></div>
      <div class="ecside">
        <div class="seg ecvert" id="ec-lens" role="group" aria-label="Lens"></div>
        <div class="small muted eclab">Preview crop</div>
        <div class="seg ecvert" id="ec-crop" role="group" aria-label="Preview crop">
          <button id="ec-whole" aria-pressed="false" title="The camera's whole picture">Full frame</button>
          <button id="ec-mag" aria-pressed="false" title="The middle of the picture, larger, with a sharpness number for focusing">Centre</button>
          <button id="ec-11" aria-pressed="false" title="The middle at one camera pixel to one screen pixel">Centre 1:1</button>
        </div>
        <button id="ec-fs" title="Full screen">Full<br>screen</button>
      </div>
    </div>
    <p class="small muted" id="ec-cropis" style="margin:6px 2px 4px"></p>
    <div class="ecstrip">
      <div class="ecrow"><button id="ec-fm" class="mini" aria-label="Focus nearer">−</button><input id="ec-focus" type="range" min="0" max="1" step="0.001" aria-label="Focus, near to far"><button id="ec-fp" class="mini" aria-label="Focus farther">+</button></div>
      <div class="ecrow ecsmall"><span class="muted small" id="ec-fval" style="flex:1"></span><button id="ec-af" class="mini2">Auto</button><button id="ec-goinf" class="mini2">∞</button></div>
    </div>
    <div class="ecstrip">
      <div class="ecrow ecsmall"><b class="small">Exposure</b> <span class="muted small" id="ec-tval" style="flex:1"></span></div>
      <div class="seg" id="ec-pre">${PRESETS.map((p) => `<button data-pre="${p.id}">${p.name}</button>`).join('')}</div>
      <div class="ecrow ecsmall" style="margin-top:6px"><b class="small">Screen</b><div class="seg" id="ec-view" role="group" aria-label="Brighten the view" style="flex:1">${VIEWS.map((v) => `<button data-view="${v.id}" class="${(st.view || 0) === v.id ? 'on' : ''}">${v.name}</button>`).join('')}</div></div>
      <p class="small muted" style="margin:2px 0 6px">Brighter and Brightest lift faint glows on the screen so you can find and frame a nebula or galaxy. Your photos are saved as they are.</p>
      <label class="row"><span>Shutter</span><input id="ec-t" type="range" min="0" max="1" step="0.001" aria-label="Shutter time"></label>
      <label class="row"><span>ISO</span><input id="ec-iso" type="range" min="0" max="1" step="0.001" aria-label="ISO"></label>
      <p class="muted small" style="margin:2px 0 0">Tap the picture on what you want exposed right (the Moon, a planet, a star): the app sets it bright but not blown out. Focus: try "Auto", then nudge with − and + on Preview crop: Centre or Centre 1:1 until the sharpness number is highest; ∞ goes back to this lens's infinity. Or leave the phone's focus alone and turn the telescope's focuser.</p>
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
      <div id="ec-epwrap"></div>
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
    <${light ? 'div' : 'details'} class="card" id="ec-infc">${light ? '<b>Find infinity for this lens</b>' : '<summary><b>Infinity for this lens</b> <span class="muted small" id="ec-infs"></span></summary>'}
      <p class="small" style="margin:4px 0">${light ? 'Good light for it now. ' : 'Best done in daylight or twilight, when the camera can see detail far away. '}Without the telescope, point the phone at something far away: a building, treetops or a hill at least a few hundred metres off, not open sky. The camera focuses on it and the app keeps that as this lens's infinity, its starting focus at night.</p>
      <div class="btnrow"><button id="ec-inf" class="${light ? 'primary' : ''}">Find infinity now</button><button id="ec-infhere">Use the current focus</button></div>
      <p class="muted small" id="ec-infv" style="margin:4px 0 0"></p>
    </${light ? 'div' : 'details'}>
    <div class="actionbar"><button id="ec-snap" class="primary wide">Take photo</button><button id="ec-timer">${st.timer ? `${st.timer} s delay` : 'No delay'}</button></div>
    <p id="ec-msg" class="small muted" aria-live="polite"></p>`;
  ctx.bindBack(el);
  const $ = (s) => el.querySelector(s) || document.querySelector(s), msg = (t) => {   // || document: the preview sits on the page itself in full screen
  $('#ec-msg').textContent = t; };
  let info = null, lenses = [], busy = false;
  closeEyecam(); document.body.classList.remove('ecfullon');
  const me = { stop: false, plug }; live = me;
  // ---- shake from the motion sensors (Build 274): the gyroscope and accelerometer feel a hand, a tap or footsteps at
  // once; the picture shows them only over seconds. The two together decide whether the drift can be measured.
  const shake = new ShakeMeter();
  const onMotion = (e) => {
    if (me.stop) { window.removeEventListener('devicemotion', onMotion); return; }
    const r = e.rotationRate, a = e.acceleration; if (!r || r.alpha == null) return;
    shake.add(performance.now(), Math.hypot(r.alpha || 0, r.beta || 0, r.gamma || 0), a && a.x != null ? Math.hypot(a.x, a.y, a.z) : null);
  };
  window.addEventListener('devicemotion', onMotion);
  const shakeNow = () => shake.state(performance.now());
  /** Wait (up to `ms`) for the phone to be still; true if it is. */
  const waitStill = async (ms, say) => { const t0 = performance.now(); let st = shakeNow(); while ((st === 'shaking' || st === 'settling') && performance.now() - t0 < ms && !me.stop) { say && say(); await new Promise((r) => setTimeout(r, 200)); st = shakeNow(); } return st !== 'shaking' && st !== 'settling'; };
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
  // ---- drift (Build 269; from the sky since Build 273)
  // The shape and length of the target's path come from the sky (ctx.skyAt gives its alt/az at any moment): nearly
  // straight near the celestial equator, curved and slower near the pole. Live frames about a second apart only settle
  // how the picture is turned and how many pixels a radian of sky is, and only once their motion is steady and close
  // to the sky's own speed: a hand-held phone's wobble is neither, so it draws nothing.
  const R2 = Math.PI / 180;
  let felt = false, orient = null, lin = null, unsteady = false, skyC = null, picC = null; const vs = [];
  const optics = () => { const o = ctx.optics || {}; return driftAcross({ scopeFl: o.scopeFl, epFl: o.epFl, afov: o.afov, lensFov: info && info.fieldOfView, crop: st.mag ? 0.15 : 1, dec: ctx.targetDec ?? 0 }); };
  const seriesLen = () => (st.count || 10) * ((info ? info.exposure : 0.1) + (st.gap || 0) + SAVE_S) - (st.gap || 0);
  const lenNow = () => (st.series ? seriesLen() : st.len || 60);
  /** Seconds for the target to cross the view along its real path (null: over an hour), refreshed every 10 s. */
  const skyCross = () => {
    const est = optics(); if (!ctx.skyAt || !est) return undefined;
    if (!skyC || Date.now() - skyC.at > 10000 || skyC.field !== est.field) {
      try { skyC = { at: Date.now(), field: est.field, cross: pathCross(skyPath(ctx.skyAt, Date.now(), 3600, 120), est.field * R2) }; } catch (e) { return undefined; }
    }
    return skyC.cross;
  };
  /** The path in picture pixels for L seconds from now ([[dx, dy], …]), or null before the picture's turn is known. */
  const picPath = (w, h, L) => {
    if (orient && orient.w === w && orient.h === h) {
      if (!picC || Date.now() - picC.at > 5000 || picC.L !== L || picC.o !== orient) {
        try { const pts = skyPath(ctx.skyAt, Date.now(), Math.max(1, L), 24); picC = { at: Date.now(), L, o: orient, D: toPicture(pts, orient) }; } catch (e) { return null; }
      }
      return picC.D;
    }
    if (lin && lin.w === w && lin.h === h) return Array.from({ length: 25 }, (_, i) => [(lin.vx * L * i) / 24, (lin.vy * L * i) / 24]);
    return null;
  };
  const boxOf = (D, w, h) => {
    let a = 0, b = 0, c = 0, d = 0; for (const [x, y] of D) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
    return { x0: Math.max(0, -a), x1: Math.min(w, w - b), y0: Math.max(0, -c), y1: Math.min(h, h - d), mx: (a + b) / 2, my: (c + d) / 2 };
  };
  const showDrift = () => {
    const est = optics(), sc = skyCross(), fromSky = sc !== undefined;
    const cross = fromSky ? (sc == null ? 3600 : sc) : lin ? lin.cross : est ? est.seconds : null;
    if (!cross) { $('#ec-drift').textContent = ''; $('#ec-uselen').classList.add('hidden'); return; }
    const rec = Math.max(5, Math.min(300, Math.round(0.66 * cross)));
    const epw = `${ctx.optics && ctx.optics.name ? `${ctx.optics.name} eyepiece (${Math.round(est.mag)}×)` : `${Math.round(est.mag)}× view`}`;
    const how = fromSky ? `(worked out from ${ctx.target || 'the target'}'s path across your sky with your ${epw})` : lin ? '(measured from the picture)' : `(worked out for your ${ctx.optics ? epw : 'telescope'}${ctx.targetDec == null ? ', target on the celestial equator, the fastest case' : ''})`;
    let h = `${sc === null ? `The target takes <b>over an hour</b> to cross the view ${how}.` : `The target crosses the view in about <b>${mmss(cross)}</b> ${how}.`} ${st.series ? 'Keep the whole run under' : 'Best stack: up to'} <b>${mmss(rec)}</b>, two-thirds of that${cross * 0.66 > 300 ? ', and 5 minutes at most' : ''}.`;
    const w = cv.width, hh = cv.height, D = picPath(w, hh, lenNow());
    if (D) { const B = boxOf(D, w, hh); if (B.x1 <= B.x0 || B.y1 <= B.y0) h += ` <b>At ${mmss(lenNow())} the target drifts right out of the view: nothing would stay in every frame.</b> Pick a shorter run, or nudge the telescope back during it.`; }
    const still = 'Avoid shaking or vibration: let go of the telescope and the phone, and give it a few seconds to settle (footsteps, a breeze or the phone\'s own buzz can shake it too).';
    const sens = shakeNow();
    if (!orient && !lin) h += unsteady ? (felt || sens === 'shaking' || sens === 'settling' ? ` <b>The phone's motion sensors feel it shaking.</b> ${still}`
        : sens === 'still' ? ' <b>The phone feels still, but the picture is moving unevenly.</b> Is the phone firm on the eyepiece? A loose clamp lets it shift without turning much. Clouds or a light moving through the view can do it too.'
        : ` <b>The picture is shaking.</b> ${still}`) + ' The app watches the picture drift to see which way the camera is turned, and that only works when the sky is the only thing moving.'
      : ` ${still} The app is watching the picture drift to see which way the camera is turned${fromSky ? '; until then, the small circle shows the path with overhead at the top' : ''}.`;
    $('#ec-drift').innerHTML = h;
    const u = $('#ec-uselen'); u.textContent = `Use ${mmss(rec)}`; u.classList.toggle('hidden', !!st.series || rec === lenNow()); u.onclick = () => { st.len = rec; save(); el.querySelectorAll('[data-len]').forEach((x) => x.classList.toggle('on', +x.dataset.len === rec)); showLen(); showDrift(); };
    showLen();
  };
  // Build 282 (asked for: "allow them to change the eyepiece you are using for your assumptions and just state it clearly
  // right here"): the eyepiece the drift times assume, named, with the others one tap away.
  const showEp = () => {
    const ex = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const w = $('#ec-epwrap'), E = ctx.eyepieces || []; if (!w) return;
    if (E.length < 2) { w.innerHTML = ''; return; }
    const cur = Math.min(ctx.epIndex || 0, E.length - 1);
    w.innerHTML = `<p class="small" style="margin:8px 0 4px">These times assume the <b>${ex(E[cur].name)}</b> eyepiece (${Math.round(E[cur].mag)}×) is in the telescope. Swapped it? Tap the one you're using:</p>
      <div class="chips" id="ec-ep" role="group" aria-label="Eyepiece in the telescope">${E.map((e, i) => `<button data-ecep="${i}" class="${i === cur ? 'on' : ''}">${ex(e.name)} <span class="muted">${Math.round(e.mag)}×</span></button>`).join('')}</div>`;
    w.querySelectorAll('[data-ecep]').forEach((b) => b.onclick = () => {
      const i = +b.dataset.ecep, e = E[i]; ctx.epIndex = i; ctx.optics = { ...(ctx.optics || {}), epFl: e.fl, afov: e.afov, name: e.name };
      if (ctx.setEp) ctx.setEp(i); skyC = null; picC = null; showEp(); showDrift();
    });
  };
  const showLen = () => { const l = lenNow(); $('#ec-lennow').textContent = st.series ? `About ${mmss(Math.max(1, l))} for all of them at the current exposure.` : STACK_LENGTHS.includes(l) ? '' : `Stack length: ${mmss(l)}`; };
  // The sky moves the picture slowly (a fraction of a pixel a second at the live view's size), so each frame is compared
  // with one about 4 s earlier: a shift four times bigger than a second's, the measuring error the same.
  const hist = [];
  const measureDrift = (px, w, h) => {
    const now = performance.now();
    if (hist.length && (hist[hist.length - 1].w !== w || hist[hist.length - 1].h !== h)) hist.length = 0;
    if (hist.length && now - hist[hist.length - 1].t < 900) return;
    const p = prep(px, w, h, 1, 128), ref = hist.find((q) => now - q.t >= 3500 && now - q.t <= 6000) || (hist.length && now - hist[0].t >= 1800 ? hist[0] : null);
    hist.push({ a: p.a, t: now, w, h }); while (hist.length && now - hist[0].t > 6500) hist.shift();
    if (!ref) return;
    if (shakeNow() === 'shaking' || shake.shookBetween(ref.t, now)) {          // the sensors felt it: this comparison is spoiled
      vs.length = 0; const was = [orient, lin, unsteady]; orient = null; lin = null; unsteady = true; felt = true;
      if (was[0] !== orient || was[1] !== lin || was[2] !== unsteady) showDrift();
      return;
    }
    felt = false;
    const sh = phaseShift(ref.a, p.a, 128), dt = (now - ref.t) / 1000;
    if (sh.peak > 25) { vs.push([(sh.dx * p.k) / dt, (sh.dy * p.k) / dt]); if (vs.length > 6) vs.shift(); } else vs.length = 0;
    const was = [orient, lin, unsteady], sd = steadyDrift(vs), est = optics();
    orient = null; lin = null; unsteady = vs.length >= 4 && !sd;
    if (sd && ctx.skyAt) {
      try {
        const o = orientFrom(sd.vx, sd.vy, skyPath(ctx.skyAt, Date.now(), 60, 12), !!ctx.mirrored), kOpt = est && est.pxPerRad(Math.min(w, h));
        if (kOpt && (o.k / kOpt < 0.4 || o.k / kOpt > 2.5)) unsteady = true;     // not the sky's speed: a hand or a shake, not the Earth
        else orient = { ...o, w, h };
      } catch (e) { /* no path: leave it */ }
    } else if (sd) { const c = crossTime(sd.vx, sd.vy, w, h); if (c) lin = { ...sd, cross: c, w, h }; }
    if (was[0] !== orient || was[1] !== lin || was[2] !== unsteady) showDrift();
  };
  /** Over the live view: the target's path for the chosen length from a start dot (where to put the target) to an arrow,
   *  and the dashed box (what stays in every frame); or, before the picture's turn is known, a small circle showing the
   *  path as it runs in the sky, overhead at the top. */
  const overlay = (w, h) => {
    const L = lenNow(), D = picPath(w, h, L), lw = Math.max(2, w / 160);
    g.save(); g.lineWidth = lw; g.strokeStyle = 'rgba(255,210,90,0.9)'; g.fillStyle = 'rgba(255,210,90,0.9)'; g.lineJoin = 'round'; g.lineCap = 'round';
    if (D) {
      const B = boxOf(D, w, h), x0 = w / 2 - B.mx, y0 = h / 2 - B.my;
      if (B.x1 > B.x0 && B.y1 > B.y0) { g.setLineDash([w / 40, w / 60]); g.strokeRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); g.setLineDash([]); }
      g.beginPath(); D.forEach(([x, y], i) => (i ? g.lineTo(x0 + x, y0 + y) : g.moveTo(x0 + x, y0 + y))); g.stroke();
      g.beginPath(); g.arc(x0, y0, lw * 2.2, 0, 2 * Math.PI); g.fill();
      const [ax, ay] = D[D.length - 1], [bx, by] = D[D.length - 3] || D[0], a = Math.atan2(ay - by, ax - bx), hd = Math.max(lw * 5, Math.min(w, h) * 0.04), ex = x0 + ax, ey = y0 + ay;
      if (Math.hypot(ax, ay) > hd * 0.5) { g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - hd * Math.cos(a - 0.45), ey - hd * Math.sin(a - 0.45)); g.lineTo(ex - hd * Math.cos(a + 0.45), ey - hd * Math.sin(a + 0.45)); g.closePath(); g.fill(); }
    } else if (ctx.skyAt) {
      // the inset: the eyepiece's circle of sky, the path over the run (bold) and three times as long (faint)
      try {
        const est = optics(), s = Math.min(w, h) * 0.32, m = s * 0.08, cx = w - s / 2 - m, cy = s / 2 + m, r = s / 2;
        // faint: the path from half an hour before to half an hour after (the bend near the pole shows); bold: the run
        const now = Date.now(), P3 = skyPath(ctx.skyAt, now - 1800e3, 3600, 72, now), PB = skyPath(ctx.skyAt, now, Math.max(1, L), 12, now), ex = (q) => [q.x, -q.y];
        let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const q of PB) { const [x, y] = ex(q); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
        const k = est ? r / ((est.field * R2) / 2) : (0.8 * r) / Math.max(1e-9, Math.hypot(b - a, d - c) / 2), mx = (a + b) / 2, my = (c + d) / 2;
        g.fillStyle = 'rgba(10,14,30,0.72)'; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fill();
        g.strokeStyle = 'rgba(255,210,90,0.45)'; g.lineWidth = Math.max(1, lw / 2); g.stroke(); g.clip();
        const pt = (q) => { const [x, y] = ex(q); return [cx + k * (x - mx), cy + k * (y - my)]; };
        g.lineWidth = lw; g.strokeStyle = 'rgba(255,210,90,0.35)'; g.beginPath(); P3.forEach((q, i) => { const [x, y] = pt(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        g.strokeStyle = 'rgba(255,210,90,0.95)'; g.fillStyle = 'rgba(255,210,90,0.95)'; g.beginPath(); PB.forEach((q, i) => { const [x, y] = pt(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        const [sx, sy] = pt(PB[0]); g.beginPath(); g.arc(sx, sy, lw * 1.8, 0, 2 * Math.PI); g.fill();
        g.restore(); g.save();
        g.fillStyle = 'rgba(255,230,170,0.95)'; g.font = `${Math.round(s * 0.11)}px system-ui, sans-serif`; g.textAlign = 'center';
        g.fillText('↑ overhead', cx, cy - r * 0.68); g.fillText('in the sky', cx, cy + r * 0.82);
      } catch (e) { /* no sky: nothing to show */ }
    }
    g.restore();
  };
  const paint = (f) => {
    const bin = atob(f.data), n = f.width * f.height, px = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) px[i] = bin.charCodeAt(i);
    if (cv.width !== f.width || cv.height !== f.height) { cv.width = f.width; cv.height = f.height; }
    const img = g.createImageData(f.width, f.height);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const v = px[i]; img.data[j] = v; img.data[j + 1] = v; img.data[j + 2] = v; img.data[j + 3] = 255; }
    g.putImageData(applyStretch(img, st.view || 0), 0, 0);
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
    if (one) { msg('Tap to meter in the normal view (leave 1:1 first).'); return; }
    if (!info || busy) return;
    // the picture is fitted inside the canvas box (letterboxed in full screen): find the tapped picture pixel
    const b = cv.getBoundingClientRect(), k = Math.min(b.width / cv.width, b.height / cv.height), ox = b.left + (b.width - cv.width * k) / 2, oy = b.top + (b.height - cv.height * k) / 2;
    const x = (e.clientX - ox) / k, y = (e.clientY - oy) / k; if (x < 0 || y < 0 || x > cv.width || y > cv.height) return;
    meter(x, y);
  });
  // ---- views (Build 273; asked for: "the preview should be smaller with the controls arrayed around it. user can go
  // full screen or even 1:1 if they want to see more detail"). Full screen: the preview fills the phone. 1:1: one
  // camera pixel to one screen pixel, in colour: the middle of the camera's picture, as much of it as fits.
  const view = $('#ec-view'), dpr = () => window.devicePixelRatio || 1;
  let full = false, one = false, buf = null, fps11 = 0, t11 = performance.now();          // buf: the camera picture's size (in the preview's orientation)
  const crop11 = () => {
    if (!buf) return 1;
    const r = view.getBoundingClientRect();
    return Math.min(1, (r.width * dpr()) / buf.w, (r.height * dpr()) / buf.h);
  };
  // full screen lifts the preview out of the scrolling page onto the page itself (a fixed box inside iOS's scrolling area
  // can end up stuck or unreachable), leaving a placeholder of the same height, and puts it back on the way out
  let ph = null;
  const place = () => {
    if (full && !ph) { ph = document.createElement('div'); ph.style.height = `${view.offsetHeight}px`; view.parentNode.insertBefore(ph, view); document.body.appendChild(view); }
    else if (!full && ph) { ph.replaceWith(view); ph = null; }
  };
  me.cleanup = () => { full = false; place(); document.body.classList.remove('ecfullon'); };
  function showCrop() {
    const k = one ? '11' : st.mag ? 'mag' : 'whole';
    for (const id of ['whole', 'mag', '11']) { const b = $(`#ec-${id}`); if (b) { b.classList.toggle('on', id === k); b.setAttribute('aria-pressed', id === k); } }
    const d = $('#ec-cropis'); if (d) d.innerHTML = {
      whole: '<b>Preview crop: Full frame.</b> The camera\'s whole picture on screen. Best for finding the eyepiece\'s circle and centring it. Photos and stacks: the full picture.',
      mag: '<b>Preview crop: Centre.</b> Just the middle of the picture on screen, shown larger, with a sharpness number for focusing. Photos: still the full picture. Stacks: just this middle part, at more detail (good for a planet or a small target).',
      '11': '<b>Preview crop: Centre 1:1.</b> The middle on screen at full detail: one camera pixel to one screen pixel, nothing smoothed. Best for judging focus on a star or a planet. Photos and stacks: the full picture.',
    }[k];
  }
  const showViews = () => {
    place();
    view.classList.toggle('ecfull', full); view.classList.toggle('ec11', one); document.body.classList.toggle('ecfullon', full);
    showCrop(); $('#ec-fs11').classList.toggle('on', one); $('#ec-fs11').setAttribute('aria-pressed', one);
    $('#ec-fs').classList.toggle('on', full);
    if (!one) { cv.style.width = ''; cv.style.height = ''; view.style.height = ''; }
    showRead();
  };
  const showRead = () => { $('#ec-read').textContent = info ? `${fmtT(info.exposure)} · ISO ${Math.round(info.iso)} · focus ${(+$('#ec-focus').value).toFixed(3)}${one ? ' · 1:1' : ''}` : ''; };
  const setOne = (on) => {
    if (stacking) return;
    if (on && !one && !full) view.style.height = `${view.getBoundingClientRect().height}px`;   // keep the box the same size
    one = on; best = 0; showViews();
  };
  $('#ec-11').onclick = () => { if (st.mag && !stacking) setMag(false); setOne(true); }; $('#ec-fs11').onclick = () => setOne(!one);
  $('#ec-fs').onclick = () => { full = true; showViews(); };
  const leaveFull = () => { full = false; if (one) view.style.height = ''; one = false; showViews(); };
  $('#ec-fsx').onclick = leaveFull; $('#ec-fsx2').onclick = leaveFull;
  document.addEventListener('keydown', (e) => { if (full && e.key === 'Escape') leaveFull(); });
  const paintRGB = (f) => {
    const bin = atob(f.data), n = f.width * f.height;
    if (cv.width !== f.width || cv.height !== f.height) { cv.width = f.width; cv.height = f.height; }
    const img = g.createImageData(f.width, f.height), gr = new Uint8ClampedArray(n);
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 4, k += 3) { const r = bin.charCodeAt(k), gg = bin.charCodeAt(k + 1), b = bin.charCodeAt(k + 2); img.data[j] = r; img.data[j + 1] = gg; img.data[j + 2] = b; img.data[j + 3] = 255; gr[i] = (r * 54 + gg * 183 + b * 19) >> 8; }
    g.putImageData(applyStretch(img, st.view || 0), 0, 0);
    cv.style.width = `${f.width / dpr()}px`; cv.style.height = `${f.height / dpr()}px`;
    return gr;
  };
  const badge = setInterval(() => {
    if (me.stop) { clearInterval(badge); return; }
    const st2 = shakeNow(), b = $('#ec-still'); if (!b) return;
    b.textContent = st2 === 'shaking' ? 'Shaking' : st2 === 'settling' ? 'Settling…' : st2 === 'still' ? 'Steady' : '';
    b.className = `ecstill ${st2 || ''}`;
  }, 300);
  const loop = async () => {
    while (!me.stop) {
      if (busy || !info) { await new Promise((r) => setTimeout(r, 200)); continue; }
      try {
        if (one) {
          const c = crop11(), f = await withTime(plug.rgbFrame({ crop: c, max: 2048 }), 4000 + 2000 * (info.exposure || 0), 'colour frame');
          if (me.stop) break; if (!one) continue;
          const gr = paintRGB(f), sh = sharpness(gr, f.width, f.height); best = Math.max(best, sh);
          const tn = performance.now(); fps11 = fps11 ? 0.8 * fps11 + 0.2 * (1000 / Math.max(1, tn - t11)) : 1000 / Math.max(1, tn - t11); t11 = tn;
          // what 1:1 is showing, to check on the phone: picture size, out of the camera's live picture, frames a second
          $('#ec-sharp').textContent = `1:1 · sharpness ${Math.round(sh)}${best > sh * 1.05 ? ` · best ${Math.round(best)}` : ''} · ${f.width}×${f.height} of ${buf ? `${Math.round(buf.w)}×${Math.round(buf.h)}` : '?'} · ${fps11.toFixed(1)}/s`; showRead();
          continue;
        }
        const crop = st.mag ? 0.15 : 1, f = await withTime(plug.frame({ crop }), 4000 + 1000 * (info.exposure || 0), 'frame');
        if (me.stop) break; if (one) continue;
        // the camera picture's size, from how much this frame was shrunk (block) and cropped
        buf = { w: (f.width * (f.block || 1)) / (f.crop || crop), h: (f.height * (f.block || 1)) / (f.crop || crop) };
        const px = paint(f);
        measureDrift(px, f.width, f.height); overlay(f.width, f.height); drawSpot(f.width, f.height); showRead();
        if (st.mag) {
          if (lastPos !== f.lensPosition) { lastPos = f.lensPosition; }
          const sh = sharpness(px, f.width, f.height); best = Math.max(best, sh);
          $('#ec-sharp').textContent = `Sharpness ${Math.round(sh)}${best > sh * 1.05 ? ` · best so far ${Math.round(best)}` : ' · best so far'}`;
        } else $('#ec-sharp').textContent = '';
      } catch (e) { msg(`Live view stopped: ${e.message || e}`); await new Promise((r) => setTimeout(r, 1000)); }
    }
  };

  // Build 283 (asked for: "Maybe we should actually use the word crop … full frame, central area, centre one-to-one"):
  // one Crop group, one choice at a time. Centre = the middle 15% of the picture, larger, with the sharpness number.
  const setMag = (on) => { if (one) setOne(false); if (st.mag !== on) { st.mag = on; best = 0; spot = null; save(); orient = null; lin = null; unsteady = false; picC = null; vs.length = 0; hist.length = 0; showDrift(); } showCrop(); };
  $('#ec-mag').onclick = () => setMag(true); $('#ec-whole').onclick = () => setMag(false);
  showCrop();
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
    const iso = p.iso === 'min' ? info.minISO : p.iso === 'high' ? Math.min(info.maxISO, Math.max(info.minISO, 1600)) : Math.min(info.maxISO, Math.max(info.minISO, 400));
    expose(Math.min(p.t, info.maxExposure), iso).catch((x) => msg(x.message || String(x)));
    if (p.id === 'faint' && !st.view) setView(2);
    if (p.id === 'faint') msg(`Faint fuzzy: ${fmtT(Math.min(p.t, info.maxExposure))} at ISO ${Math.round(iso)}, the longest this camera allows, and the screen brightened. Stack for a minute or more to smooth the grain.`);
  });
  const setView = (v) => { st.view = v; save(); el.querySelectorAll('[data-view]').forEach((x) => x.classList.toggle('on', +x.dataset.view === v)); };
  el.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => setView(+b.dataset.view));
  // ---- stacking (Build 269)
  let stacking = null;
  const lockControls = (on) => { el.querySelectorAll('#ec-lens button, #ec-crop button, #ec-focus, #ec-fm, #ec-fp, #ec-af, #ec-goinf, #ec-inf, #ec-infhere, #ec-snap, #ec-len button, #ec-mode button, #ec-count button, #ec-gap button').forEach((b) => { b.disabled = on; }); };
  const settingsLine = () => { const l = lenses.find((x) => x.id === info.lens), wide = lenses.find((x) => x.kind === 'wide'); return `${l ? lensLabel(l, wide) : ''} lens · focus ${(+$('#ec-focus').value).toFixed(3)} · ${fmtT(info.exposure)} · ISO ${Math.round(info.iso)}${st.mag ? ' · middle only' : ''}`; };
  el.querySelectorAll('[data-len]').forEach((b) => b.onclick = () => { st.len = +b.dataset.len; save(); el.querySelectorAll('[data-len]').forEach((x) => x.classList.toggle('on', x === b)); showLen(); showDrift(); });
  // (a different crop: the drift is measured again, in setMag)
  const showMode = () => {
    el.querySelectorAll('[data-mode]').forEach((x) => { const on = (x.dataset.mode === 'series') === !!st.series; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    $('#ec-stackopts').classList.toggle('hidden', !!st.series); $('#ec-seropts').classList.toggle('hidden', !st.series);
    $('#ec-modeis').textContent = st.series ? 'Separate full-size photos, one after another, each saved as it is.' : 'Many exposures lined up and added together into one picture: smoother, more detail.';
    $('#ec-modehelp').textContent = st.series ? `Each photo goes to ${where} as it's taken. Good for picking the sharpest moments of the Moon or a planet later, or for stacking on a computer.` : `In the stack, edges fewer frames reached are shaded. Frames the app can't line up (a bump, a cloud, the target gone) or that are much blurrier than the rest are set aside. The finished stack goes to ${where}.`;
    if (!stacking) $('#ec-stack').textContent = st.series ? 'Start the photos' : 'Start stacking';
    showEp(); showLen(); showDrift();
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
        if (!(await waitStill(5000, () => { $('#ec-stat').textContent = `Waiting for the shaking to stop… (${done} of ${n} taken)`; }))) $('#ec-stat').textContent = `Still shaking after 5 s: taking ${done + 1} anyway`;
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
    if (one) { one = false; showViews(); }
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
        const tq = performance.now();
        const f = await withTime(plug.rgbFrame({ crop: st.mag ? 0.15 : 1, max: 960 }), 4000 + 2000 * info.exposure, 'colour frame');
        if (run.stop || me.stop) break;
        if (S && shake.shookBetween(tq - 1000 * fe, performance.now())) {    // the sensors felt a shake while it was taken
          S.tried++; S.why.shaken = (S.why.shaken || 0) + 1; lastNote = 'last set aside: shaken'; continue;
        }
        const bin = atob(f.data), px = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);
        // the exposure was changed during the stack: bring this frame to the first frame's brightness (gamma 2.2)
        if (!E0) E0 = E; else if (Math.abs(E / E0 - 1) > 0.02) { const k = Math.pow(E0 / E, 1 / 2.2); for (let i = 0; i < px.length; i++) px[i] = Math.min(255, Math.round(px[i] * k)); }
        if (!S || S.w !== f.width || S.h !== f.height) S = new Stacker(f.width, f.height, 3);
        const r = S.add(px);
        if (!r.used) lastNote = `last set aside: ${r.why}`; else light += fe;
        if (cv.width !== S.w || cv.height !== S.h) { cv.width = S.w; cv.height = S.h; }
        g.putImageData(applyStretch(new ImageData(S.render(true), S.w, S.h), st.view || 0), 0, 0);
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
      if (!(await waitStill(5000, () => { b.textContent = 'Wait: shaking…'; }))) msg('It was still shaking after 5 s, so the photo was taken anyway.');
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
