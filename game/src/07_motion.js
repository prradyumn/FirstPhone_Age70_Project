/* =========================================================
   Motion (GSAP): stage title cards, card flights, counters.
   Purposeful only; skipped for prefers-reduced-motion.
   ========================================================= */
const Motion = (() => {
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
      <div class="bar" style="margin-top:34px;height:10px;width:520px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden"><i style="display:block;height:100%;width:${n / 8 * 100}%;background:#22D3EE;border-radius:6px"></i></div></div>
      <img src="${A(img)}" class="si" style="width:560px;border-radius:32px;border:8px solid #fff;box-shadow:0 30px 60px rgba(0,0,0,.35)"></div>`);
    $('#stage').appendChild(ov); SFX.ui();
    let done = false; const out = () => { if (done) return; done = true; tl.kill(); gsap.to(ov, { yPercent: -100, duration: .55, ease: 'power3.in', onComplete: () => ov.remove() }); };
    const tl = gsap.timeline();
    tl.from(ov, { xPercent: 100, duration: .55, ease: 'power3.out' })
      .add(() => then())
      .from(ov.querySelector('.sn'), { y: 30, opacity: 0, duration: .4, ease: 'power3.out' }, '-=.1')
      .from(ov.querySelector('.st'), { yPercent: 60, opacity: 0, duration: .6, ease: 'expo.out' }, '-=.25')
      .from(ov.querySelector('.ss'), { y: 20, opacity: 0, duration: .4 }, '-=.35')
      .from(ov.querySelector('.bar i'), { width: `${(n - 1) / 8 * 100}%`, duration: .7, ease: 'power2.out' }, '-=.2')
      .from(ov.querySelector('.si'), { scale: .7, rotation: 8, opacity: 0, duration: .7, ease: 'back.out(1.6)' }, '-=.9')
      .from(ov.querySelectorAll('.rg'), { scale: .6, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
      .add(out, '+=1.1');
    ov.onclick = out;
  }
  return { ok, sceneIn, phoneIn, cardFly, count, stamp, drop, words, rows, float, stageCard };
})();
const SHOWN = {};
function gate(n, fn) { if (SHOWN[n]) return false; SHOWN[n] = 1; Motion.stageCard(n, fn); return true; }
