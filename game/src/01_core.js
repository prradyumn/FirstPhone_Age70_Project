/* =========================================================
   First Phone, Age 70 — SKAI Space · Design & Innovation
   Core: assets, state, audio, voice, chrome, helpers
   ========================================================= */
'use strict';
const A = n => `assets/${n}.webp`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = () => Math.random();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- stage scaling ---------- */
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  const st = $('#stage');
  st.style.transform = `scale(${s})`;
  st.style.left = ((innerWidth - 1920 * s) / 2) + 'px';
  st.style.top = ((innerHeight - 1080 * s) / 2) + 'px';
}
addEventListener('resize', fit);

/* ---------- apps ---------- */
// id, English, Hindi, brand icon, picture icon (or null)
const APPS = [
  ['phone', 'Phone', 'फ़ोन', 'ICN-B_06', 'ICN-P_01_calls'],
  ['msgs', 'Messages', 'संदेश', 'ICN-B_14', 'ICN-P_08_messages'],
  ['chat', 'Chat', 'चैट', 'ICN-B_02', 'ICN-P_03_voice_message'],
  ['camera', 'Camera', 'कैमरा', 'ICN-B_13', 'ICN-P_04_camera'],
  ['photos', 'Photos', 'फ़ोटो', 'ICN-B_18', 'ICN-P_05_photos'],
  ['pay', 'Pay', 'पैसे', 'ICN-B_07', 'ICN-P_02_payments'],
  ['clock', 'Clock', 'घड़ी', 'ICN-B_15', 'ICN-P_06_alarm'],
  ['torch', 'Torch', 'टॉर्च', 'ICN-B_16', 'ICN-P_07_flashlight'],
  ['calendar', 'Calendar', 'कैलेंडर', 'ICN-B_04', 'ICN-P_09_calendar'],
  ['medicine', 'Medicine', 'दवाई', 'ICN-B_10', 'ICN-P_10_medicine'],
  ['video', 'Video', 'वीडियो', 'ICN-B_09', null],
  ['music', 'Music', 'संगीत', 'ICN-B_05', null],
  ['games', 'Games', 'खेल', 'ICN-B_20', null],
  ['shop', 'Shop', 'दुकान', 'ICN-B_03', null],
  ['maps', 'Maps', 'नक्शा', 'ICN-B_08', null],
  ['news', 'News', 'समाचार', 'ICN-B_12', null],
  ['mail', 'Mail', 'मेल', 'ICN-B_01', null],
  ['notes', 'Notes', 'नोट्स', 'ICN-B_11', null],
  ['weather', 'Weather', 'मौसम', 'ICN-B_17', null],
  ['settings', 'Settings', 'सेटिंग', 'ICN-B_19', null],
];
const APP = Object.fromEntries(APPS.map(a => [a[0], { id: a[0], en: a[1], hi: a[2], brand: a[3], pic: a[4] }]));
const REQUIRED = ['phone', 'msgs', 'chat'];
const ESSENTIALS = ['phone', 'msgs', 'chat', 'camera'];
const WALLS = ['WP_01_marigold_sunrise', 'WP_02_lotus_pond', 'WP_03_diwali', 'WP_04_kites', 'WP_05_village_courtyard', 'WP_06_mango_tree'];

/* contacts on Dadi's phone (Beta = the player) */
const CONTACTS = [
  { id: 'arjun', en: 'Arjun', hi: 'अर्जुन', ph: 'PH_01_arjun' },
  { id: 'bank', en: 'Bank Mitra', hi: 'बैंक मित्र', ph: null },
  { id: 'beta', en: 'Beta ❤', hi: 'बेटा ❤', ph: 'CHR-A_03_student', you: true },
  { id: 'kamla', en: 'Kamla Ben', hi: 'कमला बेन', ph: 'PH_06_neighbour' },
  { id: 'meera', en: 'Dr. Meera', hi: 'डॉ. मीरा', ph: 'PH_04_doctor' },
  { id: 'mohan', en: 'Mohan', hi: 'मोहन', ph: 'PH_02_mohan' },
  { id: 'pandit', en: 'Pandit ji', hi: 'पंडित जी', ph: null },
  { id: 'pinky', en: 'Pinky', hi: 'पिंकी', ph: 'PH_05_granddaughter' },
  { id: 'ramu', en: 'Ramu Doodhwala', hi: 'रामू दूधवाला', ph: 'PH_07_milkman' },
  { id: 'rohan', en: 'Rohan', hi: 'रोहन', ph: 'PH_08_teenage_grandson' },
  { id: 'sunita', en: 'Sunita', hi: 'सुनीता', ph: 'PH_03_daughter' },
];

/* ---------- default config: "a phone like yours" ---------- */
function defaultCfg() {
  return {
    apps: ['phone', 'msgs', 'chat', 'games', 'video', 'music', 'camera', 'photos', 'shop', 'maps', 'news', 'pay', 'mail', 'weather', 'clock', 'settings'],
    size: 'S', wall: 'WP_04_kites', theme: 'light',
    labels: 'en', icons: 'brand', speed: false, voice: false, feedback: 'none',
    contrast: false, hold: 'short', answer: 'swipe', alert: 'ring', popups: 'ask',
  };
}

/* ---------- state ---------- */
const S = {
  stage: 0, points: 0, muted: false, t0: Date.now(), build: null,
  cfg: defaultCfg(), cards: [], guess: null, guessText: '',
  ev: { started: new Date().toISOString(), guess: null, cards: [], sprint: [], day: [], standard: null, raghu: { loops: [], principle: null } },
  lastMetrics: null, sprintLoop: 0, answeredQ: [], dayResults: {},
};

/* ---------- audio (WebAudio SFX) ---------- */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, dur = .12, type = 'sine', vol = .15, delay = 0, muffle = false) {
  if (S.muted) return; const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = freq;
  let last = o; o.connect(g);
  if (muffle) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280; g.connect(f); f.connect(c.destination); vol *= .35; }
  else g.connect(c.destination);
  const t = c.currentTime + delay; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.start(t); o.stop(t + dur + .02);
}
const SFX = {
  click: (m) => tone(1400, .05, 'square', .06, 0, m),
  ui: () => tone(660, .07, 'triangle', .08),
  card: () => { tone(880, .12, 'triangle', .12); tone(1320, .18, 'triangle', .1, .08); },
  good: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .1, i * .09)); },
  bad: () => { tone(220, .25, 'sawtooth', .06); tone(165, .3, 'sawtooth', .05, .12); },
  buzz: () => { for (let i = 0; i < 3; i++) tone(90, .18, 'square', .09, i * .25); },
  ring: (m) => { for (let i = 0; i < 2; i++) { tone(880, .35, 'sine', .12, i * .5, m); tone(1100, .35, 'sine', .08, i * .5, m); } },
  tick: () => tone(1800, .03, 'square', .03),
  stamp: () => { tone(120, .15, 'square', .12); tone(80, .2, 'sine', .15, .02); },
  /* sound design: a hit for flashes/cards, a filtered-noise whoosh for whips and moves */
  hit: () => { tone(70, .28, 'sine', .22); tone(140, .12, 'triangle', .08, .01); tone(1900, .05, 'square', .025); },
  whoosh: (vol = .05, dur = .5) => {
    if (S.muted) return; const c = ac(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(1900, t + dur * .45); f.frequency.exponentialRampToValueAtTime(420, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dur);
  },
};

/* ---------- voice (browser speech + subtitles) ---------- */
let VOICES = [];
function loadVoices() { try { VOICES = speechSynthesis.getVoices(); } catch (e) { } }
try { speechSynthesis.onvoiceschanged = loadVoices; loadVoices(); } catch (e) { }
function pickVoice(who) {
  const en = VOICES.filter(v => /^en/i.test(v.lang));
  const ind = en.filter(v => /IN/i.test(v.lang) || /India|Rishi|Veena|Heera|Ravi/i.test(v.name));
  const pool = ind.length ? ind : en;
  const fem = pool.find(v => /female|Veena|Heera|Samantha|Zira|Google UK English Female|Moira|Karen/i.test(v.name));
  const male = pool.find(v => /male|Rishi|Ravi|Daniel|David|Google UK English Male/i.test(v.name) && !/female/i.test(v.name));
  return who === 'raghu' ? (male || pool[0]) : (fem || pool[0]);
}
/* Voice-over: every DLINES/RLINES line has a recorded clip at assets/vo/<who>_<key>.mp3
   (made by tools/vo/generate_vo.js with ElevenLabs). If a clip is missing or can't play,
   the browser voice reads the line instead, so nothing ever goes silent. */
let VO_AUDIO = null;
function stopVoice() { try { speechSynthesis.cancel(); } catch (e) { } if (VO_AUDIO) { try { VO_AUDIO.pause(); } catch (e) { } VO_AUDIO = null; } }
function voKey(text, who) { const t = who === 'raghu' ? (typeof RLINES !== 'undefined' ? RLINES : {}) : (typeof DLINES !== 'undefined' ? DLINES : {}); return Object.keys(t).find(k => t[k] === text); }
function speak(text, who = 'dadi', key) {
  if (S.muted) return; stopVoice();
  key = key || voKey(text, who);
  if (key) {
    const a = new Audio(`assets/vo/${who}_${key}.mp3`); VO_AUDIO = a; let fell = false;
    const fb = () => { if (fell || VO_AUDIO !== a) return; fell = true; VO_AUDIO = null; tts(text, who); };
    a.onerror = fb; const pr = a.play(); if (pr && pr.catch) pr.catch(fb); return;
  }
  tts(text, who);
}
function tts(text, who) {
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[“”"]/g, ''));
    const v = pickVoice(who); if (v) u.voice = v; u.lang = v ? v.lang : 'en-IN';
    u.rate = who === 'raghu' ? 1.0 : 0.92; u.pitch = who === 'raghu' ? 0.75 : 1.15; speechSynthesis.speak(u);
  } catch (e) { }
}
const SPK = {
  dadi: { name: 'DADI', img: 'CHR-A_01_dadi' }, raghu: { name: 'RAGHU KAKA', img: 'CHR-A_02_raghu' },
  you: { name: 'YOU', img: 'CHR-A_03_student' }, guide: { name: 'MISSION GUIDE', img: 'STG_03_step_into_shoes' },
};
/* ---------- speech bubble (comic style) ----------
   - if the speaker is on screen (a .hero/.char picture, or the 3D Dadi via window.sayAnchor), the bubble's tail
     points at their head and their picture "talks" (gentle bob); with { near: true } the bubble sits right by them
   - otherwise their face sits on the bubble
   - words pop in one by one with a quick yellow flash, in time with the voice-over (read-along captions) */
let bubbleTimer = null, sayTick = null;
function speakerAnchor(who) {
  if (window.sayAnchor && window.sayAnchor[who]) { const a = window.sayAnchor[who](); if (a) return a; }
  const key = who === 'raghu' ? 'CHR-R' : who === 'dadi' ? 'CHR-D' : null; if (!key) return null;
  const im = $$('#scene img.hero, #scene img.char').find(i => i.getAttribute('src').includes(key) && i.offsetWidth);
  if (!im) return null; const r = stageXY(im); return { x: r.x + r.w * .52, y: r.y + r.h * .13, el: im };
}
/* one line at a time: a new line waits until the current one has been spoken AND stayed up long enough to read */
let sayQ = [], sayBusy = false, sayCur = null;
const SAY_HOLD = 1300; /* reading time after the voice ends */
function say(who, line, opts = {}) {
  if (sayBusy && sayCur && sayCur.b.isConnected) {
    if (sayCur.line === line || sayQ.some(q => q.line === line)) return sayCur.b; /* never repeat a line */
    sayQ.push({ who, line, opts }); if (sayQ.length > 2) sayQ.splice(0, sayQ.length - 2); return sayCur.b;
  }
  return sayShow(who, line, opts);
}
/* run cb once nobody is talking and no line is waiting (used instead of fixed timers, so nothing rushes past a line) */
function whenQuiet(cb, extra = 300, after = 1400) {
  /* start checking only after `after` ms, so a line that is about to start (scheduled with a short delay) is waited for too */
  const sc = S.scene, t0 = performance.now();
  const iv = setInterval(() => { if (S.scene !== sc) return clearInterval(iv); if (performance.now() - t0 < after) return; if (!sayBusy && !sayQ.length) { clearInterval(iv); setTimeout(() => S.scene === sc && cb(), extra); } }, 200);
}
function sayReset() { sayQ = []; sayBusy = false; sayCur = null; clearInterval(sayTick); }
function sayShow(who, line, opts = {}) {
  const sp = SPK[who]; $$('.bubble.vo,.sb.vo').forEach(b => b.remove()); clearTimeout(bubbleTimer); clearInterval(sayTick); $$('.talking').forEach(e => e.classList.remove('talking'));
  const anc = opts.anchor === false ? null : speakerAnchor(who);
  const words = String(line).split(/\s+/).filter(Boolean);
  const b = h(`<div class="sb vo ${anc ? 'tailed' : 'port'}"><div class="body">
    <span class="who">${anc ? '' : `<img src="${A(sp.img)}" alt="">`}${sp.name}${opts.tag ? ' · ' + opts.tag : ''}</span>
    <div class="line">${words.map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</div>
    <button class="rep" title="Hear it again" aria-label="Hear it again">▶</button></div></div>`);
  let w = Math.min(opts.w ?? 640, 900); if (anc && opts.near) w = Math.min(w, 600);
  b.style.width = w + 'px'; b.style.left = (opts.x ?? 560) + 'px'; b.style.top = (opts.y ?? 770) + 'px';
  (opts.parent || $('#scene')).appendChild(b);
  const bh = b.offsetHeight;
  if (anc && opts.near) { /* sit just above the speaker's head, and never over the phone on play screens */
    const ph = $('#scene > .phone'); let maxR = 1896; if (ph) { const r = stageXY(ph); if (anc.x < r.x) maxR = r.x - 18; }
    if (w > maxR - 24) { w = maxR - 24; b.style.width = w + 'px'; }
    const x = clamp(anc.x - w * .3, 24, maxR - w); let y = anc.y - b.offsetHeight - 56; y = clamp(y, 200, 1040 - b.offsetHeight);
    b.style.left = x + 'px'; b.style.top = y + 'px';
  }
  /* comic tail from the bubble edge toward the speaker's head */
  if (anc) {
    const x = parseFloat(b.style.left), y = parseFloat(b.style.top), hh = b.offsetHeight; let bx, by;
    if (anc.y > y + hh) { bx = clamp(anc.x, x + 46, x + w - 46); by = y + hh; } else if (anc.y < y) { bx = clamp(anc.x, x + 46, x + w - 46); by = y; }
    else if (anc.x < x) { bx = x; by = clamp(anc.y, y + 34, y + hh - 34); } else { bx = x + w; by = clamp(anc.y, y + 34, y + hh - 34); }
    let dx = anc.x - bx, dy = anc.y - by; const d = Math.hypot(dx, dy) || 1, L = Math.min(d - 18, 78);
    if (L > 14) {
      dx /= d; dy /= d; const nx = -dy, ny = dx, hw = 17, P = 300, lx = bx - x + P, ly = by - y + P;
      const tx = lx + dx * L, ty = ly + dy * L, ax = lx + nx * hw, ay = ly + ny * hw, cx = lx - nx * hw, cy = ly - ny * hw;
      const path = `M${ax},${ay} Q${lx + dx * L * .45 + nx * 6},${ly + dy * L * .45 + ny * 6} ${tx},${ty} Q${lx + dx * L * .55 - nx * 10},${ly + dy * L * .55 - ny * 10} ${cx},${cy}`;
      b.insertAdjacentHTML('beforeend', `<svg class="tail" style="left:-${P}px;top:-${P}px;width:${w + P * 2}px;height:${hh + P * 2}px"><path d="${path}" fill="#fff" stroke="#5B2E85" stroke-width="4" stroke-linejoin="round"/><line x1="${ax - dx * 3}" y1="${ay - dy * 3}" x2="${cx - dx * 3}" y2="${cy - dy * 3}" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`);
      b.style.transformOrigin = `${bx - x}px ${by - y}px`;
    }
    anc.el && anc.el.classList.add('talking');
  }
  tone(540, .06, 'sine', .05); tone(820, .05, 'sine', .035, .045); /* soft pop */
  /* read-along: reveal words in time with the clip (or an estimate for the browser voice / sound off) */
  sayBusy = true; sayCur = { line, b };
  const ws = $$('.w', b); let t0 = performance.now(); const est = Math.max(1.6, words.length * .36);
  /* line finished: keep it up for reading time, then hand over to the next waiting line (if any) */
  const finished = () => setTimeout(() => {
    if (!sayCur || sayCur.b !== b) return; sayBusy = false;
    if (sayQ.length) { const nx = sayQ.shift(); b.classList.add('out'); setTimeout(() => b.remove(), 260); sayShow(nx.who, nx.line, nx.opts); }
  }, SAY_HOLD);
  const reveal = () => {
    if (!b.isConnected) { clearInterval(sayTick); anc && anc.el && anc.el.classList.remove('talking'); document.dispatchEvent(new CustomEvent('saydone', { detail: { who } })); if (sayCur && sayCur.b === b) sayBusy = false; return; }
    let p; const a = VO_AUDIO; if (S.muted || opts.silent || !(a && a.duration && isFinite(a.duration))) p = (performance.now() - t0) / 1000 / est;
    else p = a.ended ? 1 : a.currentTime / a.duration;
    const n = Math.min(ws.length, Math.ceil(p * ws.length * 1.06 + .5));
    ws.forEach((e, i) => { if (i < n && !e.classList.contains('on')) e.classList.add('on'); e.classList.toggle('cur', i === n - 1 && p < 1); });
    const talking = !S.muted && !opts.silent && ((a && !a.paused && !a.ended) || (window.speechSynthesis && speechSynthesis.speaking));
    if (n >= ws.length && p >= 1 && !talking) { clearInterval(sayTick); ws.forEach(e => e.classList.remove('cur')); anc && anc.el && anc.el.classList.remove('talking'); document.dispatchEvent(new CustomEvent('saydone', { detail: { who } })); finished(); }
  };
  const start = () => { clearInterval(sayTick); t0 = performance.now(); ws.forEach(e => e.classList.remove('on', 'cur')); sayTick = setInterval(reveal, 60); document.dispatchEvent(new CustomEvent('saystart', { detail: { who } })); anc && anc.el && anc.el.classList.add('talking'); };
  b.querySelector('.rep').onclick = e => { e.stopPropagation(); speak(line, who, opts.vo); setTimeout(start, 60); };
  if (!opts.silent) speak(line, who, opts.vo);
  setTimeout(start, 60);
  const life = Math.max(opts.ms || 0, 5000, est * 1000 + SAY_HOLD + 2500);
  const close = () => { if (!b.isConnected) return; const a = VO_AUDIO; if ((a && !a.paused && !a.ended) || (sayCur && sayCur.b === b && sayBusy)) { bubbleTimer = setTimeout(close, 500); return; } b.classList.add('out'); setTimeout(() => b.remove(), 260); };
  if (opts.hold !== true) bubbleTimer = setTimeout(close, life);
  return b;
}

/* ---------- points & toasts ---------- */
function addPoints(n, msg, icon) {
  const was = S.points; S.points += n; const p = $('#pointsVal'); if (p) { Motion.count(p, was, S.points); $('#points').classList.remove('bump'); void $('#points').offsetWidth; $('#points').classList.add('bump'); }
  if (msg) toast(`${n > 0 ? '+' + n : n === 0 ? '+0' : n}`, msg, icon);
}
function toast(big, msg, icon, ms = 2400) {
  $$('.toast').forEach(t => t.remove());
  const t = h(`<div class="toast">${icon ? `<img src="${A(icon)}" alt="">` : ''}<b>${esc(big)}</b><span>${esc(msg)}</span></div>`);
  $('#stage').appendChild(t); setTimeout(() => t.remove(), ms);
}

/* ---------- SKAI chrome (ported SVGs) ---------- */
const SVG_EXIT = `<svg width="277" height="131" viewBox="0 0 277 131" fill="none"><path d="M78 7C78 3.1 81.1 0 85 0H268C272.6 0 275.9 4.3 274.8 8.7L261.8 59.8C261 62.9 258.3 65 255.1 65.1L85.1 67.9C81.2 67.9 78 64.8 78 60.9V7Z" fill="white"/><path d="M0 19C0 8.5 8.5 0 19 0H124C131.8 0 138.9 4.9 141.7 12.2L158 55.1C161.9 65.1 156.7 76.3 146.6 79.8L25.3 122.2C12.9 126.5 0 117.3 0 104.2V19Z" fill="#20C4DD"/><path d="M38.3 53.5L60.6 31.6V42.2H78V64.9H60.7V75.4L38.3 53.5Z" fill="white"/><path d="M69.2 31.6H79C84.8 31.6 89.6 36.5 89.6 42.5V65.3C89.6 71.3 84.8 76.2 79 76.2H69.2C67.7 76.2 66.4 74.9 66.4 73.3C66.4 71.8 67.7 70.5 69.2 70.5H79C81.8 70.5 84.1 68.1 84.1 65.3V42.5C84.1 39.6 81.8 37.3 79 37.3H69.2C67.7 37.3 66.4 36 66.4 34.4C66.4 32.9 67.7 31.6 69.2 31.6Z" fill="white"/><text x="162" y="47" font-family="Chakra Petch" font-weight="700" font-size="19" fill="#4B66AC" letter-spacing="1">SKAI</text><text x="215" y="47" font-family="Inter" font-size="9" fill="#4B66AC">Space</text></svg>`;
const SVG_CTRL = `<svg width="520" height="109" viewBox="0 0 520 109" fill="none"><path d="M13.8 2.5H512.6C515 2.5 517 4.4 517 6.9V64.7C517 67.1 515 69.1 512.6 69.1H57.8C56.4 69.1 55.1 68.4 54.3 67.4L10.3 9.5C8.1 6.6 10.2 2.5 13.8 2.5Z" stroke="white" stroke-width="4.9"/><path d="M207.9 35.6L233.6 43.2C235.8 43.9 237.6 45.7 238.1 48L244.3 74C244.8 76.3 244.1 78.7 242.4 80.3L222.9 98.7C221.2 100.3 218.8 100.9 216.6 100.2L190.9 92.5C188.7 91.9 187 90 186.4 87.8L180.2 61.7C179.7 59.4 180.4 57.1 182.1 55.4L201.6 37.1C203.3 35.5 205.7 34.9 207.9 35.6Z" fill="#20C4DD" stroke="white" stroke-width="3.3"/><path d="M208.6 61.8V59.2L210.5 57.3H213.4L215.2 59.2V61.8L213.4 63.7H210.5L208.6 61.8ZM209.2 66.1H214.6V86.5H209.2V66.1Z" fill="white"/><path class="tpill" d="M274.9 31.4L430.3 35.3C437.4 35.5 442.9 41.7 442.2 48.9L438.1 89.1C437.4 95.2 432.3 99.9 426.1 100.1L276.5 103.6C269.8 103.8 264.2 98.5 264 91.8L262.3 44.1C262.1 37.1 267.8 31.2 274.9 31.4Z" fill="#5B2E85" stroke="white" stroke-width="3.3"/><path d="M125.6 35.6L151.3 43.2C153.5 43.9 155.2 45.7 155.8 48L162 74C162.5 76.3 161.8 78.7 160.1 80.3L140.6 98.7C138.9 100.3 136.5 100.9 134.2 100.2L108.6 92.5C106.4 91.9 104.6 90 104.1 87.8L97.9 61.7C97.4 59.4 98.1 57.1 99.8 55.4L119.2 37.1C121 35.5 123.4 34.9 125.6 35.6Z" fill="#20C4DD" stroke="white" stroke-width="3.3"/><path d="M111.7 61.7V72.6C111.7 73.7 112.6 74.5 113.7 74.5H119.4V59.7H113.7C112.6 59.7 111.7 60.6 111.7 61.7Z" fill="white"/><path d="M129.8 51.5L120.6 59.7V74.5L129.8 82.7C131.2 84 133.5 83 133.5 81.1V53.2C133.5 51.3 131.2 50.3 129.8 51.5Z" fill="white"/><path d="M134.7 62.9V71.4C136.7 71 138.3 69.3 138.3 67.1C138.3 65 136.7 63.2 134.7 62.9Z" fill="white"/><path d="M140.4 62.4C142.5 65.3 142.5 69 140.4 71.9M143.2 60.2C146.2 64.2 146.2 70.1 143.2 74.1" stroke="white" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const SVG_HINT = `<svg width="116" height="99" viewBox="0 0 116 99" fill="none"><path d="M116 49.5C116 22.2 93.8 0 66.5 0H62.3C39.3 0 19.3 15.9 14.1 38.3C6.9 69.3 30.5 99 62.3 99H69.5C95.2 99 116 78.2 116 52.5V49.5Z" fill="white"/><circle cx="64" cy="49.5" r="41.5" fill="#5B2E85"/><path d="M74.3 33.7C71.4 31.5 67.9 30.3 64 30.3C54.2 30.3 46.3 38.2 46.3 47.9C46.3 51.7 47.6 54.9 49.6 57.6C51.6 60.2 54.8 64.6 55.3 67L55.7 68.3C55.9 69.3 56.8 69.9 57.7 69.9H70.2C71.1 69.9 72 69.3 72.2 68.3L72.6 67C73.1 64.6 76.3 60.2 78.3 57.6C80.3 55 81.5 51.7 81.6 48.4C81.6 42.1 78.8 36.9 74.3 33.7" fill="#FEE714"/><path d="M57.6 72.8H70.3M59.6 76.9H68.3M59.6 81H68.3" stroke="white" stroke-width="2.5" stroke-linecap="round"/><path d="M63.7 24V16M46.9 30.4L41.7 25.3M40.1 47.8H32M45.3 63.9L40.1 69M84.9 63.1L90 68.2M89.5 45.8H97.5M80.7 29.3L85.8 24.2" stroke="#FEE714" stroke-width="2.7" stroke-linecap="round"/></svg>`;
function railSVG(p) {
  let segs = ''; for (let i = 0; i < 8; i++) { const y = 580 - i * 60; segs += `<path d="M62 ${y}L62 ${y - 48}L42 ${y - 20}L42 ${y + 20}Z" fill="${i < p ? '#22D3EE' : '#ABEEF9'}"/>`; }
  return `<svg width="90" height="640" viewBox="0 0 90 640" fill="none"><path d="M.4 11.8C.2 5.9 5.7 1.4 11.5 2.7L83.1 19.9C87.1 20.9 90 24.5 90 28.6V586.7C90 589.6 88.6 592.4 86.2 594.1L34.6 630.4C28.8 634.5 20.7 630.5 20.4 623.3L.4 11.8Z" fill="white"/>${segs}<circle cx="10" cy="14" r="6" fill="#D9D9D9"/><circle cx="80" cy="30" r="6" fill="#D9D9D9"/></svg>`;
}
const SVG_CTA = `<svg width="481" height="136" viewBox="0 0 481 136" fill="none"><path d="M40.3 16.4C43.5 8.2 51.7 3 60.5 3.5L420.5 24.7C427.7 25.1 434.2 29.4 437.5 35.9L471 102C478 115.6 468.1 131.7 452.8 131.7H25C10.5 131.7.6 117.1 5.9 103.7L40.3 16.4Z" fill="#5B2E85" stroke="white" stroke-width="6.9"/><circle cx="449.4" cy="108.2" r="6" fill="white"/><circle cx="27.4" cy="109.2" r="6" fill="white"/><circle cx="61.4" cy="26.2" r="6" fill="white"/><circle cx="418.4" cy="45.2" r="6" fill="white"/></svg>`;
const SVG_LINES = `<svg width="1920" height="120" viewBox="0 0 1920 120" fill="none"><path d="M40 28H398L426 53H720" stroke="white" stroke-width="5"/><path d="M1200 85H1550L1577 110H1920" stroke="white" stroke-width="5"/><path d="M396 56L418 57L394 33H374L396 56Z" fill="white"/><path d="M370 56L392 57L368 33H348L370 56Z" fill="white"/><path d="M1580 105H1920V82H1555L1580 105Z" fill="white"/></svg>`;
const SVG_PANEL = `<svg width="1380" height="820" viewBox="0 0 1508 898" preserveAspectRatio="none" fill="none"><path d="M1410.5 41.8C1424.2 41 1435.3 52.9 1433.6 66.5L1331.6 875.8C1330.3 886.8 1320.9 895 1309.8 895H137C126.1 895 116.9 887 115.3 876.2L7 151.1C5.1 138.4 14.5 126.7 27.4 125.9L1410.5 41.8Z" fill="#5B2E85" stroke="white" stroke-width="6"/><path d="M1325 19C1325 8.5 1333.5 0 1344 0H1464C1471.9 0 1478.9 4.8 1481.7 12.1L1500.7 60.4C1504.7 70.5 1499.4 81.9 1489.1 85.4L1350.1 132.5C1337.8 136.7 1325 127.5 1325 114.5V19Z" fill="#20C4DD"/><path d="M1392 34L1432 74M1432 34L1392 74" stroke="white" stroke-width="14" stroke-linecap="round"/></svg>`;

function cta(label, onClick, opts = {}) {
  const b = h(`<div class="cta ${opts.cls || 'main'} ${opts.off ? 'off' : ''}" ${opts.style ? `style="${opts.style}"` : ''}>${SVG_CTA}<span>${esc(label)}</span></div>`);
  b.onclick = () => { if (b.classList.contains('off')) { SFX.bad(); if (opts.offMsg) toast('!', opts.offMsg); return; } SFX.ui(); onClick(); };
  b.setLabel = t => b.querySelector('span').textContent = t;
  b.setOff = v => { const was = b.classList.contains('off'); b.classList.toggle('off', !!v); b.classList.toggle('ready', !v); if (was && !v) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); SFX.ui(); setTimeout(() => point(b), 450); } };
  if (opts.ready) b.classList.add('ready');
  return b;
}

const HINTS = {};
function buildChrome() {
  const c = $('#chrome');
  c.innerHTML = `<div id="bottomLines">${SVG_LINES}</div>
  <div id="exitBtn">${SVG_EXIT}<div class="hit" title="Exit"></div></div>
  <div id="points"><span>★</span><span id="pointsVal">0</span></div>
  <div id="ctrlBar">${SVG_CTRL}<div id="soundOff"></div><div id="timerTxt"></div>
    <div class="hit" id="sndHit" style="left:96px;top:34px;width:68px;height:68px" title="Sound"></div>
    <div class="hit" id="infoHit" style="left:180px;top:34px;width:68px;height:68px" title="Info"></div></div>
  <div id="pinnedGuess"></div>
  <div id="rail">${railSVG(0)}<div id="railTxt">0/8</div></div>
  <div id="hintBtn" title="Hint">${SVG_HINT}</div>`;
  $('#exitBtn .hit').onclick = () => modal('Leave the mission?', `<p>Your progress in this browser tab will be lost.</p>`, [['STAY', closeModal], ['RESTART', () => location.reload()]]);
  $('#sndHit').onclick = () => { S.muted = !S.muted; $('#soundOff').style.display = S.muted ? 'block' : 'none'; if (S.muted) stopVoice(); else SFX.ui(); };
  $('#infoHit').onclick = () => showInfo();
  $('#hintBtn').onclick = () => {
    if ($('#hintBtn').classList.contains('off')) { toast('No hints', 'Raghu Kaka’s stage is yours alone. Use what you learned.'); return; }
    const hnt = HINTS[S.scene] || 'Look at the phone through her eyes. What is getting in her way?';
    modal('Hint', `<p>${hnt}</p>`, [['GOT IT', closeModal]]);
  };
}
/* n = the brief's stage number (1–8; 0 = title/problem). The rail shows the stage you are IN. */
function setStage(n) { S.stage = n; $('#rail').innerHTML = railSVG(n) + `<div id="railTxt">${n}/8</div>`; }
function setHint(on) { $('#hintBtn').classList.toggle('off', !on); }
function fmt(t) { t = Math.max(0, Math.ceil(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }
/* No mission countdown (it only adds pressure). The clock shows up only for 60-second builds. */
setInterval(() => {
  const bar = $('#ctrlBar'); if (bar) bar.classList.toggle('building', !!S.build);
  if (!S.build) { const el = $('#timerTxt'); if (el) el.textContent = ''; return; }
  if (S.build.paused) { $('#timerTxt').textContent = fmt(S.build.left); $('#timerTxt').className = 'build'; }
  else {
    S.build.left -= .25; const el = $('#timerTxt'); el.textContent = fmt(S.build.left); el.className = 'build' + (S.build.left <= 10 ? ' urgent' : '');
    if (S.build.left <= 10 && S.build.left > 0 && Math.abs(S.build.left - Math.round(S.build.left)) < .01) SFX.tick();
    if (S.build.left <= 0) { const b = S.build; S.build = null; b.onEnd && b.onEnd(); }
  }
}, 250);
function startBuild(sec, onEnd) { S.build = { left: sec, total: sec, onEnd, paused: !!(typeof G !== 'undefined' && G.coaching) }; }
function stopBuild() { if (!S.build) return { secs: 0, inside: true }; const b = S.build; S.build = null; const secs = Math.round(b.total - b.left); return { secs, inside: b.left > 0 }; }

/* ---------- modal & info ---------- */
function modal(title, html, buttons = [['OK', closeModal]], kicker = '') {
  const m = $('#modal'); m.innerHTML = `<div class="box">${SVG_PANEL}<div class="close"></div><div class="inner">${kicker ? `<div class="k">${kicker}</div>` : ''}<h2>${esc(title)}</h2>${html}<div class="mbtns" style="position:relative;height:150px;margin-top:20px"></div></div></div>`;
  m.querySelector('.close').onclick = closeModal;
  const bw = m.querySelector('.mbtns'); buttons.forEach(([l, fn], i) => { const b = cta(l, fn, { cls: i ? '' : 'alt', style: `left:${i * 500}px;top:0;transform:scale(.85);transform-origin:left top` }); bw.appendChild(b); });
  m.classList.add('on');
}
function closeModal() { $('#modal').classList.remove('on'); }
const INFO = [
  ['THE MISSION', 'Help Dadi call you on her own', 'Dadi is 70 and has never used a touch phone. Set up her phone, test it by playing as her, and keep fixing it until she can call you all by herself.'],
  ['STAGE 1 · THE GIFT', 'Meet Dadi', 'Listen to Dadi. Then guess what will be hardest for her. Your guess gets no points, so just guess.'],
  ['STAGE 2 · YOUR SETUP', 'Build it your way', 'Set up the phone the way YOU like a phone. You have 60 seconds. It is just a first try.'],
  ['STAGE 3 · BE DADI', 'Play as Dadi', 'Try to call yourself, the way Dadi would. Each problem you hit becomes a Discovery Card. Find 3.'],
  ['STAGE 4 · FIX IT', 'One question, one change', 'Three rounds. Each round: pick ONE question, change ONE thing, test it as Dadi, then say what you learned.'],
  ['STAGE 5 · DADI’S DAY', 'Her real day', 'Four harder jobs from Dadi’s day. After each one, we check that your changes didn’t break an earlier job.'],
  ['STAGE 6 · READY TO SHIP?', 'You decide', 'Choose what Dadi must do all by herself. Check the phone. Then send it, or fix one more thing.'],
  ['STAGE 7 · RAGHU KAKA', 'A new person, no hints', 'Make a phone for Raghu Kaka. Say which of his needs each change is for. Then name the big idea you learned.'],
  ['STAGE 8 · PHONE SHIPS', 'She calls you', 'See what you made and what you learned.'],
];
/* The persona's four needs. Every Discovery Card and every Raghu tag uses these same words. */
const CTX_DADI = [['ICN-CX_01_eyes', 'EYES', 'Glasses not on'], ['ICN-CX_02_hands', 'HANDS', 'Dry, rough fingers'], ['ICN-CX_03_language', 'LANGUAGE', 'Reads Hindi, not English'], ['ICN-CX_04_place', 'PLACE', 'Bright sun']];
const CTX_RAGHU = [['ICN-CX_03_language', 'READING', 'Can’t read any letters'], ['ICN-CX_06_hearing', 'HEARING', 'Can’t hear well'], ['ICN-CX_02_hands', 'HANDS', 'One hand holds the rope'], ['ICN-CX_04_place', 'PLACE', 'Out in the field, phone in pocket']];
function showInfo() {
  const [k, t, d] = INFO[S.stage] || INFO[0]; const ctx = S.stage >= 7 ? CTX_RAGHU : CTX_DADI;
  modal(t, `<p>${d}</p><div class="k" style="margin-top:10px">${S.stage >= 7 ? 'RAGHU KAKA’S' : 'DADI’S'} NEEDS</div>
   <div style="display:flex;gap:16px;margin-top:10px">${ctx.map(c => `<div style="background:#fff;color:var(--purple);border-radius:18px;padding:12px 16px;width:250px"><img src="${A(c[0])}" style="height:52px"><div style="color:var(--teal);font-weight:600;font-size:16px">${c[1]}</div><div style="font-weight:500;font-size:19px">${c[2]}</div></div>`).join('')}</div>
   <p style="font-size:21px;margin-top:16px;color:var(--lcyan)">You get points for Discovery Cards, for jobs Dadi finishes, and for building inside the clock. Wallpapers get 0.</p>`, [['BACK TO MISSION', closeModal]], k);
}

/* ---------- scene helpers ---------- */
/* no blurred photo behind screens any more: a clean background, so only the character, the dialogue and the action show */
function setBG(wall) { const bg = $('#bg'); bg.classList.remove('on'); }
function scene(name, wall) {
  S.scene = name; closeModal(); S.build = null; sayReset(); if (typeof G !== 'undefined') { G.idleHook = null; G.idle = 0; } $$('.hintpop').forEach(x => x.remove()); $$('.cmoment,.pov').forEach(x => x.remove()); if (typeof G !== 'undefined' && G.endCoach) { const e = G.endCoach; G.endCoach = null; e(true); } $$('.coach').forEach(c => c.remove()); if (typeof G !== 'undefined') G.coaching = false; (window.__phones || []).forEach(p => p.destroy()); window.__phones = []; clearTimeout(bubbleTimer); $$('.toast').forEach(t => t.remove()); stopVoice();
  $$('#cfuFrame,#cfuDone').forEach(x => x.remove()); const sc = $('#scene'); sc.innerHTML = ''; sc.className = ''; setBG(wall); $$('.nudge').forEach(n => n.remove());
  requestAnimationFrame(() => Motion.sceneIn(sc)); next(null); clearPoint(); objective(objFor(name));
  return sc;
}
function confetti(n = 80) {
  const cols = ['#22D3EE', '#FEE714', '#F5A524', '#5B2E85', '#20C4DD', '#FDDA76'];
  for (let i = 0; i < n; i++) { const c = h(`<div class="confetti"></div>`); c.style.left = rnd() * 1920 + 'px'; c.style.background = cols[i % cols.length]; c.style.animationDuration = (2 + rnd() * 2.5) + 's'; c.style.animationDelay = rnd() * .8 + 's'; $('#stage').appendChild(c); setTimeout(() => c.remove(), 5500); }
}
function pinGuess() { SFX.stamp(); toast('📌', 'Guess pinned. You’ll check it after you play as Dadi.'); }
function nudge(text, opts = {}) {
  $$('.nudge').forEach(n => n.remove());
  if (!text) return; const n = h(`<div class="nudge flash">${text}</div>`);
  if (opts.x != null) n.style.left = opts.x + 'px'; if (opts.y != null) n.style.top = opts.y + 'px'; if (opts.w) n.style.maxWidth = opts.w + 'px';
  $('#scene').appendChild(n); const hb = $('#hintBtn'); hb.classList.remove('talk'); void hb.offsetWidth; hb.classList.add('talk');
  return n;
}
const GUESSES = { A: 'Reading small words', B: 'English words', C: 'Too many apps', D: 'Something else' };
