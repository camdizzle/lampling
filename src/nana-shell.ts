/** Nana Fathom in her level: her body as large as it is, what people have built on her back, the swell she makes when she starts, and the end of the world (docs/world3/plan.md 8.3 and 9). The rules are in sim-shell.ts, the room in levels/fathom-shell.ts, her body in nana.ts. main.ts adds this to every level whose `boss.who` is 'fathom'. */
import * as THREE from 'three';
import { rng } from './art';
import type { Extras } from './contracts';
import { level } from './level';
import { STOREYS } from './levels/fathom-shell';
import { createNana, type EyePose } from './nana';
import { END, createHomecoming } from './nana-end';
import { facing, front, storeyAt, wall } from './nana-shape';
import { clamp01, smooth } from './props-kit';
import { SEA, drench, seaTop } from './sea';
import { SHELL } from './sim-shell';
import type { State } from './sim';
import { C } from './worlds/fathom-look';
import { FLAME, Kit, METAL, PLANK, PORT, QUILT, SWAY } from './worlds/town-kit';
import { door, flowerBox, lantern } from './worlds/town-kit-houses';
import { cat, glassFloat, glows, pot, washing, type Glow } from './worlds/town-kit-things';

/** The middle of her shell, from the left side of the arena and from the plane he walks in. */
export const HER = { x: 13, z: -13.2 };
const WOOD = 0xc98a5a, EDGE = 0xfff0dc, DARK = 0x6a3428;

/** What people have built on her back: three landings, the steps between them, a crow's nest, and the ropes she has pulled the harbour along with. */
function town(k: Kit, still: Kit, X: number) {
  const r = rng(77), at = (x: number, y: number) => { const f = front(x - HER.x, y); return f ? f.z + HER.z : -13; };
  /** Boards from a to b at height y, from `z1` in front back into her shell, with a scalloped edge that says at once what one can stand on. */
  const deck = (a: number, b: number, y: number, o: { z1?: number; back?: number; struts?: boolean } = {}) => {
    const z1 = o.z1 ?? 1.05, z0 = o.back ?? Math.min(at(a + 0.4, y - 0.2), at(b - 0.4, y - 0.2), at((a + b) / 2, y - 0.2)) - 0.5, w = b - a, m = X + (a + b) / 2, n = Math.round(w / 0.42);
    k.box(0xe2b48c, w, 0.13, z1 - z0, m, y - 0.13, (z0 + z1) / 2, PLANK, 0, 1, 'frblt'); k.box(WOOD, w - 0.1, 0.17, z1 - z0 - 0.06, m, y - 0.3, (z0 + z1) / 2, PLANK, 0, 1, 'frblu');
    for (let i = 0; i < n; i++) { const x = X + a + ((i + 0.5) / n) * w, q = w / n / 2; k.cut(i % 2 ? C.stripe : EDGE, [[x + q, y - 0.12], [x - q, y - 0.12], [x - q, y - 0.3], [x - q * 0.7, y - 0.44], [x, y - 0.5], [x + q * 0.7, y - 0.44], [x + q, y - 0.3]], z1 + 0.05, 0.06); }
    if (o.struts !== false) for (const s of [a + 0.45, b - 0.45]) { const zw = at(s, y - 1.7); const d = Math.min(1.9, z1 - 0.3 - zw); k.rope(EDGE, [[X + s, y - 0.3, zw + d], [X + s, y - 0.5, zw + d * 0.55], [X + s, y - 1.1, zw + d * 0.22], [X + s, y - 1.7, zw - 0.05]], 0.085, 9, 7); k.ball(C.stripe, 0.13, X + s, y - 0.44, zw + d, 0, 0, 1, 9); }
  };
  /** Two posts with a rope between them, along the back edge of what is open there. */
  const rail = (a: number, b: number, y: number, z: number) => { const n = Math.max(1, Math.round((b - a) / 1.3)); for (let i = 0; i <= n; i++) { const x = X + a + ((b - a) * i) / n; k.beam(DARK, [x, y, z], [x, y + 0.85, z], 0.055); k.ball(0xffc860, 0.09, x, y + 0.9, z, METAL); if (i) { const p = X + a + ((b - a) * (i - 1)) / n; k.rope(C.rope, [[p, y + 0.78, z], [(p + x) / 2, y + 0.55, z], [x, y + 0.78, z]], 0.035, 8, 5); } } };
  /** A front door in her shell, which is not flat: it stands in a small porch of its own. */
  const porch = (x: number, y: number, col: number) => { const f = front(x - HER.x, y + 0.9)!, p = wall(f.T, f.g, 0.1), a = facing(f.T); k.push(X + HER.x + p[0], y, HER.z + p[2], a); k.box(EDGE, 1.75, 2.75, 0.9, 0, 0, -0.35, 0, 0, 1, 'frlt'); door(k, 0, 0.06, 0.1, col, { w: 1.0, h: 1.7, kind: PORT, light: C.lamp }); k.cut(C.stripe, [[-1.15, 2.7], [1.15, 2.7], [0.75, 3.2], [0, 3.45], [-0.75, 3.2]], 0.34, 1.2, PLANK); for (const s of [-1, 1]) { k.beam(DARK, [s * 1.0, 2.0, 0.1], [s * 1.0, 2.0, 0.42], 0.03); lantern(k, s * 1.0, 1.4, 0.42, 0.8, PORT, 2.2); } k.pop(); return HER.z + p[2]; };

  // First storey: a front door, milk for nobody, pots. Its boards come up out of the street of her shell.
  const [y1, y2, y3] = STOREYS; deck(20, 26, y1, { back: -8.4 }); porch(22.6, y1, 0xc02a5a); pot(k, X + 20.8, y1, -1.7, 1.25, r, 0xf8b030); pot(k, X + 24.9, y1, -3.4, 1.5, r, 0x3a7aff); rail(24.4, 25.9, y1, -5.2); for (const s of [0, 0.3]) { k.turn(0xeef4ff, [[0.09, 0], [0.09, 0.26], [0.05, 0.34], [0.055, 0.4]], X + 23.9 + s, y1, -3.4 - s * 0.5, 10, METAL); }
  // Second: washing, and the cat of the house.
  deck(0, 5.5, y2, { back: -7.8 }); porch(4.2, y2, 0x1a8a7a); k.beam(DARK, [X + 0.2, y2, -2.6], [X + 0.2, y2 + 2.5, -2.6], 0.06, 0.045); washing(k, [X + 0.2, y2 + 2.4, -2.6], [X + 3.1, y2 + 2.2, -5.4], 0.18, r); cat(k, X + 3.7, y2, -1.5, 0xf08a40, 1.1); rail(0.1, 2.1, y2, -4.4); pot(k, X + 5.1, y2, -2.2, 1.2, r, 0xc02a5a);
  // Third: somebody sat here and knitted, and looked out for the sea, in the wrong direction.
  deck(21, 26, y3, { back: -8.2 }); chairAndWool(k, X + 21.9, y3, -4.0); k.push(X + 25.3, y3, -3.4); for (const a of [0.3, 2.4, 4.5]) k.beam(DARK, [0, 1.2, 0], [Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45], 0.035); k.beam(0xe0a040, [-0.75, 1.0, 0], [0.45, 1.52, 0], 0.075, 0.1, 10, METAL); k.beam(C.roofs[0], [0.4, 1.5, 0], [0.75, 1.65, 0], 0.13, 0.14, 10, METAL); k.pop(); rail(21.2, 25.9, y3, -6.6);
  // The steps between: balconies that hang on her.
  deck(16, 19, 2.4); deck(0, 6, 5.9); deck(6.5, 9.5, 8.2); deck(21, 26, 11.5); deck(17, 20, 13.8); flowerBox(k, X + 17.5, 2.42, at(17.5, 2.6) + 0.25, 2.3, r); flowerBox(k, X + 8, 8.22, at(8, 8.4) + 0.3, 2.3, r); flowerBox(k, X + 18.5, 13.82, at(18.5, 14) + 0.4, 2.2, r); pot(k, X + 0.7, 5.9, -1.5, 1.1, r); pot(k, X + 25.3, 11.5, -1.9, 1.2, r, 0x8a5ae0); rail(0.1, 1.6, 5.9, -2.9); rail(23.8, 25.9, 11.5, -4.4);
  // The crow's nest, on a mast that stands on her back behind her shell.
  { const mx = X - 3.1, y = 12.2; k.rope((_i, j) => (Math.floor(j / 2) % 2 ? C.stripe : EDGE), [[mx - 0.3, 0.5, -2.2], [mx - 0.1, 6, -1.7], [mx, y + 4.6, -1.5]], t => 0.19 - 0.09 * t, 40, 10); k.turn(EDGE, [[0.4, y - 0.62], [1.05, y - 0.32], [1.24, y - 0.12], [1.24, y]], mx, 0, 0, 22, PLANK); k.turn(WOOD, [[1.24, y], [0.001, y + 0.001]], mx, 0, 0, 22, PLANK); for (let j = 0; j < 3; j++) k.rope(j % 2 ? 0xe0b070 : 0xc89048, Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * 6.283, R = 1.24 + 0.05 * Math.sin(i * 3 + j); return [mx + Math.sin(a) * R, y - 0.1 + 0.02 * Math.sin(i * 5) + j * 0.12 * Math.max(0, -Math.cos(a)), Math.cos(a) * R]; }), 0.085, 40, 6);
    for (const [q, h] of [[-1, 0], [1, 0]]) k.beam(C.rope, [mx, y + 3.9, -1.5], [mx + q * 1.15, y + h, -0.4], 0.025); k.beam(C.rope, [mx, y + 4.2, -1.5], [X + 3.0, y + 5.6, at(3.0, y + 5.5)], 0.04); k.moving(SWAY, mx, y + 4.5, -1.5, 0.3); k.cut(C.roofs[0], [[mx - 1.7, y + 4.1], [mx, y + 3.75], [mx, y + 4.5]], -1.48, 0.02); k.still(); }
  // Lamps along the street of her shell. They come on when the sea is there.
  for (const T of [-0.78, -0.62, -0.44, 0.13, 0.24, 0.36, 1.12, 1.28, 1.42, 2.1, 2.3]) { const p = wall(T, 0.952, -0.55); if (p[1] < 1) continue; k.push(X + HER.x + p[0], p[1] - 0.1, HER.z + p[2], facing(T)); k.beam(0x1a3a6a, [0, 0, 0], [0, 1.6, 0], 0.06, 0.045, 7, METAL); k.ball(0x1a3a6a, 0.12, 0, 0.05, 0, METAL); lantern(k, 0, 1.6, 0, 1.0, PORT, 2.1); k.pop(); }
  // Glass floats that have come to rest on her hem, before and behind her shell. The sea lifts them.
  for (const [x, z, q] of [[-12.5, -3.2, 0.42], [-11.4, -2.4, 0.26], [-7.6, -5, 0.5], [-6.2, -4.2, 0.3], [27.6, -3.4, 0.4], [28.6, -2.6, 0.27], [30.4, -4.4, 0.34], [-5.4, 1.9, 0.24], [11.6, 2.0, 0.2]]) glassFloat(still, X + x, z > 0 ? -1.35 : 0.02, z, q, [0xff6a4a, 0xffc048, 0x3ad0b0, 0x5a8aff, 0xffa8c8][Math.floor(q * 100) % 5]);
}
function chairAndWool(k: Kit, x: number, y: number, z: number) {
  k.push(x, y, z, 0.5); for (const s of [-0.42, 0.42]) { k.rope(DARK, [[s, 0.16, -0.75], [s, 0.02, -0.2], [s, 0.02, 0.3], [s, 0.18, 0.8]], 0.045, 10, 6); k.beam(DARK, [s, 0.05, 0.38], [s, 0.95, 0.42], 0.04); k.beam(DARK, [s, 0.05, -0.3], [s, 1.75, -0.62], 0.045); k.beam(DARK, [s, 0.92, -0.42], [s, 0.95, 0.5], 0.05); } k.box(0xc02a5a, 0.86, 0.12, 0.85, 0, 0.5, 0.02, QUILT); for (let i = 0; i < 5; i++) k.beam(DARK, [-0.34 + i * 0.17, 0.6, -0.4], [-0.34 + i * 0.17, 1.7, -0.6], 0.025); k.box(DARK, 0.96, 0.14, 0.07, 0, 1.68, -0.6); k.pop();
  // The knitting is still on its needles, and has grown long: down from the seat, over the boards, and over the edge.
  k.rope((i, j) => (j % 4 < 2 ? C.stripe : 0xfff0dc) + 0 * i, [[x + 0.1, y + 0.72, z + 0.2], [x + 0.5, y + 0.55, z + 0.8], [x + 0.75, y + 0.1, z + 1.2], [x + 0.95, y + 0.07, z + 2.4], [x + 1.15, y + 0.07, z + 3.6]], 0.13, 34, 7); k.ball(C.stripe, 0.3, x + 1.45, y + 0.3, z + 0.6, 0, 0.05, 1, 14); k.ball(0xfff0dc, 0.22, x + 1.95, y + 0.22, z + 0.9, 0, 0.05, 1, 12); for (const s of [-0.12, 0.14]) k.beam(0xffe8c0, [x + 1.45, y + 0.4, z + 0.6], [x + 1.45 + s * 3, y + 1.0, z + 0.7], 0.022);
}

/** The swell: a round shoulder of water with a bright crest, as deep as the sea is in front of her. Four of them are enough. */
function swellMesh() {
  const N = 40, D = 18, z0 = -9, z1 = 2.2, g = new THREE.PlaneGeometry(1, 1, N, D), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 2, 0, z0 + (p.getY(i) + 0.5) * (z1 - z0));
  const front_ = new THREE.PlaneGeometry(1, 1, N, 8), q = front_.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) * 2, q.getY(i) + 0.5, z1);
  const vert = (side: boolean) => `varying vec3 vP; varying vec2 vQ; varying float vH; uniform float uUp, uDir, uSeed, uTime; void main(){ vec3 p = position; float x = p.x * 1.7, wob = 0.10 * sin(p.z * 1.1 + uTime * 3.0 + uSeed); float u = x * uDir + wob; float h = exp(-pow((u - 0.12) / (u > 0.12 ? 0.40 : 0.78), 2.0)); h *= 1.0 + 0.05 * sin(p.z * 2.7 - uTime * 5.0); vH = h; vQ = vec2(u, ${side ? 'p.y' : '1.0'}); p.x = x + ${side ? 'position.y' : '1.0'} * h * 0.16 * uDir; p.y = ${side ? 'position.y *' : ''} h * uUp * 0.98; vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const frag = (side: boolean) => `varying vec3 vP; varying vec2 vQ; varying float vH; uniform vec4 uSea[11]; uniform float uTime, uUp; void main(){ vec3 de = uSea[3].rgb, mi = uSea[6].rgb, sh = uSea[2].rgb, li = uSea[5].rgb;
    // Blue below, rose where the light falls through it, and foam that hangs over in front: a thing one sees coming.
    float up = ${side ? 'vQ.y * vH' : 'vH'}, comb = 0.5 + 0.5 * sin(${side ? 'vQ.x * 9.0 + vQ.y * 5.0' : 'vP.z * 3.1 + 1.6 * sin(vP.z * 1.3 + uTime * 2.0)'} - uTime * 6.0); vec3 c = mix(mix(de, mi, 0.65) * 0.8, mi * vec3(1.05, 0.85, 1.05), smoothstep(0.05, 0.5, up)); c = mix(c, sh * 1.05, smoothstep(0.42, 0.80, up) * 0.75); c += mi * pow(comb, 5.0) * 0.30 * (1.0 - up);
    float foam = smoothstep(0.80 - 0.07 * comb, 0.90 - 0.03 * comb, up); c = mix(c, li * 0.98, foam); ${side ? 'c = mix(c, li, smoothstep(0.93, 0.985, vQ.y) * smoothstep(0.10, 0.4, vH));' : ''} float a = smoothstep(0.04, 0.16, vH) * mix(0.90, 0.98, foam); gl_FragColor = vec4(c, a * smoothstep(0.0, 0.25, uUp)); }`;
  const make = () => { const U = { uUp: { value: 0 }, uDir: { value: 1 }, uSeed: { value: Math.random() * 6 }, uTime: { value: 0 }, uSea: SEA.uSea }, group = new THREE.Group(); [[g, false], [front_, true]].forEach(([geo, side]) => { const m = new THREE.Mesh(geo as THREE.BufferGeometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: vert(side as boolean), fragmentShader: frag(side as boolean) })); m.renderOrder = side ? 6 : 5; m.frustumCulled = false; group.add(m); }); group.visible = false; return { group, U }; };
  return Array.from({ length: 4 }, make);
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** What her eyes turn to at the end, from her own middle. */
const WALL = v(60, 6, 4), SUN = v(75, 24, 45);
export function createShell(): Extras {
  const group = new THREE.Group(), X = level.boss!.x0, nana = createNana(true); group.name = 'shell'; nana.group.position.set(X + HER.x, 0, HER.z); group.add(nana.group);
  const k = new Kit(), floats = new Kit(); town(k, floats, X); const rig = k.build(); group.add(rig, floats.build(false, true, true));
  // Light round her windows, storey by storey: it comes with them.
  const halos: Glow[] = [], storey: number[] = []; for (let w = -1; w < 3; w++) for (let i = 0; i < 6; i++) { const p = wall(w + 0.04 + i * 0.083, 0.5, 0.6); if (p[1] < 3) continue; halos.push({ x: X + HER.x + p[0], y: p[1], z: HER.z + p[2], s: 3.4 - 0.5 * w, c: C.lamp, a: 0.16, wake: true }); storey.push(storeyAt(p[1])); } const shine = glows(halos); group.add(shine.mesh);
  const end = createHomecoming(X, v(nana.lamp.x, nana.lamp.y, 0), level.goal); group.add(end.group);
  const waves = swellMesh(); for (const w of waves) group.add(w.group);

  /** what she does just now, eased */
  let tuck = 0, peep = 0, shiver = 0, since = 99, smile = 0.3, run = -3, lamp = 0; const lit = [0, 0, 0, 0], eye: EyePose[] = [{}, {}], turn = [0, 0], home = [v(0, 0, 0), v(0, 0, 0)], him = v(0, 0, 0);
  const reset = () => { end.reset(); tuck = peep = shiver = lamp = 0; since = 99; smile = 0.3; run = -3; lit.fill(0); turn.fill(0); eye[0] = {}; eye[1] = {}; for (const w of waves) w.group.visible = false; };
  function update(s: State, f: { dt: number; time: number; hx: number; hy: number }) {
    const n = s.noon?.shell, t0 = s.noon?.tide?.h ?? -1.2, dt = Math.min(f.dt, 0.05), t = f.time; if (!n) return; const near = f.hx > X - 38; group.visible = near; if (!near) return;
    /** Seconds since her lamp. Watched again from the board, it is all done before the first step. */ const D = s.won && !n.done ? END.from : n.done, all = s.won ? 3 : n.lit; end.update(D, dt, t0, false);
    // Fright: she goes in at once and comes out slowly, one eye before the other.
    if (n.t > 0) since = 0; else since += dt; const hide = n.t > 0 || since < 0.9 ? 1 : 0; tuck += (hide - tuck) * (1 - Math.exp(-(hide ? 11 : 1.5) * dt)); peep += ((n.t > 0 || since < 0.25 ? 1 : 0) - peep) * (1 - Math.exp(-(hide && n.t > 0 ? 11 : 2.2) * dt)); shiver = n.t > 0 ? Math.max(0, 1 - n.t / 1.5) : 0;
    const flash = n.t > 0 && n.t < 0.9 ? 0.5 * Math.sin(n.t * 40) * (1 - n.t) + 0.6 * (1 - n.t) : 0; for (let i = 0; i < 4; i++) { const on = i < all ? 1 + (i === all - 1 ? flash : 0) + 0.06 * Math.sin(t * 2.1 + i * 2) : 0; lit[i] += (on - lit[i]) * (1 - Math.exp(-9 * dt)); }
    storey.forEach((q, i) => shine.on(i, Math.max(lit[q], smooth(0, 2, run - halos[i].y))));
    // At the third window she does not start. One eye comes round to him, slowly; then the other, all the way round behind him.
    him.set(f.hx - X - HER.x, f.hy + 0.75, -HER.z); SHELL.eyes.forEach((from, i) => { const want = D || n.look > from ? 1 : 0; turn[i] += (want - turn[i]) * (1 - Math.exp(-(i ? 1.5 : 1.35) * dt)); if (want && turn[i] > 0.985) turn[i] += (1 - turn[i]) * 0.1; });
    const g = level.goal, lx = g.x - X - HER.x, ly = g.y; home[0].set(lx + 4.35, ly + 3.55, 10.6); home[1].set(lx - 3.75, ly + 3.35, 10.7);
    // At the end they look at the wall coming home, then at the sun; and one of them looks at him once more.
    const wallAt = smooth(END.bump - 3, END.bump - 1.6, D), sunAt = smooth(END.sun + 0.6, END.sun + 2.4, D), back = smooth(END.near + 4.6, END.near + 5.8, D);
    for (let i = 0; i < 2; i++) { const e = eye[i], T = smooth(0, 1, turn[i]); if (T < 0.002) { e.at = e.look = e.from = undefined; e.lid = undefined; e.wide = undefined; e.tuck = i ? tuck : peep; continue; } const S = i ? v(23.8, 20.4, 4.8) : v(18.8, 19.4, 7.8), Q = home[i], mid = i ? v(13, 25.5, 6.5) : v(18.5, 21.8, 9.5), u = 1 - T; e.at = v(0, 0, 0).addScaledVector(S, u * u).addScaledVector(mid, 2 * u * T).addScaledVector(Q, T * T); e.at.y += 0.06 * Math.sin(t * 0.9 + i * 2); e.look = v(60, 22, 40).lerp(him, smooth(0.05, 0.6, turn[i])).lerp(WALL, wallAt).lerp(SUN, sunAt * (i ? 1 : 1 - back)); if (!i && back > 0) e.look.lerp(him, back); e.from = (i ? v(0.45, 0.62, -0.64) : v(0.62, -0.42, -0.66)).lerp(v(-0.5, -0.78, -0.38), u).normalize(); e.lid = 0.46 - 0.16 * T + 0.14 * sunAt; e.wide = 0.5 + 0.5 * smooth(0.6, 1, turn[i]); e.tuck = 0; }
    const seen = D > 0 ? 1 : n.look > SHELL.eyes[1] + 1.4 ? 0.85 : n.look > SHELL.eyes[0] + 1 ? 0.5 : 0.3; smile += (seen - smile) * (1 - Math.exp(-2 * dt));
    // Then she puts her light on, by herself: it runs up her shell, landing by landing, and the lamp is last.
    run = D > 0 ? 44 * smooth(0, 1.7, D) + (D > 1.6 ? 4 : 0) : -3; lamp = D > 0 ? smooth(1.45, 2.1, D) : 0; const turnBy = clamp01((D - 1.9) / 4.2);
    nana.update({ time: t, dt, tuck, shiver, eyes: eye, lit, run, lamp, smile, blush: 0.4 + 0.6 * smile, worry: 1 - smile, startled: n.t > 0 && n.t < 0.5 ? 1 : 0, beam: D > 1.45 && D < 9 ? 0.35 - Math.PI * 2 * turnBy : undefined });
    rig.position.x = shiver * 0.035 * Math.sin(t * 61);
    waves.forEach((w, i) => { const q = n.w[i]; w.group.visible = !!q; if (!q) return; const c = level.shell!, m = (c.x0 + c.x1) / 2, up = smooth(0, 1.1, Math.abs(q.x - m)) * (0.35 + 0.65 * smooth(0, 1.2, Math.min(q.x - c.x0, c.x1 - q.x))); w.U.uUp.value = up; w.U.uDir.value = q.dir; w.U.uTime.value = t; w.group.position.set(q.x, Math.max(q.y - 0.25, seaTop(q.x, 1) - 0.05), 0); });
  }
  return { group, update, onEvent() {}, reset, ending: end.ending };
}
void FLAME; void drench;
