// The three screens for the picture on the Ten Telescopes GitHub profile page (repository TenTelescopes/TenTelescopes,
// images/skyward-pushto-three-screens.jpg). Run from this folder after `mkdir -p out`:  node profile-shots.js
// then:  python3 three_screens.py out/p1-start.png out/p2-find.png out/p3-eye.png out/skyward-pushto-three-screens.jpg
const { open } = require('./lib.js');
(async () => {
  const t = await open({ sim: true, skip: true, h: 760, geo: { latitude: 43.65, longitude: -79.38 } }); const { p, tick } = t;
  const quiet = () => p.evaluate(() => { const x = document.querySelector('#toast'); if (x) x.style.display = 'none'; });
  // a returning user's start screen: tour dismissed, phone position chosen
  await p.locator('button', { hasText: "I'll find my way" }).click().catch(() => {}); await tick(400);
  await p.click('.mr-ask'); await tick(300); await p.click('#dockq [data-ask="top-sky"]'); await tick(3800);
  await p.evaluate(() => { document.querySelector('#gate-sim').style.visibility = 'hidden'; });
  await p.waitForTimeout(2600); await quiet();
  await p.screenshot({ path: 'out/p1-start.png' });
  await p.evaluate(() => { document.querySelector('#gate-sim').style.visibility = ''; });
  await t.alignViaObserve();
  await p.click('[data-tab="find"]'); await tick(900); await quiet();
  await p.screenshot({ path: 'out/p2-find.png' });
  await p.fill('#tab-find input[type="search"], #tab-find input', 'M45').catch(() => {}); await tick(900);
  await p.locator('#tab-find button, #tab-find li, #tab-find .row', { hasText: 'M45' }).first().click(); await tick(1500);
  await p.evaluate((s) => window.simGoto(s), 'M45'); await tick(4000);
  await p.evaluate(() => { const e = document.querySelector('#eyeview'), m = document.querySelector('main'); const h = [...document.querySelectorAll('#tab-push h3')].find((x) => /eyepiece/i.test(x.textContent)); const top = (h || e).getBoundingClientRect().top - m.getBoundingClientRect().top; m.scrollTop += top - 10; });
  await tick(1500); await quiet();
  await p.screenshot({ path: 'out/p3-eye.png' });
  if (t.errs.length) console.log('errs', t.errs.join('|').slice(0, 300));
  await t.b.close();
})();
