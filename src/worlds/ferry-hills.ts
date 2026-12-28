/** Hills like buns, grass above and plum soil below, each with one round tree: the banks, which stand still, and the loose ones, which the sea lifts. */
import * as THREE from 'three';
import { noise, once, rng } from '../art';
import { Mesher, V, leafBall, leafMaps, sceneMat } from '../scenery-kit';
import { BARK, Build, GRASS, SOIL, halved, mixed, stuff } from './ferry-kit';
import { C } from './ferry-look';

const TAU = Math.PI * 2, sm = THREE.MathUtils.smoothstep;
/** Emerald in patches: darker in the hollows, lime where it is young. */
export const green = (x: number, y: number, z: number, out: THREE.Color) => { const a = noise(x * 0.13 + 5, z * 0.17, y * 0.1), b = noise(x * 0.5, z * 0.6 + 9); out.set(C.grass[0]).lerp(G1, sm(a, 0.45, 0.75)).lerp(G2, sm(b, 0.55, 0.85) * 0.6); };
const G1 = new THREE.Color(C.grass[1]), G2 = new THREE.Color(C.grass[2]);
export interface Bun { /** middle, whole width and depth */ x: number; z: number; w: number; d: number; /** where its soil ends below, and the height he walks at */ y0: number; top: number; /** 2: an egg from above, 10: nearly a box */ square?: number; /** how much slimmer it is at the bottom */ foot?: number; /** its back rises by this */ hump?: number; /** blades along its edge and on it, per unit */ grass?: number; /** flowers on it */ flowers?: number; seed?: number; nu?: number }
/** From above: the point of its outline at angle `a`, 0 to the front. */
const outline = (b: Bun, a: number) => { const n = 2 / (b.square ?? 3), s = Math.sin(a), k = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** n * b.w / 2, Math.sign(k) * Math.abs(k) ** n * b.d / 2]; };
/** How high its back is, `q` from its front edge to its back edge. */
const hump = (b: Bun, x: number, z: number) => { const t = (b.z + b.d / 2 - z) / b.d; return (b.hump ?? 0) * sm(t, 0.42, 0.8) * (0.7 + 0.6 * noise(x * 0.22, z * 0.2 + (b.seed ?? 0))); };
export function bun(k: Build, b: Bun) {
  const seed = b.seed ?? b.x, r = rng(Math.floor(seed * 13) + 3), nu = b.nu ?? 48, H = b.top - b.y0, foot = b.foot ?? 0.7, drape = (a: number) => Math.min(0.45 * H, 0.38 + 0.55 * noise(Math.sin(a) * b.w * 0.55 + seed, Math.cos(a) * 2.2, seed));
  // Grass: from under its edge over the lip to the middle.
  const P: [out: number, y: (a: number) => number][] = [[0.975, a => -drape(a)], [1.012, a => -drape(a) * 0.62], [1.01, () => -0.16], [0.975, () => -0.045], [0.92, () => -0.012], [0.8, () => 0], [0.55, () => 0], [0.28, () => 0], [0, () => 0]];
  k.skin((u, v) => { const a = u * TAU + Math.PI, t = v * 8, j = Math.min(7, Math.floor(t + 1e-6)), q = t - j, o = outline(b, a), s = P[j][0] + (P[j + 1][0] - P[j][0]) * q, y = P[j][1](a) + (P[j + 1][1](a) - P[j][1](a)) * q, x = b.x + o[0] * s, z = b.z + o[1] * s; return [x, b.top + y + (s < 0.96 ? hump(b, x, z) * Math.min(1, (0.96 - s) * 6) : 0), z]; }, nu, 8, green, GRASS, 0.03, true);
  // Soil: it bulges a little and draws in towards the foot.
  k.skin((u, v) => { const a = u * TAU + Math.PI, o = outline(b, a), t = 1 - v, s = 0.965 - (0.965 - foot) * (1 - (1 - t) ** 1.5) - 0.02 * noise(Math.sin(a) * b.w * 0.5, t * H, seed); return [b.x + o[0] * s, b.top - 0.3 - t * (H - 0.3) + 0.12 * noise(o[0], seed) * t, b.z + o[1] * s]; }, nu, 7, (x, y, z, o) => { o.set(C.soil).lerp(S2, sm(noise(x * 0.4, y * 0.5, z * 0.4), 0.45, 0.8)).multiplyScalar(0.72 + 0.4 * sm(y, b.y0, b.top)); }, SOIL, 0.03, true);
  // Blades along the edge, hanging and standing, and flowers.
  const N = Math.round((b.grass ?? 16) * b.w); for (let i = 0; i < N; i++) { const a = -1.75 + r() * 3.5, o = outline(b, a), s = r() < 0.55 ? 1 : 0.9 + r() * 0.1, x = b.x + o[0] * s, z = b.z + o[1] * s, h = 0.16 + r() * 0.24, up = r() < 0.5; k.blade(x, b.top - (s > 0.98 ? 0.12 : 0.02), z, up ? h : -h * 0.6, 0.04, o[0] / b.w * 0.5 + (r() - 0.5) * 0.2, up ? 0.12 : 0.2, C.grass[Math.floor(r() * 2)], C.grass[2]); }
  for (let i = 0; i < N * 0.8; i++) { const a = r() * TAU, s = Math.sqrt(r()) * 0.88, o = outline(b, a), x = b.x + o[0] * s, z = b.z + o[1] * s; if (Math.abs(z) < 0.5 && r() < 0.7) continue; tuft(k, x, b.top + hump(b, x, z) * Math.min(1, (0.96 - s) * 6), z, 0.18 + r() * 0.2, r); }
  for (let i = 0; i < (b.flowers ?? 0); i++) { const a = r() * TAU, s = 0.35 + Math.sqrt(r()) * 0.56, o = outline(b, a), x = b.x + o[0] * s, z = b.z + o[1] * s; if (Math.abs(z) < 0.35) continue; flower(k, x, b.top + hump(b, x, z) * Math.min(1, (0.96 - s) * 6), z, r); }
}
const S2 = new THREE.Color(0xb04a5a);
export function tuft(k: Build, x: number, y: number, z: number, h: number, r: () => number, n = 4) { for (let j = 0; j < n; j++) k.blade(x + (r() - 0.5) * 0.12, y - 0.03, z + (r() - 0.5) * 0.12, h * (0.7 + r() * 0.6), 0.035, (r() - 0.5) * h * 0.9, (r() - 0.5) * h * 0.6, C.grass[Math.floor(r() * 2)], C.grass[2], r() * 1.2 - 0.6); }
const BLOOM = [0xffffff, 0xffe070, 0xff8a7a, 0xffc0e0];
/** A daisy or a poppy: a stalk, and a small cup of light. */
export function flower(k: Build, x: number, y: number, z: number, r: () => number, s = 1) { const h = (0.2 + r() * 0.26) * s, dx = (r() - 0.5) * 0.12, c = BLOOM[Math.floor(r() * 4)], q = (0.075 + r() * 0.045) * s; k.blade(x, y - 0.03, z, h, 0.02, dx, 0, C.grass[1], C.grass[1]); k.sway = 0.05 + h * 0.1; k.turn(c, [[0.25 * q, 0], [q, q * 0.75], [q * 0.75, q * 0.95]], x + dx, y + h - 0.05, z, 7, 0, 0.22); k.turn(0xffb020, [[q * 0.4, q * 0.6], [0.001, q * 1.1]], x + dx, y + h - 0.05, z, 5, 0, 0.3); k.sway = 0; }

const ROUND = 1.35;
/** The loose hill, 4.6 wide and 2.2 high, its foot at the origin: when it swims, its roots hang. `fine`: 2 close by, 1 behind the strait, 0 on the ridge. */
const hillShape = (round: number, fine: number) => () => { const k = new Build(), r = rng(17); bun(k, { x: 0, z: -0.55, w: 5.1, d: 4.4, y0: 0.12, top: 2.2, square: round ? 2.3 : 3.4, foot: 0.52, hump: round, grass: [0, 5, 24][fine], flowers: [0, 9, 22][fine], seed: 4, nu: [14, 22, 40][fine] });
  const n = [0, 7, 16][fine]; for (let i = 0; i < n; i++) { const a = -2.1 + (i / (n - 1)) * 4.2 + r() * 0.2, q = 0.5 + r() * 0.36, x = Math.sin(a) * 2.4 * q, z = -0.55 + Math.cos(a) * 2 * q, l = 0.5 + r() * 1.3; k.rope(mixed(C.soil, 0xf0b090, 0.15 + r() * 0.3), [[x, 0.75, z], [x * 0.93, 0.1, z * 0.95], [x * 0.98 + (r() - 0.5) * 0.4, -l * 0.55, z], [x + (r() - 0.5) * 0.9, -l, z + 0.1]], t => 0.095 * (1 - t * 0.86), fine > 1 ? 8 : 4, fine > 1 ? 5 : 4, BARK, 0.02); }
  if (fine > 1) k.rope(C.rope, [[-1.9, 1.35, 0.85], [-2.15, 1.0, 1.1], [-2.05, 0.55, 1.05]], 0.05, 6, 5); return k.parted(); };
/** Flat for him to stand on; and round like a bun for those nobody treads on. */
export const hillGeometry = once(hillShape(0, 2)), roundHill = once(hillShape(ROUND, 1)), farHill = once(hillShape(ROUND, 0));
/** Its tree: 1 is a trunk 1.9 high under a crown 1.45 across its middle. The crown is white: every tree has its own colour. */
export const trunkGeometry = once(() => { const k = new Build(); k.rope(0x7a3a44, [[0, -0.3, 0], [0.07, 0.5, 0], [-0.05, 1.2, 0.02], [0.02, 2.1, 0]], t => 0.23 - 0.12 * t + 0.16 * Math.max(0, 0.2 - t) * 5 * 0.4, 9, 9, BARK); for (const [x, y, z] of [[0.75, 2.5, 0.35], [-0.7, 2.6, 0.2], [0.1, 2.9, -0.4]]) k.rope(0x7a3a44, [[0, 1.45, 0], [x * 0.5, 1.95, z * 0.5], [x, y, z]], t => 0.1 * (1 - 0.6 * t), 5, 6, BARK); return k.geometry(); });
export const CROWN = { y: 3, r: 1.45 };
const crowns = (count: number, size: number, core: number) => () => { const m = new Mesher(true), r = rng(23), at = V(0, CROWN.y, 0), g = new THREE.SphereGeometry(CROWN.r * 0.86, core, Math.round(core * 0.7)), P = g.toNonIndexed(), p = P.attributes.position, n = P.attributes.normal, c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.setScalar(0.3 + 0.32 * sm(n.getY(i), -0.7, 0.9)); m.vert(p.getX(i), CROWN.y + p.getY(i) * 0.94, p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), c, 0.03, 0.5, 0.5); }
  leafBall(m, at, CROWN.r, at, count, size, [new THREE.Color(1, 0.97, 0.9), new THREE.Color(0.82, 0.8, 0.8), new THREE.Color(1.12, 1.1, 0.8), new THREE.Color(0.95, 0.75, 0.62)], r, 0.95, 0.2); return m.build(); };
export const crownGeometry = once(crowns(520, 0.5, 14)), midCrown = once(crowns(230, 0.72, 12)), farCrown = once(crowns(105, 0.95, 8));
export const leafMaterial = once(() => { const l = leafMaps(); return sceneMat({ map: l.map, alphaMap: l.alphaMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }, { sway: true, noFlip: true, rim: 0.18, through: 0.1 }); });
export const landMaterial = once(() => stuff({ roughness: 0.92 }));

export interface Tree { x: number; y: number; z: number; s: number; c: number; /** the hill it stands on */ on?: number; bush?: boolean }
const M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(), tint = new THREE.Color();
const many = (g: THREE.BufferGeometry, m: THREE.Material, n: number, shade: boolean) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, n)); o.count = n; o.castShadow = shade; o.receiveShadow = true; o.frustumCulled = false; return o; };
type Seen = (x: number, z: number, r: number) => boolean;
/** Trees and bushes, all in two calls. `fine` as for the hills. */
export class Grove {
  group = new THREE.Group(); private trunk; private crown;
  constructor(public trees: Tree[], fine = 2) { this.trunk = many(trunkGeometry(), landMaterial(), trees.length, fine > 1); this.crown = many([farCrown, midCrown, crownGeometry][fine](), leafMaterial(), trees.length, fine > 1); trees.forEach((_, i) => { this.trunk.setColorAt(i, tint.setScalar(1)); this.crown.setColorAt(i, tint); }); this.group.add(this.trunk, this.crown); this.update(); }
  /** `of`: how the hill a tree stands on lies just now. `seen`: whether it is worth drawing. */
  update(of?: (i: number, out: THREE.Matrix4) => void, seen?: Seen) { let n = 0; this.trees.forEach((t, i) => { if (t.on !== undefined && of) of(t.on, T); else T.identity(); M.compose(A.set(t.x, t.y - (t.bush ? (CROWN.y - 0.7) * t.s : 0), t.z), Q.setFromEuler(E.set(0, i * 2.1, 0)), B.setScalar(t.s)).premultiply(T); if (seen && !seen(M.elements[12], M.elements[14], 7 * t.s)) return; this.crown.setMatrixAt(n, M); this.crown.setColorAt(n, tint.set(t.c).multiplyScalar(1.35)); if (t.bush) M.makeScale(0, 0, 0); this.trunk.setMatrixAt(n++, M); }); for (const m of [this.trunk, this.crown]) { m.count = n; m.instanceMatrix.needsUpdate = true; } this.crown.instanceColor!.needsUpdate = true; }
}
export interface Loose { x: number; z: number; /** size: 1 is 4.6 wide */ s: number; /** along x, besides */ wide?: number; /** which crown, and where its tree stands */ c: number; side?: number; tree?: number; /** where it lies when the sea is low */ rest: number }
/** Hills that swim: `at(i)` says how high each lies, and a sea moves them a little. */
export class Hills {
  group = new THREE.Group(); private hills; private grove; private mats: THREE.Matrix4[];
  constructor(public list: Loose[], fine = 2) { this.hills = halved(many([farHill, roundHill, hillGeometry][fine](), landMaterial(), list.length, fine > 1)); this.mats = list.map(() => new THREE.Matrix4()); list.forEach((_, i) => this.hills.setColorAt(i, tint.setScalar(1)));
    this.grove = new Grove(list.map((h, i) => ({ x: (h.side ?? 0.45) * 2.4, y: 2.12 + (fine < 2 ? 0.85 * ROUND : 0), z: -1.55, s: h.tree ?? 1, c: C.crowns[h.c], on: i })), fine); this.group.add(this.hills, this.grove.group); }
  update(time: number, at: (i: number) => { y: number; afloat: number }, seen?: Seen) { let n = 0; this.list.forEach((h, i) => { const { y, afloat } = at(i); this.mats[i].compose(A.set(h.x, y, h.z), Q.setFromEuler(E.set(0.012 * afloat * Math.sin(time * 0.8 + i * 1.7), 0, 0.016 * afloat * Math.sin(time * 0.63 + i * 2.3))), B.set(h.s * (h.wide ?? 1), h.s, h.s)); if (seen && !seen(h.x, h.z, 5 * h.s)) return; this.hills.setMatrixAt(n, this.mats[i]); this.hills.setColorAt(n++, tint.setScalar(1).offsetHSL(0, 0, -0.06 * ((i * 0.37) % 1))); }); this.hills.count = n; this.hills.instanceMatrix.needsUpdate = this.hills.instanceColor!.needsUpdate = true; this.grove.update((i, o) => o.copy(this.mats[i]), seen); }
}
