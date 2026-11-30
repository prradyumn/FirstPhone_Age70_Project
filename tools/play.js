const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, '../shots'), { recursive: true });
(async () => {
  /* the game's Stage 3 is a three.js world, so headless Chrome needs software WebGL */
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').join(__dirname,'node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**fonts.googleapis.com/**', r => r.abort());
  await p.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await p.waitForTimeout(1200);
  const W = ms => p.waitForTimeout(ms);
  const pickChip = async (k, v) => { const tb = p.locator(`#scene .tk-tab[data-keys~="${k}"], #scene .tk-tab[data-keys*="${k}"]`).first(); if (await tb.count()) { await tb.click({ force: true }); await W(150); } await p.locator(`#scene .chip[data-k="${k}"][data-v="${v}"]`).click({ force: true }); await W(150); };
  let n = 0; const shot = async name => p.screenshot({ path: `${__dirname}/../shots/play_${String(++n).padStart(2, '0')}_${name}.png` });
  const scene = () => p.evaluate(() => window.__G.S.scene);
  const skipCard = async () => { await W(700); for (let q=0;q<3;q++){ const c = await p.locator('.coach .skip').count(); if (!c) break; await p.locator('.coach .skip').first().click({force:true, timeout:2000}).catch(()=>{}); await W(300);}  const has = await p.evaluate(() => [...document.querySelectorAll('#stage > div')].some(d => d.style.zIndex === '95')); if (has) { await p.evaluate(() => [...document.querySelectorAll('#stage > div')].find(d => d.style.zIndex === '95').click()); await W(800); } };
  /* buttons now appear only when they can be pressed (often after a line of dialogue), so wait for them */
  const cta = async (label) => {
    if (await p.locator('.coach .skip').count()) { await p.locator('.coach .skip').first().click({ force: true, timeout: 2000 }).catch(() => {}); await W(400); }
    await p.waitForFunction(l => [...document.querySelectorAll('#scene .cta')].some(c => !c.classList.contains('off') && (!l || c.textContent.includes(l))), label || '', { timeout: 40000 }).catch(() => {});
    const loc = label ? p.locator('#scene .cta:not(.off)', { hasText: label }) : p.locator('#scene .cta:not(.off)').last(); await loc.first().click({ force: true }); await W(500); await skipCard(); };
  const has = label => p.locator('#scene .cta:not(.off)', { hasText: label }).count();
  const waitScene = (n, t = 45000) => p.waitForFunction(n => window.__G.S.scene === n, n, { timeout: t });
  const tap = async (sel, wait = 1150) => { if (await p.locator('.coach .skip').count()) { await p.locator('.coach .skip').first().click({force:true, timeout:2000}).catch(()=>{}); await W(300); } const l = p.locator('#scene .scr ' + sel).first(); if (await l.count()) { const ok = await l.click({ force: true, timeout: 2000 }).then(() => true, () => false); await W(wait); return ok; } return false; };
  const log = (...a) => console.log(...a);
  // title
  await p.fill('#nameIn', 'Riya'); await shot('title'); await cta('START MISSION'); await W(900); await shot('problem'); await cta('ACCEPT MISSION'); await skipCard();
  await W(1200); await shot('gift'); await cta("I’M READY");
  await p.locator('#scene .mcq').nth(1).click(); await cta('PIN MY GUESS'); await skipCard(); log('scene', await scene());
  await W(600); await skipCard(); await shot('setup');
  await p.locator('#scene [data-id="games"]').click(); await W(300); await cta('NEXT'); await W(400); await skipCard(); await cta('DONE'); await W(1800); await skipCard();
  // Stage 3 in the 3D world: Dadi's four needs (tour) → walk to the gift → play as Dadi → lanterns
  await waitScene('beDadiIntro', 60000); await skipCard(); log('scene', await scene());
  for (let i = 0; i < 4; i++) { await cta(i < 3 ? 'NEXT' : 'GO TO MY PHONE'); await W(600); if (i === 0) await shot('world_need'); }
  await waitScene('beDadi'); await W(3000); await shot('world_walk');
  const xy = await p.evaluate(() => { const W = window.__W, v = W.hotspots[0].group.position.clone().project(W.camera), r = document.getElementById('world').getBoundingClientRect(); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height }; });
  await p.mouse.click(xy.x, xy.y);
  await p.waitForSelector('#scene .phone', { timeout: 40000 }); await W(1500); await skipCard(); await shot('bedadi_start');
  for (let k = 0; k < 40; k++) {
    const st = await p.evaluate(() => ({ cards: window.__G.S.cards.length, off: [...document.querySelectorAll('#scene .cta')].find(c => c.textContent.includes('START FIXING'))?.classList.contains('off') }));
    if (st.cards >= 3 && st.off === false) break;
    const again = p.locator('#again'); if (await again.count()) { await again.click(); await W(1200); }
    if (!(await tap('[data-act="contact:beta"]'))) if (!(await tap('[data-act^="call:beta"]'))) if (!(await tap('.lpmenu', 400))) await tap('[data-act="app:phone"]');
  }
  log('cards', await p.evaluate(() => window.__G.S.cards)); await shot('bedadi_cards'); await cta('START FIXING'); await W(1500); await shot('lanterns');
  await cta('SEE MY CARDS'); await waitScene('unlock'); await W(800); log('scene', await scene());
  await shot('unlock'); await cta('START FIXING'); await skipCard();
  for (let loop = 1; loop <= 3; loop++) {
    await W(600); await p.locator('#scene .mcq').first().click(); await cta('BUILD IT'); await W(600);
    const chip = p.locator('#scene .tk-row.hl .chip:not(.on)').last(); if (await chip.count()) await chip.click(); await W(400);
    if (loop === 1) await shot('build');
    await cta('TEST AS DADI'); await W(1500);
    for (let k = 0; k < 30; k++) { if ((await scene()) !== 'test' || await p.evaluate(() => window.__phones.every(x => x.done))) break; if (!(await tap('[data-act^="call:beta"]'))) if (!(await tap('[data-act="contact:beta"]'))) if (!(await tap('.lpmenu', 400))) await tap('[data-act="app:phone"]'); }
    await cta('SEE WHAT CHANGED'); await W(1400); if (loop === 1) await shot('log'); log('loop', loop, await scene());
    await cta('NEXT'); await W(700);
    await p.locator('#scene .mcq').first().click(); await cta();
  }
  await skipCard(); log('scene', await scene()); await cta('START HER DAY'); await W(1200); await skipCard();
  // Dadi's day
  const acts = { 0: ['[data-act="voicebtn"]', '[data-act="rec"]', '[data-act^="send"]'], 1: ['[data-act="app:msgs"]', '[data-act="sms:pension"]'], 2: ['[data-act="answer"]'], 3: ['[data-act^="call:beta"]'] };
  for (let i = 0; i < 4; i++) {
    await W(800);
    if (i === 0) { await cta('CHANGE PHONE FIRST'); await W(600); await skipCard(); if (await p.locator('#scene .morelink').count()) { await p.locator('#scene .morelink').click({ force: true }); await W(300); }
      for (const [k, v] of [['size', 'L'], ['labels', 'hi'], ['icons', 'picture'], ['speed', 'true'], ['voice', 'true'], ['feedback', 'sound'], ['contrast', 'true'], ['hold', 'long'], ['answer', 'tap'], ['popups', 'quiet']]) { await pickChip(k, v); }
      await shot('adjust'); await cta('DONE'); await W(600); }
    await cta('START JOB'); await W(2600); if (i === 2) await W(1500);
    for (let k = 0; k < 25; k++) { if ((await scene()) !== 'dayPlay' || await p.evaluate(() => window.__phones.every(x => x.done))) break; if (await p.locator('#modal.on').count()) { await p.locator('#modal .cta', { hasText: '3,000' }).click(); await W(500); continue; } for (const s of acts[i]) { if (await tap(s)) break; } }
    if (i === 2) await shot('day_video');
    await cta('HOW DID IT GO'); await W(1200); log('day', i, await scene()); if (i === 3) await shot('day_after');
    await cta();
  }
  await skipCard(); log('scene', await scene());
  await p.locator('#scene .mcq').nth(0).click(); await p.locator('#scene .mcq').nth(2).click(); await cta('CHECK MY PHONE'); await W(800); await shot('check');
  await cta('SEND TO DADI'); await waitScene('raghuIntro'); await skipCard(); log('scene', await scene());
  await cta('BUILD FOR RAGHU'); await W(600);
  for (const [k, v] of [['feedback', 'both'], ['alert', 'flash'], ['labels', 'en']]) { await pickChip(k, v); await skipCard(); }
  for (let q = 0; q < 6 && await p.locator('#scene .chg.need .nd').count(); q++) { await p.locator('#scene .chg.need .nd').first().click({ force: true }); await W(150); }
  await shot('raghu_build'); await cta('TEST AS RAGHU'); await W(1500);
  const raghuRound = async (first) => {
    for (let k = 0; k < 20; k++) { if (await has('NEXT JOB') || await p.evaluate(() => window.__phones.every(x => x.done))) break; await tap('[data-act^="call:mohan"]'); }
    await cta('NEXT JOB'); await W(1500); log('raghu A ->', await p.evaluate(() => document.querySelector('.panel .goal')?.textContent));
    for (let k = 0; k < 20; k++) { if (await has('SEE WHAT HAPPENED') || await p.evaluate(() => window.__phones.every(x => x.done))) break; const fl = await p.locator('#scene .pocket.flash').count(); if (fl) { await p.locator('#scene .pocket').click({ force: true }); await W(800); if (first) await shot('raghu_answer'); } if (!(await tap('[data-act="answer"]'))) await W(800); }
    await cta('SEE WHAT HAPPENED'); await W(1200); log('scene', await scene());
  };
  await raghuRound(true); await shot('raghu_result'); await cta('ROUND 2'); await W(600);
  await cta('TEST AS RAGHU'); await W(1500);
  await raghuRound(false); await cta('NAME YOUR IDEA'); await W(600);
  await p.locator('#scene .mcq').first().click(); await cta('THAT’S MY IDEA'); await waitScene('call'); await skipCard(); log('scene', await scene());
  await p.locator('#ansD').click({ force: true }); await W(1500); await shot('call'); await cta('SEE MY RESULTS'); await W(1800); await shot('results');
  const ev = await p.evaluate(() => window.__G.S.ev); console.log(JSON.stringify(ev).slice(0, 1500));
  console.log('POINTS', await p.evaluate(() => window.__G.S.points));
  // the last screen's Next opens cfu.html (SKAI CFU): answer the 9 questions there
  await cta('Next'); await p.waitForURL(/cfu\.html/, { timeout: 15000 }); await W(800); await shot('cfu_q1');
  const cfu = await p.evaluate(() => JSON.parse(document.getElementById('cfu-data').textContent));
  for (const q of cfu.questions) { await p.click(`#options .opt[data-letter="${q.correct}"]`); await W(150); await p.click('#nextBtn'); await W(200); }
  await W(500); await shot('cfu_result');
  console.log('CFU', await p.textContent('#score'), '|', (await p.textContent('#skillRows')).replace(/\s+/g, ' ').trim());
  console.log('ERRORS', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error('FAIL', e.message.split('\n').slice(0, 14).join(' | ')); process.exit(1); });
