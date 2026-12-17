// The three screenshots at the top of README.md (copy out/start.png, out/observe.png and out/plan.png to media/shots/).
// Run from this folder after `mkdir -p out`:  node readme-shots.js
const { open } = require('./lib.js');
(async () => {
  // a big-city test location (Toronto), so no screenshot carries a private place
  // the clock is a real evening, so the forecast and the week's highlight load; change it to tonight when retaking
  const t = await open({ sim: true, skip: true, h: 844, time: '2026-12-18T02:30:00Z', geo: { latitude: 43.65, longitude: -79.38 } }); const { p, tick } = t;
  const quiet = () => p.evaluate(() => { const x = document.querySelector('#toast'); if (x) x.style.display = 'none'; });
  await p.waitForTimeout(2500);
  // a returning user's start screen: the welcome card answered, the Home Screen card put off (Dec 17)
  await p.locator('#launch .welcome button', { hasText: 'find my way' }).click().catch(() => {}); await tick(300);
  await p.click('#l-a2hs summary').catch(() => {}); await tick(200); await p.click('#a2hs-later').catch(() => {}); await tick(300);
  for (let i = 0; i < 20 && /Getting the forecast/.test(await t.txt('#launch')); i++) { await p.waitForTimeout(1000); await tick(200); }   // forecast and highlights come over the network
  await quiet();
  await p.evaluate(() => { document.querySelector('#gate-sim').style.visibility = 'hidden'; });   // the desktop-only test button
  await p.screenshot({ path: 'out/start.png' });
  await p.evaluate(() => { document.querySelector('#gate-sim').style.visibility = ''; });
  console.log('start text:', (await t.txt('#launch')).slice(0, 400));
  await t.alignViaObserve();
  await p.click('[data-tab="plan"]'); await tick(800);
  await p.locator('#tab-plan button', { hasText: 'Build a plan for me' }).click(); await tick(1500);
  await p.evaluate(() => { const h = [...document.querySelectorAll('#tab-plan *')].find((e) => /^Your plan/.test(e.textContent || '') && e.children.length <= 2); const m = document.querySelector('main'); if (h) m.scrollTop += h.getBoundingClientRect().top - m.getBoundingClientRect().top + 2; });
  await tick(300); await quiet(); await p.screenshot({ path: 'out/plan.png' });
  await p.click('[data-tab="push"]'); await tick(900);
  const sat = p.locator('#tab-push .svpicks button', { hasText: 'Saturn' });
  await ((await sat.count()) ? sat.first() : p.locator('#tab-push .svpicks button').nth(1)).click(); await tick(1500);
  // part way through the push: aim the scope 14° short of the target
  const name = await t.txt('#tab-push .target-h .name');
  await p.evaluate((s) => window.simGoto(s, -4, 7), name); await tick(6000);
  await p.locator('#waypt button', { hasText: '×' }).click().catch(() => {}); await tick(400);
  await quiet(); await p.screenshot({ path: 'out/observe.png' });
  console.log('observe:', name, '|', await t.txt('#tab-push .guide'), '|', await t.txt('#pstat'));
  await p.evaluate(() => document.querySelector('main').scrollTo(0, 0));
  await p.click('#z-big'); await tick(300); await p.click('#z-big'); await tick(300);
  await p.click('[data-tab="game"]'); await tick(700); await quiet(); await p.screenshot({ path: 'out/play.png' });
  if (t.errs.length) console.log('errs', t.errs.join('|').slice(0, 300));
  await t.b.close();
})();
