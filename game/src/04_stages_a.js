/* =========================================================
   Stages 1–4: The Gift, Your Setup, Be Dadi, Prototype Sprint
   ========================================================= */
function awardCard(id, panelRefresh) {
  if (S.cards.includes(id) || !CARDS[id]) return false;
  S.cards.push(id); S.ev.cards.push({ id, title: CARDS[id].t, context: CARDS[id].ctx, stage: S.stage, at: Math.round((Date.now() - S.t0) / 1000) });
  SFX.card(); addPoints(50, 'New Discovery Card! ' + CARDS[id].t, CARDS[id].ic); panelRefresh && panelRefresh(id); return true;
}
function cardHTML(id, isNew) { const c = CARDS[id]; return `<div class="dcard ${isNew ? 'new' : ''}"><div class="top"><span class="ctx">${c.ctx}</span><span class="pts">+50</span></div><img src="${A(c.ic)}" alt=""><div class="nm">${c.t}</div></div>`; }
function lockedCard() { return `<div class="dcard lock"><div class="top"><span class="ctx">???</span><span class="pts">+50</span></div><div style="height:74px;border-radius:14px;background:rgba(217,217,217,.6)"></div><div class="nm">Not found yet</div></div>`; }
function ctxPanel(sc, x, y, list, title) {
  const p = h(`<div class="panel ctxlist" style="left:${x}px;top:${y}px;width:400px"><h4>${title}</h4>${list.map(c => `<div class="ci"><img src="${A(c[0])}" alt=""><div><div class="k">${c[1]}</div><div class="v">${c[2]}</div></div></div>`).join('')}</div>`);
  sc.appendChild(p); return p;
}
function personaCard(sc, who = 'dadi', y = 112) {
  const d = who === 'raghu', list = d ? CTX_RAGHU : CTX_DADI;
  const p = h(`<div class="panel persona" style="left:110px;top:${y}px;width:560px">
    <div class="pc-head"><img src="${A(d ? 'CHR-A_02_raghu' : 'CHR-A_01_dadi')}" alt=""><div><small>YOU ARE NOW</small><b>${d ? 'Raghu Kaka, 72' : 'Dadi, 70'}</b></div></div>
    <div class="pc-grid">${list.map(c => `<div><img src="${A(c[0])}" alt=""><span><i>${c[1]}</i>${c[2]}</span></div>`).join('')}</div></div>`);
  sc.appendChild(p); return p;
}
/* the loop steps ride inside the top bar (one "where am I" element, not two) */
function stepper(sc, active, loop, total = 3, labels = ['ASK', 'BUILD', 'TEST', 'LEARN']) {
  const ob = $('#objective'); if (!ob) return;
  ob.insertAdjacentHTML('beforeend', `<span class="ob-steps">${labels.map((l, i) => `<b class="${i === active ? 'on' : i < active ? 'done' : ''}">${i < active ? '✓ ' : ''}${l}</b>`).join('<i>›</i>')}</span>`);
}
/* who you are playing: a slim strip with the four needs. Needs light up when a Discovery Card names them. */
function personaStrip(sc, who = 'dadi') {
  const r = who === 'raghu', list = r ? CTX_RAGHU : CTX_DADI;
  const lit = r ? new Set() : new Set(S.cards.map(id => CARDS[id] && CARDS[id].ctx));
  const el = h(`<div class="pstrip"><img class="av" src="${A(r ? 'CHR-A_02_raghu' : 'CHR-A_01_dadi')}" alt=""><div class="nm"><small>YOU ARE</small>${r ? 'RAGHU KAKA' : 'DADI, 70'}</div>${list.map(c => `<div class="need ${lit.has(c[1]) ? 'lit' : ''}" data-k="${c[1]}" title="${esc(c[2])}"><img src="${A(c[0])}" alt=""><span>${c[1]}</span></div>`).join('')}</div>`);
  sc.appendChild(el); return el;
}
function lightNeed(ctx) { const n = document.querySelector(`.pstrip .need[data-k="${ctx}"]`); if (!n) return; n.classList.add('lit'); n.classList.remove('ping'); void n.offsetWidth; n.classList.add('ping'); }
/* a big picture of the persona on the left of play screens (a face, not a text panel) */
/* choice screens: the person it is about on the left, the question and its options in one column on the right,
   so the screen is filled and balanced (no empty half-screen). Returns the style for option i. */
function choiceScreen(sc, { img, imgH = 600, title, lead }) {
  if (img) sc.appendChild(h(`<img class="hero" src="${A(img)}" alt="" style="left:130px;bottom:150px;height:${imgH}px;max-width:520px;object-fit:contain">`));
  sc.appendChild(h(`<div class="title" style="left:680px;right:70px;top:160px">${title}</div>`));
  if (lead) sc.appendChild(h(`<div class="lead" style="left:680px;right:70px;top:240px">${lead}</div>`));
  return (i, top = 340, gap = 128, x0 = 700, w = 1100) => `position:absolute;left:${x0}px;top:${top + i * gap}px;width:${w}px`;
}
function hero(sc, img, opts = {}) { const e = h(`<img class="hero" src="${A(img)}" alt="" style="left:${opts.x ?? 120}px;bottom:${opts.b ?? 150}px;height:${opts.h ?? 560}px">`); sc.appendChild(e); return e; }
function dadiVoiceFor(key) { const l = DLINES[key]; if (l) say('dadi', l, { x: 110, y: 740, w: 600, near: true }); }

/* ---------------- STAGE 1 ---------------- */
function sTitle() {
  setStage(0); setHint(true); const sc = scene('title');
  HINTS.title = 'Type your name if you like, then press START MISSION. Turn your sound on: Dadi talks to you.';
  sc.appendChild(h(`<img src="${A('KEY_01_title')}" style="position:absolute;right:130px;top:150px;width:840px;border-radius:40px;box-shadow:0 30px 60px rgba(91,46,133,.25)" alt="">`));
  sc.appendChild(h(`<div style="position:absolute;left:150px;top:250px;width:700px">
    <div style="font-weight:600;font-size:22px;color:var(--teal);letter-spacing:1px">SKAI SPACE · DESIGN & INNOVATION</div>
    <div style="font-weight:700;font-size:112px;line-height:1.02;margin:10px 0 18px">First Phone,<br>Age 70</div>
    <div style="font-weight:500;font-size:30px;line-height:1.35;margin-bottom:40px">Set up Dadi’s first phone. Then play as Dadi until she can call you.</div>
    <div style="font-weight:600;font-size:22px;margin-bottom:8px">What should Dadi call you? (you can skip this)</div>
    <input class="txt" id="nameIn" maxlength="14" placeholder="Beta" style="width:420px"></div>`));
  const tt = $$('div', sc).find(d => d.innerHTML.startsWith('First Phone')); Motion.words(tt, .2); Motion.float($('img', sc));
  nudge('Type your name, then press <b>START MISSION</b>. Turn your sound on!');
  sc.appendChild(cta('START MISSION', () => { const v = $('#nameIn').value.trim(); S.name = v || 'Beta'; S.ev.player = S.name; ac(); sProblem(); }));
}
function sGift() {
  if (gate(1, sGift)) return;
  setStage(1); const sc = scene('gift', 'WP_03_diwali'); HINTS.gift = 'Listen to Dadi. Press ▶ to hear her again.';
  const ph = h(`<div class="phone" style="left:330px;top:150px;transform:scale(.86);transform-origin:top left"><div class="scr" style="background:linear-gradient(#2b1544,#5b2e85);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px">
     <img src="${A('CHR-A_01_dadi')}" style="width:170px;border-radius:50%;border:5px solid #fff"><div style="font-family:Inter;font-weight:800;font-size:24px">Voice note from Dadi</div>
     <div style="display:flex;gap:5px;align-items:center;height:80px">${Array.from({ length: 22 }, (_, i) => `<i style="display:block;width:7px;border-radius:4px;height:${14 + Math.abs(Math.sin(i * 1.7)) * 60}px;background:${i < 9 ? '#22D3EE' : '#ABEEF9'}"></i>`).join('')}</div>
     <div id="playVN" style="width:96px;height:96px;border-radius:50%;background:var(--teal);display:flex;align-items:center;justify-content:center;font-size:38px;cursor:pointer">▶</div></div></div>`);
  sc.appendChild(ph);
  sc.appendChild(h(`<div class="missioncard" style="left:860px;top:640px;width:880px"><img src="${A('ICN-CX_05_day')}" alt=""><div><small>YOUR MISSION</small>Set up Dadi’s phone so she can <u>call you all by herself</u>.</div></div>`));
  const play = () => say('dadi', DLINES.gift, { x: 860, y: 260, w: 880, hold: true, tag: 'VOICE NOTE' });
  $('#playVN').onclick = play; setTimeout(play, 600); next($('#playVN'));
  nudge('Listen to Dadi. Then press <b>I’M READY</b>.');
  sc.appendChild(cta('I’M READY', sGuess, { ready: true }));
}
function sGuess() {
  setStage(1); const sc = scene('guess'); HINTS.guess = 'There is no wrong answer. Pick what you think will be hardest for Dadi.';
  const at = choiceScreen(sc, { img: 'CHR-D_04_puzzled', imgH: 560, title: 'What will be hardest for Dadi?', lead: 'Just a guess. There are no wrong answers.' });
  const opts = [['A', 'Reading small words'], ['B', 'English words'], ['C', 'Too many apps'], ['D', 'Something else (type it)']];
  let pick = null; const go = cta('PIN MY GUESS', () => { S.guess = pick; S.guessText = (inp.value || '').trim(); S.ev.guess = { choice: pick, text: pick === 'D' ? S.guessText : GUESSES[pick] }; pinGuess(); sSetup(); }, { off: true, offMsg: 'Pick a guess first' });
  const inp = h(`<input class="txt" placeholder="Type your guess…" style="position:absolute;left:700px;top:820px;width:1100px;display:none">`);
  opts.forEach(([l, t], i) => { const m = h(`<button class="mcq" style="${at(i, 330, 120)}"><span class="lt">${l}</span><span class="tx">${t}</span><span class="rd"></span></button>`);
    m.onclick = () => { $$('.mcq', sc).forEach(x => x.classList.remove('sel')); m.classList.add('sel'); pick = l; SFX.ui(); inp.style.display = l === 'D' ? 'block' : 'none'; if (l === 'D') inp.focus(); go.setOff(false); nudge('Good guess! Press <b>PIN MY GUESS</b>.'); }; sc.appendChild(m); });
  nudge('Tap <b>one</b> guess.'); next($('.mcq', sc));
  sc.appendChild(inp); sc.appendChild(go);
}
/* ---------------- STAGE 2 ---------------- */
/* the old intro screen was a repeat of the stage card; kept as an alias so links and tests still work */
function sSetupIntro() { sSetup(); }
function sSetup() {
  if (gate(2, sSetup)) return;
  setStage(2); const sc = scene('setup'); HINTS.setup = 'Tap apps to add or take them away. Then pick a size and a wallpaper. Press DONE when it feels like YOUR phone.';
  sc.appendChild(h(`<div style="position:absolute;left:200px;top:108px;font-weight:700;font-size:44px">Set up the phone YOUR way</div>`));
  sc.appendChild(h(`<div class="lead" style="left:200px;right:auto;top:166px;text-align:left;font-size:24px">Prototype 1: a quick first try. Make it like <b>your</b> phone.</div>`));
  const cfg = S.cfg; let phone;
  const redraw = () => { phone && phone.destroy(); $$('.phone', sc).forEach(p => p.remove()); phone = Phone(sc, { cfg, mode: 'player', x: 1130, y: 130, interactive: true, youName: S.name }); phone.el.style.transform = 'scale(.98)'; phone.el.style.transformOrigin = 'top left'; };
  /* two short steps in order (not tabs): 1 apps, 2 size + wallpaper. One button moves you on. */
  const tray = h(`<div class="panel" style="left:200px;top:222px;width:800px;height:680px"><div class="tbody"></div></div>`);
  sc.appendChild(tray); let step = 0; const body = tray.querySelector('.tbody'); const apps0 = cfg.apps.join();
  const drawTray = () => { body.innerHTML = `<div class="stephd"><b>STEP 1 OF 2</b><span>Your apps</span></div><div style="font-family:Inter;font-weight:600;font-size:22px;color:var(--dgray);margin:-4px 0 14px">Tap an app to add it or take it away.</div><div class="trayg" style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px">` + APPS.map(([id, en, , br]) => { const on = cfg.apps.includes(id), req = REQUIRED.includes(id); return `<div data-id="${id}" style="cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:14px;border:3px solid ${on ? 'var(--teal)' : 'transparent'};background:${on ? 'rgba(171,238,249,.45)' : 'transparent'};position:relative"><img src="${A(br)}" style="width:64px;height:64px;object-fit:contain;${on ? '' : 'opacity:.35;filter:grayscale(1)'}"><div style="font-weight:600;font-size:17px">${en}</div>${req ? '<span style="position:absolute;top:2px;right:4px;font-size:15px" title="Dadi needs this">🔒</span>' : ''}</div>`; }).join('') + '</div>';
    $$('[data-id]', tray).forEach(d => d.onclick = () => { const id = d.dataset.id; if (REQUIRED.includes(id)) { toast('🔒', 'Dadi needs this app to call and get messages.'); return; } const i = cfg.apps.indexOf(id); if (i >= 0) cfg.apps.splice(i, 1); else if (cfg.apps.length < 20) cfg.apps.push(id); SFX.ui(); drawTray(); redraw(); }); };
  const drawLooks = () => { body.innerHTML = `<div class="stephd"><b>STEP 2 OF 2</b><span>Size and wallpaper</span></div>`; const box = h('<div></div>'); body.appendChild(box); toolkitPanel(box, cfg, { title: '', mode: 'focus', keys: ['size'], unlocked: ['size'], walls: true, onChange: redraw }); const t = box.querySelector('h4'); t && t.remove(); };
  drawTray(); redraw();
  nudge('Tap apps to add or take away. Then press <b>NEXT</b>.');
  const go = cta('NEXT →', () => {
    if (step === 0) { step = 1; drawLooks(); go.setLabel('DONE'); nudge('Pick a <b>size</b> and a <b>wallpaper</b>. Then press <b>DONE</b>.');
      if (!G.seenCoach.setup2 && S.build) S.build.paused = true;
      coach('setup2', [{ el: () => $('#scene .tk-row'), t: 'Pick a size', d: 'Small, medium or big. Pick the one <b>you</b> like.', doIt: true }], () => { if (S.build) S.build.paused = false; }, 300);
      return; }
    done();
  });
  S.build && (S.build.paused = true);
  coach('setup', [
    { el: () => $('#scene .trayg'), t: 'Tap an app', d: 'Take an app away, or add one. Make it like <b>your</b> phone.', doIt: true, until: () => cfg.apps.join() !== apps0 },
    { el: () => $('#scene .phone'), t: 'Your phone changes', d: 'The phone shows what you picked. You have <b>60 seconds</b>.', last: 'START THE CLOCK' },
  ], () => { if (S.build) S.build.paused = false; });
  const done = () => { if (G.coaching) return; const b = stopBuild(); S.ev.setup = { apps: cfg.apps.slice(), size: cfg.size, wall: cfg.wall, secs: b.secs }; if (b.inside) addPoints(20, 'Built inside the 60-second clock'); SFX.stamp(); sc.appendChild(h(`<div style="position:absolute;left:790px;top:420px;transform:rotate(-12deg);border:8px solid var(--orange);color:var(--orange);font-weight:700;font-size:64px;padding:6px 26px;border-radius:18px;background:rgba(255,255,255,.85);z-index:30" id="stampEl">PROTOTYPE 1</div>`)); Motion.stamp($('#stampEl')); setTimeout(() => Motion.shrinkOut(() => sBeDadiIntro(), 'Prototype 1 saved to your design log'), 1300); };
  sc.appendChild(go); startBuild(60, done);
}
/* ---------------- STAGE 3 ---------------- */
function sBeDadiIntro() {
  if (gate(3, sBeDadiIntro)) return;
  setStage(3); const sc = scene('beDadiIntro', 'WP_05_village_courtyard'); HINTS.beDadiIntro = 'Now you will use YOUR phone the way Dadi would: with her eyes, her hands, in her sunny courtyard.';
  sc.appendChild(h(`<img src="${A('CHR-D_08_phone_far_squint')}" class="char" style="left:140px;top:200px;height:640px">`));
  sc.appendChild(h(`<div style="position:absolute;left:640px;top:130px;font-weight:700;font-size:58px">Now YOU are Dadi</div>`));
  ctxPanel(sc, 640, 230, CTX_DADI, 'HOW DADI IS DIFFERENT').style.width = '520px';
  sc.appendChild(h(`<div class="qcard" style="left:1210px;top:230px;width:580px;font-size:28px;text-align:left;padding:30px 36px">YOUR JOB<br><b style="font-size:42px;line-height:1.15">Call your grandchild (that’s you!)</b><div style="font-size:24px;font-weight:600;margin-top:16px;opacity:.95">Each problem you find becomes a <span style="color:var(--yellow)">Discovery Card</span>. Find 3.</div></div>`));
  nudge('Read how Dadi is different. Then press <b>PICK UP THE PHONE</b>.');
  sc.appendChild(cta('PICK UP THE PHONE', () => sBeDadi(), { ready: true }));
}
const STUCK = {
  call: 'Tap the <b>Phone</b> app. Find <b>your name</b>. Then tap <b>Call</b>.',
  voice: 'Send a <b>voice note</b> to your grandchild. Try Chat, or a big voice button.',
  pension: 'Open <b>Messages</b>. Then tap the <b>bank</b> message.',
  video: 'A call is coming! <b>Answer</b> it.',
  popup: 'Get rid of the box. Then <b>call</b> your grandchild.',
  rcall: 'Call his son <b>Mohan</b>.',
  ranswer: 'Watch the pocket. If the phone <b>lights up</b>, tap it.',
};
/* "how to do it" steps for each phone job. Each step knows which phone screen it belongs to (on) and
   what to tap (sel), so the list ticks itself off and the right thing can glow if the player is stuck. */
function phoneSteps(kind, target, cfg) {
  const homeish = s => s === 'home' || s.startsWith('app-');
  const me = target === 'mohan' ? 'Mohan' : 'you';
  const call = cfg.speed ? [{ t: `Tap the <b>photo</b> of ${me}`, on: homeish, sel: '.speed .sd' }] : [
    { t: 'Open the <b>Phone</b> app', on: homeish, sel: '[data-act="app:phone"]' },
    { t: `Find <b>${target === 'mohan' ? 'Mohan' : 'your name'}</b> in the list`, on: s => s === 'contacts', sel: `[data-act="contact:${target}"]` },
    { t: 'Tap <b>Call</b>', on: s => s === 'contact', sel: `[data-act="call:${target}"]` }];
  const answer = { t: cfg.answer === 'tap' ? 'Tap <b>ANSWER</b>' : '<b>Swipe up</b> the green button', on: s => s === 'incoming', sel: cfg.answer === 'tap' ? '[data-act="answer"]' : '.swipe' };
  return ({
    call, rcall: call,
    voice: cfg.voice ? [{ t: 'Tap the big <b>Send voice</b> button', on: homeish, sel: '[data-act="voicebtn"]' }, { t: 'Tap <b>REC</b>, then <b>SEND</b>', on: s => s === 'rec', sel: '[data-act="rec"],[data-act^="send"]' }]
      : [{ t: 'Open <b>Chat</b>', on: homeish, sel: '[data-act="app:chat"]' }, { t: 'Open <b>your</b> chat', on: s => s === 'chats', sel: '[data-act="chat:beta"]' }, { t: '<b>Hold</b> the mic down to record', on: s => s.startsWith('thread'), sel: '[data-act^="mic"]' }],
    pension: [{ t: 'Open <b>Messages</b>', on: homeish, sel: '[data-act="app:msgs"]' }, { t: 'Tap the <b>bank</b> message', on: s => s === 'msgs', sel: '[data-act="sms:pension"]' }],
    video: [{ ...answer, on: s => s === 'incoming' || s === 'home' }],
    popup: [...(cfg.popups === 'ask' ? [{ t: 'Close the box: tap <b>Later</b>', on: s => s === 'popup', sel: '[data-act="later"]' }] : []), ...call],
    ranswer: [{ t: 'Watch the pocket. Tap it when it <b>lights up</b>', on: s => s === 'pocket', sel: '.pocket' }, answer],
  })[kind] || [];
}
function playArena(sc, { kind, target, glare = true, onDone, oneHand = false, wall = 'WP_05_village_courtyard', mode = 'dadi', speedTo = 'beta', cfg = S.cfg, minCards = 0, lpPity = false, rightTitle, onPension, showCards = true, goal = '' }) {
  const right = h(`<div class="panel" style="left:1300px;top:112px;width:530px;${showCards ? 'min-height:600px' : ''}">${goal ? `<div class="goal"><small>YOUR JOB</small>${goal}</div>` : ''}
     <div class="meter"><div class="lb"><span>${mode === 'raghu' ? 'RAGHU KAKA’S' : 'DADI’S'} PATIENCE</span><span class="pv">100</span></div><div class="tr"><div class="fl" style="width:100%"></div></div></div><h4 class="ch">${rightTitle || 'DISCOVERY CARDS'}</h4><div class="cards-grid"></div></div>`);
  sc.appendChild(right);
  const grid = right.querySelector('.cards-grid');
  const refresh = (newId) => { if (!showCards) { grid.innerHTML = ''; return; } if (minCards) right.querySelector('.ch').innerHTML = `DISCOVERY CARDS <span class="cc">${Math.min(S.cards.length, minCards)} of ${minCards}</span>`; const ids = S.cards.slice(-4); let html = ids.map(id => cardHTML(id, id === newId)).join(''); for (let i = ids.length; i < Math.max(minCards, ids.length); i++) html += lockedCard(); grid.innerHTML = html; if (newId && window.__lastPhone) Motion.cardFly(grid.querySelector('.dcard.new'), window.__lastPhone.el); };
  refresh();
  const phone = Phone(sc, {
    cfg, mode, x: 790, y: 150, interactive: true, glare, oneHand, lpPity, task: { kind, target }, speedTo, youName: S.name, youImg: 'CHR-A_03_student',
    onCard: id => { if (mode === 'dadi') { window.__lastPhone = phone; if (awardCard(id, refresh) && CARDS[id]) lightNeed(CARDS[id].ctx); if (minCards) nudge(S.cards.length >= minCards ? '✔ <b>' + S.cards.length + ' cards!</b> Press <b>START FIXING</b>, or keep playing.' : `Card ${S.cards.length} of ${minCards}! Keep trying to call.`); } },
    onPatience: v => { right.querySelector('.pv').textContent = Math.round(v); const fl = right.querySelector('.fl'); fl.style.width = v + '%'; fl.classList.toggle('low', v < 40); },
    onVoice: k => { if (mode === 'raghu') { const map = { script: 'script', rnames: 'rnames', names: 'rnames', missed: 'missed', swipe: 'swipe', tap: 'tap' }; if (map[k]) say('raghu', RLINES[map[k]], { x: 110, y: 740, w: 600, near: true }); } else { const map = { voiceok: 'voiceok', missedD: 'missedD', updatefail: 'updatefail', popup: 'popup', popupok: 'popupok' }; dadiVoiceFor(map[k] || k); } },
    onDone: (ok, m, why) => onDone(ok, m, why, phone),
    onPension,
  });
  phone.el.style.left = '790px'; phone.el.style.top = '112px';
  Motion.phoneIn(phone.el);
  /* step-by-step "how to do it" under YOUR JOB; ticks itself off as the phone screen changes */
  const steps = phoneSteps(kind, target, cfg);
  const sl = h(`<div class="psteps">${steps.map((s, i) => `<div class="ps"><b>${i + 1}</b><span>${s.t}</span></div>`).join('')}</div>`);
  const goalEl = right.querySelector('.goal'); goalEl ? goalEl.after(sl) : right.prepend(sl);
  let cur = -1, since = performance.now(), lastTaps = 0, glowed = null;
  const unglow = () => { if (glowed) { glowed.forEach(e => e.classList.remove('tapme')); glowed = null; clearPoint(); } };
  const track = setInterval(() => {
    if (!phone.el.isConnected) { unglow(); return clearInterval(track); }
    const rows = $$('.ps', sl);
    if (phone.done) { unglow(); if (phone.metrics.success) rows.forEach(r => { r.classList.add('done'); r.classList.remove('now'); }); return clearInterval(track); }
    const i = steps.findIndex(s => s.on(phone.screen));
    if (i >= 0 && i !== cur) { cur = i; since = performance.now(); unglow(); rows.forEach((r, j) => { r.classList.toggle('done', j < i); r.classList.toggle('now', j === i); }); if (!G.coaching) nudge(`<b>Step ${i + 1}:</b> ${steps[i].t}`); }
    if (phone.metrics.taps !== lastTaps) { lastTaps = phone.metrics.taps; since = performance.now(); unglow(); }
    /* stuck for a few seconds: the thing to tap glows softly on the phone (not in Raghu Kaka's no-hints stage) */
    if (mode !== 'raghu' && cur >= 0 && !glowed && !G.coaching && performance.now() - since > 5000) { const els = $$(steps[cur].sel, phone.el); if (els.length) { els.forEach(e => e.classList.add('tapme')); glowed = els; point(els[0]); } }
  }, 250);
  return { phone, right, refresh };
}
function sBeDadi(retry = false) {
  setStage(3); const sc = scene('beDadi', 'WP_05_village_courtyard');
  HINTS.beDadi = 'You are Dadi now. Open the Phone app, find yourself and call. When something goes wrong, you get a Discovery Card. Find 3.';
  hero(sc, 'CHR-D_08_phone_far_squint');
  let go;
  const { phone } = playArena(sc, {
    kind: 'call', target: 'beta', minCards: 3, lpPity: true, goal: 'Call your grandchild (you!)',
    onDone: (ok, m) => {
      if (!S.baseline) S.baseline = m;
      if (ok) { SFX.good(); addPoints(100, 'Dadi made the call'); dadiVoiceFor('success'); }
      else dadiVoiceFor('giveup');
      const msg = ok ? (S.cards.length >= 3 ? 'She got through! But look at what got in her way.' : 'She got through, but it was hard. Try again and find what made it hard.') : 'Dadi gave up. Each card shows something the phone made hard.';
      const box = h(`<div class="qcard fade-in" style="left:1300px;top:760px;width:520px;font-size:24px;padding:18px 24px;z-index:41">${msg}<div style="margin-top:12px"><button class="chip" id="again">↻ TRY AGAIN AS DADI</button></div></div>`);
      sc.appendChild(box); box.querySelector('#again').onclick = () => sBeDadi(true);
    },
  });
  coach('beDadi', [
    { el: phone.el, t: 'Tap the phone like Dadi', d: 'This is her phone the way <b>she</b> sees it. Try to open the green <b>Phone</b> app.', doIt: true, until: () => phone.metrics.taps > 0, after: 1100 },
    { el: '#scene .cards-grid', t: 'Find 3 Discovery Cards', d: 'Each problem you hit becomes a card, and lights up one of her needs.', last: 'LET’S PLAY' },
  ], null, 950);
  if (!retry) setTimeout(() => dadiVoiceFor('start'), 500);
  nudge(S.cards.length >= 3 ? 'You have 3 cards. Press <b>START FIXING</b> when ready.' : 'Tap the phone as Dadi. Find <b>3</b> Discovery Cards.');
  go = cta('START FIXING', () => { phone.destroy(); if (!S.baseline) S.baseline = { ...phone.metrics, success: false, time: (performance.now() - phone.metrics.t0) / 1000, patience: phone.patience }; sUnlock(); }, { off: true, offMsg: 'Find 3 Discovery Cards first' });
  sc.appendChild(go);
  const chk = setInterval(() => { if (!go.isConnected) return clearInterval(chk); if (S.cards.length >= 3) { go.setOff(false); clearInterval(chk); toast('✔', 'You found 3 problems!'); } }, 400);
}
function sUnlock() {
  setStage(3); const sc = scene('unlock'); HINTS.unlock = 'Look at your guess. Did Dadi have that problem?';
  choiceScreen(sc, { img: 'CHR-D_08_phone_far_squint', imgH: 640, title: `You found ${S.cards.length} problems!`, lead: 'A first try is meant to show what’s wrong. Now you fix them, one at a time.' });
  const wrap = h(`<div class="bigcards" style="position:absolute;left:700px;top:340px;width:1100px;display:flex;gap:18px;flex-wrap:wrap;justify-content:center"></div>`); wrap.innerHTML = S.cards.map(id => cardHTML(id)).join(''); sc.appendChild(wrap);
  const gmap = { A: ['small'], B: ['words'], C: ['many', 'wrongapp'] }; const hit = S.guess && gmap[S.guess] && gmap[S.guess].some(c => S.cards.includes(c));
  const extra = S.cards.length - (hit ? 1 : 0); S.ev.guessMatched = !!hit;
  sc.appendChild(h(`<div style="position:absolute;left:700px;top:740px;width:1100px;display:flex;gap:18px;align-items:center;background:var(--yellow);border:4px solid #fff;border-radius:24px;padding:18px 26px;font-weight:600;font-size:28px"><span style="font-size:36px">📌</span><span><b>Your guess:</b> ${esc(S.guess === 'D' ? (S.guessText || 'Something else') : GUESSES[S.guess] || '—')}. ${hit ? `Dadi had this problem, plus ${extra} more!` : `Dadi hit ${S.cards.length} other problems first.`}</span></div>`));
  Motion.rows($$('.dcard', wrap), .3); nudge('These cards are your clues. Press <b>START FIXING</b>.');
  sc.appendChild(cta('START FIXING', () => { S.guessRevealed = true; S.sprintLoop = 1; Motion.shrinkOut(sAsk, 'Your cards are saved to your design log'); }, { ready: true }));
}
/* ---------------- STAGE 4: sprint ---------------- */
function sAsk() {
  if (gate(4, sAsk)) return;
  setStage(4); const sc = scene('ask'); stepper(sc, 0, S.sprintLoop);
  HINTS.ask = 'Each question comes from a problem you found. Pick ONE. Next, you can only change the tool that answers it.';
  const at = choiceScreen(sc, { img: 'CHR-A_03_student', imgH: 520, title: `What will you test ${S.sprintLoop > 1 ? 'next' : 'first'}?`, lead: 'Pick <b>ONE</b> question. Then change just <b>ONE</b> thing to find out.' });
  const avail = QTILES.filter(q => !S.answeredQ.includes(q.id));
  const linked = avail.filter(q => q.cards.some(c => S.cards.includes(c))); const others = avail.filter(q => !linked.includes(q));
  const tiles = [...linked, ...others].slice(0, 4); let pick = null;
  const go = cta('BUILD IT', () => { S.curQ = pick; sBuild(); }, { off: true, offMsg: 'Pick one question' });
  tiles.forEach((q, i) => { const from = q.cards.filter(c => S.cards.includes(c));
    const m = h(`<button class="mcq" style="${at(i, 350, 135)}">${from.length ? `<span class="tag">FROM YOUR CARDS ${from.map(c => `<img src="${A(CARDS[c].ic)}" alt="">`).join('')}</span>` : ''}<span class="lt">${'ABCD'[i]}</span><span class="tx">${q.q}</span><span class="rd"></span></button>`);
    m.onclick = () => { $$('.mcq', sc).forEach(x => x.classList.remove('sel')); m.classList.add('sel'); pick = q; SFX.ui(); go.setOff(false); nudge('Good! Now press <b>BUILD IT</b>.'); }; sc.appendChild(m); });
  nudge('Tap <b>one</b> question.'); next($('.mcq', sc));
  sc.appendChild(go);
}
function sBuild() {
  const sc = scene('build'); stepper(sc, 1, S.sprintLoop); const q = S.curQ; const cfg = S.cfg; S.preBuild = clone(cfg);
  HINTS.build = 'Only one tool is open: the one that answers your question. Change it, then press TEST AS DADI.';
  /* left: the question you are testing (and which of your cards it comes from); centre: the phone; right: the ONE tool */
  const rel = q.cards.filter(c => S.cards.includes(c));
  sc.appendChild(h(`<div class="qbubble" style="left:110px;top:200px;width:600px"><small>YOU ARE TESTING</small><div class="q">${q.q}</div>${rel.length ? `<div class="from">From your cards: ${rel.map(c => `<img src="${A(CARDS[c].ic)}" alt="" title="${esc(CARDS[c].t)}">`).join('')}</div>` : ''}</div>`));
  let phone; const redraw = () => { phone && phone.destroy(); $$('.phone', sc).forEach(p => p.remove()); phone = Phone(sc, { cfg, mode: 'player', x: 755, y: 130, youName: S.name }); phone.el.style.transform = 'scale(.98)'; phone.el.style.transformOrigin = 'top left'; go && go.setOff(!cfgDiff(S.preBuild, cfg).length); };
  const right = h(`<div class="panel" style="left:1180px;top:200px;width:660px"></div>`); sc.appendChild(right);
  let go = null;
  toolkitPanel(right, cfg, { title: 'CHANGE ONE THING', mode: 'focus', keys: TK_BASE, unlocked: q.ctl, hl: q.ctl, walls: false, onChange: redraw });
  const done = () => { const b = stopBuild(); S.curBuild = { secs: b.secs, inside: b.inside, changes: cfgDiff(S.preBuild, cfg) }; if (b.inside) addPoints(20, 'Built inside the 60-second clock'); sTest(); };
  hero(sc, 'CHR-D_08_phone_far_squint', { x: 230, b: 150, h: 420 });
  go = cta('TEST AS DADI', done, { off: true }); sc.appendChild(go);
  redraw(); nudge('Change the <b>one</b> tool on the right.'); next($('.tk-row.hl', right));
  const changed = () => cfgDiff(S.preBuild, cfg).length > 0;
  let said = false; const watch = setInterval(() => { if (!go.isConnected) return clearInterval(watch); if (changed() && !said) { said = true; nudge('Look at the phone. Then press <b>TEST AS DADI</b>.'); } }, 300);
  if (!G.seenCoach.build && S.build) S.build.paused = true;
  coach('build', [
    { el: () => $('#scene .tk-row.hl'), t: 'Change this one thing', d: 'Tap a new option. Only this tool is open, so you test <b>one</b> idea at a time.', doIt: true, until: changed },
    { el: () => $('#scene .phone'), t: 'See the change', d: 'Your phone shows it right away.' },
    { el: () => go, t: 'Now test it as Dadi', d: 'Play as Dadi to see if it helped. You have <b>60 seconds</b>.', last: 'START THE CLOCK' },
  ], () => { if (S.build) S.build.paused = false; });
  startBuild(60, done);
}
function sTest() {
  const sc = scene('test', 'WP_05_village_courtyard'); stepper(sc, 2, S.sprintLoop);
  HINTS.test = 'Play as Dadi again: call your grandchild. Did your change help?';
  hero(sc, 'CHR-D_08_phone_far_squint');
  nudge('Play as Dadi again. Did your <b>one change</b> help?');
  let stop;
  const { phone } = playArena(sc, {
    kind: 'call', target: 'beta', goal: 'Call your grandchild (you!)', showCards: false, rightTitle: ' ', onDone: (ok, m) => {
      if (ok) { SFX.good(); addPoints(100, 'Dadi made the call'); dadiVoiceFor(S.cfg.speed ? 'photo' : 'success'); } else dadiVoiceFor('giveup');
      stop && stop.remove(); nudge(null);
      /* no auto-jump: let Dadi finish, then the player moves on */
      whenQuiet(() => { sc.appendChild(cta('SEE WHAT CHANGED', () => sLog(m), { ready: true })); nudge('Press <b>SEE WHAT CHANGED</b>.'); });
    },
  });
  setTimeout(() => dadiVoiceFor('start'), 400);
  stop = cta('STOP TEST', () => { phone.destroy(); sLog({ ...phone.metrics, success: false, time: (performance.now() - phone.metrics.t0) / 1000, patience: phone.patience, stopped: true }); }, { cls: 'main alt' });
  sc.appendChild(stop);
}
/* LEARN, screen 1 of 2: what changed? (the phone before/after, the numbers, and Dadi's reaction) */
function sLog(m) {
  const sc = scene('log'); stepper(sc, 3, S.sprintLoop); const q = S.curQ; const prev = S.lastMetrics || S.baseline || { fails: 0, time: 0, success: false, wrong: 0, menus: 0, patience: 0 };
  HINTS.log = 'Compare before and after. Did your ONE change help Dadi?';
  sc.appendChild(h(`<div class="title" style="top:112px;font-size:44px">What changed for Dadi?</div>`));
  /* before / after match cut (Will Vail, @alexeidelacuesta): the same phone as Dadi sees it, split by a seam you can drag */
  const chText = (S.curBuild && S.curBuild.changes && S.curBuild.changes.length) ? S.curBuild.changes.map(c => c.text).join(' · ') : 'nothing';
  const cmp = h(`<div class="cmp" style="left:180px;top:250px;transform:scale(.74)"><div class="half before"></div><div class="half after"></div><div class="seam"><i>⇆</i></div><span class="lb l">BEFORE</span><span class="lb r">AFTER</span></div>`);
  sc.appendChild(cmp); sc.appendChild(h(`<div class="cmpnote" style="left:180px;top:858px;width:300px;text-align:center">You changed: <b>${esc(chText)}</b></div>`));
  Phone(cmp.querySelector('.before'), { cfg: S.preBuild || S.cfg, mode: 'dadi', x: 0, y: 0, glare: true, youName: S.name });
  Phone(cmp.querySelector('.after'), { cfg: S.cfg, mode: 'dadi', x: 0, y: 0, glare: true, youName: S.name });
  const setSeam = p => { p = clamp(p, 0, 100); cmp.querySelector('.after').style.clipPath = `inset(0 0 0 ${p}%)`; cmp.querySelector('.seam').style.left = p + '%'; };
  setSeam(100);
  if (window.gsap && Motion.ok()) { const o = { p: 100 }; gsap.to(o, { p: 50, duration: 1.1, delay: .5, ease: 'power3.inOut', onStart: () => SFX.whoosh(.04, .6), onUpdate: () => setSeam(o.p), onComplete: () => { const f = h('<div class="cflashs"></div>'); cmp.appendChild(f); setTimeout(() => f.remove(), 300); SFX.hit(); } }); } else setSeam(50);
  let drag = false; cmp.addEventListener('pointerdown', e => { drag = true; cmp.setPointerCapture(e.pointerId); }); cmp.addEventListener('pointerup', () => drag = false);
  cmp.addEventListener('pointermove', e => { if (!drag) return; const r = cmp.getBoundingClientRect(); setSeam((e.clientX - r.left) / r.width * 100); });
  const fmtT = x => x.success ? Math.round(x.time) + ' s' : 'gave up';
  const mets = [['MISSED TAPS', prev.fails, m.fails, m.fails < prev.fails ? 1 : m.fails > prev.fails ? -1 : 0], ['TIME TO CALL', fmtT(prev), fmtT(m), (m.success && !prev.success) || (m.success && prev.success && m.time < prev.time) ? 1 : (!m.success && prev.success) ? -1 : 0], ['PATIENCE LEFT', Math.round(prev.patience ?? 0), Math.round(m.patience ?? 0), (m.patience ?? 0) > (prev.patience ?? 0) ? 1 : (m.patience ?? 0) < (prev.patience ?? 0) ? -1 : 0]];
  mets.forEach((x, i) => sc.appendChild(h(`<div class="metric ${x[3] < 0 ? 'bad' : x[3] === 0 ? 'same' : ''}" style="position:absolute;left:620px;top:${250 + i * 140}px;width:520px"><div class="k">${x[0]} <span class="arw">${x[3] > 0 ? '▲ better' : x[3] < 0 ? '▼ worse' : '= same'}</span></div><div class="v">${x[1]} → ${x[2]}</div></div>`)));
  sc.appendChild(h(`<img class="hero" src="${A(m.success ? 'CHR-D_05_laughing' : 'CHR-D_04_puzzled')}" alt="" style="left:1260px;bottom:150px;height:480px">`));
  Motion.rows($$('.metric', sc), .15);
  setTimeout(() => say('dadi', m.success ? DLINES.better : DLINES.giveup, { w: 560, near: true }), 900);
  nudge('Drag the line to compare. Then press <b>NEXT</b>.');
  const nx = cta('NEXT →', () => sLogAsk(m, prev), { off: true }); sc.appendChild(nx);
  whenQuiet(() => nx.setOff(false), 200);
}
/* LEARN, screen 2 of 2: just the question and its answers */
function sLogAsk(m, prev) {
  const sc = scene('log'); stepper(sc, 3, S.sprintLoop); const q = S.curQ;
  HINTS.log = 'Did your ONE change help Dadi? Keep it, undo it, or keep it and fix more next round.';
  const at = choiceScreen(sc, { img: m.success ? 'CHR-D_05_laughing' : 'CHR-D_04_puzzled', imgH: 560, title: 'Did your change help Dadi?', lead: `You tested: ${esc(q.q)}` });
  const ans = [['A', 'Yes! Keep it'], ['B', 'No. Undo it'], ['C', 'A bit. Keep it, she needs more']]; let pick = null;
  const go = cta(S.sprintLoop < 3 ? 'NEXT ROUND' : 'DADI’S DAY', () => {
    if (pick === 'B') { S.cfg = S.preBuild; }
    S.ev.sprint.push({ loop: S.sprintLoop, question: q.q, questionId: q.id, changes: S.curBuild.changes.map(c => c.text), buildSecs: S.curBuild.secs, insideClock: S.curBuild.inside, before: { fails: prev.fails, success: prev.success, time: Math.round(prev.time || 0) }, after: { fails: m.fails, success: m.success, time: Math.round(m.time || 0) }, learned: { A: 'keep', B: 'undo', C: 'partly' }[pick] });
    S.answeredQ.push(q.id); S.lastMetrics = m;
    if (S.sprintLoop < 3) { S.sprintLoop++; sAsk(); } else Motion.shrinkOut(sDayIntro, '3 rounds saved to your design log');
  }, { off: true, offMsg: 'Pick an answer first' });
  ans.forEach(([l, t], i) => { const b = h(`<button class="mcq" style="${at(i, 370, 140)}"><span class="lt">${l}</span><span class="tx">${t}</span><span class="rd"></span></button>`);
    b.onclick = () => { $$('.mcq', sc).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = l; SFX.ui(); go.setOff(false); nudge('Press <b>' + (S.sprintLoop < 3 ? 'NEXT ROUND' : 'DADI’S DAY') + '</b>.'); }; sc.appendChild(b); });
  nudge('Tap <b>one</b> answer.'); next($('.mcq', sc));
  sc.appendChild(go);
}
