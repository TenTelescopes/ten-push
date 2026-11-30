// Shared helper for the screenshot scripts in this folder: opens the app in a phone-size headless browser with
// simulated sensors, a fixed night-time clock and a big-city test location (Toronto), so no screenshot shows a private place.
// Needs Node with Playwright and Chromium, and the app served from docs/ on port 8765:
//   python3 -m http.server 8765 --directory docs
// shared helpers for the browser checks
const { chromium, devices } = require('playwright');
exports.open = async ({ sim = true, time = '2026-11-29T02:30:00Z', clock = true, skip = true, state = null, h = 760, geo = { latitude: 43.65, longitude: -79.38 } } = {}) => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: h }, deviceScaleFactor: 2, timezoneId: 'America/Toronto', geolocation: geo, permissions: ['geolocation'] });
  const p = await ctx.newPage(); const errs = []; p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errs.push(e.message));
  if (clock) await p.clock.install({ time: new Date(time) });
  await p.goto('http://localhost:8765/' + (sim ? '?sim' : ''));
  if (clock) await p.clock.runFor(4000);
  await p.waitForTimeout(2600);
  const tick = async (ms) => { if (clock) await p.clock.runFor(ms); else await p.waitForTimeout(ms); };
  if (skip) { await p.click('#ob-skip'); await tick(300); }
  const txt = async (sel) => ((await p.locator(sel).first().innerText().catch(() => '(none)')) || '').replace(/\n+/g, ' / ');
  const shot = async (name) => { await p.waitForTimeout(250); await p.screenshot({ path: name + '.png' }); };
  const overlays = () => p.evaluate(() => [...document.querySelectorAll('.overlay')].filter((e) => !e.classList.contains('hidden')).map((e) => e.id).join(','));
  const gateHidden = () => p.evaluate(() => document.querySelector('#gate').classList.contains('hidden'));
  const closeOverlays = () => p.evaluate(() => document.querySelectorAll('.overlay').forEach((e) => { if (e.id !== 'gate') e.classList.add('hidden'); }));
  // sim sensors on, then through Observe's start-up steps to an alignment; ends on Find
  const alignViaObserve = async () => {
    await p.click('#gate-sim'); await tick(700);
    await p.click('#hb-home'); await tick(300); await p.click('[data-act="observe"]'); await tick(200); await p.click('#l-go'); await tick(400);
    await p.click('#dockq [data-ask="top-sky"]').catch(() => {}); await tick(900);
    await p.locator('#skycheck button', { hasText: /^Skip/ }).first().click().catch(() => {}); await tick(800);
    await p.click('#fb-next').catch(() => {}); await tick(800);
    for (let i = 0; i < 2; i++) { const star = await txt('#tab-align .target-h .name'); await p.evaluate((s) => window.simGoto(s), star); await tick(1200); await p.click('#a-ok'); await tick(1200); }
    await tick(600);
  };
  return { b, p, errs, tick, txt, shot, overlays, gateHidden, closeOverlays, alignViaObserve };
};
