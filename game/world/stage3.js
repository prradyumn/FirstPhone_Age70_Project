/* =========================================================
   STAGE 3 in the world: "Be Dadi"
   1. fly-in over the village (wow) → "Now YOU are Dadi"
   2. her 4 needs, each shown on a real thing in her courtyard
      (EYES glasses on the shelf · HANDS her own hands · LANGUAGE the Hindi
       calendar · PLACE the strong sun)
   3. walk to the Diwali gift on the cot → it opens, the phone rises (wow)
   4. use the phone AS Dadi (the classic simulator, unchanged) → 3 Discovery Cards
   5. each card rises as a sky lantern → back to the classic "guess vs reality"
   Learning stays the same as the classic stage; only the wrapper is a world.
   ========================================================= */
import { THREE, W, Cutout, hotspot, shot, fly, follow, punch, shake, whoosh, toStage, show, canvasTex, radialTex, paperTex, SUN_DIR } from './engine.js';
import { buildCourtyard, giftOnCot, phoneModel, SPOTS } from './courtyard.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const deg = THREE.MathUtils.degToRad;
const wait = ms => new Promise(r => setTimeout(r, ms));
let built = null, giftH = null, gift = null;

export function buildWorld() {
  return built ||= (async () => {
    await buildCourtyard(); gift = await giftOnCot();
    const dadi = new Cutout('CHR-D_01_fullbody', 1.55, SPOTS.start.clone()); await dadi.ready; W.player = dadi;
    paperPreload();
    return { dadi };
  })();
}
function paperPreload() { ['CHR-D_08_phone_far_squint', 'CHR-D_07_phone_call'].forEach(n => paperTex(n)); }
const dadi = () => W.player;
/* speech bubbles point at the 3D Dadi's head, and she bobs while she talks */
window.sayAnchor = Object.assign(window.sayAnchor || {}, {
  dadi: () => { const D = W.player; if (!W.active || !D || !D.mesh.visible) return null; const s = toStage(D.group.position.clone().add(V(0, (D.H || 1.55) * .86, 0))); return s.behind || s.x < 0 || s.x > 1920 || s.y < 0 || s.y > 1080 ? null : s; },
});
document.addEventListener('saystart', e => { if (e.detail.who === 'dadi' && W.player) W.player.talking = true; });
document.addEventListener('saydone', e => { if (e.detail.who === 'dadi' && W.player) W.player.talking = false; });

/* ---------- small HTML helpers on the 1920×1080 stage ---------- */
const NEEDS = [
  { k: 'EYES', ic: 'ICN-CX_01_eyes', t: 'Her reading glasses stay on this shelf. <b>Small words look blurry</b> to her.', at: () => SPOTS.shelf },
  { k: 'HANDS', ic: 'ICN-CX_02_hands', t: 'Farm work made her fingers <b>dry and rough</b>. Light taps often don’t work.', at: () => dadi().group.position.clone().add(V(0, 1.0, 0)), pic: 'CHR-D_10_kneading_dough' },
  { k: 'LANGUAGE', ic: 'ICN-CX_03_language', t: 'She reads <b>Hindi</b>. English words look like squiggles to her.', at: () => SPOTS.calendar },
  { k: 'PLACE', ic: 'ICN-CX_04_place', t: 'She is outside in <b>strong sun</b> all day. A shiny screen is hard to see.', at: () => W.camera.position.clone().addScaledVector(SUN_DIR, 60) },
];
/* big painted letters on the ground (seen in the fly-in) */
function floorTitle(big, small) {
  const tex = canvasTex(1024, 360, (x, w, hh) => {
    x.font = '700 64px Chakra Petch, sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(91,46,133,.85)'; x.fillText(small, w / 2, 70);
    x.font = '700 210px Chakra Petch, sans-serif'; x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = 'rgba(91,46,133,.9)'; x.strokeText(big, w / 2, 285); x.fillStyle = '#FEE714'; x.fillText(big, w / 2, 285);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.95), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, .03, 2.6); m.renderOrder = 3; W.scene.add(m); return m;
}
/* the persona strip and lightNeed() are the shared ones from the classic code (04_stages_a.js), so every screen matches */
function skipBtn(sc, fn) { const b = h(`<button class="w-skip" type="button">SKIP ▸</button>`); b.onclick = () => { SFX.ui(); fn(); }; sc.appendChild(b); return b; }

/* ---------- 1 + 2: fly-in and the four needs ---------- */
export async function wBeDadiIntro(classic) {
  if (!W.ok) return classic();
  if (gate(3, () => wBeDadiIntro(classic))) return;
  setStage(3); const sc = scene('beDadiIntro'); setHint(true);
  HINTS.beDadiIntro = 'Watch how Dadi is different. Each thing you see in her courtyard is one of her needs.';
  show(true); W.inputOn = false;
  const loading = h(`<div class="w-loading">Going to Dadi’s village…</div>`); sc.appendChild(loading);
  await buildWorld(); loading.remove();
  const D = dadi(); D.group.position.copy(SPOTS.start); D.stop(); await D.set('CHR-D_01_fullbody');
  D.mesh.visible = false;
  let skipped = false; const skip = skipBtn(sc, () => { skipped = true; tour(); });
  /* fly-in: from high in the sky, down over the mustard fields, low along the lane, THROUGH the gate, round to Dadi */
  const title = h(`<div class="w-title"><div class="big">Now YOU are Dadi</div><div class="sub">Her eyes · her hands · her language · her sunny courtyard</div></div>`); sc.appendChild(title);
  if (window.gsap) gsap.from(title.children, { y: 40, opacity: 0, duration: .9, stagger: .25, delay: .4, ease: 'back.out(1.6)' });
  whoosh(.05, 1.4);
  /* the stage name painted on the courtyard floor, seen from the sky (3D text on the floor, @justdodani) */
  const floor = floorTitle('BE DADI', 'STAGE 3 OF 8');
  setTimeout(() => { if (!skipped && window.gsap) gsap.to(title, { opacity: 0, y: -40, duration: .5 }); whoosh(.06, .7); }, 3300);
  setTimeout(() => { if (skipped) return; D.mesh.visible = true; D.popUp(); SFX.card(); }, 4300);
  await fly([V(0, 36, 84), V(-3, 15, 42), V(0, 3.6, 16), V(0, 2.3, 6.8), V(2.6, 2.1, .9), V(2.2, 2.0, .2)],
            [V(14, 22, -60), V(0, 3, -6), V(0, 1.6, -2), V(.4, 1.2, -3), V(.9, 1.0, -2.6), V(.9, 1.0, -2.6)], 5.8, 'sine.inOut');
  if (skipped) return; punch(3);
  await wait(700); if (skipped) return;
  tour();
  async function tour() {
    if (tour.ran) return; tour.ran = true; skip.remove(); D.mesh.visible = true; if (D.pop < .2) D.pop = 1;
    if (window.gsap) gsap.to(floor.material, { opacity: 0, duration: 1.2, onComplete: () => W.scene.remove(floor) }); else W.scene.remove(floor);
    if (window.gsap) gsap.to(title, { opacity: 0, y: -30, duration: .4, onComplete: () => title.remove() }); else title.remove();
    needsTour(sc);
  }
}
async function needsTour(sc) {
  const strip = personaStrip(sc); strip.classList.add('empty');
  const box = h(`<div class="w-callout"><div class="hd">HOW DADI IS DIFFERENT <span class="n"></span></div><div class="row"><img class="ic" alt=""><div><div class="k"></div><div class="t"></div></div></div><img class="pic" alt=""></div>`);
  const ping = h(`<div class="w-ping"></div>`); const line = h(`<svg class="w-line" viewBox="0 0 1920 1080"><line stroke="#fff" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/></svg>`);
  sc.append(line, ping, box);
  const D = dadi();
  const shots = [
    () => shot(V(-2.5, 2.3, -1.4), V(-3.6, 1.35, -5.4), 1.4),
    () => shot(D.group.position.clone().add(V(1.4, 1.5, 3.4)), D.group.position.clone().add(V(-.2, .95, 0)), 1.3),
    () => shot(V(2.1, 2.1, -1.9), V(2.95, 1.7, -5.5), 1.3),
    () => { const p = V(-1, 1.5, 4); return shot(p, p.clone().addScaledVector(SUN_DIR, 20), 1.5); },
  ];
  let i = 0, tracking = true;
  const place = () => { if (!tracking || !ping.isConnected) return; const s = toStage(NEEDS[i].at()); const bx = s.x > 960 ? 160 : 1100, by = 300;
    ping.style.left = s.x + 'px'; ping.style.top = s.y + 'px'; box.style.left = bx + 'px'; box.style.top = by + 'px';
    const L = line.querySelector('line'); L.setAttribute('x1', s.x); L.setAttribute('y1', s.y); L.setAttribute('x2', bx + 330); L.setAttribute('y2', by + 120); requestAnimationFrame(place); };
  const btn = cta('NEXT', () => go(i + 1), { ready: true }); sc.appendChild(btn);
  nudge('See how Dadi is different. Then press <b>NEXT</b>.');
  async function go(n) {
    if (n >= NEEDS.length) return done();
    i = n; const N = NEEDS[i]; btn.classList.add('off'); box.classList.remove('in'); ping.classList.remove('in'); line.classList.remove('in');
    whoosh(); await shots[i](); punch(2.5);
    box.querySelector('.ic').src = A(N.ic); box.querySelector('.k').textContent = N.k; box.querySelector('.t').innerHTML = N.t; box.querySelector('.n').textContent = `${i + 1} of 4`;
    const pic = box.querySelector('.pic'); pic.style.display = N.pic ? 'block' : 'none'; if (N.pic) pic.src = A(N.pic);
    box.classList.add('in'); ping.classList.add('in'); line.classList.add('in'); SFX.ui();
    const chip = strip.querySelector(`.need[data-k="${N.k}"]`); chip.classList.add('known');
    btn.classList.remove('off'); btn.setLabel(i === NEEDS.length - 1 ? 'GO TO MY PHONE' : 'NEXT');
  }
  function done() { tracking = false; box.remove(); ping.remove(); line.remove(); btn.remove(); strip.classList.remove('empty'); wFindPhone(); }
  requestAnimationFrame(place); go(0);
}

/* ---------- 3: walk to the gift ---------- */
function wFindPhone() {
  const sc = scene('beDadi'); personaStrip(sc);
  HINTS.beDadi = 'Tap the ground to walk. Your new phone is in the gift box on the cot.';
  follow(); W.inputOn = true;
  giftH ||= hotspot({ pos: SPOTS.gift, r: 1.15, stand: SPOTS.giftStand, height: 1.0, onTap: openGift });
  giftH.setActive(true);
  nudge('Your new phone is in the <b>gift box</b>. <b>Tap the box</b> to walk there.');
  let walked = false; W.onWalk = (p, hs) => { if (walked) return; walked = true; clearPoint(); if (!hs) nudge('Good! Now <b>tap the gift box</b> on the cot.'); };
  /* the shared idle system points the hand at the gift (wherever the camera has moved it on screen) */
  const anchor = h(`<div class="w-anchor"></div>`); sc.appendChild(anchor);
  G.idleHook = () => { if (!giftH.enabled) return null; const s = toStage(SPOTS.gift.clone().add(V(0, .2, 0))); anchor.style.left = (s.x - 70) + 'px'; anchor.style.top = (s.y - 60) + 'px'; return anchor; };
  G.idle = 1;
}
async function openGift() {
  W.inputOn = false; W.onWalk = null; giftH.setActive(false); clearPoint(); nudge(null);
  const D = dadi(), g = gift; const sc = $('#scene');
  whoosh(); await shot(V(3.5, 1.35, -1.7), V(2.65, .95, 1.3), 1.2); punch(3);
  shot(V(3.25, 1.5, -1.15), V(2.7, 1.3, 1.3), 3.2, 'sine.inOut'); /* slow push-in */
  SFX.stamp();
  const ok = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* lid pops and tumbles off, ribbons slip away, sparkles, the phone rises spinning in a burst of light */
  if (ok) {
    gsap.to(g.lid.position, { keyframes: [{ y: 1.0, duration: .35, ease: 'power2.out' }, { x: 1.1, y: -.5, duration: .55, ease: 'power2.in' }] });
    gsap.to(g.lid.rotation, { x: 2.2, z: -1.4, duration: .9 });
    g.ribbons.forEach(r => r && gsap.to(r.scale, { x: .001, y: .001, z: .001, duration: .35, delay: .1 }));
  } else { g.lid.visible = false; g.ribbons.forEach(r => r && (r.visible = false)); }
  burst(SPOTS.gift.clone().add(V(0, .4, 0)));
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); rays.position.copy(SPOTS.gift).add(V(0, 1.2, -.1)); rays.scale.setScalar(.01); W.scene.add(rays);
  const ph = await phoneModel(); ph.position.copy(SPOTS.gift).add(V(0, .3, 0)); ph.scale.setScalar(.01); ph.rotation.y = .25;
  const spin = (dt) => { rays.material.rotation += dt * .6; }; W.tickers.add(spin);
  SFX.good();
  if (ok) {
    await new Promise(r => { gsap.to(ph.scale, { x: 3.2, y: 3.2, z: 3.2, duration: .9, delay: .25, ease: 'back.out(1.8)' }); gsap.to(ph.position, { y: SPOTS.gift.y + 1.05, duration: 1.2, delay: .25, ease: 'power2.out' }); gsap.to(rays.scale, { x: 2.6, y: 2.6, duration: .9, delay: .25, ease: 'power2.out' }); gsap.to(ph.rotation, { y: .25 + Math.PI * 2, duration: 1.6, delay: .25, ease: 'power2.inOut', onComplete: r }); });
  } else { ph.scale.setScalar(3.2); ph.position.y += 1.05; }
  /* (her "let me try" line plays once, on the phone screen) */
  await wait(900);
  /* the phone flies into Dadi's hands → the phone screen (UI) takes over */
  const flash = h(`<div class="w-flash"></div>`); sc.appendChild(flash);
  if (ok) await new Promise(r => { const to = W.camera.position.clone().add(W.camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(.9)); gsap.to(ph.position, { x: to.x, y: to.y, z: to.z, duration: .55, ease: 'power3.in' }); gsap.to(rays.material, { opacity: 0, duration: .5 }); setTimeout(r, 420); });
  W.tickers.delete(spin); W.scene.remove(rays); W.scene.remove(ph);
  wPlay(false);
}
function burst(at) {
  const N = 60, pos = new Float32Array(N * 3), vel = [], cols = new Float32Array(N * 3), pal = [[1, .91, .08], [.13, .83, .93], [1, .65, .14], [1, 1, 1]];
  for (let i = 0; i < N; i++) { pos.set([at.x, at.y, at.z], i * 3); const a = Math.random() * Math.PI * 2, u = Math.random(); vel.push(V(Math.cos(a) * (1 + u * 2), 2 + Math.random() * 3, Math.sin(a) * (1 + u * 2))); cols.set(pal[i % 4], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.PointsMaterial({ size: .12, vertexColors: true, map: radialTex(['rgba(255,255,255,1)', 0, 'rgba(255,255,255,.8)', .4, 'rgba(255,255,255,0)', 1], 32), transparent: true, depthWrite: false });
  const p = new THREE.Points(g, m); W.scene.add(p); let life = 0;
  const tk = dt => { life += dt; const a = g.attributes.position; for (let i = 0; i < N; i++) { vel[i].y -= 6 * dt; a.setXYZ(i, a.getX(i) + vel[i].x * dt, Math.max(.05, a.getY(i) + vel[i].y * dt), a.getZ(i) + vel[i].z * dt); } a.needsUpdate = true; m.opacity = Math.max(0, 1 - life / 1.6); if (life > 1.6) { W.tickers.delete(tk); W.scene.remove(p); } };
  W.tickers.add(tk);
}
let RAYS; function raysTex() { return RAYS ||= canvasTex(256, 256, (x, w) => { x.translate(w / 2, w / 2); for (let i = 0; i < 14; i++) { x.rotate(Math.PI * 2 / 14); const g = x.createLinearGradient(0, 0, 0, -w / 2); g.addColorStop(0, 'rgba(255,240,170,.9)'); g.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-12, -w / 2); x.lineTo(12, -w / 2); x.fill(); } }); }

/* ---------- 4: play as Dadi (the classic phone simulator, in her courtyard) ---------- */
function arenaShot() {
  /* frame: the sun just above the phone (top-right of it), Dadi big on the left */
  const D = dadi().group.position, sunYaw = Math.atan2(SUN_DIR.x, -SUN_DIR.z), sunEl = Math.asin(SUN_DIR.y);
  const yaw = sunYaw - deg(9.5), pitch = sunEl - deg(13), toD = yaw - deg(21), dist = 3.3;
  const cam = V(D.x - Math.sin(toD) * dist, 1.1, D.z + Math.cos(toD) * dist); cam.z = Math.min(cam.z, 5.3); cam.x = Math.max(-6.3, Math.min(6.3, cam.x));
  const f = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  return shot(cam, cam.clone().addScaledVector(f, 10), 1.0);
}
export async function wPlay(retry) {
  setStage(3); const sc = scene('beDadi'); show(true); W.inputOn = false;
  HINTS.beDadi = 'You are Dadi now. Open the Phone app, find yourself and call. When something goes wrong, you get a Discovery Card. Find 3.';
  const D = dadi(); D.stop(); D.group.position.copy(SPOTS.giftStand); D.facing = 1; await D.set('CHR-D_08_phone_far_squint', 1.62);
  whoosh(.04); arenaShot();
  /* clean: Dadi (in the world), her words, and the phone. No overlays. */
  const { phone } = playArena(sc, {
    kind: 'call', target: 'beta', minCards: 3, lpPity: true, goal: 'Call your grandchild (you!)',
    onDone: (ok, m) => {
      if (!S.baseline) S.baseline = m;
      if (ok) { SFX.good(); addPoints(100, 'Dadi made the call'); dadiVoiceFor('success'); D.set('CHR-D_07_phone_call', 1.6); }
      else { dadiVoiceFor('giveup'); D.set('CHR-D_01_fullbody'); }
      const msg = ok ? (S.cards.length >= 3 ? 'She got through! But look at what got in her way.' : 'She got through, but it was hard. Try again and find what made it hard.') : 'Dadi gave up. Each card shows something the phone made hard.';
      const box = h(`<div class="qcard fade-in" style="left:1300px;top:760px;width:520px;font-size:24px;padding:18px 24px;z-index:41">${msg}<div style="margin-top:12px"><button class="chip" id="again">↻ TRY AGAIN AS DADI</button></div></div>`);
      sc.appendChild(box); box.querySelector('#again').onclick = () => wPlay(true);
    },
  });
  $('#scene .panel').classList.add('w-glass');
  coach('wBeDadi', [
    { el: phone.el, t: 'Tap the phone like Dadi', d: 'This is her phone the way <b>she</b> sees it. Try to open the green <b>Phone</b> app.', doIt: true, until: () => phone.metrics.taps > 0, after: 1100 },
    { el: '#scene .cards-grid', t: 'Find 3 Discovery Cards', d: 'Each problem you hit becomes a card, and lights up one of her needs.', last: 'LET’S PLAY' },
  ], null, 1100);
  if (!retry) setTimeout(() => dadiVoiceFor('start'), 500);
  nudge(S.cards.length >= 3 ? 'You have 3 cards. Press <b>START FIXING</b> when ready.' : 'Tap the phone as Dadi. Find <b>3</b> Discovery Cards.');
  const go = cta('START FIXING', () => { if (!S.baseline) S.baseline = { ...phone.metrics, success: false, time: (performance.now() - phone.metrics.t0) / 1000, patience: phone.patience }; phone.destroy(); lanterns(); }, { off: true, offMsg: 'Find 3 Discovery Cards first' });
  sc.appendChild(go);
  /* cards → light up the need they belong to; the sun flares when the glare card is found */
  let seen = S.cards.length;
  const chk = setInterval(() => {
    if (!go.isConnected) return clearInterval(chk);
    while (seen < S.cards.length) { const c = CARDS[S.cards[seen++]]; if (c) { punch(2); shake(.04); /* the freeze-frame card moment itself comes from playArena (Motion.cardMoment) */ if (c.ctx === 'PLACE') sunFlare(); } }
    if (S.cards.length >= 3 && go.classList.contains('off')) { go.setOff(false); toast('✔', 'You found 3 problems!'); }
  }, 300);
}
function react() {
  const s = toStage(dadi().group.position.clone().add(V(0, 1.75, 0)));
  const r = h(`<div class="w-react" style="left:${Math.max(40, s.x - 70)}px;top:${Math.max(250, s.y - 150)}px"><img src="${A('CHR-D_04_puzzled')}" alt=""><b>?</b></div>`);
  $('#scene').appendChild(r); setTimeout(() => r.remove(), 2200);
}
function sunFlare() {
  if (!window.gsap) return; const s = W.sun.scale.x;
  gsap.to(W.sun.scale, { x: s * 2.2, y: s * 2.2, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out' });
  const f = h(`<div class="w-flash sun"></div>`); $('#scene').appendChild(f); setTimeout(() => f.remove(), 900);
}

/* ---------- 5: each Discovery Card rises as a Diwali sky lantern ---------- */
function lanternTex(card) {
  return canvasTex(256, 320, (x, w, hh) => {
    const g = x.createRadialGradient(w / 2, 150, 10, w / 2, 150, 150); g.addColorStop(0, 'rgba(255,220,120,.85)'); g.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, hh);
    const b = x.createLinearGradient(0, 40, 0, 270); b.addColorStop(0, '#ffd56a'); b.addColorStop(1, '#f5803a'); x.fillStyle = b;
    x.beginPath(); x.moveTo(70, 40); x.lineTo(186, 40); x.quadraticCurveTo(222, 160, 196, 268); x.lineTo(60, 268); x.quadraticCurveTo(34, 160, 70, 40); x.fill();
    x.strokeStyle = 'rgba(160,60,20,.5)'; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#fff6c8'; x.beginPath(); x.ellipse(128, 276, 26, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#5B2E85'; x.font = '700 30px Chakra Petch, sans-serif'; x.textAlign = 'center'; x.fillText(card.ctx, 128, 165);
  });
}
/* cartoon iris wipe (closes on a point, then opens on the next screen) */
function iris(close, x = 960, y = 540) {
  return new Promise(res => {
    let el = document.querySelector('#stage > .w-iris'); if (!el) { el = h(`<div class="w-iris"></div>`); $('#stage').appendChild(el); }
    el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
    if (!window.gsap) { if (!close) el.remove(); return res(); }
    gsap.fromTo(el, { '--r': close ? '1400px' : '0px' }, { '--r': close ? '0px' : '1400px', duration: close ? .7 : .8, ease: close ? 'power3.in' : 'power3.out', onComplete: () => { if (!close) el.remove(); res(); } });
  });
}
async function lanterns() {
  const sc = scene('beDadi'); W.inputOn = false; nudge(null);
  const D = dadi(); D.set('CHR-D_01_fullbody');
  const from = D.group.position.clone();
  const ls = S.cards.slice(0, 6).map((id, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lanternTex(CARDS[id]), transparent: true, depthWrite: false })); s.scale.set(.46, .58, 1);
    s.position.copy(from).add(V((i - (Math.min(6, S.cards.length) - 1) / 2) * .62, 1.45, .2)); s.userData = { d: i * .35, v: .75 + Math.random() * .25, ph: Math.random() * 6 }; W.scene.add(s); return s;
  });
  let t = 0; const tk = dt => { t += dt; ls.forEach(s => { const u = s.userData; if (t < u.d) return; s.position.y += u.v * dt; s.position.x += Math.sin(t * 1.4 + u.ph) * dt * .25; }); };
  W.tickers.add(tk); SFX.good(); whoosh(.05, 1.2);
  shot(from.clone().add(V(-.6, 1.3, 3.9)), from.clone().add(V(0, 2.2, -1)), 1.2).then(() => shot(from.clone().add(V(-.3, 1.0, 3.6)), from.clone().add(V(0, 4.6, -1.5)), 3.4, 'sine.inOut'));
  const msg = h(`<div class="w-title low"><div class="big">${S.cards.length} problems found</div><div class="sub">Dadi’s problems are your clues. Now go fix them!</div></div>`); sc.appendChild(msg);
  if (window.gsap) gsap.from(msg.children, { y: 30, opacity: 0, duration: .8, stagger: .2, delay: .6, ease: 'back.out(1.6)' });
  const leave = async () => { if (leave.done) return; leave.done = true; await iris(true); W.tickers.delete(tk); ls.forEach(s => W.scene.remove(s)); show(false); sUnlock(); iris(false); };
  setTimeout(() => { if (!leave.done) { sc.appendChild(cta('SEE MY CARDS', leave, { ready: true })); nudge('Press <b>SEE MY CARDS</b>.'); } }, 2600);
}
