const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, '../shots'), { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').join(__dirname,'node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**fonts.googleapis.com/**', r => r.abort());
  await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await p.waitForTimeout(1500);
  const shot = async n => { await p.screenshot({ path: `${__dirname}/../shots/${n}.png` }); };
  await shot('01_title');
  const steps = process.argv.slice(2);
  for (const s of steps) {
    await p.evaluate(s2 => { const G = window.__G; const S = G.S; S.name = 'Riya'; if (!s2.startsWith('card')) for (let i=1;i<=8;i++) SHOWN[i]=1;
      S.cards = ['small','words','tap','glare']; S.guess = 'B';
      S.baseline = { fails: 4, time: 40, success: false, patience: 0, wrong: 1, menus: 1 };
      S.curQ = { id: 'q_size', q: 'Will bigger icons and text let her read and hit them?', ctl: ['size'], cards: ['small','tap'] };
      S.curBuild = { secs: 30, inside: true, changes: [] }; S.preBuild = JSON.parse(JSON.stringify(S.cfg)); S.sprintLoop = 1;
      S.dadiCfg = JSON.parse(JSON.stringify(S.cfg)); S.rcfg = JSON.parse(JSON.stringify(S.cfg)); S.rLoop = 1;
      S.ev.raghu.loops = [{ loop: 1, changes: [] }];
      const [fn, arg] = s2.split(':'); const a = arg === undefined ? undefined : (isNaN(+arg) ? arg : +arg);
      if (fn === 'sLog') G.sLog({ fails: 1, time: 21, success: true, patience: 60 });
      else if (fn === 'sDayAfter') G.sDayAfter(+arg, true, {});
      else if (fn === 'sCheck') G.sCheck([0, 2, 3, 4]);
      else if (fn === 'sRaghuResult') G.sRaghuResult({ rcall: true, ranswer: false });
      else if (fn === 'card') { G.sGift(); }
      else G[fn](a);
    }, s);
    await p.waitForTimeout(s.startsWith('sAsk') ? 7500 : s.startsWith('sBeDadi') || s.startsWith('sTest') || s.startsWith('sDayPlay') || s.startsWith('sRaghuTest') ? 6500 : 1200);
    if (process.env.NOCOACH) await p.evaluate(() => document.querySelectorAll('.coach,.glow').forEach(e => e.remove()));
    await shot(s.replace(':', '_'));
  }
  console.log('ERRORS', JSON.stringify(errs.slice(0, 20)));
  await b.close();
})();
