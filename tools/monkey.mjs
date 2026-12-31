// Chaos monkey: taps, swipes, drags, scrolls, back, hide/show, resize/rotate, time jumps, sensor jitter, rapid double-taps.
// node monkey2.mjs <seeds> <steps> [startHour]
import pw from 'playwright'; const { chromium } = pw;
const SEED0 = +process.argv[2] || 1, STEPS = +process.argv[3] || 300; const SEEDS = SEED0;
import fs from 'fs'; const OUT = `./mk-${SEED0}.txt`; fs.writeFileSync(OUT, '');
const log = (s) => fs.appendFileSync(OUT, s + '\n');
const b = await chromium.launch();
const findings = new Map(); const note = (k, v) => { if (!findings.has(k)) { findings.set(k, { n: 0, v }); log('NEW ' + k + '\n    after: ' + v); } findings.get(k).n++; };
const starts = ['2026-12-31T21:30:00-05:00', '2026-12-31T14:00:00-05:00', '2027-01-01T05:50:00-05:00', '2026-06-21T22:30:00-04:00', '2026-12-31T23:58:00-05:00'];
const places = [[43.55, -80.25, 'America/Toronto'], [-33.87, 151.2, 'Australia/Sydney'], [64.15, -21.94, 'Atlantic/Reykjavik'], [1.35, 103.8, 'Asia/Singapore']];
for (let seed = SEED0; seed <= SEEDS; seed++) {
  let rnd = seed * 7919 + 104729; const R = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280); const pick = (a) => a[Math.floor(R() * a.length)];
  const [lat, lon, tz] = places[(seed - 1) % places.length];
  const W = pick([320, 360, 390, 430]), H = pick([640, 740, 844, 932]);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, permissions: ['geolocation'], geolocation: { latitude: lat, longitude: lon }, timezoneId: tz });
  const p = await ctx.newPage(); const path = [];
  await p.clock.install({ time: new Date(starts[(seed - 1) % starts.length]) });
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  p.on('pageerror', (e) => note('pageerror: ' + e.message.slice(0, 180), path.slice(-8).join(' > ')));
  p.on('console', (m) => { if (m.type() === 'error' && !/net::|Failed to load|ERR_|Failed to fetch|NetworkError/.test(m.text())) note('console: ' + m.text().slice(0, 160), path.slice(-6).join(' > ')); });
  p.on('dialog', (d) => { note('native dialog: ' + d.message().slice(0, 90), path.slice(-4).join(' > ')); d.dismiss(); });
  p.on('crash', () => note('PAGE CRASH', path.slice(-8).join(' > ')));
  await p.addInitScript(() => { window.open = () => null;
    const st = window.setTimeout; window.__tc = {};
    window.setTimeout = function (fn, ms, ...a) { if (!ms || ms < 5) { const k = (new Error().stack || '').split('\n').slice(2, 4).join(' | ').replace(/https?:\/\/[^/]+\//g, ''); window.__tc[k] = (window.__tc[k] || 0) + 1; } return st.call(this, fn, ms, ...a); };
    const si = window.setInterval; window.setInterval = function (fn, ms, ...a) { const k = 'INTERVAL ' + ms + ' ' + (new Error().stack || '').split('\n').slice(2, 3).join('').replace(/https?:\/\/[^/]+\//g, ''); window.__tc[k] = (window.__tc[k] || 0) + 1; return si.call(this, fn, ms, ...a); };
    const ra = window.requestAnimationFrame; window.requestAnimationFrame = function (fn) { window.__tc.RAF = (window.__tc.RAF || 0) + 1; return ra.call(this, fn); };
  });
  await p.goto('http://localhost:8766/?sim', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  let lastBusy = Date.now();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Debugger.enable');
  let stepAt = Date.now(), dumped = false;
  const dog = setInterval(async () => {
    if (dumped || Date.now() - stepAt < 25000) return; dumped = true;
    log('WATCHDOG: step stuck for 25 s after ' + path.slice(-6).join(' > '));
    try { const paused = new Promise((res) => cdp.once('Debugger.paused', res)); await cdp.send('Debugger.pause'); const ev = await Promise.race([paused, new Promise((r) => setTimeout(() => r(null), 5000))]);
      if (!ev) log('  could not pause: page not running JS (harness wait, not a page loop)');
      else { log('  PAGE JS STACK:'); for (const f of ev.callFrames.slice(0, 12)) log(`   ${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.location.lineNumber + 1}`);
        try { const r = await cdp.send('Debugger.evaluateOnCallFrame', { callFrameId: ev.callFrames[0].callFrameId, expression: 'JSON.stringify(Object.entries(window.__tc||{}).sort((a,b)=>b[1]-a[1]).slice(0,12))' }); log('  zero-delay timers: ' + (r.result && r.result.value)); } catch (e) { log('  eval failed ' + e.message); }
        await cdp.send('Debugger.resume'); }
    } catch (e) { log('  dump failed ' + e.message); }
  }, 3000);
  for (let i = 0; i < STEPS; i++) {
    const r = R();
    try {
      if (r < 0.50) {                                                // tap a visible control
        const n = await p.evaluate(() => { const els = [...document.querySelectorAll('button,a[href],[role=button],input[type=checkbox],input[type=radio],select,summary,.chip,[data-k],[data-act],[data-go],canvas')].filter((e) => { const q = e.getBoundingClientRect(); if (!q.width || e.disabled) return false; const x = q.left + q.width / 2, y = q.top + q.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t) || t.contains(e)); }); window.__c = els; return els.map((e) => String(e.innerText || e.getAttribute('aria-label') || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30)); });
        if (!n.length) { path.push('(none)'); continue; }
        const k = Math.floor(R() * n.length); path.push(n[k]);
        const box = await p.evaluate((k) => { const e = window.__c[k]; if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % Math.max(1, e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); return null; } const q = e.getBoundingClientRect(); return [q.left + q.width * (0.2 + 0.6 * Math.random()), q.top + q.height * (0.2 + 0.6 * Math.random())]; }, k);
        if (box) { await p.touchscreen.tap(box[0], box[1]); if (R() < 0.12) { path.push('(double)'); await p.touchscreen.tap(box[0], box[1]); } }
      } else if (r < 0.62) {                                         // swipe (finger drag) anywhere
        const x1 = R() * W, y1 = R() * H, x2 = R() * W, y2 = R() * H; path.push('(swipe)');
        await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up();
      } else if (r < 0.72) { path.push('(scroll)'); await p.mouse.move(W / 2, H / 2); await p.mouse.wheel(0, (R() - 0.4) * 1500); }
      else if (r < 0.76) { path.push('(back)'); await p.goBack({ timeout: 1500 }).catch(() => {}); if (!/localhost:8766/.test(p.url())) { await p.goto('http://localhost:8766/?sim'); } }
      else if (r < 0.80) {                                           // app switched away and back
        path.push('(hide/show)'); await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); });
        await p.clock.fastForward(Math.floor(R() * 600000)); await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); window.dispatchEvent(new Event('focus')); });
      } else if (r < 0.83) { const w2 = R() < 0.5 ? H : W, h2 = w2 === H ? W : H; path.push(`(rotate ${w2}x${h2})`); await p.setViewportSize({ width: w2, height: h2 }); await p.waitForTimeout(150); await p.setViewportSize({ width: W, height: H }); }
      else if (r < 0.87) { const ms = Math.floor(R() * 3) === 0 ? 3 * 3600e3 : Math.floor(R() * 120000); path.push(`(time +${Math.round(ms / 60000)}m)`); await p.clock.fastForward(ms); }
      else if (r < 0.91) { path.push('(point)'); await p.evaluate(() => { try { const n = ['Saturn', 'Jupiter', 'Capella', 'M42', 'Moon', 'Polaris', 'Sirius', 'Vega']; window.simGoto && simGoto(n[Math.floor(Math.random() * n.length)], (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30); } catch (e) {} }); }
      else if (r < 0.94) { path.push('(type)'); const inp = await p.$('input[type=search]:visible, input[type=text]:visible, input[type=number]:visible'); if (inp) { await inp.fill(pick(['saturn', 'm', '', 'zzz', '-5', '9999', 'the moon', '<b>x</b>', '😀'])); } }
      else { path.push('(rapid)'); for (let j = 0; j < 6; j++) await p.touchscreen.tap(R() * W, R() * H); }
    } catch (e) { if (!/Target closed|navigation|detached/.test(e.message)) note('harness: ' + e.message.slice(0, 120), path.slice(-4).join(' > ')); }
    if (!/localhost:8766\/(\?sim)?$/.test(p.url()) && !/localhost:8766\/index/.test(p.url())) { path.push('(left app: ' + p.url().replace('http://localhost:8766','') + ', back)'); await p.goto('http://localhost:8766/?sim').catch(() => {}); await p.waitForTimeout(1500); }
    stepAt = Date.now();
    if (process.env.TRACE) log(`  ${i} ${path[path.length-1]} t=${Date.now()%100000}`);
    await p.clock.runFor(150 + Math.floor(R() * 600)).catch(() => {});
    await p.waitForTimeout(60);
    if (i % 50 === 0) log(`step ${i}`);
    if (i % 25 === 0) {
      const st = await p.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 2) out.push('page scrolls sideways ' + document.documentElement.scrollWidth); if (!document.body.innerText.trim()) out.push('blank page'); const dlgs = [...document.querySelectorAll('.camwin, .modal, dialog[open]')].filter((d) => d.offsetParent).length; if (dlgs > 1) out.push(dlgs + ' overlays stacked'); return out; }).catch(() => ['evaluate failed (page hung?)']);
      st.forEach((s) => note('state: ' + s, path.slice(-6).join(' > ')));
      const t0 = Date.now(); await p.evaluate(() => 1).catch(() => {}); if (Date.now() - t0 > 3000) note('slow: page took ' + (Date.now() - t0) + ' ms to answer', path.slice(-6).join(' > '));
    }
  }
  clearInterval(dog); await ctx.close();
  log(`seed ${seed} done (${W}x${H}, ${tz}, start ${starts[(seed - 1) % starts.length]})`);
}
await b.close();
for (const [k, o] of findings) log(`${o.n}× ${k}`);
log('distinct findings ' + findings.size);
