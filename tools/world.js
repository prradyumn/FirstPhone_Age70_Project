/* Plays the world version of Stage 3 and screenshots each beat → ../shots/world_*.png
   PORT=8778 node world.js   (serve ../game first: python3 -m http.server 8778 from game/) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const PORT = process.env.PORT || 8778, OUT = path.join(__dirname, '../shots'); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const shot = async n => { await p.screenshot({ path: path.join(OUT, `world_${n}.png`) }); console.log('shot', n); };
  const click = async sel => { await p.locator(sel).first().click({ force: true, timeout: 3000 }).catch(e => console.log('click miss', sel)); };
  await p.goto(`http://localhost:${PORT}/world.html?at=3`);
  await wait(900); await click('#stage > div[style*="z-index:95"]'); /* skip the stage card */
  await wait(700); await shot('01a_sky'); await wait(1500); await shot('01b_fields'); await wait(1300); await shot('01c_gate'); await wait(1300); await shot('01d_arrive'); await wait(1800); await shot('02_dadi');
  const ready = () => p.waitForFunction(() => { const c = document.querySelector('#scene .cta'); return c && !c.classList.contains('off'); }, null, { timeout: 12000 });
  const next = async () => { await p.waitForFunction(() => { const c = document.querySelector('#scene .cta'); return c && !c.classList.contains('off'); }, null, { timeout: 8000 }); await p.evaluate(() => document.querySelector('#scene .cta').click()); };
  for (let i = 0; i < 4; i++) { await ready(); await wait(300); await shot(`03_need${i + 1}`); await next(); }
  await wait(3500); await shot('04_find');
  /* tap the gift in the 3D world, like a player would */
  const xy = await p.evaluate(() => { const W = window.__W, v = W.hotspots[0].group.position.clone().project(W.camera), r = document.getElementById('world').getBoundingClientRect(); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height }; });
  await p.mouse.click(xy.x, xy.y); await wait(900); await shot('05_walk');
  await p.waitForFunction(() => !window.__W.inputOn, null, { timeout: 15000 }); await wait(1900); await shot('06_gift');
  await p.waitForSelector('.coach .skip', { timeout: 15000 }); await wait(500); await shot('07_coach');
  await p.evaluate(() => document.querySelector('.coach .skip').click()); await wait(800); await shot('07_play');
  const ph = await p.locator('#scene .phone .scr').boundingBox();
  if (ph) { await p.mouse.click(ph.x + ph.width / 2, ph.y + ph.height * .45); }
  await wait(6500); await shot('08_cards');
  await next(); await wait(1600); await shot('09a_lanterns'); await wait(2000); await shot('09b_lanterns'); await next(); await wait(500); await shot('09c_iris'); await wait(1500); await shot('10_unlock');
  console.log('scene', await p.evaluate(() => window.__G.S.scene), 'cards', await p.evaluate(() => window.__G.S.cards.join(',')));
  console.log('ERRORS', JSON.stringify(errors));
  await b.close();
})();
