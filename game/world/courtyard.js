/* =========================================================
   Level: Dadi's courtyard (village hub, part 1)
   Kept deliberately calm: one house, one tree, one cot, a few
   things that each say something about Dadi (glasses on the shelf,
   Hindi calendar, strong sun). Everything else is quiet scenery.
   x = right, z = toward the camera, y = up. Metres.
   ========================================================= */
import { THREE, W, toon, ink, rbox, cyl, ball, canvasTex, radialTex, prop, SUN_DIR } from './engine.js';

const C = { plaster: '#f1bf7f', plasterHi: '#f8d6a2', plinth: '#c96a43', wall: '#e8aa69', cap: '#f7d39f', floor: '#efc896', lane: '#e2b47b', grass: '#a6d36a', grass2: '#8fc35a', purple: '#5B2E85', teal: '#20C4DD', leaf: '#5fae46', leaf2: '#78c257', trunk: '#8a5a3a', roof: '#b9553a', mustard: '#f4c935', mustard2: '#e3b322' };

export const SPOTS = {
  start: new THREE.Vector3(.9, 0, -2.6),
  gift: new THREE.Vector3(2.8, .52, .8), giftStand: new THREE.Vector3(2.55, 0, 2.05),
  shelf: new THREE.Vector3(-3.6, 1.45, -5.5), calendar: new THREE.Vector3(2.95, 1.75, -5.52),
};

function ground() {
  const g = new THREE.Mesh(new THREE.CircleGeometry(260, 48), toon(C.grass)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; W.scene.add(g);
  /* courtyard floor: smooth plastered mud, rounded corners */
  const s = new THREE.Shape(), x0 = -7, x1 = 7, z0 = -5.7, z1 = 5.9, r = .8;
  s.moveTo(x0 + r, z0); s.lineTo(x1 - r, z0); s.quadraticCurveTo(x1, z0, x1, z0 + r); s.lineTo(x1, z1 - r); s.quadraticCurveTo(x1, z1, x1 - r, z1); s.lineTo(x0 + r, z1); s.quadraticCurveTo(x0, z1, x0, z1 - r); s.lineTo(x0, z0 + r); s.quadraticCurveTo(x0, z0, x0 + r, z0);
  const f = new THREE.Mesh(new THREE.ShapeGeometry(s), toon(C.floor)); f.rotation.x = Math.PI / 2; f.position.y = .012; f.receiveShadow = true; f.scale.z = -1; W.scene.add(f);
  /* lane out of the gate, then the mustard fields */
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 60), toon(C.lane)); lane.rotation.x = -Math.PI / 2; lane.position.set(0, .01, 35.5); lane.receiveShadow = true; W.scene.add(lane);
  const rowG = new THREE.BoxGeometry(1, .42, .55), rowsL = [], mats = [toon(C.mustard), toon(C.mustard2)];
  [mats[0], mats[1]].forEach((m, k) => {
    const inst = new THREE.InstancedMesh(rowG, m, 60); let n = 0; const M = new THREE.Matrix4();
    for (let i = 0; i < 30; i++) for (const side of [-1, 1]) { if ((i + (side > 0 ? 1 : 0)) % 2 !== k) continue; const z = 9 + i * 1.3, w = 26; M.makeScale(w, 1, 1).setPosition(side * (2.4 + w / 2), .21, z); inst.setMatrixAt(n++, M); }
    inst.count = n; inst.castShadow = inst.receiveShadow = true; W.scene.add(inst); rowsL.push(inst);
  });
  /* rangoli for Diwali in front of the door */
  const rg = canvasTex(512, 512, (x, w) => {
    const c = w / 2, cols = ['#e8455a', '#f5a524', '#FEE714', '#21b24c', '#22D3EE', '#5B2E85'];
    for (let ring = 5; ring >= 0; ring--) { const R = 40 + ring * 38, n = 8 + ring * 4; x.fillStyle = cols[ring % cols.length];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.beginPath(); x.ellipse(c + Math.cos(a) * R * .72, c + Math.sin(a) * R * .72, R * .26, R * .12, a, 0, Math.PI * 2); x.fill(); } }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(c, c, 34, 0, Math.PI * 2); x.fill(); x.fillStyle = '#f5a524'; x.beginPath(); x.arc(c, c, 20, 0, Math.PI * 2); x.fill();
  });
  const rm = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), new THREE.MeshToonMaterial({ map: rg, transparent: true, alphaTest: .05 })); rm.rotation.x = -Math.PI / 2; rm.position.set(0, .02, -3.9); rm.receiveShadow = true; W.scene.add(rm);
}

function house() {
  rbox(12.6, .5, 4.8, C.plinth, 0, 0, -7.7, { r: .06 });
  rbox(12, 3.3, 4.2, C.plaster, 0, .45, -7.8, { r: .12 });
  rbox(12.3, .42, 4.5, C.plasterHi, 0, 3.72, -7.8, { r: .1 });
  for (let i = -5; i <= 5; i += 2.5) rbox(.7, .35, .5, C.plasterHi, i, 4.1, -5.75, { r: .1 });
  const aw = rbox(7.4, .14, 1.25, C.roof, 0, 2.85, -5.2, { r: .04 }); aw.rotation.x = .16;
  for (const x of [-3.4, 3.4]) cyl(.09, .11, 2.85, '#9b6a44', x, .45, -4.7);
  rbox(6.6, .2, 1.3, '#d98c5c', 0, .45, -5.05, { r: .05 }); /* veranda step */
  /* door (SKAI purple, teal frame) with a marigold toran */
  rbox(1.8, 2.6, .14, C.teal, 0, .6, -5.62, { r: .05 });
  rbox(1.4, 2.32, .14, C.purple, 0, .62, -5.55, { r: .05 });
  ball(.06, '#FEE714', .5, 1.75, -5.46, { ink: false });
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = -1.05 + t * 2.1, y = 3.05 - Math.sin(t * Math.PI) * .32; ball(.085, i % 2 ? '#f5a524' : '#FEE714', x, y, -5.5, { ink: false, cast: false }); if (i % 3 === 1) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.07, .26, 4), toon(C.leaf)); lf.position.set(x, y - .2, -5.48); lf.rotation.z = Math.PI; W.scene.add(lf); } }
  /* window + the shelf with Dadi's reading glasses (EYES) */
  rbox(1.5, 1.15, .14, C.teal, -3.6, 1.62, -5.62, { r: .04 }); rbox(1.2, .9, .1, '#3d2a4f', -3.6, 1.74, -5.56, { r: .03, ink: false });
  rbox(1.5, .08, .45, '#a8714a', -3.6, 1.2, -5.45, { r: .02 }); for (const x of [-4.15, -3.05]) rbox(.08, .25, .3, '#7a4a30', x, .95, -5.5, { r: .02, ink: false });
  cyl(.07, .09, .2, '#d9a43a', -3.05, 1.28, -5.4, { ink: .01 }); /* a small brass lota next to the glasses */
  /* calendar in Hindi (LANGUAGE) */
  const cal = canvasTex(360, 480, (x, w, h) => {
    x.fillStyle = '#fff8ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8455a'; x.fillRect(0, 0, w, 92);
    x.fillStyle = '#fff'; x.font = '700 50px "Noto Sans Devanagari", sans-serif'; x.textAlign = 'center'; x.fillText('दीपावली', w / 2, 64);
    const g = x.createRadialGradient(w / 2, 175, 6, w / 2, 175, 70); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 95, w, 160);
    x.fillStyle = '#c96a43'; x.beginPath(); x.ellipse(w / 2, 205, 60, 22, 0, 0, Math.PI); x.fill(); x.fillStyle = '#f5a524'; x.beginPath(); x.ellipse(w / 2, 168, 14, 30, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#5B2E85'; x.font = '700 40px "Noto Sans Devanagari", sans-serif'; x.fillText('नवंबर', w / 2, 278);
    x.font = '600 26px Inter, sans-serif'; for (let i = 0; i < 30; i++) { x.fillStyle = i === 19 ? '#e8455a' : '#5B2E85'; x.fillText(String(i + 1), 46 + (i % 7) * 45, 322 + Math.floor(i / 7) * 36); }
  });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.04), new THREE.MeshToonMaterial({ map: cal })); cm.position.set(2.95, 1.75, -5.53); W.scene.add(cm);
  ball(.03, '#555', 2.95, 2.3, -5.52, { ink: false });
  /* a second, lower room on the right */
  rbox(3.6, 2.6, 3.4, '#eab676', 8.6, .3, -8.2, { r: .1 }); rbox(3.8, .3, 3.6, C.plasterHi, 8.6, 2.9, -8.2, { r: .08 });
}

function walls() {
  const seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) > .1;
    rbox(along ? L : .42, 1.25, along ? .42 : L, C.wall, (x0 + x1) / 2, 0, (z0 + z1) / 2, { r: .12 });
    rbox(along ? L + .1 : .55, .14, along ? .55 : L + .1, C.cap, (x0 + x1) / 2, 1.25, (z0 + z1) / 2, { r: .06, ink: .018 }); };
  seg(-7.2, -5.7, -7.2, 6.1); seg(7.2, -5.7, 7.2, 6.1); seg(-7.2, 6.1, -1.55, 6.1); seg(1.55, 6.1, 7.2, 6.1);
  for (const x of [-1.55, 1.55]) { rbox(.62, 1.9, .62, C.teal, x, 0, 6.1, { r: .1 }); ball(.3, '#FEE714', x, 2.12, 6.1); }
}

function tree(x, z, s = 1, sway = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); W.scene.add(g);
  cyl(.2, .32, 2.7, C.trunk, 0, 0, 0, { parent: g });
  const crown = new THREE.Group(); crown.position.y = 2.7; g.add(crown);
  [[0, .6, 0, 1.5], [-1, .3, .3, 1.05], [1, .35, -.2, 1.1], [.2, 1.3, .1, 1.05], [-.2, .2, 1, .9]].forEach(([a, b, c, r], i) => ball(r, i % 2 ? C.leaf : C.leaf2, a, b, c, { parent: crown, low: true, ink: .035 }));
  if (sway) W.tickers.add((dt, t) => { crown.rotation.z = Math.sin(t * .9 + x) * .025; crown.rotation.x = Math.sin(t * .7 + z) * .018; });
  return g;
}

function scenery() {
  for (const [x, z, s] of [[-14, -16, 1.4], [-8, -19, 1.1], [3, -20, 1.3], [12, -15, 1.2], [18, -6, 1.1], [-18, -4, 1.2], [-15, 10, 1.1], [15, 12, 1.3], [-24, -22, 1.6], [24, -24, 1.5]]) tree(x, z, s, false);
  const hill = (x, z, sx, sy, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), toon(col)); m.scale.set(sx, sy, sx * .7); m.position.set(x, -sy * .25, z); W.scene.add(m); };
  hill(-60, -90, 48, 16, '#9cc68a'); hill(20, -110, 60, 22, '#8fbc8f'); hill(85, -70, 40, 14, '#a3cd8c'); hill(-110, -40, 45, 15, '#a3cd8c'); hill(110, 20, 50, 15, '#9cc68a');
  /* far village huts so the world feels bigger than the play space */
  for (const [x, z, r] of [[-22, -14, .4], [-28, -9, 1.2], [21, -18, -.5], [27, -10, .9]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; W.scene.add(g); rbox(3.4, 2.2, 3, '#eab676', 0, 0, 0, { parent: g, r: .1 }); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.5, 4), toon('#c9a15a')); roof.position.y = 2.95; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof); ink(roof, .04); }
}

function life() {
  /* chulha under a little thatched shelter, with smoke */
  const sx = -5.6, sz = -4.1;
  for (const [dx, dz] of [[-1, -.8], [1, -.8], [-1, .8], [1, .8]]) cyl(.07, .08, 2.1, '#9b6a44', sx + dx, 0, sz + dz);
  const th = new THREE.Mesh(new THREE.ConeGeometry(1.85, .9, 4), toon('#d2aa5e')); th.position.set(sx, 2.5, sz); th.rotation.y = Math.PI / 4; th.castShadow = true; W.scene.add(th); ink(th, .04);
  rbox(1.1, .45, .7, '#a85a3a', sx, 0, sz, { r: .1 }); ball(.3, '#3b3b44', sx, .62, sz);
  const smokeT = radialTex(['rgba(255,255,255,.75)', 0, 'rgba(255,255,255,0)', 1], 64);
  const puffs = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false })); s.userData.p = i / 7; W.scene.add(s); return s; });
  W.tickers.add(dt => puffs.forEach(s => { s.userData.p = (s.userData.p + dt * .12) % 1; const p = s.userData.p; s.position.set(sx + Math.sin(p * 6) * .2 + p * .6, .9 + p * 3.2, sz); s.scale.setScalar(.35 + p * 1.1); s.material.opacity = (1 - p) * .55; }));
  /* tulsi planter */
  rbox(1, .55, 1, '#f3e7d3', -1.3, 0, -2.6, { r: .06 }); rbox(.78, .5, .78, '#f3e7d3', -1.3, .55, -2.6, { r: .06 }); rbox(.8, .1, .8, '#e8455a', -1.3, .5, -2.6, { r: .03, ink: false });
  [[0, 0, .3], [.17, .1, .2], [-.15, .12, .22]].forEach(([a, b, r]) => ball(r, C.leaf, -1.3 + a, 1.25 + b, -2.6 + b, { low: true }));
  /* hand pump */
  rbox(1.2, .18, 1.2, '#b9b2a6', 5.6, 0, 2.7, { r: .05 }); cyl(.14, .16, 1.25, '#2f7d8f', 5.6, .18, 2.7); const hdl = rbox(.85, .08, .1, '#2f7d8f', 5.95, 1.32, 2.7, { r: .03 }); hdl.rotation.z = .3;
  /* sunbeams + dust motes (the strong sun is part of Dadi's PLACE) */
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform float t; varying vec2 vU; void main(){ float e = sin(vU.x * 3.14159); float a = e * e * smoothstep(0., .9, vU.y) * (.10 + .03 * sin(t * .8 + vU.x * 6.)); gl_FragColor = vec4(1., .93, .72, a); }' });
  const beams = new THREE.Group(); W.scene.add(beams);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4 + i * .5, 16), beamM); b.position.set(-2 + i * 2.6, 6.5, -1 + i * .8); beams.add(b); }
  beams.children.forEach(b => b.rotation.z = -.45); /* lean toward the sun (upper right) */
  const N = 90, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 12; pos[i * 3 + 1] = Math.random() * 4; pos[i * 3 + 2] = (Math.random() - .5) * 10; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .07, map: radialTex(['rgba(255,250,220,1)', 0, 'rgba(255,240,200,0)', 1], 32), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); W.scene.add(dust);
  W.tickers.add((dt, t) => { beamM.uniforms.t.value = t; const a = dg.attributes.position; for (let i = 0; i < N; i++) { let y = a.getY(i) + dt * .08; if (y > 4) y = 0; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * dt * .05); } a.needsUpdate = true; });
  /* two butterflies */
  for (let k = 0; k < 2; k++) {
    const b = new THREE.Group(), wm = new THREE.MeshBasicMaterial({ color: k ? '#f5a524' : '#22D3EE', side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(.09, 10), wm), wr = wl.clone(); wl.position.x = -.08; wr.position.x = .08; b.add(wl, wr); W.scene.add(b);
    W.tickers.add((dt, t) => { const a = t * .5 + k * 3; b.position.set(-1.3 + Math.cos(a) * (1.4 + k), 1.2 + Math.sin(t * 1.7 + k) * .35, -2.4 + Math.sin(a * 1.3) * 1.2); const f = Math.sin(t * 22 + k) * 1.1; wl.rotation.y = f; wr.rotation.y = -f; b.rotation.y = -a; });
  }
}

export async function buildCourtyard() {
  ground(); house(); walls(); scenery(); life();
  tree(-5.4, 1.9, 1.1);
  /* Blender props */
  const [cot, glasses] = await Promise.all([
    prop('3D-09_props', 'PR_Charpai', { pos: new THREE.Vector3(2.8, 0, .8), rotY: .25, scale: 1.05, inkT: .02 }),
    prop('3D-09_props', 'PR_ReadingGlasses', { pos: new THREE.Vector3(-3.7, 1.28, -5.38), scale: 3.2 }),
    prop('3D-09_props', 'PR_Basket', { pos: new THREE.Vector3(4.05, 0, 1.7), scale: 1.1, inkT: .02 }),
    ...[[5.3, -4.6], [5.85, -4.45], [6.35, -4.7]].map(([x, z]) => prop('3D-09_props', 'PR_Matka', { pos: new THREE.Vector3(x, 0, z), scale: 1.15, inkT: .02 })),
    ...[-5, -3, 3, 5].map(x => prop('3D-09_props', 'PR_Diya', { pos: new THREE.Vector3(x, 1.39, 6.1), scale: 1.6 })),
  ]);
  /* a sparkle on the glasses so the eye finds them */
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(['rgba(255,255,255,1)', 0, 'rgba(255,255,240,.4)', .2, 'rgba(255,255,255,0)', 1], 64), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glint.position.set(-3.55, 1.36, -5.22); W.scene.add(glint); W.tickers.add((dt, t) => glint.scale.setScalar(.12 + Math.max(0, Math.sin(t * 2.2)) * .28));
  /* where Dadi can walk: the courtyard and a bit of the lane (restricted open world) */
  /* solid blocks the camera must stay out of: walls, gate pillars, house, side room */
  W.solids = [{ x0: -7.45, x1: -6.95, z0: -5.7, z1: 6.35, y1: 1.45 }, { x0: 6.95, x1: 7.45, z0: -5.7, z1: 6.35, y1: 1.45 },
    { x0: -7.45, x1: -1.25, z0: 5.85, z1: 6.35, y1: 1.45 }, { x0: 1.25, x1: 7.45, z0: 5.85, z1: 6.35, y1: 1.45 },
    { x0: -1.9, x1: -1.2, z0: 5.75, z1: 6.45, y1: 2.45 }, { x0: 1.2, x1: 1.9, z0: 5.75, z1: 6.45, y1: 2.45 },
    { x0: -6.3, x1: 6.3, z0: -10.2, z1: -5.5, y1: 4.2 }, { x0: 6.7, x1: 10.5, z0: -10, z1: -6.4, y1: 3.2 }];
  W.walkable = [{ x0: -6.6, x1: 6.6, z0: -4.75, z1: 5.5 }, { x0: -1.05, x1: 1.05, z0: 5.4, z1: 9.5 }];
  W.colliders = [{ x: -5.4, z: 1.9, r: .55 }, { x: -1.3, z: -2.6, r: .75 }, { x0: 1.75, x1: 3.85, z0: .2, z1: 1.45 }, { x: 5.6, z: 2.7, r: .7 }, { x: 5.85, z: -4.5, r: .9 }, { x: -5.6, z: -4.1, r: 1.25 }, { x: 4.05, z: 1.7, r: .4 }];
  return { cot, glasses };
}

/* the Diwali parcel on the cot; opens into tissue puffs and the phone */
export async function giftOnCot() {
  const parts = await Promise.all(['GF_Closed_Box', 'GF_Closed_Lid', 'GF_Closed_Ribbon_BoxX', 'GF_Closed_Ribbon_BoxY'].map(n => prop('3D-02_gift', n, { scale: 1.6, inkT: .015 })));
  const g = new THREE.Group(); g.position.copy(SPOTS.gift); g.rotation.y = .25; W.scene.add(g);
  parts.forEach((p, i) => { if (!p) return; const o = p.children[0]; o.position.set(0, i === 1 ? .18 : i === 0 ? .1 : .08, 0); g.add(p); p.position.set(0, 0, 0); });
  return { group: g, box: parts[0], lid: parts[1], ribbons: [parts[2], parts[3]] };
}
export async function phoneModel() {
  const p = await prop('3D-01_phone', '3D-01_Phone_Root', { scale: 3.2 });
  p.children[0].rotation.x = Math.PI / 2; /* glTF: screen faces +Y → turn it to face +Z */
  p.traverse(o => { if (o.isMesh && o.name === 'PH_Screen') { o.material = new THREE.MeshBasicMaterial({ color: '#7fdcf0' }); } });
  return p;
}
