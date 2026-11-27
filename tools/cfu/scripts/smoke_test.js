/* Node port of the CFU skill's smoke_test.py (this project already uses Node Playwright).
   Opens a built cfu.html, answers every question through the UI/API, checks grading and the
   skai-cfu-complete event. Usage: node smoke_test.js path/to/cfu.html [--wrong] [--shots DIR] [--mobile] */
const { chromium } = require('../../node_modules/playwright');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--shots');
const wrong = args.includes('--wrong'), mobile = args.includes('--mobile');
const shots = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  const errors = [];
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1100, height: 900 } });
  pg.on('pageerror', e => errors.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await pg.goto('file://' + path.resolve(file));
  await pg.evaluate(() => document.addEventListener('skai-cfu-complete', e => window.__done = e.detail));
  const qs = await pg.evaluate(() => SKAI_CFU.data.questions);
  for (let n = 0; n < qs.length; n++) {
    const q = qs[n];
    if (shots) { await pg.waitForTimeout(450); await pg.screenshot({ path: `${shots}/q${n + 1}-${q.type}.png`, fullPage: true }); }
    if (q.type === 'mcq') {
      const k = !wrong ? q.correct : (q.correct + 1) % q.options.length;
      await pg.locator('.opt', { hasText: q.options[k] }).first().click();
      await pg.click('#act');
    } else if (q.type === 'match') {
      const tids = q.targets.map(t => t.id); const resp = {};
      q.cards.forEach((c, i) => { resp[i] = !wrong ? c.target : tids[(tids.indexOf(c.target) + 1) % tids.length]; });
      await pg.locator('.mcard', { hasText: q.cards[0].text }).first().click();
      await pg.locator(`.target[data-t="${resp[0]}"]`).click();
      await pg.evaluate(r => SKAI_CFU.answer(r), resp);
    } else {
      let order = q.items.map((_, i) => i); if (wrong) order = order.slice(1).concat(order.slice(0, 1));
      await pg.evaluate(o => SKAI_CFU.answer(o), order);
    }
    const got = await pg.evaluate(() => SKAI_CFU.state.answers[SKAI_CFU.state.i].correct);
    if (got === wrong) errors.push(`Q${n + 1} (${q.type}): graded ${got}, expected ${!wrong}`);
    if (shots) await pg.screenshot({ path: `${shots}/q${n + 1}-${q.type}-feedback.png`, fullPage: true });
    await pg.click('#act');
  }
  const done = await pg.evaluate(() => window.__done);
  if (shots) { await pg.waitForTimeout(450); await pg.screenshot({ path: `${shots}/results.png`, fullPage: true }); }
  await b.close();
  if (!done) errors.push('skai-cfu-complete event did not fire');
  else { const exp = wrong ? 0 : qs.length; if (done.score.correct !== exp) errors.push(`score ${JSON.stringify(done.score)} expected ${exp} correct`); }
  errors.forEach(e => console.log('FAIL ', e));
  if (!errors.length) console.log(`PASS — ${done.score.correct}/${done.score.total}, skills: ${JSON.stringify(done.bySkill)}`);
  process.exit(errors.length ? 1 : 0);
})();
