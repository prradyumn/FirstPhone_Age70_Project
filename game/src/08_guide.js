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
