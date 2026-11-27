const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, '../shots'), { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').join(__dirname,'node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**fonts.googleapis.com/**', r => r.abort());
  await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await p.waitForTimeout(1000);
  const go = async fn => { await p.evaluate(fn => { for (let i = 1; i <= 8; i++) SHOWN[i] = 1; const S = window.__G.S; S.cards = ['small', 'words', 'tap']; S.curQ = { id: 'q_size', q: 'Will bigger icons and text let her read and hit them?', ctl: ['size'], cards: ['small', 'tap'] }; S.sprintLoop = 1; window.__G[fn](); }, fn); };
  await go('sSetup'); await p.waitForTimeout(1200); await p.screenshot({ path: `${__dirname}/../shots/t1.png` });
  await p.click('.coach .nx'); await p.waitForTimeout(900); await p.screenshot({ path: `${__dirname}/../shots/t2.png` });
  await p.click('.coach .nx'); await p.waitForTimeout(900); await p.click('.coach .nx'); await p.waitForTimeout(900); await p.screenshot({ path: `${__dirname}/../shots/t3.png` });
  await go('sBeDadi'); await p.waitForTimeout(1900); await p.screenshot({ path: `${__dirname}/../shots/t4.png` });
  await p.click('.coach .nx'); await p.waitForTimeout(900); await p.click('.coach .nx'); await p.waitForTimeout(900); await p.screenshot({ path: `${__dirname}/../shots/t5.png` });
  await go('sAsk'); await p.waitForTimeout(7500); await p.screenshot({ path: `${__dirname}/../shots/t6.png` });
  console.log('ERR', JSON.stringify(errs)); await b.close();
})();
