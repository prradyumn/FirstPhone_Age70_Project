/* Screenshots of the cinematic beats mid-animation → ../shots/beat_*.png
   PORT=8778 node beats.js */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: path.join(__dirname, 'node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**fonts.googleapis.com/**', r => r.abort());
  const W = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: path.join(__dirname, `../shots/beat_${n}.png`) });
  await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await W(1000);
  await p.evaluate(() => { const g = window.__G; g.S.name = 'Riya'; for (let i = 1; i <= 8; i++) SHOWN[i] = 1; g.S.cards = []; g.sBeDadi(); });
  await W(420); await shot('1_pov');
  await W(1200); await p.evaluate(() => { const s = document.querySelector('.coach .skip'); s && s.click(); });
  await W(600); await p.evaluate(() => { window.__G.awardCard('tap'); Motion.cardMoment('tap'); }); await W(450); await shot('2_card');
  await W(1800); await p.evaluate(() => Motion.sunWash(document.querySelector('#scene .phone'))); await W(500); await shot('3_sun');
  await W(1500); await p.evaluate(() => { window.__G.S.cfg.size = 'L'; window.__G.S.preBuild = JSON.parse(JSON.stringify(window.__G.S.cfg)); window.__G.S.preBuild.size = 'S'; window.__G.S.curBuild = { secs: 20, inside: true, changes: [{ k: 'size', text: 'Size: Big' }] }; window.__G.S.curQ = { id: 'q_size', q: 'Will BIGGER icons and words help her see and tap?', ctl: ['size'], cards: ['small', 'tap'] }; window.__G.sLog({ fails: 1, time: 21, success: true, patience: 60 }); });
  await W(2200); await shot('4_compare');
  await p.evaluate(() => Motion.shrinkOut(() => window.__G.sDayIntro())); await W(380); await shot('5_shrink');
  console.log('ERRORS', JSON.stringify(errs));
  await b.close();
})();
