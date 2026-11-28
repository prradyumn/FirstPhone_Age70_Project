/* =========================================================
   World engine (indie branch)
   A small, semi-cartoon three.js diorama behind the 1920×1080 UI stage.
   - cartoon look: toon shading, soft ink outlines, warm sky, sun glow
   - characters are the game's 2D art as paper cut-outs (white border, paper turn, waddle)
   - tap the ground to walk; ONE glowing quest marker says where to go
   - camera follows the player, or plays short "shots" for cut-scenes
   ========================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

const canvas = document.getElementById('world');
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the sun you SEE (sky) is placed for drama; the light that SHADES is placed so faces stay bright (a cartoon cheat) */
export const SUN_DIR = new THREE.Vector3(.38, .41, -.83).normalize();
const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export const W = {
  ok: false, active: false, t: 0, scene: null, camera: null, renderer: null, clock: new THREE.Clock(),
  tickers: new Set(), actors: [], hotspots: [], player: null, inputOn: false,
  walkable: [], colliders: [], solids: [], camBounds: { x0: -3.5, x1: 3.5, z0: -3, z1: 6 },
  rig: { pos: new THREE.Vector3(0, 12, 22), look: new THREE.Vector3(0, 1, 0), follow: false, offset: new THREE.Vector3(0, 9.6, 12.6), lookUp: .6 },
  onWalk: null,
};

/* ---------- materials ---------- */
const GRAD = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MATS = {};
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  return MATS[key] ||= new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...opts });
}
const INK = new THREE.MeshBasicMaterial({ color: 0x4a2a3f, side: THREE.BackSide });
/* soft ink outline: a slightly bigger back-face copy (works well on the rounded, convex shapes we use) */
export function ink(mesh, t = .028) {
  const g = mesh.geometry; g.computeBoundingBox(); const s = new THREE.Vector3(), c = new THREE.Vector3();
  g.boundingBox.getSize(s); g.boundingBox.getCenter(c);
  const o = new THREE.Mesh(g, INK); o.scale.set(1 + 2 * t / Math.max(s.x, .02), 1 + 2 * t / Math.max(s.y, .02), 1 + 2 * t / Math.max(s.z, .02));
  o.position.copy(c).sub(c.clone().multiply(o.scale)); o.raycast = () => { }; mesh.add(o); return mesh;
}
function finish(m, o) { m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; if (o.ink !== false) ink(m, o.ink || .028); (o.parent || W.scene).add(m); return m; }
/* rounded box standing on y (its base), centred on x/z */
export function rbox(w, h, d, color, x = 0, y = 0, z = 0, o = {}) {
  const r = Math.min(o.r ?? .08, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), toon(color, o.mat)); m.position.set(x, y + h / 2, z);
  return finish(m, o);
}
export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 14), toon(color, o.mat)); m.position.set(x, y + h / 2, z); return finish(m, o);
}
export function ball(r, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(o.low ? new THREE.IcosahedronGeometry(r, 1) : new THREE.SphereGeometry(r, 18, 12), toon(color, o.mat)); m.position.set(x, y, z); return finish(m, o);
}

/* ---------- canvas textures ---------- */
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function radialTex(stops, size = 256) {
  return canvasTex(size, size, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i + 1], stops[i]); x.fillStyle = g; x.fillRect(0, 0, w, w); });
}
const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

/* ---------- paper cut-outs from the 2D art ---------- */
const PAPER = {};
export function paperTex(name, border = 6) {
  return PAPER[name] ||= img(`assets/${name}.webp`).then(im => {
    const k = 2, pad = border + 4, W2 = (im.width + pad * 2) * k, H2 = (im.height + pad * 2) * k;
    const sil = document.createElement('canvas'); sil.width = W2; sil.height = H2; const s = sil.getContext('2d');
    s.imageSmoothingQuality = 'high';
    for (let a = 0; a < 360; a += 15) { const r = a * Math.PI / 180; s.drawImage(im, (pad + Math.cos(r) * border) * k, (pad + Math.sin(r) * border) * k, im.width * k, im.height * k); }
    s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fffdf6'; s.fillRect(0, 0, W2, H2);
    const tex = canvasTex(W2, H2, x => {
      x.imageSmoothingQuality = 'high';
      x.globalAlpha = .28; x.filter = 'brightness(0)'; x.drawImage(sil, 2 * k, 3 * k); x.filter = 'none'; x.globalAlpha = 1; /* paper thickness */
      x.drawImage(sil, 0, 0); x.drawImage(im, pad * k, pad * k, im.width * k, im.height * k);
    });
    return { tex, aspect: W2 / H2, padY: pad / (im.height + pad * 2) };
  });
}
const BLOB = radialTex(['rgba(60,30,50,.42)', 0, 'rgba(60,30,50,.22)', .55, 'rgba(60,30,50,0)', 1], 128);
export class Cutout {
  constructor(name, height = 1.55, pos = new THREE.Vector3()) {
    this.h = height; this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.group.add(this.pivot);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    this.mesh.visible = false; this.pivot.add(this.mesh);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.set(height * .55, height * .3, 1); this.group.add(sh); this.shadow = sh;
    this.group.position.copy(pos); W.scene.add(this.group);
    this.t = Math.random() * 9; this.walk = 0; this.facing = 1; this.flip = 1; this.speed = 2.3; this.target = null; this.pop = 1;
    this.ready = this.set(name); W.actors.push(this);
  }
  async set(name, height) {
    const p = await paperTex(name); const H = height || this.h; this.pose = name;
    this.mesh.material.map = p.tex; this.mesh.material.needsUpdate = true;
    this.w = H * p.aspect; this.H = H; this.mesh.position.y = -H * p.padY * .9; this.mesh.visible = true;
  }
  /* pop-up book entrance: unfolds from the ground */
  popUp(d = 0) { this.pop = 0; if (window.gsap && !reduced) gsap.to(this, { pop: 1, duration: .9, delay: d, ease: 'elastic.out(1,.5)' }); else this.pop = 1; }
  walkTo(p, onArrive) { this.target = clampWalk(p.clone()); this.onArrive = onArrive || null; this.stuck = 0; }
  stop() { this.target = null; this.onArrive = null; }
  update(dt) {
    this.t += dt; let moving = false; const p = this.group.position;
    if (this.target) {
      const d = this.target.clone().sub(p); d.y = 0; const L = d.length();
      if (L < .06) { const f = this.onArrive; this.stop(); f && f(); }
      else {
        const before = p.clone(), step = Math.min(L, this.speed * dt); d.multiplyScalar(step / L); p.add(d); collide(p); moving = true;
        const right = new THREE.Vector3().setFromMatrixColumn(W.camera.matrixWorld, 0); const sx = d.dot(right);
        if (Math.abs(sx) > step * .35) this.facing = Math.sign(sx) * (this.artFaces || 1);
        if (p.distanceTo(before) < step * .15) { if ((this.stuck += dt) > .35) { const f = this.onArrive; this.stop(); f && f(); } } else this.stuck = 0;
      }
    }
    this.walk = lerp(this.walk, moving ? 1 : 0, Math.min(1, dt * 8));
    this.flip = lerp(this.flip, this.facing, Math.min(1, dt * 12)); /* paper turn: squashes through zero */
    const ph = this.t * 10.5, idle = 1 - this.walk;
    this.pivot.position.y = Math.abs(Math.sin(ph)) * .07 * this.walk + (this.talking ? Math.abs(Math.sin(this.t * 12)) * .025 : 0); /* a little bob while talking */
    this.pivot.rotation.z = Math.sin(ph) * .065 * this.walk + Math.sin(this.t * 1.3) * .012 * idle;
    if (this.H) this.mesh.scale.set(this.w * (Math.abs(this.flip) < .08 ? .08 * Math.sign(this.flip || 1) : this.flip), this.H * this.pop * (1 + Math.sin(this.t * 2.2) * .012 * idle), 1);
    /* cylindrical billboard: stand up toward the camera */
    this.pivot.rotation.y = Math.atan2(W.camera.position.x - p.x, W.camera.position.z - p.z);
  }
}

/* ---------- walking area ---------- */
function inRect(p, r) { return p.x >= r.x0 && p.x <= r.x1 && p.z >= r.z0 && p.z <= r.z1; }
export function clampWalk(p) {
  if (!W.walkable.length || W.walkable.some(r => inRect(p, r))) return p;
  let best = null, bd = 1e9;
  for (const r of W.walkable) { const q = new THREE.Vector3(Math.min(Math.max(p.x, r.x0), r.x1), 0, Math.min(Math.max(p.z, r.z0), r.z1)); const d = q.distanceToSquared(p); if (d < bd) { bd = d; best = q; } }
  return best;
}
function collide(p) {
  for (const c of W.colliders) {
    if (c.r) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (d < c.r && d > 1e-4) { p.x = c.x + dx / d * c.r; p.z = c.z + dz / d * c.r; } }
    else if (p.x > c.x0 && p.x < c.x1 && p.z > c.z0 && p.z < c.z1) {
      const o = [[p.x - c.x0, 'x', c.x0], [c.x1 - p.x, 'x', c.x1], [p.z - c.z0, 'z', c.z0], [c.z1 - p.z, 'z', c.z1]].sort((a, b) => a[0] - b[0])[0]; p[o[1]] = o[2];
    }
  }
  p.copy(clampWalk(p));
}

/* ---------- quest marker (only one is lit at a time: one "what to do") ---------- */
const PIN = canvasTex(128, 160, (x) => {
  x.fillStyle = '#FEE714'; x.strokeStyle = '#5B2E85'; x.lineWidth = 9; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(64, 150); x.lineTo(18, 62); x.arc(64, 56, 48, Math.PI * .86, Math.PI * .14); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#5B2E85'; x.font = '700 64px Chakra Petch, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 64, 60);
});
/* a trail of glowing steps from the player to the lit quest marker (marches toward it) */
const TRAIL_N = 16; let trail = null;
function trailTick(dt, t) {
  if (!trail) { trail = new THREE.InstancedMesh(new THREE.CircleGeometry(.14, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFEE714, transparent: true, opacity: .9, depthWrite: false }), TRAIL_N); trail.renderOrder = 5; trail.frustumCulled = false; W.scene.add(trail); }
  const h = W.hotspots.find(x => x.enabled), P = W.player;
  if (!h || !P || !W.inputOn) { trail.visible = false; return; }
  const a = P.group.position, b = h.stand, L = Math.hypot(b.x - a.x, b.z - a.z); if (L < 1.1) { trail.visible = false; return; }
  trail.visible = true; const M = new THREE.Matrix4(), n = Math.min(TRAIL_N, Math.max(3, Math.round(L / .45)));
  for (let i = 0; i < TRAIL_N; i++) {
    if (i >= n) { M.makeScale(0, 0, 0); trail.setMatrixAt(i, M); continue; }
    const u = ((i + (t * 1.6) % 1) / n) * (1 - .9 / L) + .5 / L, s = Math.sin(Math.min(1, u) * Math.PI) * .9 + .1;
    M.makeScale(s, 1, s).setPosition(a.x + (b.x - a.x) * u, .035, a.z + (b.z - a.z) * u); trail.setMatrixAt(i, M);
  }
  trail.instanceMatrix.needsUpdate = true;
}
let GLOWDISK;
export function hotspot({ pos, r = .9, stand, onTap, height = 1.9 }) {
  GLOWDISK ||= radialTex(['rgba(255,240,90,.85)', 0, 'rgba(255,236,80,.55)', .3, 'rgba(255,232,70,.18)', .6, 'rgba(255,232,70,0)', 1], 128);
  const g = new THREE.Group(); g.position.copy(pos); W.scene.add(g);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.4, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .9; g.add(hit);
  /* a soft pool of warm light on the ground (not a drawn ring) */
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.8, r * 2.8), new THREE.MeshBasicMaterial({ map: GLOWDISK, transparent: true, opacity: .9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .03 - pos.y; ring.renderOrder = 4; g.add(ring);
  const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: PIN, depthTest: false, transparent: true })); pin.scale.set(.5, .62, 1); pin.renderOrder = 20; g.add(pin);
  const h = { group: g, hit, ring, pin, onTap, stand: stand || pos.clone().setY(0), enabled: false, height };
  h.setActive = on => { h.enabled = on; g.visible = on; }; h.setActive(false);
  h.tick = (dt, t) => { if (!g.visible) return; const k = 1 + Math.sin(t * 4) * .08; ring.scale.set(k, k, 1); ring.material.opacity = .65 + Math.sin(t * 4) * .25; pin.position.y = height + Math.abs(Math.sin(t * 3)) * .22; };
  W.hotspots.push(h); W.tickers.add(h.tick); return h;
}

/* ---------- camera ---------- */
export function shot(pos, look, dur = 1.6, ease = 'power2.inOut') {
  W.rig.follow = false; if (W.flyTween) { W.flyTween.kill(); W.flyTween = null; }
  return new Promise(res => {
    if (!window.gsap || dur === 0 || reduced) { W.rig.pos.copy(pos); W.rig.look.copy(look); return res(); }
    gsap.killTweensOf(W.rig.pos); gsap.killTweensOf(W.rig.look);
    gsap.to(W.rig.pos, { x: pos.x, y: pos.y, z: pos.z, duration: dur, ease });
    gsap.to(W.rig.look, { x: look.x, y: look.y, z: look.z, duration: dur, ease, onComplete: res });
  });
}
/* cinematic: glide the camera along a smooth curve (and its aim along another) */
export function fly(posPts, lookPts, dur = 5, ease = 'power1.inOut') {
  W.rig.follow = false; if (W.flyTween) W.flyTween.kill();
  const pc = new THREE.CatmullRomCurve3(posPts, false, 'centripetal'), lc = new THREE.CatmullRomCurve3(lookPts, false, 'centripetal'), o = { u: 0 };
  return new Promise(res => {
    if (!window.gsap || reduced) { W.rig.pos.copy(posPts.at(-1)); W.rig.look.copy(lookPts.at(-1)); return res(); }
    W.flyTween = gsap.to(o, { u: 1, duration: dur, ease, onUpdate: () => { pc.getPointAt(o.u, W.rig.pos); lc.getPointAt(o.u, W.rig.look); }, onComplete: () => { W.flyTween = null; res(); } });
  });
}
/* juice: a quick zoom punch, a small shake, a soft whoosh */
export function punch(k = 4) { if (!window.gsap || reduced) return; const f = W.camera.fov; gsap.killTweensOf(W.camera); gsap.to(W.camera, { fov: f - k, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out', onUpdate: () => W.camera.updateProjectionMatrix(), onComplete: () => { W.camera.fov = W.baseFov; W.camera.updateProjectionMatrix(); } }); }
export function shake(a = .06) { if (!reduced) W.shakeAmt = a; }
export function whoosh(vol = .05, dur = .55) {
  if (typeof ac !== 'function' || (typeof S !== 'undefined' && S.muted)) return; const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(1800, t + dur * .45); f.frequency.exponentialRampToValueAtTime(420, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dur);
}
export function follow() { if (window.gsap) { gsap.killTweensOf(W.rig.pos); gsap.killTweensOf(W.rig.look); } W.rig.follow = true; }
function updateCam(dt) {
  const R = W.rig;
  if (R.follow && W.player) {
    const p = W.player.group.position, b = W.camBounds;
    /* calm framing: halfway between the player and the middle of the courtyard, so the whole yard stays in view */
    const look = new THREE.Vector3(Math.min(Math.max(p.x * .45, b.x0), b.x1), R.lookUp, Math.min(Math.max(p.z * .45 + .3, b.z0), b.z1));
    const k = 1 - Math.exp(-dt * 2.6); R.look.lerp(look, k); R.pos.lerp(look.clone().add(R.offset), k);
  }
  W.camera.position.copy(R.pos); keepOutOfSolids(W.camera.position);
  if (W.shakeAmt > .002) { W.camera.position.x += (Math.random() - .5) * W.shakeAmt; W.camera.position.y += (Math.random() - .5) * W.shakeAmt; W.shakeAmt *= Math.pow(.02, dt); }
  W.camera.lookAt(R.look);
}
/* the camera may never sit inside a wall or the house (it would fill the screen with outline colour) */
function keepOutOfSolids(c, m = .35) {
  for (const b of W.solids) {
    if (c.y > b.y1 + m || c.x < b.x0 - m || c.x > b.x1 + m || c.z < b.z0 - m || c.z > b.z1 + m) continue;
    const o = [[c.x - (b.x0 - m), 'x', b.x0 - m], [(b.x1 + m) - c.x, 'x', b.x1 + m], [c.z - (b.z0 - m), 'z', b.z0 - m], [(b.z1 + m) - c.z, 'z', b.z1 + m], [(b.y1 + m) - c.y, 'y', b.y1 + m]].sort((a, q) => a[0] - q[0])[0];
    c[o[1]] = o[2];
  }
}
/* a world point → 1920×1080 stage coordinates (to pin HTML callouts on 3D things) */
export function toStage(v) {
  W.camera.updateMatrixWorld(); const p = v.clone().project(W.camera); const r = canvas.getBoundingClientRect();
  const st = document.getElementById('stage').getBoundingClientRect(), k = st.width / 1920;
  return { x: ((p.x + 1) / 2 * r.width + r.left - st.left) / k, y: ((1 - p.y) / 2 * r.height + r.top - st.top) / k, behind: p.z > 1 };
}

/* ---------- sky, sun, clouds, light ---------- */
function sky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#2fa8e0') }, mid: { value: new THREE.Color('#8fd8f0') }, bot: { value: new THREE.Color('#fff0c8') }, sun: { value: SUN_DIR } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top, mid, bot, sun; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = mix(bot, mid, smoothstep(-.02, .2, h)); c = mix(c, top, smoothstep(.2, .8, h));
        float s = max(dot(d, normalize(sun)), 0.); c += vec3(1., .86, .55) * pow(s, 14.) * .45;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), m); W.sky.renderOrder = -10; W.scene.add(W.sky);
  W.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(['rgba(255,255,246,1)', 0, 'rgba(255,250,215,1)', .13, 'rgba(255,226,150,.55)', .22, 'rgba(255,210,120,.16)', .5, 'rgba(255,200,110,0)', 1]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  W.sun.scale.setScalar(150); W.scene.add(W.sun);
  /* puffy cartoon clouds that drift */
  const cm = toon('#ffffff', { fog: false }); W.clouds = new THREE.Group(); W.scene.add(W.clouds);
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group(), a = i / 9 * Math.PI * 2 + .3, R = 150 + (i % 3) * 30;
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), cm); const r = 5 + Math.random() * 5; s.scale.set(r, r * .62, r); s.position.set((j - 2) * 6 + Math.random() * 3, Math.random() * 2.5, Math.random() * 4); c.add(s); }
    c.position.set(Math.cos(a) * R, 34 + (i % 4) * 7, Math.sin(a) * R); c.lookAt(0, c.position.y, 0); W.clouds.add(c);
  }
}
function lights() {
  W.scene.add(new THREE.HemisphereLight(0xfff3da, 0xa27b56, 1.7));
  const L = new THREE.DirectionalLight(0xfff0d2, 2.4); L.position.set(8, 15, 10); L.castShadow = true;
  L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 60 });
  L.shadow.bias = -.0004; L.shadow.normalBias = .03; W.scene.add(L, L.target); W.light = L;
}

/* ---------- GLB props (made in Blender), shaded to match ---------- */
const loader = new GLTFLoader(); const GLB = {};
export function glb(name) {
  return GLB[name] ||= loader.loadAsync(`world/models/${name}.glb`).then(g => {
    g.scene.traverse(o => {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
      const s = o.material; o.material = new THREE.MeshToonMaterial({ color: s.color, map: s.map, gradientMap: GRAD, emissive: s.emissive, emissiveMap: s.emissiveMap, emissiveIntensity: s.emissiveIntensity, transparent: s.transparent, opacity: s.opacity });
    });
    return g;
  });
}
export async function prop(file, node, { pos, scale = 1, rotY = 0, inkT = 0 } = {}) {
  const g = await glb(file); const src = g.scene.getObjectByName(node); if (!src) return null;
  const o = src.clone(true); o.position.set(0, 0, 0); const wrap = new THREE.Group(); wrap.add(o);
  if (pos) wrap.position.copy(pos); wrap.scale.setScalar(scale); wrap.rotation.y = rotY;
  if (inkT) { const ms = []; o.traverse(m => m.isMesh && ms.push(m)); ms.forEach(m => ink(m, inkT / scale)); }
  W.scene.add(wrap); return wrap;
}

/* ---------- tap feedback ---------- */
let tapFx;
function tapMark(p) {
  if (!tapFx) { tapFx = new THREE.Mesh(new THREE.RingGeometry(.18, .26, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); tapFx.rotation.x = -Math.PI / 2; W.scene.add(tapFx); }
  tapFx.position.set(p.x, .04, p.z); tapFx.material.opacity = 1; tapFx.scale.setScalar(1); tapFx.visible = true;
  if (window.gsap) { gsap.killTweensOf(tapFx.scale); gsap.killTweensOf(tapFx.material); gsap.to(tapFx.scale, { x: 2.4, y: 2.4, duration: .5, ease: 'power2.out' }); gsap.to(tapFx.material, { opacity: 0, duration: .5, onComplete: () => tapFx.visible = false }); }
}
function input() {
  const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 14 || !W.inputOn || !W.player) return; if (typeof ac === 'function') ac();
    const r = canvas.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v, W.camera);
    const live = W.hotspots.filter(h => h.enabled); const hit = ray.intersectObjects(live.map(h => h.hit), false)[0];
    if (hit) { const h = live.find(x => x.hit === hit.object); tapMark(h.stand); W.player.walkTo(h.stand, () => h.enabled && h.onTap(h)); W.onWalk && W.onWalk(h.stand, h); return; }
    const pt = new THREE.Vector3(); if (ray.ray.intersectPlane(GROUND, pt)) { const q = clampWalk(pt); tapMark(q); W.player.walkTo(q); W.onWalk && W.onWalk(q, null); }
  });
}
/* birdsong: tiny synthesized chirps now and then (no audio files) */
function birds() {
  let next = 3;
  W.tickers.add((dt) => {
    if ((next -= dt) > 0) return; next = 5 + Math.random() * 7;
    if (typeof tone !== 'function' || (typeof S !== 'undefined' && S.muted)) return;
    if (typeof VO_AUDIO !== 'undefined' && VO_AUDIO && !VO_AUDIO.paused && !VO_AUDIO.ended) return; /* duck: no birds over a voice line */
    const f = 2400 + Math.random() * 900, n = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) { tone(f + i * 260, .05, 'sine', .022, i * .085); tone(f + i * 260 + 500, .04, 'sine', .015, i * .085 + .03); }
  });
}

/* ---------- lifecycle ---------- */
function resize() {
  if (!W.renderer) return; const w = innerWidth, h = innerHeight; W.renderer.setSize(w, h, false);
  W.camera.aspect = w / h; W.camera.fov = W.baseFov = w / h < 1.5 ? Math.min(60, 36 * 1.5 / (w / h)) : 36; W.camera.updateProjectionMatrix();
}
function loop() {
  const dt = Math.min(W.clock.getDelta(), .05); if (!W.active) return; W.t += dt;
  W.tickers.forEach(f => f(dt, W.t)); W.actors.forEach(a => a.update(dt)); updateCam(dt);
  W.sky.position.copy(W.camera.position); W.sun.position.copy(W.camera.position).addScaledVector(SUN_DIR, 420);
  W.clouds.rotation.y += dt * .004;
  W.renderer.render(W.scene, W.camera);
}
export function init() {
  try { W.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  const R = W.renderer; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputColorSpace = THREE.SRGBColorSpace;
  W.scene = new THREE.Scene(); W.scene.fog = new THREE.Fog(0xf6e6c2, 50, 190);
  W.camera = new THREE.PerspectiveCamera(36, 16 / 9, .1, 1200);
  sky(); lights(); resize(); addEventListener('resize', resize); input(); birds(); W.tickers.add(trailTick);
  R.setAnimationLoop(loop); W.ok = true; return true;
}
export function show(on = true) { W.active = on; document.body.classList.toggle('world', on); if (on) W.clock.getDelta(); }
