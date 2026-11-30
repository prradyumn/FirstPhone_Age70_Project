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
/* =========================================================
   Phone simulator: renders a home screen from a config and,
   in Dadi / Raghu view, simulates eyes, hands, script, sun.
   ========================================================= */
const SZ = {
  S: { ic: 60, fs: 14, cols: 4, body: 13, btn: 46, av: 34, row: 50, tb: 2.6, ib: 1.3, pf: .40 },
  M: { ic: 86, fs: 19, cols: 3, body: 17, btn: 62, av: 46, row: 64, tb: 1.1, ib: .5, pf: .22 },
  L: { ic: 122, fs: 27, cols: 2, body: 24, btn: 86, av: 64, row: 88, tb: 0, ib: 0, pf: .08 },
};
function hashStr(s) { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) | 0; return Math.abs(x); }
function squiggle(text, fs, color = 'currentColor') {
  const n = Math.max(2, [...text].length); const w = Math.round(n * fs * .52), hgt = Math.round(fs * 1.1);
  let seed = hashStr(text) || 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let d = `M1 ${hgt / 2}`; for (let x = 3; x < w; x += fs * .32) { d += ` Q${x} ${hgt * (.1 + r() * .8)} ${x + fs * .16} ${hgt / 2 + (r() - .5) * hgt * .5}`; }
  let loops = ''; for (let i = 0; i < Math.max(1, n / 4); i++) { const lx = r() * (w - 6) + 3; loops += `<path d="M${lx} ${hgt * .2} q${fs * .2} -${fs * .25} ${fs * .3} ${fs * .1}" />`; }
  return `<svg class="sq" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}" fill="none" stroke="${color}" stroke-width="${Math.max(1.4, fs / 8)}" stroke-linecap="round"><path d="${d}"/>${loops}</svg>`;
}
/* script-aware label: in Dadi view English becomes squiggle, Hindi stays; in Raghu view any script squiggles. Numbers always stay. */
function makeLbl(mode, cfg) {
  return (en, hi, fs) => {
    const useHi = cfg.labels === 'hi' && hi;
    if (mode === 'raghu' || (mode === 'dadi' && !useHi)) return sqText(useHi ? hi : en, fs);
    return esc(useHi ? hi : en);
  };
}
function sqText(text, fs) { return String(text).split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : (/^[₹\d.,:\-\/%+]+$/.test(w) ? esc(w) : w.split(/([₹\d][\d.,:\-\/]*)/).map(p => !p ? '' : /^[₹\d]/.test(p) ? esc(p) : squiggle(p, fs)).join(''))).join(''); }

const DOCK = ['phone', 'msgs', 'chat', 'camera'];
const SB_ICONS = `<svg viewBox="0 0 18 14" width="17" height="13"><rect x="0" y="10" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="7" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="4" width="3" height="10" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="14" rx="1" fill="currentColor" opacity=".35"/></svg><span class="nt">4G</span><svg viewBox="0 0 26 13" width="25" height="13"><rect x=".5" y=".5" width="21" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".55"/><rect x="2.5" y="2.5" width="15" height="8" rx="2" fill="currentColor"/><rect x="23" y="4" width="2" height="5" rx="1" fill="currentColor" opacity=".55"/></svg>`;
function Phone(parent, o) {
  const cfg = o.cfg, mode = o.mode || 'player', sim = mode !== 'player', z = SZ[cfg.size];
  const L = makeLbl(mode, cfg);
  const el = h(`<div class="phone" style="left:${o.x}px;top:${o.y}px"><i class="btn pw"></i><i class="btn vu"></i><i class="btn vd"></i><div class="scr ${cfg.contrast ? 'hc' : ''} ${sim ? 'view-' + mode : ''}"></div></div>`);
  const scr = el.querySelector('.scr');
  if (sim) { scr.style.setProperty('--tb', z.tb + 'px'); scr.style.setProperty('--ib', z.ib + 'px'); }
  parent.appendChild(el);
  const P = {
    el, scr, cfg, mode, metrics: { taps: 0, fails: 0, menus: 0, wrong: 0, t0: performance.now(), success: false, time: 0 },
    patience: 100, pending: false, done: false, timers: [], seen: {}, screen: 'home', lp: null, pityTap: true, lpCount: 0,
  };
  const fire = (id) => { if (P.seen['c_' + id]) return; P.seen['c_' + id] = 1; o.onCard && o.onCard(id); };
  const later = (fn, ms) => { const t = setTimeout(() => { if (!P.dead) fn(); }, ms); P.timers.push(t); return t; };
  /* "noticed" problems (blur, sun, script) only start once the student starts using the phone as Dadi,
     so Discovery Cards are earned by trying, not handed out while a tour is still open */
  P.armed = false; P.queue = [];
  const soon = (fn, ms) => { if (P.armed) later(fn, ms); else P.queue.push([fn, ms]); };
  const arm = () => { if (P.armed) return; P.armed = true; P.queue.splice(0).forEach(([fn, ms]) => later(fn, ms)); };
  const every = (fn, ms) => { const t = setInterval(() => { if (!P.dead) fn(); }, ms); P.timers.push(t); return t; };
  P.destroy = () => { P.dead = true; P.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); };
  (window.__phones = window.__phones || []).push(P);
  const lose = (n, why) => { if (!sim || P.done || (typeof G !== 'undefined' && G.coaching)) return; P.patience = clamp(P.patience - n, 0, 100); o.onPatience && o.onPatience(P.patience); if (P.patience <= 0) finish(false, why || 'patience'); };
  const voice = (k) => { if (P.seen['v_' + k]) return; P.seen['v_' + k] = 1; o.onVoice && o.onVoice(k); };
  function finish(ok, why) { if (P.done) return; P.done = true; P.metrics.success = ok; P.metrics.time = (performance.now() - P.metrics.t0) / 1000; P.metrics.patience = P.patience; P.metrics.why = why; later(() => o.onDone && o.onDone(ok, P.metrics, why), ok ? 900 : 600); }
  P.finish = finish;

  /* ---------- rendering ---------- */
  function base() {
    scr.innerHTML = `<div class="wall" style="background-image:url(${A(cfg.wall)})"></div>
      <div class="sbar"><span class="tm">10:42</span><span class="cam"></span><span class="ics">${SB_ICONS}</span></div><div class="layer"></div>
      <div class="navb"><button data-act="back" aria-label="Back"><svg viewBox="0 0 20 20"><path d="M14 3.5v13L4 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><button data-act="home" aria-label="Home"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><button data-act="home" aria-label="Recent apps"><svg viewBox="0 0 20 20"><rect x="4" y="4" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div>
      <div class="glass"></div>`;
    if (sim && o.glare) { scr.appendChild(h(`<div class="fx glare"></div>`)); scr.appendChild(h(`<div class="fx glareimg" style="background-image:url(${A('FX_01_sun_glare')})"></div>`)); }
    if (sim && o.smudges) scr.appendChild(h(`<div class="fx" style="background-image:url(${A('FX_02_fingerprint_smudge')});opacity:.35"></div>`));
  }
  const layer = () => scr.querySelector('.layer');
  function icon(a) { const src = cfg.icons === 'picture' && a.pic ? a.pic : a.brand; return `<div class="ic" style="width:${z.ic}px;height:${z.ic}px"><img src="${A(src)}" alt=""></div>`; }
  function speedTarget() { return o.speedTo || 'beta'; }
  function home() {
    P.screen = 'home'; const lay = layer(); const apps = cfg.apps.filter(a => APP[a]);
    let top = '';
    if (cfg.speed) { const c = CONTACTS.find(c => c.id === speedTarget()); const img = c.id === 'beta' ? (o.youImg || c.ph) : c.ph; top += `<div class="speed"><div class="sd" data-act="call:${c.id}" data-big="1"><img src="${A(img)}" alt=""><div class="t">${L(c.id === 'beta' ? (o.youName || 'Beta') : c.en, c.hi, 20)}</div><div class="cb">☎ ${L('CALL', 'कॉल', 14)}</div></div></div>`; }
    if (cfg.voice) top += `<div class="vbtn" data-act="voicebtn" data-big="1"><img src="${A('ICN-P_03_voice_message')}" alt=""><span class="t">${L('Send voice', 'आवाज़ भेजें', 22)}</span></div>`;
    scr.classList.remove('inapp');
    const appEl = (id, dock) => { const a = APP[id]; return `<div class="app" data-act="app:${id}" data-lp="1" style="width:${dock ? z.ic + 10 : Math.max(z.ic + 12, 340 / z.cols - 6)}px">${icon(a)}<div class="t" style="font-size:${z.fs}px">${L(a.en, a.hi, z.fs)}</div></div>`; };
    const useDock = cfg.size !== 'L' && !cfg.contrast && apps.length > 6;
    const dockIds = useDock ? DOCK.filter(id => apps.includes(id)) : [];
    const gridIds = apps.filter(id => !dockIds.includes(id));
    const widget = cfg.size === 'S' && !cfg.speed && !cfg.voice ? `<div class="clockw"><div class="big">10:42</div><div class="dt">${L('Friday', 'शुक्रवार', 15)} · 20 ${L('Nov', 'नवं', 15)} · ☀ 31°</div></div>` : '';
    lay.innerHTML = `<div class="home ${dockIds.length ? 'hasdock' : ''}" style="${dockIds.length ? `bottom:${z.ic + 96}px` : ''}">${widget}${top}<div class="grid" style="grid-template-columns:repeat(${z.cols},1fr)">${gridIds.map(id => appEl(id)).join('')}</div></div>`
      + (dockIds.length ? `<div class="pdots" style="bottom:${z.ic + 84}px"><i class="on"></i><i></i></div><div class="dock" style="height:${z.ic + 22}px">${dockIds.map(id => appEl(id, true)).join('')}</div>` : '');
    if (sim) {
      const unread = mode === 'raghu' || cfg.labels !== 'hi';
      if (unread && mode === 'dadi') soon(() => { if (P.screen === 'home') { fire('words'); voice('words'); } }, 7000);
      if (mode === 'raghu') later(() => voice('script'), 2500);
      if (apps.length > 6 && !cfg.speed) soon(() => { if (!P.done && P.screen === 'home') fire('many'); }, 16000);
    }
  }
  function appScreen(title, body, opts = {}) {
    P.screen = opts.name || 'app'; scr.classList.add('inapp');
    layer().innerHTML = `<div class="appv" style="font-size:${z.body}px"><div class="hd" style="font-size:${z.body + 3}px"><span class="bk" data-act="back" data-big="${cfg.size === 'L' ? 1 : 0}">←</span><span>${title}</span></div><div class="body">${body}</div>${opts.foot || ''}</div>`;
  }
  function contacts() {
    const rows = CONTACTS.map(c => `<div class="crow" data-act="contact:${c.id}" data-lp="1" style="min-height:${z.row}px;font-size:${z.body + 1}px"><div class="av" style="width:${z.av}px;height:${z.av}px;font-size:${z.body}px">${c.id === 'bank' || c.id === 'pandit' ? '•' : (cfg.labels === 'hi' && mode !== 'raghu' ? c.hi[0] : c.en[0])}</div><div class="t">${L(c.id === 'beta' && o.youName ? o.youName + ' ❤' : c.en, c.hi, z.body + 1)}</div></div>`).join('');
    appScreen(L('Contacts', 'संपर्क', z.body + 3), rows, { name: 'contacts' });
    if (sim && !cfg.speed) later(() => { if (P.screen === 'contacts') { fire('names'); voice(mode === 'raghu' ? 'rnames' : 'names'); } }, 2500);
  }
  function contactPage(id) {
    const c = CONTACTS.find(c => c.id === id); const nm = c.id === 'beta' && o.youName ? o.youName + ' ❤' : c.en;
    appScreen(L('Contact', 'संपर्क', z.body + 3), `<div class="bigav">${cfg.labels === 'hi' && mode !== 'raghu' ? c.hi[0] : c.en[0]}</div><div style="text-align:center;font-weight:800;font-size:${z.body + 8}px">${L(nm, c.hi, z.body + 8)}</div>
      <div class="callbtn" data-act="call:${id}" style="width:${z.btn * 3}px;height:${z.btn}px;font-size:${z.body + 4}px">☎ ${L('Call', 'कॉल करें', z.body + 4)}</div>
      <div style="display:flex;justify-content:center;gap:18px;opacity:.7;font-size:${z.body}px"><span data-act="app:chat">${L('Message', 'संदेश', z.body)}</span><span>${L('Video', 'वीडियो', z.body)}</span></div>`, { name: 'contact' });
  }
  function calling(id) {
    const c = CONTACTS.find(c => c.id === id); const img = c.id === 'beta' ? (o.youImg || c.ph) : c.ph;
    const ov = h(`<div class="calling"><img src="${A(img || 'CHR-A_03_student')}" class="ring" alt=""><div class="nm">${L(c.id === 'beta' && o.youName ? o.youName : c.en, c.hi, 26)}</div><div class="st">${L('Calling…', 'कॉल हो रही है…', 16)}</div></div>`);
    scr.appendChild(ov); SFX.ring(mode === 'raghu');
    const target = o.task && o.task.target;
    if (!target || !['call', 'rcall', 'popup'].includes(o.task.kind)) { later(() => { ov.remove(); home(); }, 1800); return; }
    if (id === target) { later(() => { ov.querySelector('.st').innerHTML = mode === 'player' ? 'Connected' : '✔'; ov.querySelector('img').classList.remove('ring'); }, 1500); finish(true); }
    else { P.metrics.wrong++; lose(15); voice('wrongperson'); fire('names'); later(() => { ov.remove(); home(); }, 2200); }
  }
  function genericApp(id) {
    const a = APP[id]; const lines = ['Welcome! Sign in to continue', 'Allow notifications?', 'New update available', 'Tap to explore'];
    appScreen(L(a.en, a.hi, z.body + 3), `<div style="padding:30px 20px;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center">${icon(a)}${lines.map(l => `<div style="font-size:${z.body}px;opacity:.8">${L(l, '', z.body)}</div>`).join('')}</div>`, { name: 'app-' + id });
  }
  function messages() {
    const en = 'Avl Bal Rs 12,480 after Rs 3,000 pension credit to A/c XX4821 on 18-11.';
    const hi = 'पेंशन ₹3,000 आपके खाते XX4821 में जमा हुई। शेष राशि ₹12,480।';
    const list = [['JIO-OFFER', 'Get 2GB extra data! Recharge Rs 299 now.', 'ऑफ़र: ₹299 में 2GB डेटा।', 'x'], ['BANK-PENSN', en, hi, 'pension'], ['OTP-SMS', 'Your OTP is 482913. Do not share.', 'आपका OTP 482913 है।', 'x'], ['VM-SALE', 'Diwali SALE 70% OFF on sarees!', 'दिवाली सेल 70% छूट!', 'x']];
    appScreen(L('Messages', 'संदेश', z.body + 3), list.map(m => `<div class="sms" data-act="sms:${m[3]}" style="font-size:${z.body}px"><div class="from">${m[0]}</div><div>${L(m[1], m[2], z.body)}</div></div>`).join(''), { name: 'msgs' });
    if (sim && mode === 'dadi' && cfg.labels !== 'hi') later(() => { fire('words'); voice('words'); }, 3000);
  }
  function chatList() {
    const rows = ['beta', 'sunita', 'kamla', 'arjun'].map(id => { const c = CONTACTS.find(x => x.id === id); return `<div class="crow" data-act="chat:${id}" data-lp="1" style="min-height:${z.row}px;font-size:${z.body + 1}px"><div class="av" style="width:${z.av}px;height:${z.av}px;font-size:${z.body}px">${c.en[0]}</div><div class="t">${L(c.id === 'beta' && o.youName ? o.youName + ' ❤' : c.en, c.hi, z.body + 1)}</div></div>`; }).join('');
    appScreen(L('Chats', 'चैट', z.body + 3), rows, { name: 'chats' });
  }
  function chatThread(id) {
    const c = CONTACTS.find(x => x.id === id); const m = Math.round(z.btn * .8);
    appScreen(L(c.id === 'beta' && o.youName ? o.youName : c.en, c.hi, z.body + 3), `<div style="padding:16px;display:flex;flex-direction:column;gap:10px"><div style="align-self:flex-start;background:#fff;border-radius:14px;padding:8px 12px;max-width:70%;color:#222;font-size:${z.body}px">${L('Happy Diwali Dadi!', 'दिवाली मुबारक दादी!', z.body)}</div></div>`,
      { name: 'thread-' + id, foot: `<div class="chatbar"><div class="in">${L('Type a message', 'संदेश लिखें', 13)}</div><div class="mic" data-act="mic:${id}" data-hold="1" style="width:${m}px;height:${m}px;font-size:${m * .45}px">🎤</div></div><div style="text-align:center;font-size:11px;padding:2px;color:#888">${L('Hold to record', 'दबाकर रखें', 11)}</div>` });
  }
  function recorder(id) {
    P.screen = 'rec';
    const ov = h(`<div class="appv"><div class="hd"><span class="bk" data-act="back">←</span><span>${L('Voice message', 'आवाज़ संदेश', 18)}</span></div><div class="recv"><img src="${A(o.youImg || 'CHR-A_03_student')}" style="width:110px;height:110px;border-radius:50%"><div style="font-weight:800;font-size:22px">→ ${esc(o.youName || 'Beta')}</div><div class="recbtn" data-act="rec" data-big="1" style="width:150px;height:150px;font-size:24px">● ${L('REC', 'बोलें', 22)}</div></div></div>`);
    layer().innerHTML = ''; layer().appendChild(ov);
  }
  function startRec(btn, target) {
    btn.classList.add('on'); btn.innerHTML = '■ ' + L('SEND', 'भेजें', 22); btn.dataset.act = 'send:' + target; SFX.click();
  }
  /* incoming call (video task / Raghu) */
  function incoming(fromId, timeoutMs, onMiss) {
    const c = CONTACTS.find(x => x.id === fromId); const img = fromId === 'beta' ? (o.youImg || c.ph) : c.ph;
    const ov = h(`<div class="incoming"><img class="ph" src="${A(img)}" alt=""><div class="nm">${L(fromId === 'beta' && o.youName ? o.youName : c.en, c.hi, 30)}</div><div style="opacity:.8">${L('Video call', 'वीडियो कॉल', 16)}</div></div>`);
    if (cfg.answer === 'tap') ov.appendChild(h(`<div class="bigans" data-act="answer" data-big="1">☎ ${L('ANSWER', 'उठाएँ', 34)}</div>`));
    else { ov.appendChild(h(`<div class="swipe-hint">${L('Swipe up to answer', 'उठाने के लिए ऊपर खिसकाएँ', 13)}</div>`)); ov.appendChild(h(`<div class="swipe-track"></div>`)); const k = h(`<div class="swipe">☎</div>`); ov.appendChild(k); swipeKnob(k); }
    scr.appendChild(ov); P.screen = 'incoming'; P.incoming = ov;
    const ringT = every(() => { if (P.screen === 'incoming') SFX.ring(mode === 'raghu'); }, 1400); SFX.ring(mode === 'raghu');
    P.missT = later(() => { if (P.screen === 'incoming') { clearInterval(ringT); ov.remove(); onMiss && onMiss(); } }, timeoutMs);
    P.ringT = ringT;
  }
  function answered() { clearInterval(P.ringT); clearTimeout(P.missT); const ov = P.incoming; ov.innerHTML = `<img class="ph" src="${ov.querySelector('img').src}" style="margin-top:40px"><div class="nm">✔ ${L('Connected', 'जुड़ गए', 26)}</div>`; finish(true); }
  function swipeKnob(k) {
    let y0 = null, dy = 0;
    k.addEventListener('pointerdown', e => { e.stopPropagation(); y0 = e.clientY; k.setPointerCapture(e.pointerId); });
    k.addEventListener('pointermove', e => { if (y0 == null) return; const sc = el.getBoundingClientRect().height / 800; dy = clamp((y0 - e.clientY) / sc, 0, 140); k.style.transform = `translateY(${-dy}px)`; });
    k.addEventListener('pointerup', e => {
      e.stopPropagation(); if (y0 == null) return; y0 = null; P.metrics.taps++;
      const slip = sim ? (o.oneHand ? .72 : .35) : 0;
      if (dy >= 110 && rnd() >= slip) { k.style.transform = 'translateY(-150px)'; answered(); }
      else { k.style.transition = 'transform .25s'; k.style.transform = ''; setTimeout(() => k.style.transition = '', 260); if (sim && dy > 20) { P.metrics.fails++; fire('swipe'); voice('swipe'); lose(10); } }
      dy = 0;
    });
  }
  function popup() {
    const ov = h(`<div class="popup"><div class="pt" style="font-size:18px">${L('System update', 'सिस्टम अपडेट', 18)}</div><div class="pb">${L('A new version (1.2 GB) is ready. Install now for the best experience.', 'नया अपडेट (1.2 GB) तैयार है। अभी डालें या बाद में।', 13)}</div><div class="upd" data-act="update" data-big="1">${L('UPDATE NOW', 'अभी अपडेट करें', 18)}</div><div class="later" data-act="later" data-small="1">${L('Later', 'बाद में', 11)}</div></div>`);
    scr.appendChild(ov); P.popup = ov; P.screen = 'popup'; voice('popup');
  }
  function updating() {
    const ov = h(`<div class="updating"><div style="font-size:40px">⟳</div><div style="font-weight:800;font-size:20px">${L('Installing update…', 'अपडेट हो रहा है…', 20)}</div><div class="prog"><i></i></div><div style="font-size:14px;opacity:.8">${L('About 40 minutes remaining. Do not switch off.', '40 मिनट बाकी', 14)}</div></div>`);
    scr.appendChild(ov); voice('updatefail'); finish(false, 'update');
  }
  function pocket() {
    const ov = h(`<div class="pocket"><div style="font-size:54px">👖</div><div>${'The phone is in Raghu Kaka’s pocket.<br>He is out with his cows.'}</div></div>`);
    scr.appendChild(ov); P.pocketEl = ov; P.screen = 'pocket';
    ov.addEventListener('click', e => { e.stopPropagation(); if (ov.classList.contains('flash')) { ov.remove(); el.classList.remove('shake'); incoming('mohan', 9000, () => { voice('missed'); finish(false, 'missed'); }); } else toast('…', 'Raghu Kaka is busy with his cows. He won’t check his pocket.'); });
  }

  /* ---------- input & simulation ---------- */
  function act(a, node, dur) {
    const [k, v] = a.split(':'); const task = o.task || {};
    if (P.lp) { P.lp.remove(); P.lp = null; return; }
    if (k === 'home') { if (!['incoming', 'pocket'].includes(P.screen)) { if (P.popup) return; home(); } return; }
    if (k === 'back') { if (P.screen === 'contact') contacts(); else if (P.screen.startsWith('thread')) chatList(); else if (!['incoming', 'pocket'].includes(P.screen) && !P.popup) home(); return; }
    if (k === 'app') {
      const need = { call: 'phone', rcall: 'phone', voice: 'chat', pension: 'msgs', popup: 'phone' }[task.kind];
      if (sim && need && v !== need && !(task.kind === 'voice' && v === 'phone')) { P.metrics.wrong++; fire('wrongapp'); voice('wrongapp'); lose(15); }
      if (v === 'phone') return contacts(); if (v === 'msgs') return messages(); if (v === 'chat') return chatList(); return genericApp(v);
    }
    if (k === 'contact') return contactPage(v);
    if (k === 'call') return calling(v);
    if (k === 'chat') return chatThread(v);
    if (k === 'voicebtn') return recorder('beta');
    if (k === 'rec') return startRec(node, 'beta');
    if (k === 'send') { node.classList.remove('on'); node.innerHTML = '✔'; SFX.good(); if (task.kind === 'voice') { voice('voiceok'); finish(true); } return; }
    if (k === 'mic') {
      const slip = sim ? .55 : 0;
      if (dur < 600) { toast('…', mode === 'player' ? 'Hold the mic to record' : 'She tapped. The mic needs a long press.'); lose(6); return; }
      if (rnd() < slip) { P.metrics.fails++; fire('tap'); toast('…', 'Her finger slipped off the mic. Recording cancelled.'); lose(8); return; }
      SFX.good(); toast('✔', 'Voice note sent'); if (task.kind === 'voice' && v === 'beta') { voice('voiceok'); finish(true); } return;
    }
    if (k === 'sms') { if (v === 'pension') { o.onPension && o.onPension(); } return; }
    if (k === 'answer') return answered();
    if (k === 'update') { P.popup.remove(); P.popup = null; return updating(); }
    if (k === 'later') { P.popup.remove(); P.popup = null; P.screen = 'home'; voice('popupok'); return; }
  }
  function showLP(node) {
    const r = node.getBoundingClientRect(), sr = scr.getBoundingClientRect(), sc = sr.width / 358;
    const m = h(`<div class="lpmenu"><div>${L('App info', '', 14)}</div><div>${L('Uninstall', '', 14)}</div><div>${L('Widgets', '', 14)}</div><div>${L('Edit home screen', '', 14)}</div></div>`);
    m.style.left = clamp((r.left - sr.left) / sc, 8, 180) + 'px'; m.style.top = clamp((r.bottom - sr.top) / sc, 60, 560) + 'px';
    scr.appendChild(m); P.lp = m; P.metrics.menus++; fire('menu'); voice('menu'); lose(12);
  }
  function fx(cls, x, y) { const sr = scr.getBoundingClientRect(), sc = sr.width / 358; const d = h(`<div class="${cls}"></div>`); d.style.left = ((x - sr.left) / sc - (cls === 'smudge' ? 35 : 10)) + 'px'; d.style.top = ((y - sr.top) / sc - (cls === 'smudge' ? 35 : 10)) + 'px'; scr.appendChild(d); setTimeout(() => d.remove(), 1500); }
  let down = null;
  scr.addEventListener('pointerdown', e => { const n = e.target.closest('[data-act]'); down = { n, t: performance.now() }; });
  scr.addEventListener('pointerup', e => {
    if (!down) return; const { n, t } = down; down = null; const dur = performance.now() - t;
    if (!o.interactive || P.done) return; ac(); if (sim) arm();
    if (!n || !scr.contains(n)) { if (P.lp) { P.lp.remove(); P.lp = null; } return; }
    const a = n.dataset.act; P.metrics.taps++;
    if (!sim) { fx('ripple', e.clientX, e.clientY); SFX.click(); act(a, n, dur); return; }
    // ---- simulated user ----
    if (P.pending) { P.metrics.fails++; fire('nosign'); voice('nosign'); lose(6); if (n.dataset.act.startsWith('app:') && rnd() < .5) { const ids = cfg.apps.filter(x => x !== n.dataset.act.slice(4)); P.pendingRedirect = 'app:' + ids[Math.floor(rnd() * ids.length)]; } return; }
    const size = n.dataset.big ? 'L' : n.dataset.small ? 'S' : cfg.size; const pf = SZ[size].pf;
    if (n.dataset.act === 'back' || n.dataset.act === 'home') { /* nav bar is small too */ }
    const fail = (P.pityTap && size !== 'L') || rnd() < pf;
    if (fail) { P.pityTap = false; P.metrics.fails++; fx('smudge', e.clientX, e.clientY); fire('tap'); voice('tap'); lose(8); return; }
    if (n.dataset.lp && cfg.hold === 'short' && !n.dataset.hold) { P.lpCount++; if (rnd() < .3 || (o.lpPity && P.lpCount === 2 && !P.seen.c_menu)) { showLP(n); return; } }
    const fb = mode === 'raghu' ? cfg.feedback === 'both' : cfg.feedback !== 'none';
    if (fb) { fx('ripple', e.clientX, e.clientY); SFX.click(mode === 'raghu'); if (cfg.feedback === 'both') { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 160); } setTimeout(() => !P.dead && act(a, n, dur), 180); }
    else { P.pending = true; later(() => { P.pending = false; const r = P.pendingRedirect; P.pendingRedirect = null; if (r) { act(r, n, dur); } else act(a, n, dur); }, 900); }
  });

  /* ---------- boot ---------- */
  base(); home();
  if (sim && o.task) {
    if (mode === 'dadi' && (cfg.size === 'S' || cfg.size === 'M')) soon(() => { fire('small'); voice('small'); }, 3000);
    if (o.glare && !cfg.contrast) soon(() => { fire('glare'); voice('glare'); }, 11000);
    every(() => P.armed && lose(1), 1500);
    const k = o.task.kind; if (['video', 'popup', 'ranswer'].includes(k)) later(arm, 2500);
    if (k === 'popup' && cfg.popups === 'ask') later(popup, 1200);
    if (k === 'video') later(() => incoming('beta', 15000, () => { voice('missedD'); finish(false, 'missed'); }), 1500);
    if (k === 'ranswer') {
      pocket();
      later(() => {
        if (cfg.alert === 'flash') { P.pocketEl.classList.add('flash'); el.classList.add('shake'); SFX.buzz(); every(() => { if (P.pocketEl && P.pocketEl.isConnected) SFX.buzz(); }, 1600); later(() => { if (P.pocketEl && P.pocketEl.isConnected) { P.pocketEl.remove(); el.classList.remove('shake'); voice('missed'); finish(false, 'missed'); } }, 9000); }
        else { SFX.ring(true); every(() => { if (P.pocketEl && P.pocketEl.isConnected) SFX.ring(true); }, 1400); later(() => { voice('missed'); finish(false, 'missed'); }, 9000); }
      }, 2200);
    }
  }
  P.refresh = () => { const st = scr.scrollTop; scr.className = `scr ${cfg.contrast ? 'hc' : ''} ${sim ? 'view-' + mode : ''}`; base(); home(); };
  return P;
}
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
  hero(sc, S.stage >= 7 ? 'CHR-R_02_cheerful_grin' : 'CHR-D_02_warm_smile', { x: 200, b: 150, h: 400 });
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
  const row = h(`<div style="position:absolute;left:150px;top:310px;width:1620px;display:flex;gap:24px"></div>`);
  DAY.forEach((d, i) => row.appendChild(h(`<div style="flex:1;background:#fff;border:4px solid var(--purple);border-radius:24px;padding:16px;text-align:center"><img src="${A(d.img)}" style="height:330px"><div style="font-weight:700;font-size:30px">${i + 1}. ${d.title}</div><div style="font-family:Inter;font-weight:600;font-size:21px;color:var(--dgray);line-height:1.3">${d.cond}</div></div>`)));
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
  choiceScreen(sc, { img: 'CHR-D_02_warm_smile', imgH: 560, title: 'What must Dadi do ALL BY HERSELF?', lead: '<b>You</b> decide when the phone is ready. Tap every job she <b>must</b> do alone.' });
  const sel = new Set();
  const go = cta('CHECK MY PHONE', () => {
    const tiles = [...sel].map(i => STD[i]);
    if (!tiles.some(t => t[0] === 'call')) { say('dadi', DLINES.flag, { x: 560, y: 760 }); modal('Dadi has a question', `<p>“Beta, if I can’t call you, what is this phone for?”</p><p>Your list is missing the call to her grandchild.</p>`, [['ADD THE CALL', () => { closeModal(); }], ['KEEP MY LIST', () => { closeModal(); S.stdFlagged = true; sCheck([...sel]); }]], 'DADI NOTICED'); return; }
    sCheck([...sel]);
  }, { off: true, offMsg: 'Pick at least one job' });
  STD.forEach((t, i) => { const b = h(`<button class="mcq" style="position:absolute;left:${i % 2 ? 1260 : 700}px;top:${340 + Math.floor(i / 2) * 140}px;width:540px;min-height:118px"><span class="lt"> </span><span class="tx">${t[1]}<br><span style="color:var(--teal);font-size:24px">${t[2]}</span></span></button>`);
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
  choiceScreen(sc, { img: 'CHR-R_05_delighted_laugh', imgH: 560, title: 'What big idea did you learn?' });
  sc.appendChild(h(`<div class="qbubble" style="left:700px;top:240px;width:1100px;display:flex;gap:40px"><div style="flex:1"><small>FEATURE</small><div class="q" style="font-size:27px">One button, like a photo button.</div></div><div style="flex:1"><small>IDEA</small><div class="q" style="font-size:27px">WHY it works. A good idea helps <b>both</b> Dadi and Raghu Kaka.</div></div></div>`));
  const opts = [['A', 'Show, don’t write: use pictures, not words', true], ['B', 'Hindi words', false], ['C', 'Make the most important job one BIG button', true], ['D', 'A photo button', false]];
  let pick = null, warned = false; const inp = h(`<input class="txt" placeholder="✎  Or write your own idea…" style="position:absolute;left:700px;top:720px;width:1100px">`);
  const go = cta('THAT’S MY IDEA', () => {
    const own = inp.value.trim(); const o = opts.find(x => x[0] === pick); const isP = own ? null : !!(o && o[2]);
    if (!own && o && !o[2] && !warned) { warned = true; modal('That’s a feature', `<p>“${o[1]}” is one button. <b>Why</b> did it help? Pick the idea that works for Dadi AND Raghu Kaka.</p>`, [['THINK AGAIN', closeModal]], 'ONE MORE THINK'); return; }
    S.ev.raghu.principle = { text: own || o[1], isPrinciple: isP, choseFeatureFirst: warned, ownWords: !!own };
    $$('#scene .cta').forEach(c => c.remove()); nudge(null);
    say('raghu', RLINES.end, { x: 560, y: 790 }); whenQuiet(() => Motion.shrinkOut(sCall, 'Your big idea is saved'), 600);
  }, { off: true, offMsg: 'Pick or write an idea' });
  opts.forEach(([l, t], i) => { const b = h(`<button class="mcq" style="position:absolute;left:${i % 2 ? 1260 : 700}px;top:${410 + Math.floor(i / 2) * 150}px;width:540px"><span class="lt">${l}</span><span class="tx">${t}</span><span class="rd"></span></button>`);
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
  sc.appendChild(h(`<img class="hero" src="${A('CHR-A_03_student')}" alt="" style="right:150px;bottom:150px;height:560px">`));
  sc.appendChild(h(`<div style="position:absolute;left:150px;top:360px;width:560px;font-weight:700;font-size:40px;line-height:1.3">Diwali night, in the city.<br>Your phone is ringing…<br><span style="color:var(--teal)">Nobody helped her dial.</span></div>`));
  nudge('Your phone is ringing! Tap <b>ANSWER</b>.'); setTimeout(() => point(ph.querySelector('#ansD')), 1500);
  ph.querySelector('#ansD').onclick = () => { nudge('');
    clearInterval(rt); ph.classList.remove('ring'); SFX.good(); confetti(120);
    ph.querySelector('.scr').innerHTML = `<div style="position:absolute;inset:0;background:url(${A('WP_03_diwali')}) center/cover"></div><img src="${A('CHR-D_07_phone_call')}" style="position:absolute;left:30px;bottom:44px;height:620px"><div style="position:absolute;left:0;right:0;bottom:60px;text-align:center"><span style="background:rgba(0,0,0,.55);color:#fff;border-radius:20px;padding:8px 20px;font-family:Inter;font-weight:800">Dadi · 00:0${1}</span></div>`;
    say('dadi', DLINES.final.replace('Beta', S.name && S.name !== 'Beta' ? S.name : 'Beta'), { x: 1160, y: 400, w: 640, hold: true, vo: 'final' });
    /* the button comes after Dadi has finished speaking */
    whenQuiet(() => { sc.appendChild(cta('SEE MY RESULTS', sResults, { ready: true })); nudge('Dadi called you all by herself! Press <b>SEE MY RESULTS</b>.'); }, 400);
  };
}
function sResults() {
  setStage(8); const sc = scene('results'); HINTS.results = 'Press Next for the end-of-mission check. You can copy your design log for your teacher first.';
  sc.appendChild(h(`<div style="position:absolute;left:150px;top:140px;width:760px;height:730px;background:var(--purple);border:6px solid #fff;border-radius:32px;text-align:center;color:#fff;padding:26px">
    <img src="${A('KEY_02_badge')}" style="height:380px"><div style="font-weight:700;font-size:44px;color:var(--yellow);margin-top:6px">★ ${S.points.toLocaleString('en-IN')} points</div>
    <div style="font-weight:500;font-size:26px;line-height:1.38;margin-top:14px">You designed for someone whose life is very different from yours, and you tested it from inside her day.</div></div>`));
  const ev = S.ev; const qs = ev.sprint.map(s => s.question.replace(/^Will /, '').replace(/\?$/, '')).slice(0, 3);
  const log = [['PROBLEMS YOU FOUND', `${S.cards.length} Discovery Cards · ${[...new Set(S.cards.map(c => CARDS[c].ctx))].join(', ')}`], ['QUESTIONS YOU TESTED', qs.join(' · ') || '—'], ['YOUR “READY” LIST', ev.standard ? `${ev.standard.tiles.length} jobs she must do alone · ${ev.standard.decision === 'ship' ? 'all passed' : 'sent with some problems'}` : '—'], ['FOR RAGHU KAKA', `${ev.raghu.loops.reduce((n, l) => n + (l.changes || []).length, 0)} changes, each linked to his needs`], ['YOUR BIG IDEA', ev.raghu.principle ? ev.raghu.principle.text : '—']];
  sc.appendChild(h(`<div class="panel" style="left:980px;top:140px;width:840px;height:730px"><h4>YOUR DESIGN LOG</h4>${log.map(([k, v]) => `<div style="margin-bottom:${log.length > 5 ? 12 : 20}px"><div style="font-weight:600;font-size:17px;color:var(--teal);letter-spacing:.5px">${k}</div><div style="font-weight:500;font-size:25px;line-height:1.3">${esc(v)}</div></div>`).join('')}</div>`));
  S.ev.points = S.points; S.ev.finished = new Date().toISOString();
  Motion.drop($('img', sc), .2);
  /* SKAI CFU: the last screen's Next opens cfu.html (the end-of-mission check). Copy log stays as the quieter choice. */
  sc.appendChild(cta('COPY DESIGN LOG', async () => { const txt = JSON.stringify(S.ev, null, 2); try { await navigator.clipboard.writeText(txt); toast('✔', 'Design log copied. Paste it for your teacher.'); } catch (e) { modal('Your design log', `<textarea style="width:100%;height:420px;font-family:monospace;font-size:14px;border-radius:12px;padding:12px">${esc(txt)}</textarea>`, [['CLOSE', closeModal]]); } }, { cls: 'ghost', style: 'left:700px;top:935px' }));
  sc.appendChild(cta('Next', () => { window.location.href = 'cfu.html'; }, { ready: true, style: 'left:1230px;top:935px' }));
  nudge('Press <b>Next</b> for a quick check of what you learned.');
}
/* =========================================================
   Motion (GSAP): stage title cards, card flights, counters.
   Purposeful only; skipped for prefers-reduced-motion.
   ========================================================= */
const Motion = (() => {
  /* keep animations on real time even when frames are slow (school laptops), so scene changes that wait for an
     animation to finish never stall; the cost is a choppier animation, not a stuck game */
  if (window.gsap) gsap.ticker.lagSmoothing(0);
  const ok = () => !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = () => $('#stage').getBoundingClientRect().width / 1920;
  function sceneIn(sc) {
    if (!ok()) return;
    const kids = [...sc.children].filter(x => !x.matches('.nudge,.bubble,.phone,.toast') && !gsap.getTweensOf(x).length); /* don't fight a scene's own entrance (e.g. Motion.rows) */
    kids.forEach((el, i) => {
      const inline = !!el.style.transform;
      gsap.from(el, inline ? { opacity: 0, duration: .5, delay: i * .06, ease: 'power2.out' }
        : { opacity: 0, y: 30, duration: .6, delay: i * .06, ease: 'power3.out', clearProps: 'transform,opacity' });
    });
  }
  function phoneIn(el) { if (!ok()) return; gsap.from(el, { y: 280, rotation: 6, opacity: 0, duration: .85, ease: 'power3.out', clearProps: 'transform' }); }
  function cardFly(card, from) {
    if (!ok() || !card || !from) return; card.classList.remove('new');
    const a = from.getBoundingClientRect(), b = card.getBoundingClientRect(), s = k();
    gsap.from(card, { x: (a.left + a.width / 2 - b.left - b.width / 2) / s, y: (a.top + a.height / 3 - b.top - b.height / 2) / s, scale: .35, rotation: -16, opacity: .3, duration: .8, ease: 'back.out(1.3)', clearProps: 'transform,opacity' });
  }
  function count(el, from, to) {
    if (!ok()) { el.textContent = to.toLocaleString('en-IN'); return; }
    const o = { v: from }; gsap.to(o, { v: to, duration: .9, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-IN') });
  }
  function stamp(el) { if (!ok()) return; gsap.from(el, { scale: 2.8, opacity: 0, rotation: 10, duration: .55, ease: 'back.out(2.2)' }); }
  function drop(el, d = 0) { if (!ok()) return; gsap.from(el, { y: -420, rotation: -24, scale: .5, opacity: 0, duration: 1.1, delay: d, ease: 'back.out(1.5)' }); }
  function words(el, d = 0) {
    if (!ok() || !el) return;
    el.innerHTML = el.innerHTML.split(/(<br>)/).map(part => part === '<br>' ? part : part.split(' ').map(w => w ? `<span style="display:inline-block;overflow:hidden;vertical-align:top"><span class="w" style="display:inline-block">${w}</span></span>` : '').join(' ')).join('');
    gsap.from(el.querySelectorAll('.w'), { yPercent: 115, duration: .9, delay: d, stagger: .08, ease: 'expo.out' });
  }
  function rows(list, d = .2) { if (!ok() || !list.length) return; gsap.from(list, { x: -40, opacity: 0, duration: .5, delay: d, stagger: .09, ease: 'power3.out', clearProps: 'transform,opacity' }); }
  function float(el) { if (!ok()) return; gsap.to(el, { y: -14, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }); }
  /* stage title card: wipes in, holds, wipes out; scene is built underneath while covered */
  const STG = { 1: ['STG_01_meet_dadi', 'The Gift', 'Meet Dadi and hear what she needs'], 2: ['STG_06_build', 'Your Setup', 'Build it your way · prototype 1'], 3: ['STG_03_step_into_shoes', 'Be Dadi', 'Step into her shoes'], 4: ['STG_05_ideate', 'Prototype Sprint', 'One question per prototype'], 5: ['STG_02_observe', 'Dadi’s Day', 'Real life, one condition at a time'], 6: ['STG_07_test_with_dadi', 'Ready to Ship?', 'Set your own “good enough”'], 7: ['STG_04_discover_struggles', 'Raghu Kaka', 'A new user · no hints'], 8: ['STG_08_celebrate', 'Phone Ships', 'She calls you herself'] };
  function stageCard(n, then) {
    const [img, t, sub] = STG[n];
    if (!ok()) { then(); return; }
    const ov = h(`<div style="position:absolute;inset:0;z-index:95;background:linear-gradient(135deg,#5B2E85,#3d1d5c 60%,#20C4DD);display:flex;align-items:center;justify-content:center;gap:90px;cursor:pointer;overflow:hidden">
      <div style="position:absolute;width:900px;height:900px;border-radius:50%;border:3px solid rgba(34,211,238,.35);left:-300px;bottom:-500px" class="rg"></div>
      <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:rgba(34,211,238,.12);right:-120px;top:-160px" class="rg"></div>
      <div style="color:#fff;width:720px"><div class="sn" style="font-weight:700;font-size:30px;letter-spacing:3px;color:#22D3EE">STAGE ${n} OF 8</div>
      <div class="st" style="font-weight:700;font-size:110px;line-height:1.02;margin:8px 0 16px">${t}</div><div class="ss" style="font-weight:600;font-size:34px;opacity:.92">${sub}</div>
      <div class="mline">🎯 Mission: set up Dadi’s phone so she can call you all by herself</div><div class="bar" style="margin-top:24px;height:10px;width:520px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden"><i style="display:block;height:100%;width:${n / 8 * 100}%;background:#22D3EE;border-radius:6px"></i></div></div>
      <img src="${A(img)}" class="si" style="width:560px;border-radius:32px;border:8px solid #fff;box-shadow:0 30px 60px rgba(0,0,0,.35)"></div>`);
    $('#stage').appendChild(ov); SFX.ui();
    /* the next stage is built under the card; if the card is tapped away early, still build it (never a dead end) */
    let started = false; const start = () => { if (started) return; started = true; then(); };
    let done = false; const out = () => { if (done) return; done = true; tl.kill(); start(); gsap.to(ov, { yPercent: -100, duration: .55, ease: 'power3.in', onComplete: () => ov.remove() }); };
    const tl = gsap.timeline();
    tl.from(ov, { xPercent: 100, duration: .55, ease: 'power3.out' })
      .add(start)
      .from(ov.querySelector('.sn'), { y: 30, opacity: 0, duration: .4, ease: 'power3.out' }, '-=.1')
      .from(ov.querySelector('.st'), { yPercent: 60, opacity: 0, duration: .6, ease: 'expo.out' }, '-=.25')
      .from(ov.querySelector('.ss'), { y: 20, opacity: 0, duration: .4 }, '-=.35')
      .from(ov.querySelector('.bar i'), { width: `${(n - 1) / 8 * 100}%`, duration: .7, ease: 'power2.out' }, '-=.2')
      .from(ov.querySelector('.si'), { scale: .7, rotation: 8, opacity: 0, duration: .7, ease: 'back.out(1.6)' }, '-=.9')
      .from(ov.querySelectorAll('.rg'), { scale: .6, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
      .add(out, '+=1.1');
    ov.onclick = out;
  }
  /* ---------- cinematic beats (ideas from the reel libraries, rebuilt as game animation) ---------- */
  /* 1. POV whip + blur into the persona's eyes (blur transition @alexeidelacuesta, low-shutter whip Will Vail) */
  function pov(label = '👓 THROUGH DADI’S EYES') {
    if (!ok()) return; SFX.whoosh(.06, .7);
    const ov = h(`<div class="pov"><div class="streak"></div><div class="plbl">${label}</div></div>`); $('#stage').appendChild(ov);
    const tl = gsap.timeline({ onComplete: () => ov.remove() });
    tl.fromTo(ov, { backdropFilter: 'blur(0px) brightness(1)', webkitBackdropFilter: 'blur(0px) brightness(1)' }, { backdropFilter: 'blur(12px) brightness(1.2)', webkitBackdropFilter: 'blur(12px) brightness(1.2)', duration: .28, ease: 'power2.in' })
      .fromTo(ov.querySelector('.streak'), { xPercent: -60, opacity: 0 }, { xPercent: 60, opacity: 1, duration: .42, ease: 'power2.inOut' }, 0)
      .fromTo(ov.querySelector('.plbl'), { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' }, .18)
      .to(ov, { backdropFilter: 'blur(0px) brightness(1)', webkitBackdropFilter: 'blur(0px) brightness(1)', duration: .7, ease: 'power2.out' }, .5)
      .to(ov.querySelector('.plbl'), { opacity: 0, y: -20, duration: .35 }, 1.05);
  }
  /* 2. main-character freeze for a Discovery Card (Will Vail): world goes grey, Dadi stays in colour, name label, flash + hit */
  const cmQ = []; let cmBusy = false;
  function cardMoment(id) { const c = CARDS[id]; if (!c) return; cmQ.push(c); if (!cmBusy) nextCM(); }
  function nextCM() {
    if (!ok()) { cmBusy = false; cmQ.length = 0; return; }
    if ($('#stage > .pov')) { cmBusy = true; setTimeout(nextCM, 250); return; } /* never on top of the POV whip */
    const c = cmQ.shift(); if (!c) { cmBusy = false; return; } cmBusy = true;
    SFX.hit();
    const ov = h(`<div class="cmoment"><div class="cflash"></div><img class="cmhero" src="${A(c.ctx === 'EYES' ? 'CHR-D_03_squinting' : c.ctx === 'PLACE' ? 'CHR-D_08_phone_far_squint' : 'CHR-D_04_puzzled')}" alt="">
      <div class="cmlbl"><span class="ctx">${c.ctx}</span><div class="nm">${esc(c.t)}</div><div class="sub">★ DISCOVERY CARD · +50</div></div></div>`);
    $('#stage').appendChild(ov);
    const tl = gsap.timeline({ onComplete: () => { ov.remove(); nextCM(); } });
    tl.fromTo(ov.querySelector('.cflash'), { opacity: .95 }, { opacity: 0, duration: .22 })
      .fromTo(ov, { backdropFilter: 'grayscale(0) brightness(1)', webkitBackdropFilter: 'grayscale(0) brightness(1)' }, { backdropFilter: 'grayscale(1) brightness(.72)', webkitBackdropFilter: 'grayscale(1) brightness(.72)', duration: .2 }, 0)
      .fromTo(ov.querySelector('.cmhero'), { x: -120, opacity: 0, scale: .96 }, { x: 0, opacity: 1, scale: 1.05, duration: 1.5, ease: 'power3.out' }, 0)
      .fromTo(ov.querySelector('.cmlbl'), { x: 80, opacity: 0, skewX: -8 }, { x: 0, opacity: 1, skewX: 0, duration: .45, ease: 'back.out(1.8)' }, .08)
      .to(ov, { opacity: 0, duration: .3 }, 1.45);
  }
  /* 6. sun wash over the phone (become-the-sun glow, Will Vail) */
  function sunWash(phoneEl) {
    if (!ok() || !phoneEl) return; const scr = phoneEl.querySelector('.scr'); if (!scr) return;
    const w = h(`<div class="sunwash"></div>`); scr.appendChild(w);
    const fl = h(`<div class="lensflare"></div>`); const r = stageXY(phoneEl); fl.style.left = (r.x + r.w * .8) + 'px'; fl.style.top = (r.y + 40) + 'px'; $('#scene').appendChild(fl);
    gsap.timeline({ onComplete: () => { w.remove(); fl.remove(); } })
      .fromTo(w, { opacity: 0 }, { opacity: .92, duration: .35, ease: 'power2.out' }).to(w, { opacity: .35, duration: 1.6, ease: 'sine.inOut' }).to(w, { opacity: 0, duration: .8 })
      .fromTo(fl, { scale: .3, opacity: 0, rotation: -20 }, { scale: 1.2, opacity: 1, rotation: 10, duration: .5 }, 0).to(fl, { opacity: 0, scale: 1.6, duration: 1 }, .9);
  }
  /* 7. stage ending: the whole scene shrinks into a card and flies into your design log (shrinking screen @byrvm) */
  function shrinkOut(then, label = 'Saved to your design log') {
    const sc = $('#scene'); if (!ok()) { then(); return; }
    SFX.whoosh(.05, .5); sc.classList.add('shrinking');
    /* the next stage starts on the next tick, outside GSAP's own callback, so its stage card timeline runs normally */
    gsap.to(sc, { scale: .14, x: 360, y: -500, rotation: -7, duration: .7, ease: 'power3.in', onComplete: () => setTimeout(() => { gsap.set(sc, { clearProps: 'transform' }); sc.classList.remove('shrinking'); SFX.card(); const pt = $('#points'); pt.classList.remove('bump'); void pt.offsetWidth; pt.classList.add('bump'); then(); toast('📒', label); }, 0) });
  }
  return { ok, sceneIn, phoneIn, cardFly, count, stamp, drop, words, rows, float, stageCard, pov, cardMoment, sunWash, shrinkOut };
})();
const SHOWN = {};
function gate(n, fn) { if (SHOWN[n]) return false; SHOWN[n] = 1; Motion.stageCard(n, fn); return true; }
/* =========================================================
   Guidance layer: objective bar, idle pointer, coach marks,
   and the problem-statement screen.
   ========================================================= */
const POINTER_SVG = `<svg viewBox="0 0 64 64" width="78" height="78"><path d="M24 30V10a5 5 0 0 1 10 0v16l13 2.4c3.3.6 5.5 3.7 5 7L50 50c-.5 3.5-3.5 6-7 6H30c-2.4 0-4.6-1.3-5.8-3.4l-8.4-14.4a4.5 4.5 0 0 1 7.2-5.3Z" fill="#FEE714" stroke="#5B2E85" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 27v9M40 28.5v8" stroke="#5B2E85" stroke-width="3" stroke-linecap="round"/></svg>`;
const G = { target: null, idle: 0, ptr: null, ring: null, coaching: false, seenCoach: {} };
function stageXY(el) { const st = $('#stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = st.width / 1920; return { x: (r.left - st.left) / k, y: (r.top - st.top) / k, w: r.width / k, h: r.height / k }; }
/* the spotlight follows the target's own shape: its border radius, or a pill for the CTA plates */
function shapeOf(el, pad = 12) {
  const b = stageXY(el); let r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  if (el.classList.contains('cta')) { b.x += 6; b.y += 4; b.w -= 12; b.h -= 10; r = b.h / 2; }
  else if (el.classList.contains('phone')) r = 58 * (b.w / 390);
  r = Math.min(r + pad, (b.h + pad * 2) / 2, (b.w + pad * 2) / 2);
  return { x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2, r: Math.max(r, 16) };
}
function rrPath({ x, y, w, h, r }) { return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`; }
/* a natural spotlight: the cut-out is grown and then feathered a lot (more for bigger targets), so the dark
   fades into the light instead of stopping at an edge. The target itself always stays fully lit. */
function holeMask(sh) {
  const f = Math.max(16, Math.min(38, Math.min(sh.w, sh.h) * .16)), e = f * 1.5;
  const s = { x: sh.x - e, y: sh.y - e, w: sh.w + e * 2, h: sh.h + e * 2 }; s.r = Math.min(sh.r + e, s.h / 2, s.w / 2);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><filter id='f' x='-10%' y='-10%' width='120%' height='120%'><feGaussianBlur stdDeviation='${f.toFixed(1)}'/></filter></defs><path fill='white' fill-rule='evenodd' filter='url(#f)' d='M-160,-160H2080V1240H-160Z ${rrPath(s)}'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}
/* the dark is lighter near the target and deeper far away, like light falling off from a lamp */
function dimFalloff(sh) {
  const cx = sh.x + sh.w / 2, cy = sh.y + sh.h / 2, R = Math.max(sh.w, sh.h) / 2 + 90;
  return `radial-gradient(circle at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, rgba(24,10,46,.30) ${R.toFixed(0)}px, rgba(24,10,46,.58) ${(R * 2).toFixed(0)}px, rgba(24,10,46,.76) ${(R * 3.4).toFixed(0)}px)`;
}
function placeGlow(g, sh) { Object.assign(g.style, { left: sh.x + 'px', top: sh.y + 'px', width: sh.w + 'px', height: sh.h + 'px', borderRadius: sh.r + 'px' }); }
function clearPoint() { G.ptr && G.ptr.remove(); G.ring && G.ring.remove(); G.ptr = G.ring = null; }
function handAt(sh) {
  const p = h(`<div class="pointer" style="left:${sh.x + sh.w * .58}px;top:${sh.y + sh.h * .5}px">${POINTER_SVG}</div>`);
  if (window.gsap) { gsap.from(p, { scale: 0, rotation: -30, duration: .4, ease: 'back.out(2)' }); gsap.to(p, { keyframes: [{ x: -8, y: -14, scale: 1, duration: .45, ease: 'sine.out' }, { x: 0, y: 0, scale: .9, duration: .25, ease: 'power2.in' }, { scale: 1, duration: .25 }], repeat: -1 }); }
  return p;
}
function point(el) {
  clearPoint(); if (!el || !el.isConnected || G.coaching) return; const sh = shapeOf(el, 8); if (sh.w < 20) return;
  G.ring = h(`<div class="glow"></div>`); placeGlow(G.ring, sh); G.ptr = handAt(sh);
  $('#stage').append(G.ring, G.ptr); if (window.gsap) gsap.from(G.ring, { opacity: 0, scale: 1.15, duration: .4, ease: 'power2.out' });
}
/* next(): what the player should press now. Default = the enabled main button */
function next(el) { G.target = el; G.idle = 0; clearPoint(); }
function currentTarget() {
  if (G.target && G.target.isConnected && !G.target.classList.contains('off')) return G.target;
  const ctas = $$('#scene .cta').filter(c => !c.classList.contains('off'));
  return ctas.length ? ctas[ctas.length - 1] : null;
}
/* NEVER STUCK: one idle system for every screen.
   4 s  → the hand + soft glow on the next thing to do (G.idleHook can supply it, e.g. the gift in the 3D world)
   10 s → the yellow "do this" line pulses and the hint bulb wiggles
   18 s → the full hint for this screen pops up by the bulb (not in Raghu Kaka's no-hints stage)
   Any tap starts over. The clock pauses while someone is talking (the player is listening). */
document.addEventListener('pointerdown', () => { G.idle = 0; clearPoint(); $$('.hintpop').forEach(x => x.remove()); }, true);
function hintPop() {
  const t = HINTS[S.scene]; if (!t || $('#hintBtn').classList.contains('off')) return;
  $$('.hintpop').forEach(x => x.remove());
  const p = h(`<div class="hintpop"><b>💡 HINT</b>${t}</div>`); $('#stage').appendChild(p); SFX.ui();
  setTimeout(() => p.remove(), 8000);
}
setInterval(() => {
  if (G.coaching || $('#modal.on') || [...document.querySelectorAll('#stage > div')].some(d => d.style.zIndex === '95')) return;
  if (typeof sayBusy !== 'undefined' && sayBusy) return;
  const n = ++G.idle;
  if (n === 4 || n === 24) {
    let t = null;
    if (G.idleHook) t = G.idleHook();
    else if (['beDadi', 'test', 'dayPlay', 'raghuTest'].includes(S.scene)) t = $$('#scene .cta:not(.off)').find(c => !/STOP|GIVE UP/.test(c.textContent)) || null; /* the phone itself has its own step glow */
    else t = currentTarget();
    if (t) point(t);
  }
  if (n === 10) { const nd = $('.nudge'); if (nd) { nd.classList.remove('flash'); void nd.offsetWidth; nd.classList.add('flash'); } const hb = $('#hintBtn'); hb.classList.remove('talk'); void hb.offsetWidth; hb.classList.add('talk'); }
  if (n === 18) hintPop();
  if (n >= 40) G.idle = 9; /* keep reminding gently */
}, 1000);

/* "Where am I" bar (top). It only names the stage and the step. What to DO lives in one place: the yellow nudge. */
function objective(o) {
  let el = $('#objective'); if (!el) { el = h(`<div id="objective"></div>`); $('#chrome').appendChild(el); }
  if (!o) { el.style.display = 'none'; return; } el.style.display = 'flex';
  const key = o.join('|'); const changed = el.dataset.t !== key; el.dataset.t = key;
  /* the pinned guess rides in this bar until the guess-vs-reality reveal (one element, not two) */
  const guess = S.guess && o[0] >= 2 && o[0] <= 3 && !S.guessRevealed ? `<span class="ob-g">📌 Your guess: ${esc(S.guess === 'D' ? (S.guessText || 'Something else') : GUESSES[S.guess])}</span>` : '';
  el.innerHTML = `<span class="ob-k">STAGE ${o[0]} OF 8</span><span>${o[1]}</span>${o[2] ? `<span class="ob-s">${o[2]}</span>` : ''}${guess}`;
  if (changed) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
}
function objFor(name) {
  const L = `Round ${S.sprintLoop || 1} of 3`, d = `Job ${(S.dayIdx ?? 0) + 1} of 4`, R = `Round ${S.rLoop || 1} of 2`;
  return ({
    gift: [1, 'The Gift'], guess: [1, 'The Gift'],
    setup: [2, 'Your Setup'],
    beDadiIntro: [3, 'Be Dadi'], beDadi: [3, 'Be Dadi'], unlock: [3, 'Be Dadi'],
    ask: [4, 'Fix It', L], build: [4, 'Fix It', L], test: [4, 'Fix It', L], log: [4, 'Fix It', L],
    dayIntro: [5, 'Dadi’s Day'], dayPrep: [5, 'Dadi’s Day', d], dayPlay: [5, 'Dadi’s Day', d], dayAfter: [5, 'Dadi’s Day', d], quick: [S.stage || 5, S.stage === 6 ? 'Ready to Ship?' : 'Dadi’s Day', 'Change the phone'],
    standard: [6, 'Ready to Ship?'], check: [6, 'Ready to Ship?'],
    raghuIntro: [7, 'Raghu Kaka'], raghuBuild: [7, 'Raghu Kaka', R], raghuTest: [7, 'Raghu Kaka', R], raghuResult: [7, 'Raghu Kaka', R], principle: [7, 'Raghu Kaka'],
    call: [8, 'Phone Ships'], cfu: [8, 'Phone Ships', 'Quick check'], results: [8, 'Phone Ships'],
  })[name] || null;
}

/* coach marks: first-time spotlight tours. Background blurs and dims; the target stays crisp,
   with a feathered cut-out in its own shape, a breathing glow, and a tooltip that points at it. */
/* coach steps: { el, t, d, tap?, last? } = a look-here step with NEXT;
   { el, t, d, doIt: true, until?: () => bool } = "YOUR TURN": the target stays live, the rest of the screen waits,
   and the tour moves on by itself once the player has actually done it (learn by doing, not by reading) */
function coach(key, steps, done, delay = 60) {
  if (G.seenCoach[key]) { done && done(); return; } G.seenCoach[key] = 1; G.coaching = true; clearPoint();
  const ov = h(`<div class="coach"><div class="dim"></div><div class="glow"></div><div class="tip"><span class="arr"></span><div class="n"></div><div class="t"></div><div class="d"></div><div class="row"><span class="skip">Skip</span><div class="dots">${steps.map(() => '<i></i>').join('')}</div><span class="nx"></span></div></div></div>`);
  const dim = ov.querySelector('.dim'), glow = ov.querySelector('.glow'), tip = ov.querySelector('.tip'), arr = ov.querySelector('.arr');
  let i = 0, cur = null, hand = null, target = null, doing = false, clicked = false, poll = null, ended = false;
  const apply = sh => { const m = holeMask(sh); dim.style.webkitMaskImage = m; dim.style.maskImage = m; dim.style.background = dimFalloff(sh); placeGlow(glow, sh); };
  const placeTip = sh => {
    const tw = 500, th = tip.offsetHeight || 250, gap = 34; let side = 'right', tx = sh.x + sh.w + gap, ty = sh.y + sh.h / 2 - th / 2;
    if (tx + tw > 1890) { side = 'left'; tx = sh.x - gap - tw; }
    if (tx < 20) { tx = clamp(sh.x + sh.w / 2 - tw / 2, 30, 1890 - tw); if (sh.y + sh.h + gap + th < 1060) { side = 'below'; ty = sh.y + sh.h + gap; } else { side = 'above'; ty = sh.y - gap - th; } }
    ty = clamp(ty, 20, 1060 - th);
    if (window.gsap) gsap.to(tip, { left: tx, top: ty, duration: .45, ease: 'power3.out' }); else Object.assign(tip.style, { left: tx + 'px', top: ty + 'px' });
    const cy = clamp(sh.y + sh.h / 2 - ty - 13, 24, th - 50), cx = clamp(sh.x + sh.w / 2 - tx - 13, 30, tw - 56);
    Object.assign(arr.style, side === 'right' ? { left: '-11px', top: cy + 'px' } : side === 'left' ? { left: (tw - 15) + 'px', top: cy + 'px' } : side === 'below' ? { left: cx + 'px', top: '-11px' } : { left: cx + 'px', top: (th - 15) + 'px' });
  };
  /* while a "your turn" step is open, taps outside the target (and the tip) are swallowed */
  const guard = e => {
    if (!doing || !target) return; const t = e.target;
    if (tip.contains(t)) return;
    if (target.contains(t)) { if (e.type === 'click' || e.type === 'pointerup') clicked = true; return; }
    if (t.closest && t.closest('#chrome')) return;
    e.stopPropagation(); e.preventDefault();
  };
  ['pointerdown', 'pointerup', 'click'].forEach(ev => document.addEventListener(ev, guard, true));
  const show = () => {
    const s = steps[i]; const el = typeof s.el === 'function' ? s.el() : typeof s.el === 'string' ? $(s.el) : s.el;
    target = el; doing = !!s.doIt; clicked = false; clearInterval(poll); ov.classList.toggle('doit', doing);
    const to = el && el.isConnected ? shapeOf(el) : { x: 860, y: 440, w: 200, h: 200, r: 100 };
    tip.querySelector('.n').textContent = doing ? '👉 YOUR TURN' : `QUICK LOOK · ${i + 1} OF ${steps.length}`; tip.querySelector('.t').innerHTML = s.t; tip.querySelector('.d').innerHTML = s.d;
    tip.querySelector('.nx').textContent = i === steps.length - 1 ? (s.last || 'GOT IT') : 'NEXT →';
    $$('.dots i', tip).forEach((d, j) => d.classList.toggle('on', j === i)); SFX.ui();
    hand && hand.remove(); hand = null;
    if (cur && window.gsap) { const st = { ...cur }; gsap.to(st, { ...to, duration: .55, ease: 'power3.inOut', onUpdate: () => apply(st) }); } else apply(to);
    cur = to; placeTip(to);
    if (s.tap || doing) { hand = handAt(to); hand.style.zIndex = 4; ov.appendChild(hand); }
    if (doing) poll = setInterval(() => { if (ended) return clearInterval(poll); if (s.until ? s.until() : clicked) { clearInterval(poll); doing = false; setTimeout(adv, s.after ?? 650); } }, 150);
  };
  const end = (quiet) => { if (ended) return; ended = true; if (G.endCoach === end) G.endCoach = null; clearInterval(poll); doing = false; ['pointerdown', 'pointerup', 'click'].forEach(ev => document.removeEventListener(ev, guard, true)); if (window.gsap) gsap.to(ov, { opacity: 0, duration: .3, onComplete: () => ov.remove() }); else ov.remove(); G.coaching = false; if (!quiet) done && done(); };
  const adv = () => { if (ended) return; if (++i >= steps.length) end(); else show(); };
  ov.querySelector('.nx').onclick = e => { e.stopPropagation(); adv(); };
  ov.querySelector('.skip').onclick = e => { e.stopPropagation(); end(false); };
  dim.onclick = e => { if (doing) return; const st = $('#stage').getBoundingClientRect(), k = st.width / 1920, x = (e.clientX - st.left) / k, y = (e.clientY - st.top) / k; if (cur && x > cur.x && x < cur.x + cur.w && y > cur.y && y < cur.y + cur.h) adv(); };
  setTimeout(() => { if (ended) return; $('#stage').appendChild(ov); if (window.gsap) { gsap.from(dim, { opacity: 0, duration: .4 }); gsap.from(tip, { opacity: 0, y: 20, duration: .45, ease: 'power3.out' }); } show(); }, delay);
  G.endCoach = end;
}
/* ---------------- problem statement ---------------- */
function sProblem() {
  setStage(0); const sc = scene('problem', 'WP_05_village_courtyard');
  HINTS.problem = 'This is the problem you will solve. Read it, then press ACCEPT MISSION.';
  sc.appendChild(h(`<img src="${A('CHR-D_08_phone_far_squint')}" class="char" style="left:150px;top:150px;height:620px">`));
  sc.appendChild(h(`<div class="qcard" style="left:600px;top:150px;width:1180px;text-align:left;font-size:34px;line-height:1.4;padding:30px 46px">
    <b style="font-size:44px">Meet Dadi. She is 70.</b><br>She has <b style="color:var(--yellow)">never used a touch phone</b>.
    Phones are made for people like <b>you</b>. Dadi’s eyes, hands and language are different. And in her village, <b style="color:var(--yellow)">nobody can help her</b>.</div>`));
  sc.appendChild(h(`<div style="position:absolute;left:600px;top:430px;width:1180px;display:flex;align-items:center;gap:18px;background:var(--yellow);border:5px solid #fff;border-radius:26px;padding:20px 30px;box-shadow:0 10px 24px rgba(91,46,133,.2)">
    <span style="font-size:56px">🎯</span><div><div style="font-weight:700;font-size:21px;letter-spacing:1px">YOUR MISSION</div><div style="font-weight:700;font-size:40px;line-height:1.15">Set up Dadi’s phone so she can <u>call you all by herself</u>.</div></div></div>`));
  const steps = [['ICN-TK_08_simple_home', 'Build it', 'your way'], ['ICN-CX_01_eyes', 'Play as Dadi', 'find problems'], ['ICN-TK_01_text_size', 'Fix it', 'one thing at a time'], ['ICN-CX_05_day', 'Send it', 'when it’s ready']];
  const row = h(`<div style="position:absolute;left:600px;top:620px;width:1180px;display:flex;gap:10px">${steps.map((s, i) => `<div class="prob-step"><span class="num">${i + 1}</span><img src="${A(s[0])}"><b>${s[1]}</b><span>${s[2]}</span></div>${i < 3 ? '<span class="prob-arrow">→</span>' : ''}`).join('')}</div>`);
  sc.appendChild(row);
  Motion.rows([...row.querySelectorAll('.prob-step')], .5);
  nudge('Read about Dadi. Then press <b>ACCEPT MISSION</b>.');
  sc.appendChild(cta('ACCEPT MISSION', () => sGift(), { ready: true }));
}
