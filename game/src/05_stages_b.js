/* =========================================================
   Stages 5–8: Dadi's Day, Ready to Ship, Raghu Kaka, Phone Ships
   ========================================================= */
/* tools: the "★ TRY THESE" tab for this job (a scaffold that is gone by Stage 7) */
const DAY = [
  { k: 'voice', title: 'Voice note', cond: 'Her hands are covered in flour.', intro: 'voiceIntro', img: 'CHR-D_10_kneading_dough', wall: 'WP_05_village_courtyard', glare: false, task: 'Send your grandchild a voice note.', tools: ['voice', 'feedback'] },
  { k: 'pension', title: 'Pension', cond: 'A long bank message, full of words.', intro: 'pensionIntro', img: 'CHR-D_03_squinting', wall: 'WP_05_village_courtyard', glare: true, task: 'Find how much pension money came.', tools: ['labels', 'size'] },
  { k: 'video', title: 'Video call', cond: 'One hand holds a basket. The sun is bright.', intro: 'videoIntro', img: 'CHR-D_09_field_basket', wall: 'WP_01_marigold_sunrise', glare: true, oneHand: true, task: 'Answer your grandchild’s video call before it stops.', tools: ['answer', 'contrast'] },
  { k: 'popup', title: 'Pop-up', cond: 'A box pops up on its own.', intro: 'popup', img: 'CHR-D_04_puzzled', wall: 'WP_05_village_courtyard', glare: true, task: 'Call your grandchild again.', tools: ['popups', 'labels'] },
];
/* the 4 jobs ride inside the top bar as numbered dots, coloured by how the phone does now (pass / hard / stops her) */
function taskStrip(sc, cur) {
  const ob = $('#objective'); if (!ob) return;
  const html = DAY.map((d, i) => { const r = S.dayResults[d.k]; const st = r && (i < cur || i === cur) ? evaluate(S.cfg, d.k).status : ''; return `<i class="${i === cur ? 'now' : ''} ${st}" title="${esc(d.title)}">${i + 1}</i>`; }).join('');
  ob.insertAdjacentHTML('beforeend', `<span class="ob-jobs">${html}</span>`);
}
/* change the phone. With suggestions (Stage 5) only the suggested tools show, and "More tools" opens the rest.
   No wallpaper here: looks were already shown to score 0 in Stage 2. */
function quickBuild(title, keys, onDone, sub, backScene, suggest) {
  const sc = scene('quick'); const cfg = S.cfg; const pre = clone(cfg);
  HINTS.quick = suggest ? 'Try the suggested tools first. Make sure you don’t break what already works.' : 'Fix what stops her, without breaking what already works.';
  sc.appendChild(h(`<div class="qbubble" style="left:110px;top:200px;width:590px"><small>GET THE PHONE READY</small><div class="q">${title.replace(/^Get ready: /, '')}</div>${sub ? `<div class="from" style="font-size:23px;line-height:1.35">${sub}</div>` : ''}</div>`));
  let phone; const redraw = () => { phone && phone.destroy(); $$('.phone', sc).forEach(p => p.remove()); phone = Phone(sc, { cfg, mode: 'player', x: 755, y: 130, youName: S.name, speedTo: S.stage >= 7 ? 'mohan' : 'beta' }); phone.el.style.transform = 'scale(.98)'; phone.el.style.transformOrigin = 'top left'; };
  const right = h(`<div class="panel" style="left:1180px;top:200px;width:660px"></div>`); sc.appendChild(right);
  const changed = k => getOpt(pre, k) !== getOpt(cfg, k);
  const full = () => toolkitPanel(right, cfg, { title: 'TOOLS', mode: 'tabs', keys, unlocked: 'all', walls: false, onChange: redraw, changed });
  if (suggest && suggest.length) {
    toolkitPanel(right, cfg, { title: '★ TRY THESE', mode: 'focus', keys: suggest, unlocked: suggest, walls: false, onChange: redraw });
    const more = h(`<span class="morelink">More tools ▾</span>`); right.appendChild(more); more.onclick = () => { SFX.ui(); full(); };
  } else full();
  redraw();
  const done = () => { const b = stopBuild(); if (b.inside) addPoints(20, 'Built inside the 60-second clock'); onDone(cfgDiff(pre, cfg), b); };
  nudge(suggest ? 'Try the <b>★</b> tools on the right. Then press <b>DONE</b>.' : 'Fix what stops her. Then press <b>DONE</b>.');
  sc.appendChild(cta('DONE', done)); startBuild(60, done);
  if (suggest) { if (!G.seenCoach.quick && S.build) S.build.paused = true; coach('quick', [{ el: () => $('#scene .panel .tk-row'), t: 'Try a tool', d: 'These tools might help with this job. Tap an option.', doIt: true }], () => { if (S.build) S.build.paused = false; }, 300); }
}
/* ---------------- STAGE 5 ---------------- */
function sDayIntro() {
  if (gate(5, sDayIntro)) return;
  setStage(5); S.dayIdx = 0; const sc = scene('dayIntro', 'WP_05_village_courtyard');
  HINTS.dayIntro = 'Each job adds one new thing from Dadi’s real day. After each job, we check the earlier jobs still work.';
  sc.appendChild(h(`<div class="title" style="top:150px">Real life is harder than one call</div>`));
  sc.appendChild(h(`<div class="lead" style="top:232px">4 jobs from Dadi’s day. After each job, we check the earlier jobs <b>still work</b>.</div>`));
  const row = h(`<div style="position:absolute;left:270px;top:330px;width:1380px;display:flex;gap:20px"></div>`);
  DAY.forEach((d, i) => row.appendChild(h(`<div style="flex:1;background:#fff;border:4px solid var(--purple);border-radius:24px;padding:16px;text-align:center"><img src="${A(d.img)}" style="height:240px"><div style="font-weight:700;font-size:30px">${i + 1}. ${d.title}</div><div style="font-family:Inter;font-weight:600;font-size:21px;color:var(--dgray);line-height:1.3">${d.cond}</div></div>`)));
  sc.appendChild(row);
  Motion.rows([...row.children], .3); nudge('Meet her 4 jobs. Press <b>START HER DAY</b>.');
  sc.appendChild(cta('START HER DAY', () => sDayPrep(0), { ready: true }));
}
function sDayPrep(i) {
  setStage(5); S.dayIdx = i; const d = DAY[i]; const sc = scene('dayPrep', d.wall); taskStrip(sc, i);
  HINTS.dayPrep = 'Read what is new. If the phone isn’t ready for it, press CHANGE PHONE FIRST.';
  /* clean: the job, Dadi, and what she says about it. The choices come after she has finished talking. */
  sc.appendChild(h(`<div class="title" style="top:150px">Job ${i + 1} of 4: ${d.task.replace(/\.$/, '')}</div>`));
  sc.appendChild(h(`<img src="${A(d.img)}" class="char" style="left:260px;top:270px;height:600px">`));
  setTimeout(() => say('dadi', DLINES[d.intro], { x: 840, y: 400, w: 820 }), 400);
  const changed = S.dayChanges && S.dayChanges.length;
  const adj = cta('CHANGE PHONE FIRST', () => quickBuild(`Get ready: ${d.title}`, [...TK_BASE, ...TK_DAY], (diff) => { S.dayChanges = diff; sDayPrep(i); }, d.cond, null, d.tools), { cls: 'ghost', off: true, style: 'left:700px;top:935px' });
  const go = cta('START JOB', () => sDayPlay(i), { style: 'left:1230px;top:935px', off: true });
  sc.appendChild(adj); sc.appendChild(go);
  nudge('Listen to Dadi.');
  whenQuiet(() => { adj.setOff(false); go.setOff(false); nudge(changed ? 'Phone changed. Now press <b>START JOB</b>.' : 'Ready? Press <b>START JOB</b>. Or change the phone first.'); }, 200);
}
function sDayPlay(i) {
  const d = DAY[i]; S.dayIdx = i; const sc = scene('dayPlay', d.wall); taskStrip(sc, i); S.dayPre = clone(S.cfg);
  HINTS.dayPlay = d.task;
  hero(sc, d.img, { h: 500 });
  nudge(`${d.cond} <b>${d.task}</b>`);
  let arena, giveUp;
  const end = (ok, m, why) => {
    if (ok) { SFX.good(); addPoints(100, `Dadi did it: ${d.title}`); dadiVoiceFor({ voice: 'voiceok', pension: 'pensionok', video: 'videook', popup: 'success' }[d.k]); } else if (why !== 'pension') dadiVoiceFor(why === 'update' ? 'updatefail' : why === 'missed' ? 'missedD' : 'giveup');
    giveUp && giveUp.remove(); nudge(null);
    whenQuiet(() => { sc.appendChild(cta('HOW DID IT GO?', () => sDayAfter(i, ok, m), { ready: true })); nudge('Press <b>HOW DID IT GO?</b>'); });
  };
  arena = playArena(sc, {
    kind: d.k, target: 'beta', glare: d.glare, oneHand: !!d.oneHand, onDone: end, showCards: false, rightTitle: ' ', goal: d.task,
    onPension: () => {
      const hi = S.cfg.labels === 'hi';
      modal('As Dadi: how much pension came?', `<p>${hi ? 'The message is in Hindi. Dadi can read it!' : 'The message is in English. Dadi can see the numbers, but not the words.'}</p>`, [['₹12,480', () => { closeModal(); dadiVoiceFor('pensionbad'); arena.phone.finish(false, 'pension'); }], ['₹3,000', () => { closeModal(); arena.phone.finish(true); }]], 'BANK MESSAGE');
    },
  });
  giveUp = cta('GIVE UP', () => { arena.phone.destroy(); sDayAfter(i, false, { ...arena.phone.metrics, stopped: true }); }, { cls: 'main alt' });
  sc.appendChild(giveUp);
}
function sDayAfter(i, ok, m) {
  const d = DAY[i]; S.dayIdx = i; const sc = scene('dayAfter', d.wall); taskStrip(sc, i);
  HINTS.dayAfter = 'Orange means the phone stops her. Before the next job, press CHANGE PHONE FIRST and fix it, without breaking what works.';
  const prevStatus = Object.fromEntries(Object.entries(S.dayResults).map(([k, v]) => [k, v.auto]));
  S.dayResults[d.k] = { played: ok, auto: evaluate(S.cfg, d.k).status };
  /* earlier jobs: re-checked against today's phone. This job: what really happened when you played it, so the two never disagree. */
  const earlier = DAY.slice(0, i).map(x => x.k).map(k => { const r = evaluate(S.cfg, k); return { k, r, reg: prevStatus[k] && prevStatus[k] !== 'blocked' && r.status === 'blocked' }; });
  const auto = evaluate(S.cfg, d.k);
  const cur = ok ? (auto.status === 'blocked' ? { status: 'struggle', why: 'she did it, but only just: ' + auto.blockers[0] } : auto) : (auto.status === 'pass' ? { status: 'struggle', why: 'she ran out of patience this time' } : auto);
  const rows = [...earlier, { k: d.k, r: cur, now: true }];
  earlier.forEach(x => { S.dayResults[x.k] = { ...(S.dayResults[x.k] || {}), auto: x.r.status }; });
  S.ev.day.push({ task: d.k, played: ok ? 'managed' : 'did not manage', changesBefore: (S.dayChanges || []).map(c => c.text), replay: Object.fromEntries([...earlier.map(x => [x.k, x.r.status]), [d.k, auto.status]]), regressions: earlier.filter(x => x.reg).map(x => x.k) }); S.dayChanges = [];
  sc.appendChild(h(`<div class="title" style="top:122px;font-size:48px">${ok ? `Dadi did it: ${d.title}!` : `The phone got in her way: ${d.title}`}</div>`));
  sc.appendChild(h(`<div class="lead" style="top:192px">${i ? 'We replay <b>every</b> job on today’s phone. Did a change break one?' : 'How did her first job go?'}</div>`));
  sc.appendChild(h(`<img src="${A(ok ? 'CHR-D_05_laughing' : 'CHR-D_04_puzzled')}" class="char" style="left:110px;top:330px;height:480px">`));
  const reg = earlier.some(x => x.reg);
  /* 4-panel replay grid (split-frame grid, Will Vail): all jobs so far "replay" at once; a job that broke flashes orange */
  const byK = Object.fromEntries(rows.map(x => [x.k, x]));
  const grid = h(`<div class="dgrid" style="left:560px;top:260px;width:1260px">${DAY.map((dd, j) => { const x = byK[dd.k]; const st = x ? x.r.status : 'later';
    return `<div class="dt ${st} ${x && x.reg ? 'reg' : ''} ${j === i ? 'now' : ''}"><img src="${A(dd.img)}" alt=""><div class="info"><div class="nm">${j + 1}. ${dd.title}${j === i ? ' <span class="jn">JUST NOW</span>' : ''}</div>${x ? `<span class="st">${STLABEL[st]}</span><div class="why">${esc(x.r.why)}</div>` : '<span class="st">LATER TODAY</span>'}</div>${x && x.reg ? '<span class="broke">BROKE!</span>' : ''}<i class="scan"></i></div>`; }).join('')}</div>`);
  sc.appendChild(grid);
  if (Motion.ok()) {
    const tiles = $$('.dt', grid).filter(t => !t.classList.contains('later'));
    tiles.forEach(t => t.classList.add('replaying'));
    tiles.forEach((t, k) => setTimeout(() => { t.classList.remove('replaying'); t.classList.add('stamped'); if (t.classList.contains('reg')) { SFX.bad(); gsap.fromTo(t, { x: -10 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); } else SFX.stamp(); }, 700 + k * 420));
  }
  const last = i === DAY.length - 1;
  nudge(reg ? '⚠ Something broke! Go on, then <b>change the phone first</b>.' : rows.some(x => x.r.status === 'blocked') ? 'Orange = the phone stops her. You can fix it before the next job.' : last ? 'Every job still works! Press <b>READY TO SHIP?</b>' : 'Every job still works! Press <b>NEXT JOB</b>.');
  sc.appendChild(cta(last ? 'READY TO SHIP?' : 'NEXT JOB', () => last ? Motion.shrinkOut(sStandard, 'Dadi’s day saved to your design log') : sDayPrep(i + 1), { ready: true }));
}
/* ---------------- STAGE 6 ---------------- */
const STD = [
  ['call', 'Call her grandchild', 'no glasses, midday sun'], ['voice', 'Send a voice note', 'hands full of flour'], ['pension', 'Read the pension message', 'no glasses'],
  ['video', 'Answer a video call', 'one hand, in the field'], ['popup', 'Get past an update box', 'on her own'],
];
function sStandard() {
  if (gate(6, sStandard)) return;
  setStage(6); const sc = scene('standard'); HINTS.standard = 'Pick the jobs that MATTER to Dadi, not the easy ones. What must she do alone?';
  sc.appendChild(h(`<div class="title" style="top:160px;font-size:54px">What must Dadi do ALL BY HERSELF?</div>`));
  sc.appendChild(h(`<div class="lead" style="top:242px"><b>You</b> decide when the phone is ready. Tap every job she <b>must</b> do alone.</div>`));
  const sel = new Set();
  const go = cta('CHECK MY PHONE', () => {
    const tiles = [...sel].map(i => STD[i]);
    if (!tiles.some(t => t[0] === 'call')) { say('dadi', DLINES.flag, { x: 560, y: 760 }); modal('Dadi has a question', `<p>“Beta, if I can’t call you, what is this phone for?”</p><p>Your list is missing the call to her grandchild.</p>`, [['ADD THE CALL', () => { closeModal(); }], ['KEEP MY LIST', () => { closeModal(); S.stdFlagged = true; sCheck([...sel]); }]], 'DADI NOTICED'); return; }
    sCheck([...sel]);
  }, { off: true, offMsg: 'Pick at least one job' });
  STD.forEach((t, i) => { const b = h(`<button class="mcq" style="position:absolute;left:${i % 2 ? 972 : 220}px;top:${350 + Math.floor(i / 2) * 140}px;width:728px;min-height:112px"><span class="lt"> </span><span class="tx">${t[1]}<br><span style="color:var(--teal);font-size:24px">${t[2]}</span></span></button>`);
    b.onclick = () => { if (sel.has(i)) { sel.delete(i); b.classList.remove('sel'); b.querySelector('.lt').textContent = ' '; } else { sel.add(i); b.classList.add('sel'); b.querySelector('.lt').textContent = '✓'; } SFX.ui(); go.setOff(!sel.size); if (sel.size) nudge('Tap more if she needs them. Then <b>CHECK MY PHONE</b>.'); }; sc.appendChild(b); });
  nudge('Tap every job Dadi <b>must</b> do alone.'); next($('.mcq', sc));
  sc.appendChild(go);
}
function sCheck(idx) {
  setStage(6); const sc = scene('check'); HINTS.check = 'Does the phone pass YOUR list? Send it, or fix one more thing.';
  sc.appendChild(h(`<div class="title" style="top:130px;font-size:52px">Is the phone ready?</div>`));
  const rows = idx.map(i => { const [k, n, c] = STD[i]; return { i, k, n, c, r: evaluate(S.cfg, k) }; });
  const ok = rows.filter(x => x.r.status !== 'blocked').length, strug = rows.filter(x => x.r.status === 'struggle').length;
  sc.appendChild(h(`<div style="position:absolute;left:180px;top:215px;width:1000px;text-align:center"><span class="pill" style="background:${ok === rows.length ? 'var(--teal)' : 'var(--orange)'};color:${ok === rows.length ? '#fff' : 'var(--purple)'};font-size:26px;padding:8px 22px">She can do ${ok} of ${rows.length} jobs alone${strug ? ` (${strug} are hard for her)` : ''}</span></div>`));
  const list = h(`<div style="position:absolute;left:180px;top:290px;width:1000px">${rows.map(x => `<div class="res ${x.r.status}"><span class="st">${STLABEL[x.r.status]}</span><div style="flex:1"><div class="tk">${x.n} <span class="cond">· ${x.c}</span></div><div class="why">${esc(x.r.why)}</div></div></div>`).join('')}</div>`); sc.appendChild(list);
  sc.appendChild(h(`<img src="${A(ok === rows.length ? 'CHR-D_06_proud' : 'CHR-D_04_puzzled')}" class="char" style="left:1300px;top:290px;height:520px">`));
  S.checks = (S.checks || 0) + 1; Motion.rows($$('.res', list), .3);
  const all = ok === rows.length;
  nudge(all ? 'It passes <b>your</b> list! Press <b>SEND TO DADI</b>.' : 'Orange = the phone stops her. <b>Fix one more thing</b>, or send it anyway. You decide.');
  const record = (decision) => { S.ev.standard = { tiles: rows.map(x => `${x.n} · ${x.c}`), results: Object.fromEntries(rows.map(x => [`${x.n} · ${x.c}`, x.r.status])), decision, extraChanges: S.checks - 1, flaggedByDadi: !!S.stdFlagged }; };
  /* the button that matches the result is the solid one; the other stays a quieter choice */
  sc.appendChild(cta('FIX ONE MORE THING', () => quickBuild('Fix one more thing', [...TK_BASE, ...TK_DAY], () => sCheck(idx), 'Fix what stops her. Then we check again.'), { cls: all ? 'ghost' : '', ready: !all, style: 'left:700px;top:935px' }));
  sc.appendChild(cta('SEND TO DADI', () => { record(all ? 'ship' : 'ship with known issues'); $$('#scene .cta').forEach(c => c.remove()); nudge(null); say('dadi', DLINES.ship, { x: 1100, y: 160, w: 700 }); SFX.good(); S.dadiCfg = clone(S.cfg); whenQuiet(() => Motion.shrinkOut(sRaghuIntro, 'Phone sent to Dadi!'), 600); }, { cls: all ? '' : 'ghost', ready: all, style: 'left:1230px;top:935px' }));
}
/* ---------------- STAGE 7 ---------------- */
/* Raghu's tags are exactly the four needs on his card, so tagging = pointing at his context */
const NEEDS = CTX_RAGHU.map(c => ({ ic: c[0], k: c[1], v: c[2] }));
function sRaghuIntro() {
  if (gate(7, sRaghuIntro)) return;
  setStage(7); setHint(false); const sc = scene('raghuIntro', 'WP_06_mango_tree'); S.rLoop = 1; S.rcfg = clone(S.dadiCfg || S.cfg);
  /* clean: Raghu Kaka, his own words (they name his needs), one button once he has finished */
  sc.appendChild(h(`<div class="title" style="top:150px">Meet Raghu Kaka, 72</div>`));
  sc.appendChild(h(`<img src="${A('CHR-R_06_waving')}" class="char" style="left:300px;top:250px;height:660px">`));
  setTimeout(() => say('raghu', RLINES.intro, { x: 860, y: 380, w: 880 }), 500);
  nudge('Listen to Raghu Kaka.');
  const go = cta('BUILD FOR RAGHU', () => sRaghuBuild(), { off: true }); sc.appendChild(go);
  whenQuiet(() => { go.setOff(false); nudge('No hints now. Start from <b>Dadi’s phone</b> and change it for <b>Raghu Kaka</b>.'); }, 200);
}
function sRaghuBuild() {
  setStage(7); setHint(false); const sc = scene('raghuBuild', 'WP_06_mango_tree'); const cfg = S.rcfg; const start = clone(cfg); const tags = S.rTags || {};
  /* his four needs stay in view (strip); "why" panel appears only once there is a change to explain */
  personaStrip(sc, 'raghu');
  const left = h(`<div class="panel" style="left:110px;top:220px;width:600px;max-height:680px;overflow:auto;display:none"><h4>WHY THIS CHANGE?</h4><div style="font-family:Inter;font-weight:600;font-size:21px;color:var(--dgray);margin:-6px 0 12px">Tap the need each change is for.</div><div class="chl"></div></div>`); sc.appendChild(left);
  const intro = h(`<div class="qbubble" style="left:110px;top:220px;width:600px"><small>BUILD FOR RAGHU KAKA</small><div class="q">Start from Dadi’s phone. Change what <b>he</b> needs.</div><div class="from" style="font-size:22px">Look at his 4 needs above.</div></div>`); sc.appendChild(intro);
  let phone; const redraw = () => { phone && phone.destroy(); $$('.phone', sc).forEach(p => p.remove()); phone = Phone(sc, { cfg, mode: 'player', x: 755, y: 130, speedTo: 'mohan' }); phone.el.style.transform = 'scale(.98)'; phone.el.style.transformOrigin = 'top left'; drawChanges(); };
  const go = cta('TEST AS RAGHU', () => { stopBuild(); const changes = cfgDiff(start, cfg).map(c => ({ change: c.text, need: tags[c.k] })); S.ev.raghu.loops.push({ loop: S.rLoop, changes }); sRaghuTest(); }, { off: true, offMsg: 'Tap a need for every change' });
  function drawChanges() {
    const diff = cfgDiff(start, cfg); const box = left.querySelector('.chl');
    left.style.display = diff.length ? 'block' : 'none'; intro.style.display = diff.length ? 'none' : 'block';
    box.innerHTML = diff.map(c => `<div class="chg ${tags[c.k] ? '' : 'need'}"><div class="c">${esc(c.text)}</div><div class="needs">${NEEDS.map(n => `<span class="nd ${tags[c.k] === n.k ? 'on' : ''}" data-k="${c.k}" data-n="${n.k}"><img src="${A(n.ic)}" alt="">${n.k}</span>`).join('')}</div></div>`).join('');
    $$('.nd', box).forEach(n => n.onclick = () => { tags[n.dataset.k] = n.dataset.n; S.rTags = tags; SFX.ui(); drawChanges(); });
    const untagged = diff.some(c => !tags[c.k]);
    go.setOff(untagged); /* every change needs a reason; testing again without a change is allowed */
    nudge(!diff.length ? 'Change the phone for <b>Raghu Kaka</b> with the tools on the right. Then <b>TEST AS RAGHU</b>.' : untagged ? 'Now tap the <b>need</b> this change is for.' : 'Change more, or press <b>TEST AS RAGHU</b>.');
    if (diff.length && untagged && !G.seenCoach.raghuTag) setTimeout(() => coach('raghuTag', [{ el: () => $('#scene .chg.need .needs'), t: 'Why did you change it?', d: 'Tap the need of Raghu Kaka’s that this change is for.', doIt: true, until: () => !$('#scene .chg.need') }], null, 200), 400);
  }
  const right = h(`<div class="panel" style="left:1180px;top:200px;width:660px"></div>`); sc.appendChild(right);
  toolkitPanel(right, cfg, { title: 'TOOLS', mode: 'tabs', keys: [...TK_BASE, ...TK_DAY], unlocked: 'all', walls: false, onChange: redraw, changed: k => getOpt(start, k) !== getOpt(cfg, k) });
  sc.appendChild(go); redraw();
  startBuild(60, () => toast('⏱', 'Time’s up! Tap the needs, then test.'));
}
function sRaghuTest(part = 'rcall', res = {}) {
  const sc = scene('raghuTest', 'WP_06_mango_tree'); setHint(false);
  const t = part === 'rcall' ? 'Call your son Mohan' : 'Mohan will call you. Notice it and answer.';
  hero(sc, 'CHR-R_04_frustrated_phone', { h: 480 });
  let stop;
  const nextStep = () => part === 'rcall' ? sRaghuTest('ranswer', res) : sRaghuResult(res);
  const arena = playArena(sc, {
    kind: part, target: 'mohan', mode: 'raghu', showCards: false, goal: t, cfg: S.rcfg, speedTo: 'mohan', glare: true, oneHand: true, rightTitle: part === 'rcall' ? 'JOB A OF 2' : 'JOB B OF 2',
    onDone: (ok) => {
      res[part] = ok; if (ok) { SFX.good(); addPoints(100, 'Raghu Kaka did it'); say('raghu', part === 'rcall' ? RLINES.ok1 : RLINES.ok2, { x: 110, y: 740, w: 600, near: true }); }
      stop && stop.remove(); nudge(null);
      const lbl = part === 'rcall' ? 'NEXT JOB' : 'SEE WHAT HAPPENED';
      whenQuiet(() => { sc.appendChild(cta(lbl, nextStep, { ready: true })); nudge(`Press <b>${lbl}</b>.`); });
    },
  });
  nudge(part === 'rcall' ? 'Play as Raghu Kaka. <b>Call Mohan.</b>' : 'Watch the pocket. Can Raghu Kaka <b>notice</b> the call?');
  stop = cta('STOP TEST', () => { arena.phone.destroy(); res[part] = false; nextStep(); }, { cls: 'main alt' });
  sc.appendChild(stop);
}
function sRaghuResult(res) {
  const sc = scene('raghuResult', 'WP_06_mango_tree'); setHint(false);
  const a = evaluate(S.rcfg, 'rcall'), b = evaluate(S.rcfg, 'ranswer'); const good = a.status !== 'blocked' && b.status !== 'blocked';
  S.ev.raghu.loops[S.ev.raghu.loops.length - 1].results = { callMohan: { played: !!res.rcall, check: a.status }, answerMohan: { played: !!res.ranswer, check: b.status } };
  sc.appendChild(h(`<div class="title" style="top:140px;font-size:50px">Round ${S.rLoop}: what happened?</div>`));
  sc.appendChild(h(`<img src="${A(good ? 'CHR-R_05_delighted_laugh' : 'CHR-R_04_frustrated_phone')}" class="char" style="left:170px;top:250px;height:560px">`));
  const insights = []; if (S.rcfg.labels === 'hi') insights.push('Hindi words: he can’t read ANY letters, so Hindi doesn’t help him.'); if (S.rcfg.feedback === 'sound') insights.push('Tap sound: he can’t hear it. Only a buzz tells him a tap worked.');
  sc.appendChild(h(`<div class="panel" style="left:720px;top:240px;width:1040px">${resRow('rcall', a, true)}${resRow('ranswer', b, true)}${insights.map(t => `<div style="background:rgba(253,218,118,.5);border:3px solid var(--orange);border-radius:16px;padding:12px 16px;font-weight:600;font-size:23px;margin-top:8px"><b style="color:var(--orange);font-size:17px;letter-spacing:.5px">WORKED FOR DADI, NOT FOR RAGHU KAKA</b><br>${t}</div>`).join('')}</div>`));
  Motion.rows($$('.res', sc), .3); nudge(S.rLoop < 2 ? 'What worked? What didn’t? Try again in <b>ROUND 2</b>.' : 'Now name the <b>big idea</b> you learned.');
  if (good) say('raghu', RLINES.end, { x: 720, y: 760, w: 1040 });
  const go = cta(S.rLoop < 2 ? 'ROUND 2' : 'NAME YOUR IDEA', () => { if (S.rLoop < 2) { S.rLoop++; S.rTags = {}; sRaghuBuild(); } else sPrinciple(); }, { off: true });
  sc.appendChild(go); whenQuiet(() => go.setOff(false), 200);
}
function sPrinciple() {
  setStage(7); setHint(false); const sc = scene('principle');
  sc.appendChild(h(`<div class="title" style="top:130px;font-size:50px">What big idea did you learn?</div>`));
  sc.appendChild(h(`<div class="qbubble" style="left:220px;top:215px;width:1480px;display:flex;gap:40px"><div style="flex:1"><small>FEATURE</small><div class="q" style="font-size:27px">One button, like a photo button.</div></div><div style="flex:1"><small>IDEA</small><div class="q" style="font-size:27px">WHY it works. A good idea helps <b>both</b> Dadi and Raghu Kaka.</div></div></div>`));
  const opts = [['A', 'Show, don’t write: use pictures, not words', true], ['B', 'Hindi words', false], ['C', 'Make the most important job one BIG button', true], ['D', 'A photo button', false]];
  let pick = null, warned = false; const inp = h(`<input class="txt" placeholder="✎  Or write your own idea…" style="position:absolute;left:220px;top:740px;width:1480px">`);
  const go = cta('THAT’S MY IDEA', () => {
    const own = inp.value.trim(); const o = opts.find(x => x[0] === pick); const isP = own ? null : !!(o && o[2]);
    if (!own && o && !o[2] && !warned) { warned = true; modal('That’s a feature', `<p>“${o[1]}” is one button. <b>Why</b> did it help? Pick the idea that works for Dadi AND Raghu Kaka.</p>`, [['THINK AGAIN', closeModal]], 'ONE MORE THINK'); return; }
    S.ev.raghu.principle = { text: own || o[1], isPrinciple: isP, choseFeatureFirst: warned, ownWords: !!own };
    $$('#scene .cta').forEach(c => c.remove()); nudge(null);
    say('raghu', RLINES.end, { x: 560, y: 790 }); whenQuiet(() => Motion.shrinkOut(sCall, 'Your big idea is saved'), 600);
  }, { off: true, offMsg: 'Pick or write an idea' });
  opts.forEach(([l, t], i) => { const b = h(`<button class="mcq" style="position:absolute;left:${i % 2 ? 972 : 220}px;top:${400 + Math.floor(i / 2) * 160}px;width:728px"><span class="lt">${l}</span><span class="tx">${t}</span><span class="rd"></span></button>`);
    b.onclick = () => { $$('.mcq', sc).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = l; inp.value = ''; SFX.ui(); go.setOff(false); }; sc.appendChild(b); });
  inp.oninput = () => { if (inp.value.trim()) { $$('.mcq', sc).forEach(x => x.classList.remove('sel')); pick = null; go.setOff(false); } };
  nudge('Tap the <b>idea</b> (the WHY), not just a button.'); next($('.mcq', sc));
  sc.appendChild(inp); sc.appendChild(go);
}
/* ---------------- STAGE 8 ---------------- */
function sCall() {
  if (gate(8, sCall)) return;
  setStage(8); setHint(true); const sc = scene('call', 'WP_03_diwali'); HINTS.call = 'Your phone is ringing!';
  const ph = h(`<div class="phone ring" style="left:765px;top:150px;transform:scale(.92);transform-origin:top left"><div class="scr" style="background:linear-gradient(#2b1544,#5b2e85)"><div class="incoming" style="background:transparent"><img class="ph" src="${A('CHR-A_01_dadi')}"><div class="nm">Dadi ❤</div><div style="opacity:.8">Video call…</div><div class="bigans" id="ansD">☎ ANSWER</div></div></div></div>`);
  sc.appendChild(ph); const rt = setInterval(() => SFX.ring(), 1500); SFX.ring();
  sc.appendChild(h(`<div style="position:absolute;left:150px;top:380px;width:520px;font-weight:600;font-size:30px;line-height:1.35">Diwali night, in the city.<br>Your phone is ringing…<br><span style="color:var(--teal)">Nobody helped her dial.</span></div>`));
  nudge('Your phone is ringing! Tap <b>ANSWER</b>.'); setTimeout(() => point(ph.querySelector('#ansD')), 1500);
  ph.querySelector('#ansD').onclick = () => { nudge('');
    clearInterval(rt); ph.classList.remove('ring'); SFX.good(); confetti(120);
    ph.querySelector('.scr').innerHTML = `<div style="position:absolute;inset:0;background:url(${A('WP_03_diwali')}) center/cover"></div><img src="${A('CHR-D_07_phone_call')}" style="position:absolute;left:30px;bottom:44px;height:620px"><div style="position:absolute;left:0;right:0;bottom:60px;text-align:center"><span style="background:rgba(0,0,0,.55);color:#fff;border-radius:20px;padding:8px 20px;font-family:Inter;font-weight:800">Dadi · 00:0${1}</span></div>`;
    say('dadi', DLINES.final.replace('Beta', S.name && S.name !== 'Beta' ? S.name : 'Beta'), { x: 1160, y: 400, w: 640, hold: true, vo: 'final' });
    sc.appendChild(cta('ONE LAST CHECK', sCFU));
    nudge('Dadi called you! One last quick check. Press <b>ONE LAST CHECK</b>.');
  };
}
/* ---------------- END-OF-MISSION CHECK (CFU) ----------------
   cfu.html is built from tools/cfu/cfu-data.json with the SKAI CFU template. It sits outside the
   scaled stage (full window) so its text keeps its real size, and reports back by postMessage. */
function sCFU() {
  setStage(8); scene('cfu'); HINTS.cfu = 'Answer each question. Your first answer is the one that counts.';
  const frame = h(`<iframe id="cfuFrame" src="cfu.html" title="Check your understanding"></iframe>`);
  const done = h(`<button id="cfuDone" type="button">SEE MY RESULTS →</button>`);
  document.body.append(frame, done);
  const onMsg = e => { const d = e.data; if (e.source !== frame.contentWindow || !d || d.type !== 'skai-cfu-complete') return; S.ev.cfu = d.payload; done.classList.add('on'); SFX.good(); };
  addEventListener('message', onMsg);
  done.onclick = () => { removeEventListener('message', onMsg); SFX.ui(); sResults(); };
}
function sResults() {
  setStage(8); const sc = scene('results'); HINTS.results = 'Copy your design log to share it with your teacher.';
  sc.appendChild(h(`<div style="position:absolute;left:150px;top:140px;width:760px;height:730px;background:var(--purple);border:6px solid #fff;border-radius:32px;text-align:center;color:#fff;padding:26px">
    <img src="${A('KEY_02_badge')}" style="height:380px"><div style="font-weight:700;font-size:44px;color:var(--yellow);margin-top:6px">★ ${S.points.toLocaleString('en-IN')} points</div>
    <div style="font-weight:500;font-size:26px;line-height:1.38;margin-top:14px">You designed for someone whose life is very different from yours, and you tested it from inside her day.</div></div>`));
  const ev = S.ev; const qs = ev.sprint.map(s => s.question.replace(/^Will /, '').replace(/\?$/, '')).slice(0, 3);
  const log = [['PROBLEMS YOU FOUND', `${S.cards.length} Discovery Cards · ${[...new Set(S.cards.map(c => CARDS[c].ctx))].join(', ')}`], ['QUESTIONS YOU TESTED', qs.join(' · ') || '—'], ['YOUR “READY” LIST', ev.standard ? `${ev.standard.tiles.length} jobs she must do alone · ${ev.standard.decision === 'ship' ? 'all passed' : 'sent with some problems'}` : '—'], ['FOR RAGHU KAKA', `${ev.raghu.loops.reduce((n, l) => n + (l.changes || []).length, 0)} changes, each linked to his needs`], ['YOUR BIG IDEA', ev.raghu.principle ? ev.raghu.principle.text : '—'], ...(ev.cfu ? [['QUICK CHECK', `${ev.cfu.score.correct} of ${ev.cfu.score.total} right on your first try`]] : [])];
  sc.appendChild(h(`<div class="panel" style="left:980px;top:140px;width:840px;height:730px"><h4>YOUR DESIGN LOG</h4>${log.map(([k, v]) => `<div style="margin-bottom:${log.length > 5 ? 12 : 20}px"><div style="font-weight:600;font-size:17px;color:var(--teal);letter-spacing:.5px">${k}</div><div style="font-weight:500;font-size:25px;line-height:1.3">${esc(v)}</div></div>`).join('')}</div>`));
  S.ev.points = S.points; S.ev.finished = new Date().toISOString();
  Motion.drop($('img', sc), .2); nudge('Copy your design log to share it with your teacher.');
  sc.appendChild(cta('COPY DESIGN LOG', async () => { const txt = JSON.stringify(S.ev, null, 2); try { await navigator.clipboard.writeText(txt); toast('✔', 'Design log copied. Paste it for your teacher.'); } catch (e) { modal('Your design log', `<textarea style="width:100%;height:420px;font-family:monospace;font-size:14px;border-radius:12px;padding:12px">${esc(txt)}</textarea>`, [['CLOSE', closeModal]]); } }, { ready: true, style: 'left:700px;top:935px' }));
  sc.appendChild(cta('PLAY AGAIN', () => location.reload(), { cls: 'ghost', style: 'left:1230px;top:935px' }));
}
