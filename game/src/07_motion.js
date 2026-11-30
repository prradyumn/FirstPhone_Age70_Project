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
