/* Screenshots of the "YOUR TURN" tutorial steps → ../shots/tut_*.png
   PORT=8778 node tutorial.js */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: path.join(__dirname, 'node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**fonts.googleapis.com/**', r => r.abort());
  const W = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: path.join(__dirname, `../shots/tut_${n}.png`) });
  const go = async fn => { await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await W(1000); await p.evaluate(fn); };
  const prep = () => { const G = window.__G, S = G.S; S.name = 'Riya'; for (let i = 1; i <= 8; i++) SHOWN[i] = 1; S.cards = ['small', 'words', 'tap', 'glare']; S.guess = 'B'; S.sprintLoop = 1; S.preBuild = JSON.parse(JSON.stringify(S.cfg)); S.dadiCfg = JSON.parse(JSON.stringify(S.cfg)); };
  /* setup: step 1 = your turn on the apps; tapping an app moves the tour on */
  await go(() => { });
  await p.evaluate(prep); await p.evaluate(() => window.__G.sSetup()); await W(1500); await shot('1_setup');
  await p.locator('#scene [data-id="games"]').click({ force: true }); await W(1600); await shot('2_setup_after');
  /* sprint build: your turn on the one tool */
  await p.evaluate(() => { window.__G.S.curQ = { id: 'q_size', q: 'Will BIGGER icons and words help her see and tap?', ctl: ['size'], cards: ['small', 'tap'] }; window.__G.sBuild(); }); await W(1500); await shot('3_build');
  await p.locator('#scene .tk-row.hl .chip:not(.on)').last().click({ force: true }); await W(1500); await shot('4_build_after');
  /* be dadi: your turn on the phone */
  await p.evaluate(() => window.__G.sBeDadi()); await W(2200); await shot('5_bedadi');
  /* a click outside the target is swallowed while it is "your turn" */
  const before = await p.evaluate(() => window.__G.S.scene); await p.mouse.click(1500, 980); await W(400);
  console.log('outside click blocked:', before === await p.evaluate(() => window.__G.S.scene));
  console.log('ERRORS', JSON.stringify(errs));
  await b.close();
})();
