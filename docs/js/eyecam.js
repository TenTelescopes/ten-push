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
// Needs the iPhone app: a web page cannot set an iPhone camera's focus or exposure.

const fmtT = (s) => (s >= 0.5 ? `${s.toFixed(1)} s` : `1/${Math.round(1 / s)} s`);
const PRESETS = [   // starting points only; the sliders take it from there
  { id: 'moon', name: 'Moon', t: 1 / 250, iso: 'min' },
  { id: 'planet', name: 'Planet', t: 1 / 60, iso: 'mid' },
  { id: 'star', name: 'Bright star', t: 1 / 4, iso: 'mid' },
];
const lensLabel = (l, wide) => {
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
  if (!plug) {
    el.innerHTML = `${ctx.back}<h2>Eyepiece camera</h2>
      <p>Taking pictures through the eyepiece needs the Ten Push iPhone app: a web page can't set an iPhone camera's focus or exposure.</p>`;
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
    const r = await withTime(plug.setExposure({ seconds: t, iso }), 8000 + 2000 * t, 'exposure');
    info.exposure = r.exposure; info.iso = r.iso; st.t = r.exposure; st.iso = r.iso; save(); showExp();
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
  const loop = async () => {
    while (!me.stop) {
      if (busy || !info) { await new Promise((r) => setTimeout(r, 200)); continue; }
      try {
        const f = await withTime(plug.frame({ crop: st.mag ? 0.15 : 1 }), 4000 + 1000 * (info.exposure || 0), 'frame');
        if (me.stop) break;
        const bin = atob(f.data), n = f.width * f.height, px = new Uint8ClampedArray(n);
        for (let i = 0; i < n; i++) px[i] = bin.charCodeAt(i);
        if (cv.width !== f.width || cv.height !== f.height) { cv.width = f.width; cv.height = f.height; }
        const img = g.createImageData(f.width, f.height);
        for (let i = 0, j = 0; i < n; i++, j += 4) { const v = px[i]; img.data[j] = v; img.data[j + 1] = v; img.data[j + 2] = v; img.data[j + 3] = 255; }
        g.putImageData(img, 0, 0);
        if (st.mag) {
          if (lastPos !== f.lensPosition) { lastPos = f.lensPosition; }
          const sh = sharpness(px, f.width, f.height); best = Math.max(best, sh);
          $('#ec-sharp').textContent = `Sharpness ${Math.round(sh)}${best > sh * 1.05 ? ` · best so far ${Math.round(best)}` : ' · best so far'}`;
        } else $('#ec-sharp').textContent = '';
      } catch (e) { msg(`Live view stopped: ${e.message || e}`); await new Promise((r) => setTimeout(r, 1000)); }
    }
  };

  $('#ec-mag').onclick = () => { st.mag = !st.mag; best = 0; save(); const b = $('#ec-mag'); b.classList.toggle('on', st.mag); b.setAttribute('aria-pressed', st.mag); b.textContent = st.mag ? 'Whole picture' : 'Magnify the middle'; };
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
  $('#ec-timer').onclick = () => { st.timer = st.timer === 3 ? 10 : st.timer === 10 ? 0 : 3; save(); $('#ec-timer').textContent = st.timer ? `${st.timer} s delay` : 'No delay'; };
  $('#ec-snap').onclick = async () => {
    if (busy || !info) return; busy = true; const b = $('#ec-snap');
    try {
      for (let s = st.timer; s > 0 && !me.stop; s--) { b.textContent = `Hands off… ${s}`; await new Promise((r) => setTimeout(r, 1000)); }
      b.textContent = 'Taking it…';
      const r = await withTime(plug.snap(), 15000 + 1000 * (info.exposure || 0), 'photo'), fpos = +$('#ec-focus').value;
      toast('Saved to Photos'); msg(`Saved to Photos (${r.width} × ${r.height}), ${fmtT(info.exposure)} at ISO ${Math.round(info.iso)}, lens at ${fpos.toFixed(3)}.`);
      nlog('eyecam-photo', { lens: info.lensKind, exposure: info.exposure, iso: info.iso, focus: fpos });
    } catch (e) { msg(`The photo failed: ${e.message || e}`); }
    b.textContent = 'Take photo'; busy = false;
  };
  await openLens(st.lens);
  loop();
}
