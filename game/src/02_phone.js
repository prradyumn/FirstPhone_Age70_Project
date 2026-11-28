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
