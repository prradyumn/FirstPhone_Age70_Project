/* =========================================================
   Rules: Discovery Cards, voice lines, toolkit, auto-test
   ========================================================= */
/* every card names one of Dadi's four needs (EYES, HANDS, LANGUAGE, PLACE), so the student always links a problem back to her */
const CARDS = {
  small: { t: 'Words too small to read', ctx: 'EYES', ic: 'ICN-DC_01_tiny_text' },
  words: { t: 'Can’t read English words', ctx: 'LANGUAGE', ic: 'ICN-DC_03_foreign_language' },
  glare: { t: 'Sun on the screen', ctx: 'PLACE', ic: 'ICN-DC_06_sun_glare' },
  tap: { t: 'The tap didn’t work', ctx: 'HANDS', ic: 'ICN-DC_02_tiny_buttons' },
  menu: { t: 'A menu popped up by mistake', ctx: 'HANDS', ic: 'ICN-DC_09_lost_in_menus' },
  nosign: { t: 'No sign the tap worked', ctx: 'HANDS', ic: 'ICN-DC_05_inaudible_ringtone' },
  wrongapp: { t: 'Opened the wrong app', ctx: 'EYES', ic: 'ICN-DC_04_lookalike_apps' },
  many: { t: 'Too many apps to look through', ctx: 'EYES', ic: 'ICN-TK_08_simple_home' },
  names: { t: 'Can’t find your name', ctx: 'LANGUAGE', ic: 'ICN-TK_09_favourite_contacts' },
  swipe: { t: 'The swipe slipped', ctx: 'HANDS', ic: 'ICN-DC_02_tiny_buttons' },
};
const DLINES = {
  gift: 'Beta, it’s Dadi! A phone is coming for me this Diwali. I run the farm, but I have never used a touch phone. Please set it up for me. Nobody here can help me. I want to call you all by myself!',
  start: 'Alright, beta. Let me try to call you.',
  tap: 'The phone didn’t hear me, beta.',
  small: 'These letters are so small. My glasses are on the shelf.',
  words: 'What is written here? I can’t read these words.',
  glare: 'Arre, the sun is on the screen! I can’t see anything.',
  menu: 'Now what has opened? I only pressed it once.',
  nosign: 'Did it work? Nothing happened, so I pressed again.',
  wrongapp: 'Beta, where is the green button? This is not the phone.',
  names: 'Which one is you, beta? All the names look the same.',
  wrongperson: 'Arre, this is not you! Wrong person, wrong person.',
  giveup: 'Let it be, beta. I’ll try again tomorrow.',
  success: 'It’s ringing! Beta, can you hear me?',
  photo: 'Oh, there is your face! I just touch you and it calls?',
  better: 'Yes, this is better. Much better.',
  voiceIntro: 'My hands are full of flour, beta. I want to send you a voice message.',
  voiceok: 'I pressed the big button and spoke. It’s gone? Wah!',
  pensionIntro: 'The pension should have come today. Did the message arrive?',
  pensionok: 'Three thousand rupees. Good, it has come.',
  pensionbad: 'Hmm, that is not the pension. These numbers confuse me.',
  videoIntro: 'I’m in the field with the basket, and someone is calling!',
  videook: 'Arre, I can see your face in the middle of my field!',
  swipe: 'It keeps slipping! One hand is holding the basket.',
  missedD: 'It stopped ringing. I could not pick it up in time.',
  popup: 'What is this box? It came on its own.',
  popupok: 'Good. The box has gone away.',
  updatefail: 'I pressed the big button, and now the phone is busy for forty minutes!',
  flag: 'Beta, if I cannot call you, what is this phone for?',
  ship: 'You have thought of my whole day. Send it, beta.',
  final: 'Hello? Beta! It’s me, Dadi! I called you all by myself! Happy Diwali! Now tell me, did you eat?',
};
const RLINES = {
  intro: 'Ram Ram! I’m Raghu, Dadi’s neighbour. I want a phone too! But I can’t read any letters. My ears are weak. And I’m always out with my cows, one hand on the rope.',
  script: 'What are these marks? I can’t read them. Hindi, English, it’s all the same to me.',
  rnames: 'Which one is my son Mohan? I know his face, not his name!',
  missed: 'It rang? I didn’t hear anything! The cows were making noise.',
  swipe: 'One hand is on the rope. I can’t do this sliding business!',
  tap: 'Arre, it did not listen to my finger.',
  ok1: 'Mohan! Mohan, beta, it’s your father! It works!',
  ok2: 'It shook in my pocket and it lit up. I saw it! Hello, Mohan?',
  end: 'This phone is made for me. Very good, very good!',
};

/* toolkit controls */
const TK = {
  size: { n: 'Size', ic: 'ICN-TK_01_text_size', opts: [['S', 'Small'], ['M', 'Medium'], ['L', 'Big']] },
  labels: { n: 'Language', ic: 'ICN-TK_04_language_switch', opts: [['en', 'English'], ['hi', 'Hindi']] },
  icons: { n: 'App icons', ic: 'ICN-TK_02_button_size', opts: [['brand', 'Logos'], ['picture', 'Clear pictures']] },
  appsMode: { n: 'How many apps', ic: 'ICN-TK_08_simple_home', opts: [['all', 'All my apps'], ['few', 'Just 4']] },
  speed: { n: 'Photo call button', ic: 'ICN-TK_09_favourite_contacts', opts: [[false, 'Off'], [true, 'On']] },
  voice: { n: 'Big voice button', ic: 'ICN-TK_05_voice_assistant', opts: [[false, 'Off'], [true, 'On']] },
  feedback: { n: 'Tap signal', ic: 'ICN-TK_06_volume_boost', opts: [['none', 'None'], ['sound', 'Sound'], ['both', 'Sound + buzz']] },
  contrast: { n: 'Bold colours', ic: 'ICN-TK_03_high_contrast', opts: [[false, 'Off'], [true, 'On']] },
  hold: { n: 'Press time for menus', ic: 'ICN-TK_02_button_size', opts: [['short', 'Quick'], ['long', 'Slow']] },
  answer: { n: 'Answer a call by', ic: 'ICN-P_01_calls', opts: [['swipe', 'Swipe up'], ['tap', 'One big tap']] },
  alert: { n: 'When a call comes', ic: 'ICN-TK_07_vibration_alert', opts: [['ring', 'Ring'], ['flash', 'Ring + flash + buzz']] },
  popups: { n: 'Update boxes', ic: 'ICN-TK_12_brightness', opts: [['ask', 'Any time'], ['quiet', 'Only at night']] },
};
const TK_BASE = ['size', 'labels', 'icons', 'appsMode', 'speed', 'voice', 'feedback', 'contrast', 'hold'];
const TK_DAY = ['answer', 'alert', 'popups'];
function getOpt(cfg, k) { if (k === 'appsMode') return cfg.appsMode || 'all'; return cfg[k]; }
function setOpt(cfg, k, v) {
  if (k === 'appsMode') { cfg.appsMode = v; if (v === 'few') { cfg._allApps = cfg._allApps || cfg.apps.slice(); cfg.apps = ESSENTIALS.slice(); } else { cfg.apps = (cfg._allApps || cfg.apps).slice(); } return; }
  cfg[k] = v;
}
/* question tiles for the sprint */
const QTILES = [
  { id: 'q_size', q: 'Will BIGGER icons and words help her see and tap?', ctl: ['size'], cards: ['small', 'tap'] },
  { id: 'q_labels', q: 'Will HINDI words help her read?', ctl: ['labels'], cards: ['words', 'names'] },
  { id: 'q_speed', q: 'Will a PHOTO of you be easier than your name?', ctl: ['speed'], cards: ['names', 'wrongapp'] },
  { id: 'q_icons', q: 'Will clear PICTURES help her find the right app?', ctl: ['icons'], cards: ['wrongapp', 'many'] },
  { id: 'q_fb', q: 'Will a tap SOUND tell her the tap worked?', ctl: ['feedback'], cards: ['nosign', 'tap'] },
  { id: 'q_contrast', q: 'Will BOLD colours beat the sun?', ctl: ['contrast'], cards: ['glare'] },
  { id: 'q_hold', q: 'Will a SLOW press time stop menus popping up?', ctl: ['hold'], cards: ['menu'] },
  { id: 'q_apps', q: 'Will FEWER apps make the Phone easy to find?', ctl: ['appsMode'], cards: ['many', 'wrongapp'] },
];

/* ---------- auto-test: blockers & struggles per task ---------- */
const TASKS = {
  call: { n: 'Call her grandchild', cond: 'no glasses, midday sun' },
  voice: { n: 'Send a voice note', cond: 'hands full of flour' },
  pension: { n: 'Read the pension message', cond: 'no glasses' },
  video: { n: 'Answer a video call', cond: 'one hand, in the field' },
  popup: { n: 'Get past an update box', cond: 'on her own' },
  rcall: { n: 'Call his son Mohan', cond: 'one hand, open field' },
  ranswer: { n: 'Notice Mohan’s call and answer', cond: 'phone in pocket' },
};
function evaluate(cfg, task) {
  const B = [], St = [], few = (cfg.apps || []).length <= 6;
  const readable = cfg.labels === 'hi', pic = cfg.icons === 'picture';
  if (task === 'call') {
    if (!cfg.speed && !readable) B.push('names are in English, and there is no photo to tap');
    if (!cfg.speed && !readable && !pic) B.push('the Phone app looks like other logos');
    if (cfg.size === 'S') B.push('small words are blurry without her glasses');
    if (cfg.size !== 'L' && cfg.feedback === 'none') St.push('small buttons, and no sign the tap worked');
    if (cfg.hold === 'short') St.push('menus pop up by mistake');
    if (!cfg.contrast) St.push('the sun makes the screen hard to see');
    if (!cfg.speed && !few) St.push('too many apps to look through');
  }
  if (task === 'voice') {
    if (!cfg.voice) B.push('she can’t type or hold the mic with floury fingers');
    if (cfg.feedback === 'none') St.push('no sign the message was sent');
    if (cfg.size === 'S' && !cfg.voice) St.push('the mic button is tiny');
  }
  if (task === 'pension') {
    if (!readable) B.push('the bank message is in English, so the numbers are confusing');
    if (cfg.size === 'S') B.push('small words are blurry without her glasses');
    else if (cfg.size === 'M') St.push('medium words: she reads them, but slowly');
    if (!few && !pic) St.push('Messages hides among look-alike logos');
  }
  if (task === 'video') {
    if (cfg.answer === 'swipe') B.push('a swipe slips when one hand holds the basket');
    if (!cfg.contrast) B.push('the sun hides who is calling');
    if (cfg.size === 'S') St.push('small buttons');
  }
  if (task === 'popup') {
    if (cfg.popups === 'ask' && !readable) B.push('the box is in English, and the big button starts a 40-minute update');
    else if (cfg.popups === 'ask') St.push('she can read “Later”, but it is tiny');
  }
  if (task === 'rcall') {
    if (!cfg.speed) B.push('he can’t read any name: he needs Mohan’s photo');
    if (cfg.size === 'S') B.push('small buttons are blurry for him');
    if (cfg.feedback !== 'both') St.push('he can’t hear a click; only a buzz tells him');
    if (!cfg.contrast) St.push('the sun is on the screen');
    if (cfg.hold === 'short') St.push('menus pop up by mistake');
  }
  if (task === 'ranswer') {
    if (cfg.alert !== 'flash') B.push('he can’t hear a ring in his pocket');
    if (cfg.answer === 'swipe') B.push('a swipe is hard with one hand on the rope');
    if (!cfg.contrast) B.push('the sun hides who is calling');
  }
  const status = B.length ? 'blocked' : St.length ? 'struggle' : 'pass';
  const why = B.length ? B[0] : St.length ? St[0] : ({ call: 'she can see and tap who to call', voice: 'one big button, one tap to send', pension: 'Hindi words, big numbers', video: 'one big tap, bold colours', popup: 'no update boxes in the day', rcall: 'he knows Mohan’s face', ranswer: 'it flashes and buzzes in his pocket; one big tap' }[task]);
  return { status, why, blockers: B, struggles: St };
}
const STLABEL = { pass: '✓ SHE CAN DO IT', struggle: '~ HARD FOR HER', blocked: '✕ PHONE STOPS HER' };
const STLABEL_R = { pass: '✓ HE CAN DO IT', struggle: '~ HARD FOR HIM', blocked: '✕ PHONE STOPS HIM' };
function resRow(task, r, raghu) {
  return `<div class="res ${r.status}"><span class="st">${(raghu ? STLABEL_R : STLABEL)[r.status]}</span><div style="flex:1"><div class="tk">${TASKS[task].n} <span class="cond">· ${TASKS[task].cond}</span></div><div class="why">${esc(r.why)}</div></div></div>`;
}

/* ---------- toolkit panel ---------- */
const TK_GROUPS = [['SEE', ['size', 'contrast', 'labels', 'icons']], ['TOUCH', ['feedback', 'hold']], ['FIND', ['appsMode', 'speed', 'voice']], ['CALLS', ['answer', 'alert', 'popups']]];
const TK_HELP = { size: 'Bigger icons and words', contrast: 'Strong colours you can see in the sun', labels: 'The language of every word', icons: 'Logos, or clear pictures', feedback: 'A sound or buzz when a tap works', hold: 'Slow = menus don’t pop up by mistake', appsMode: 'How many apps on the screen', speed: 'A face to tap instead of a name', voice: 'One button to send a voice note', answer: 'How she picks up a call', alert: 'How the phone gets her attention', popups: 'When update boxes may appear' };
function tkRow(cfg, k, unlocked, big) {
  const t = TK[k], cur = getOpt(cfg, k);
  return `<div class="tk-row ${unlocked ? '' : 'lock'} ${big ? 'big' : ''}"><div class="nm"><img src="${A(t.ic)}" alt=""><div>${t.n}${big ? `<small>${TK_HELP[k] || ''}</small>` : ''}</div></div><div class="opts">${t.opts.map(([v, l]) => `<span class="chip ${unlocked ? (cur === v ? 'on' : '') : 'lock'}" data-k="${k}" data-v="${String(v)}">${l}</span>`).join('')}</div></div>`;
}
function wallRow(cfg) { return `<div class="tk-row big"><div class="nm"><img src="${A('WP_04_kites')}" style="border-radius:6px" alt=""><div>Wallpaper<small>Just looks · 0 points</small></div></div><div class="wp-pick">${WALLS.map(w => `<img src="${A(w)}" data-w="${w}" class="${cfg.wall === w ? 'on' : ''}" alt="">`).join('')}</div></div>`; }
/* modes: 'focus' = only the unlocked control(s), big;  'tabs' = grouped by SEE / TOUCH / FIND / CALLS / LOOKS */
function toolkitPanel(container, cfg, opts) {
  const keys = opts.keys; const un = k => opts.unlocked === 'all' || opts.unlocked.includes(k);
  const groups = TK_GROUPS.map(([g, ks]) => [g, ks.filter(k => keys.includes(k))]).filter(g => g[1].length);
  if (opts.suggest && opts.suggest.length) groups.unshift(['★ TRY THESE', opts.suggest.filter(k => keys.includes(k))]);
  if (opts.walls) groups.push(['LOOKS', []]);
  let tab = 0;
  const render = () => {
    let body = '';
    if (opts.mode === 'focus') {
      const ks = keys.filter(un);
      const nl = keys.length - ks.length;
      body = ks.map(k => tkRow(cfg, k, true, true).replace('tk-row ', 'tk-row ' + (opts.hl && opts.hl.includes(k) ? 'hl ' : ''))).join('') + (nl ? `<div class="tk-locked">🔒 Other tools are locked. One question = one change.</div>` : '') + (opts.walls ? wallRow(cfg) : '');
    } else if (opts.mode === 'tabs') {
      body = `<div class="tk-tabs">${groups.map(([g, ks], i) => `<span class="tk-tab ${i === tab ? 'on' : ''}" data-tab="${i}" data-keys="${ks.join(',') || 'wall'}">${g}${ks.some(k => opts.changed && opts.changed(k)) ? '<i></i>' : ''}</span>`).join('')}</div>`
        + (groups[tab][0] === 'LOOKS' ? wallRow(cfg) : groups[tab][1].map(k => tkRow(cfg, k, un(k), true)).join(''));
    } else body = keys.map(k => tkRow(cfg, k, un(k), false)).join('') + (opts.walls ? wallRow(cfg) : '');
    container.innerHTML = `<h4>${opts.title || 'TOOLKIT'}</h4>` + body;
    $$('.tk-tab', container).forEach(t => t.onclick = () => { tab = +t.dataset.tab; SFX.ui(); render(); });
    $$('.chip', container).forEach(c => c.onclick = () => {
      const k = c.dataset.k; if (!un(k)) { SFX.bad(); toast('🔒', opts.lockMsg || 'Locked. Change only the tool for your question.'); return; }
      let v = c.dataset.v; v = v === 'true' ? true : v === 'false' ? false : v; setOpt(cfg, k, v); SFX.ui(); render(); opts.onChange && opts.onChange(k, v);
    });
    $$('.wp-pick img', container).forEach(i => i.onclick = () => { cfg.wall = i.dataset.w; SFX.ui(); render(); addPoints(0, 'Wallpapers don’t help Dadi call you'); opts.onChange && opts.onChange('wall', cfg.wall); });
  };
  render(); return { render };
}
function cfgDiff(a, b) {
  const out = []; for (const k of [...TK_BASE, ...TK_DAY]) { const va = getOpt(a, k), vb = getOpt(b, k); if (String(va) !== String(vb)) { const t = TK[k]; const lab = (t.opts.find(o => String(o[0]) === String(vb)) || [0, vb])[1]; out.push({ k, text: `${t.n}: ${lab}` }); } }
  return out;
}
const clone = o => JSON.parse(JSON.stringify(o));
