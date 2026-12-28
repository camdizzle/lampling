/** ?view=turn|poses|win|foes|kills|far|far2|spin (live turntable)  &dawn=1 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createActors } from '../src/actors';
import { createHero } from '../src/actors-hero';
import { createCreatures } from '../src/actors-creatures';
import { U } from '../src/art';
import { create, step, type State } from '../src/sim';

const Q = new URLSearchParams(location.search), view = Q.get('view') ?? 'spin', dawn = +(Q.get('dawn') ?? 0);
U.uDawn.value = dawn;
const R = new THREE.WebGLRenderer({ antialias: true }); R.setSize(innerWidth, innerHeight); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.body.append(R.domElement);
const S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture; S.environmentIntensity = dawn ? 0.55 : 0.3;
{ const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, 256); (dawn ? ['#8fd0e0', '#ffe2b0', '#ffc08a'] : ['#17203f', '#4a2f63', '#b0566a']).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; S.background = t; }
const key = new THREE.DirectionalLight(0xffe0c0, dawn ? 2.6 : 1.5); key.position.set(-6, 10, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9 }); key.shadow.normalBias = 0.03; S.add(key);
const back = new THREE.DirectionalLight(0xff9a6a, 1.6); back.position.set(4, 3, -9); S.add(back, new THREE.HemisphereLight(0x8fa8ff, 0x4a2f50, dawn ? 1 : 0.6));
const cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 100);
const frame = (x: number, y: number, h: number) => { const d = h / 2 / Math.tan(16 * Math.PI / 180); cam.position.set(x, y + d * 0.1, d); cam.lookAt(x, y, 0); };
const floor = (y: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 5), new THREE.MeshStandardMaterial({ color: dawn ? 0x7fbf7a : 0x3c4a66, roughness: 0.9 })); m.position.y = y - 0.5; m.receiveShadow = true; S.add(m); return m; };
type H = ReturnType<typeof createHero>;
/** Drive one hero through n frames of a faked state. */
const run = (h: H, n: number, set: (s: State, k: number) => void, vel = 0) => { const s = create(); for (let i = 0; i <= n; i++) { set(s, i); h.update(s, { dt: 1 / 60, time: i / 60, hx: vel * (i - n) / 60, hy: s.y, dawn, day: 1 }); } return s; };
const put = (x: number, y: number, set: (s: State, k: number) => void, n = 60, vel = 0, turn = 0) => { const h = createHero(), g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.y = turn; g.add(h.group); S.add(g); run(h, n, set, vel); return h; };
const only = <T extends { group: THREE.Group }>(c: T, i: number, x: number, y: number, turn = 0) => { c.group.children.forEach((o, j) => { if (j !== i) o.visible = false; }); const g = new THREE.Group(); g.add(c.group); g.position.set(x, y, 0); g.rotation.y = turn; S.add(g); return c; };
const foe = (i: number, x: number, y: number, frames: number, kill = 0, turn = 0) => {
  const c = createCreatures(), s = create(), e = s.enemies[i], at = { ...e }; e.x = 0; e.y = 0; let t = 0; only(c, i, x, y, turn);
  for (let k = 0; k < frames; k++) { t += 1 / 60; if (kill && k === 5) { s.dashT = kill === 2 ? 0.1 : 0; e.alive = false; c.onEvent({ type: 'stomp', x: 0, y: 0, i }); } if (!kill) { e.x += e.vx * 1.7 / 60; if (k === frames - 1) c.group.position.x = -e.x; } c.update(s, { dt: 1 / 60, time: t + x, hx: e.x, hy: 0, dawn, day: 1 }); }
  void at; c.group.children.forEach((o, j) => { if (j !== i) o.visible = false; }); return c;
};
const RUN = (dir = 1) => (s: State) => { s.vx = 8 * dir; s.face = dir; };
let live: ((t: number) => void) | null = null;
if (view === 'turn') { floor(0); frame(0, 0.62, 1.75); [0, 0.9, 2.2, 3.6].forEach((a, i) => put(-1.2 + i * 0.8 - 0.05, 0, () => {}, 40, 0, a - 0.62)); }
else if (view === 'close') { floor(0); frame(0, 0.6, 1.5); put(-0.55, 0, () => {}, 40); put(0.65, 0, RUN(), 64, 8); }
else if (view === 'poses') {
  frame(0, 0, 6.6); floor(-3); const p: [string, (s: State, k: number) => void, number, number][] = [
    ['run a', RUN(), 60, 8], ['run b', RUN(), 64, 8], ['run c', RUN(), 68, 8], ['run left', RUN(-1), 66, -8], ['skid', (s, k) => { s.face = k > 54 ? -1 : 1; s.vx = 6; }, 60, 6],
    ['rise', s => { s.grounded = false; s.vy = 10; s.vx = 6; s.y += 0; }, 60, 6], ['fall', s => { s.grounded = false; s.vy = -12; s.vx = 4; }, 60, 4], ['dash', (s, k) => { s.vx = 21; s.dashT = k > 48 ? 0.1 : 0; s.grounded = false; }, 58, 21], ['hp 2', s => { s.hp = 2; }, 60, 0], ['hp 1', s => { s.hp = 1; }, 60, 0],
    ['hurt', () => {}, 60, 0], ['won a', s => { s.won = true; }, 60, 0], ['won b', s => { s.won = true; }, 71, 0], ['wave', () => {}, 390, 0], ['land', () => {}, 60, 0]];
  p.forEach(([n, f, k, v], i) => { const h = put(-4.3 + (i % 5) * 2.15, 1.6 - Math.floor(i / 5) * 2.15, f, k, v); if (n === 'hurt' || n === 'land') { h.onEvent({ type: n, x: 0, y: 0 }); const s = create(); for (let j = 1; j < 5; j++) h.update(s, { dt: 1 / 60, time: 1 + j / 60, hx: 0, hy: 0, dawn, day: 1 }); } });
} else if (view === 'foes') { floor(0); frame(0, 0.75, 2.3); foe(0, -1.35, 0, 70); foe(0, -0.35, 0, 64, 0, 1.4); foe(3, 1.15, 0.15, 33); }
else if (view === 'moths') { frame(0, 0.5, 3); [30, 35, 40].forEach((k, i) => foe(3, -1.7 + i * 1.7, 0, k, 0, i === 2 ? 0.9 : 0)); }
else if (view === 'kills') { floor(0); frame(0, 0.9, 4.6); [8, 12, 30, 43].forEach((k, i) => foe(0, -3.4 + i * 1.3, 0, k, 1)); [12, 24].forEach((k, i) => foe(0, 1.4 + i * 1.2, 0, k, 2)); [9, 20].forEach((k, i) => foe(3, -3 + i * 2, 1.7, k, 1)); foe(3, 1, 1.7, 16, 2); }
else if (view === 'soak') { // replay recorded inputs given as window.inputs and look for bad numbers
  const a = createActors(), s = create(), seq = (window as unknown as { inputs?: number[][] }).inputs ?? [[2, 240], [5, 30], [2, 200]]; S.add(a.group); let n = 0, ms = 0, worst = 0, bad = 0, peak = 0; const seen: Record<string, number> = {};
  for (let pass = 0; pass < 2; pass++) { if (pass) { Object.assign(s, create()); a.reset(); }
    for (const [c, len] of seq) for (let i = 0; i < len; i++) {
      step(s, { x: (c % 3) - 1, jump: Math.floor(c / 3) % 2 === 1, dash: c >= 6 }); for (const e of s.events) { a.onEvent(e); seen[e.type] = (seen[e.type] ?? 0) + 1; }
      if (++n % 2 === 0) { const t0 = performance.now(); a.update(s, { dt: 1 / 60, time: s.t, hx: s.x, hy: s.y, dawn: 0, day: 1 }); const d = performance.now() - t0; ms += d; worst = Math.max(worst, d); }
      if (n % 60 === 0) a.group.traverse(o => { const m = o.matrix.elements; if (m.some(v => !Number.isFinite(v))) bad++; if (o instanceof THREE.Mesh && !o.frustumCulled) { const p = o.geometry.attributes.position.array as Float32Array; for (const v of p) if (!Number.isFinite(v)) bad++; const r = Math.hypot(p[357] - s.x, p[358] - s.y); peak = Math.max(peak, r); } });
    } }
  console.error('SOAK ' + JSON.stringify({ steps: n, won: s.won, avgMs: ms / (n / 2), worst, bad, scarfReach: peak, dead: s.enemies.filter(e => !e.alive).length, visibleDead: a.group.children[1].children.filter((o, i) => o.visible && !s.enemies[i].alive).length, seen }));
  cam.position.set(s.x, s.y + 2, 8); cam.lookAt(s.x, s.y + 0.6, 0);
} else { // play distance, real simulation
  floor(0); const a = createActors(); S.add(a.group); const s = create(); s.x = 24; if (view === 'far2') { s.x = 23; s.hasDash = true; s.enemies[3].x = 0; }
  const N = +(Q.get('n') ?? 50); let t = 0, acc = 0; const tick = (dt: number, jump = false, dash = false, x = 1) => { acc += dt; while (acc >= 1 / 120) { acc -= 1 / 120; step(s, { x, jump, dash }); for (const e of s.events) a.onEvent(e); } t += dt; U.uTime.value = t; a.update(s, { dt, time: t, hx: s.x, hy: s.y, dawn, day: 1 }); };
  const foes = a.group.children[1]; S.add(a.group);
  for (let i = 0; i < N; i++) tick(1 / 60, i > 22 && i < 40, view === 'far2' && i > 34, view === 'idle' ? 0 : 1);
  void foes; const d = 20; cam.position.set(s.x, 4, d); cam.lookAt(s.x, 2, 0);
  const extra = foe(3, s.x + 3, 1.5, 34); void extra; foe(0, s.x - 3.5, 0, 50);
  if (view === 'spin') live = now => { tick(1 / 60, now % 2 < 0.3, false, Math.sin(now)); cam.position.set(s.x, 3, 9); cam.lookAt(s.x, 1, 0); };
}
if (view !== 'spin') for (const m of S.children) if ((m as THREE.Mesh).geometry?.type === 'BoxGeometry') m.position.x = cam.position.x;
const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 }), C = new EffectComposer(R, rt); C.addPass(new RenderPass(S, cam)); C.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.6, 0.85)); C.addPass(new OutputPass());
C.render(); if (live) R.setAnimationLoop(ms => { live!(ms / 1000); C.render(); });
R.info.autoReset = false; R.info.reset(); R.render(S, cam); const info = { calls: R.info.render.calls, tris: R.info.render.triangles }; C.render(); (window as unknown as { done: unknown }).done = info; document.title = JSON.stringify(info);
