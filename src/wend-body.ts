/**
 * What Mr. Wend looks like: an old newt in a nightcap, in a porter's coat that is as long as he is, with the luggage of a whole house on his back. Slippers at the far end, which he has never seen.
 * One mesh. It is made straight, 28 long, nose at 0: x to his side, y up, z backwards. A texture says where each point of his spine is, and the shader bends him along it, so he goes round every corner without a joint. Head, hands, slippers and keys are stiff bones of their own.
 * He may be used anywhere: wend.ts lets him run, the board lets him look out of two doors at once. `createWendBody()`, then `show(pose)` each frame. The group may be moved, turned and scaled.
 */
import * as THREE from 'three';
import { BONES, BRASS, COIR, GLASS, KNIT, PLAIN, PLANK, PLASTER, QUILT, SKIN, SLOTS, Shapes, shade, stuff, type Bend, type Tint, type V3 } from './wend-kit';
import { noise } from './art';
import { smooth } from './props-kit';

/** So long he is made; whoever wants him shorter says so in `Pose.long` (9 at least): it is taken from the coat before the tail. */
export const MADE = 28;
/** The end that keeps its shape: the last of the coat, slippers, tail. */
const END = 4.2, HIP = MADE - 2.75, COAT = MADE - 2.35, SPAN = MADE + 1;
export const HUE = { skin: 0x3f9ac0, skinDark: 0x1f6090, belly: 0xff7426, spot: 0x3a1630, coat: 0x7636b4, coatDark: 0x4a1c80, lining: 0xffa224, piping: 0xfff0d4, brass: 0xffa224, tomato: 0xf0402a, cap: 0xff5a4a, cream: 0xfff0d8, slipper: 0xf0402a, wood: 0x7a3040 };
/** Bones: where each turns. The head carries cap, lids, eyes and brows. */
const HEAD = 1, CAP = 2, KEYS = 3, ARM = 4, LEG = 6, LIDS = 8, EYES = 9, BROWS = 10, TAG = 11, POM = 12, JAW = 13;
const EYE: V3 = [0.44, 1.14, 0.74], PIV: Record<number, V3> = { [HEAD]: [0, 0.78, 1.5], [CAP]: [0, 1.62, 1.12], [KEYS]: [0, 0.6, 1.18], [ARM]: [0.44, 0.62, 2.0], [ARM + 1]: [-0.44, 0.62, 2.0], [LEG]: [0.4, 0.6, HIP], [LEG + 1]: [-0.4, 0.6, HIP], [LIDS]: [0, EYE[1], EYE[2]], [EYES]: [0, EYE[1], EYE[2]], [BROWS]: [0, 1.4, 0.7], [TAG]: [0, 0.42, MADE - 0.5], [POM]: [0, 1.5, 1.95], [JAW]: [0, 0.72, 1.1] };

/** How he stands at this moment. Angles in radians, `at` in the group's own space. */
export interface Pose {
  /** where the point `b` behind his nose touches the floor; `w` 0 where nobody may see him, 1 where he is all there */ at(b: number, out: THREE.Vector4): void; long: number;
  /** the head: to his left, up, over to one side */ yaw?: number; pitch?: number; roll?: number; /** his front part leaves the floor, 0 to 1 */ rear?: number;
  /** eyelids: 0 wide open, 0.45 as always, 1 shut */ lids?: number; /** where he looks: forward, up (-1 to 1) */ look?: [number, number]; /** worried 1, content 0 */ brows?: number; jaw?: number;
  /** nightcap and keys, as far as they swing back */ cap?: number; capSide?: number; keys?: number; keysSide?: number; /** where he is in his step: a whole one is 2 pi, and `stride` how large it is */ step?: number; stride?: number; /** a hand of his own: swing forward, to the side; null as he walks */ hands?: [[number, number] | null, [number, number] | null];
  /** the tail: lifted, swung aside */ tail?: number; tailSide?: number; /** how much his long back sways and ripples */ sway?: number; /** lying down: 0 to 1 */ flat?: number;
}
const TAU = Math.PI * 2;
/** A cloth of nu by nv fields; `f` gives each point and where it lies in the pattern. */
function cloth(nu: number, nv: number, f: (u: number, v: number) => [number, number, number, number, number], flip = false) {
  const p: number[] = [], t: number[] = [], ix: number[] = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); p.push(q[0], q[1], q[2]); t.push(q[3], q[4]); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(...(flip ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const mix = (a: number, b: number, t: number, o: THREE.Color) => o.set(a).lerp(CB.set(b), t), CB = new THREE.Color();
/** A newt's skin: slate above, orange below, and a pale line with dark dots between. `y0` is where the two meet. */
const newt = (y0: number, dots = 1): Tint => (x, y, z, o) => { const n = noise(x * 4, y * 4, z * 4), d = y - y0 + (n - 0.5) * 0.08; if (d > 0.1) mix(HUE.skinDark, HUE.skin, smooth(0.1, 0.5, d) * 0.6 + n * 0.5, o); else if (d > -0.03) mix(0xbfe8f0, HUE.skin, smooth(0.02, 0.1, d), o); else mix(HUE.belly, 0xff9a3a, n, o); if (dots && d < 0.09 && d > -0.3 && noise(x * 13 + 5, y * 13, z * 13) > 0.72) o.lerp(CB.set(HUE.spot), 0.85); };

/** How wide his coat is at height `a` (0 hem on one side, 0.5 along the back, 1 hem on the other), at `b`. */
function coatAt(a: number, b: number, more = 0): [number, number] {
  const s = Math.abs(a - 0.5) * 2, sg = a < 0.5 ? 1 : -1, thin = 0.86 + 0.14 * smooth(1.5, 3.2, b) - 0.06 * smooth(COAT - 1.6, COAT, b), fold = Math.max(0, s - 0.6) * (Math.sin(b * 5.1) * 0.5 + Math.sin(b * 8.3 + 1) * 0.35) * 0.16;
  if (s < 0.62) { const w = (s / 0.62) * 1.62, R = 0.56 * thin + more; return [sg * R * Math.sin(w), 0.78 + R * 1.02 * Math.cos(w)]; }
  const t = (s - 0.62) / 0.38, show = 0.34 * smooth(HIP - 1.15, HIP - 0.25, b); return [sg * ((0.56 + 0.12 * t) * thin + more + fold), 0.78 - 0.02 - (0.58 - show) * t + 0.02 * Math.sin(b * 5.1) * t];
}
function build() {
  const k = new Shapes(), H = HUE;
  // ---- the coat: quilted back, a red band with buttons on each flank, a pale hem, lined with orange
  const part = (a0: number, a1: number, n: number, col: number, kind: number, more = 0, b0 = 1.62, b1 = COAT, flip = false) => k.add(cloth(Math.max(1, Math.round((b1 - b0) / 0.15)), n, (u, v) => { const b = b0 + (b1 - b0) * u, a = a0 + (a1 - a0) * v, [x, y] = coatAt(a, b, more); return [x, y, b, a * 2.6, b]; }, flip), col, kind);
  part(0.29, 0.71, 12, H.coat, QUILT); for (const [a, b] of [[0.215, 0.29], [0.71, 0.785]]) part(a, b, 2, H.tomato, PLAIN, 0.025); for (const [a, b] of [[0.05, 0.215], [0.785, 0.95]]) part(a, b, 4, H.coat, QUILT); for (const [a, b] of [[0.0, 0.05], [0.95, 1.0]]) part(a, b, 2, H.piping, PLAIN, 0.03);
  for (const a of [0.213, 0.292, 0.708, 0.787]) part(a - 0.006, a + 0.006, 1, H.piping, PLAIN, 0.045);
  part(0, 1, 10, H.lining, PLAIN, -0.03, 1.62, COAT, true);
  for (let b = 2.5; b < COAT - 0.3; b += 0.62) for (const s of [-1, 1]) { const [x, y] = coatAt(s > 0 ? 0.252 : 0.748, b, 0.035); k.push(x, y, b, 0, (s * Math.PI) / 2, 0).add(new THREE.SphereGeometry(0.095, 10, 6).scale(1, 1, 0.55), H.brass, BRASS).ball(0xa85a10, 0, 0, 0.045, [0.05, 0.05, 0.02], PLAIN, 0, 6).pop(); }
  // a half belt, just where his length is let out
  { const b = MADE - END; part(0.02, 0.98, 14, H.tomato, PLAIN, 0.045, b - 0.03, b + 0.3); for (const z of [b - 0.05, b + 0.3]) part(0.02, 0.98, 14, H.piping, PLAIN, 0.06, z, z + 0.05); }
  // belly, from throat to tail
  k.add(cloth(120, 8, (u, v) => { const b = 1.3 + (COAT + 0.2 - 1.3) * u, a = -0.35 + v * (Math.PI + 0.7); return [0.47 * Math.cos(a), 0.62 - 0.36 * Math.sin(a), b, v, b]; }), newt(0.75), SKIN);
  // a neck, seen when he stands up or looks round
  k.rope(newt(0.72, 0), [[0, 0.82, 0.95], [0, 0.76, 1.5], [0, 0.74, 2.2]], u => 0.4 + 0.06 * u, 6, 14, SKIN);
  // little brass castors under the middle, where he has no feet
  for (let b = 4.4; b < HIP - 1.2; b += 2.3) for (const s of [-1, 1]) { k.box(H.brass, 0.07, 0.2, 0.12, s * 0.5, 0.18, b, BRASS); k.push(s * 0.5, 0.125, b, 0, 0, Math.PI / 2).add(new THREE.CylinderGeometry(0.125, 0.125, 0.1, 12), 0x2a1838, PLAIN).add(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 10), H.brass, BRASS).pop(); }
  // pockets, and what a porter carries in them
  for (let i = 0, b = 3.5; b < COAT - 1.4; i++, b += 2.05) for (const s of [-1, 1]) {
    k.push(s * 0.665, 0.27, b, 0, (s * Math.PI) / 2, 0); k.box(H.coatDark, 0.62, 0.33, 0.09, 0, 0, 0, QUILT, 0, 1.04); k.box(H.piping, 0.68, 0.06, 0.12, 0, 0.32, 0); const j = (i * 2 + (s > 0 ? 0 : 3)) % 7;
    if (j === 0) { k.box(0xffc040, 0.11, 0.62, 0.04, -0.15, 0.08, 0, PLANK); k.rope(H.tomato, [[0.12, 0.1, 0], [0.16, 0.42, 0]], 0.05, 1, 6); k.rope(H.brass, [[0.16, 0.42, 0], [0.18, 0.6, 0]], 0.025, 1, 5, BRASS); }
    if (j === 1) { k.push(0, 0.3, 0, 0, 0, 0.2).add(new THREE.CylinderGeometry(0.1, 0.1, 0.44, 9), H.cream, PLASTER).add(new THREE.CylinderGeometry(0.102, 0.102, 0.06, 9), H.tomato).pop(); }
    if (j === 2) { k.push(-0.08, 0.2, 0, 0, 0, 0.16).box(H.cream, 0.34, 0.26, 0.02, 0, 0, 0).box(H.tomato, 0.07, 0.07, 0.03, 0, 0.13, 0).pop(); k.push(0.1, 0.2, -0.03, 0, 0, -0.2).box(0x7fe0d0, 0.32, 0.24, 0.02, 0, 0, 0).pop(); }
    if (j === 3) { for (let q = 0; q < 6; q++) k.rope([0xffa224, 0xff5a4a, 0xfff0d8][q % 3], [[0.02, 0.44, 0], [-0.16 + q * 0.07, 0.66 + (q % 2) * 0.06, 0]], t => 0.045 * (1 - t * 0.6), 2, 5); k.rope(H.wood, [[0, 0.1, 0], [0.02, 0.46, 0]], 0.025, 1, 5); }
    if (j === 4) { k.turn(0x2ab0c8, [[0.02, 0], [0.11, 0.02], [0.13, 0.2], [0.115, 0.2], [0.1, 0.05]], 0, 0.28, 0, 12); k.push(0.14, 0.38, 0).add(new THREE.TorusGeometry(0.055, 0.016, 5, 10), 0x2ab0c8).pop(); }
    if (j === 5) { k.push(-0.05, 0.42, 0).add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 16).rotateX(Math.PI / 2), H.brass, BRASS).add(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 16).rotateX(Math.PI / 2), H.cream, PLAIN, 0.5).box(0x3a1630, 0.02, 0.1, 0.1, 0, 0, 0).box(0x3a1630, 0.08, 0.02, 0.1, 0.03, 0, 0).pop(); }
    if (j === 6) { for (const [x, c] of [[-0.14, 0xff7a8a], [0.02, 0xffc040], [0.16, 0x7fe0d0]]) k.push(x, 0.24, 0, 0, 0, -x * 0.8).box(c, 0.09, 0.32, 0.05, 0, 0, 0, PLAIN, 0, 1).pop(); }
    k.pop();
  }
  // ---- his luggage: a whole house wants to be carried about at night
  const strap = (b: number, over: number, c = 0x5a2438) => { k.add(cloth(1, 14, (u, v) => { const [x, y] = coatAt(0.2 + 0.6 * v, b, 0.03); const up = Math.max(0, 1 - Math.abs(v - 0.5) / 0.32); return [x * (1 - up * 0.1), y + (up > 0 ? over * smooth(0, 0.35, up) : 0), b - 0.05 + u * 0.1, v * 3, u * 0.1]; }), c, PLAIN); };
  const TOP = 1.33, case_ = (b: number, w: number, h: number, d: number, c: number, trim: number, turn = 0, on = 0) => { k.push(0, TOP + on, b, 0, turn, 0); k.box(c, d, h, w, 0, 0, 0, PLANK, 0, 0.97); for (const z of [-0.36, 0.36]) k.box(trim, d + 0.03, h + 0.03, 0.09, 0, -0.01, z * w); for (const x of [-1, 1]) { k.box(H.brass, 0.05, 0.12, 0.1, x * (d / 2 + 0.01), h * 0.5, 0, BRASS); k.push(x * (d / 2 + 0.03), h * 0.56, 0, 0, Math.PI / 2, 0).add(new THREE.TorusGeometry(0.1, 0.022, 5, 10, Math.PI), trim).pop(); } k.pop(); };
  case_(4.55, 0.95, 0.42, 0.62, 0xf0402a, H.cream); case_(4.5, 0.62, 0.3, 0.5, 0x12a094, H.brass, 0.2, 0.42); strap(4.55, 0.74);
  { const b = 7.2; k.turn(H.cream, [[0.4, 0], [0.42, 0.02], [0.42, 0.42], [0.45, 0.42], [0.45, 0.54], [0.0, 0.56]], 0, TOP - 0.04, b, 20); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; k.push(Math.sin(a) * 0.425, TOP, b + Math.cos(a) * 0.425, 0, a, 0).box(0xff7a8a, 0.13, 0.4, 0.02, 0, -0.02, 0).pop(); } k.rope(H.tomato, [[0, TOP + 0.55, b - 0.42], [0, TOP + 0.6, b], [0, TOP + 0.55, b + 0.42]], 0.035, 6, 5); for (const s of [-1, 1]) k.push(s * 0.13, TOP + 0.62, b, 0, 0, s * 0.5).add(new THREE.TorusGeometry(0.1, 0.03, 5, 10).rotateY(Math.PI / 2 - 0.5), H.tomato).pop(); }
  // a front door, of course
  { const b = 10.2; k.push(0, TOP + 0.02, b, 0, 0, 0.06); k.box(H.cream, 0.98, 0.1, 2.05, 0, 0, 0); k.box(0xee3a24, 0.84, 0.08, 1.9, 0, 0.09, 0, PLANK); for (const [x, z, w] of [[-0.2, -0.5, 0.62], [0.2, -0.5, 0.62], [-0.2, 0.4, 0.8], [0.2, 0.4, 0.8]]) k.box(0xb82418, 0.28, 0.03, w, x, 0.17, z); k.ball(H.brass, 0.32, 0.24, -0.04, 0.07, BRASS); for (const x of [-0.5, 0.5]) k.box(0xffd8a0, 0.02, 0.06, 1.9, x, 0.1, 0); k.pop(); strap(9.55, 0.24); strap(10.85, 0.24); }
  // rolled mats, tied
  { const b = 13.5; for (const [x, y, c] of [[-0.19, 0.2, 0xd89a3a], [0.21, 0.2, 0xb82a4a], [0, 0.52, 0x12a094]]) { k.push(x, TOP + y - 0.06, b, Math.PI / 2, 0, 0).add(new THREE.CylinderGeometry(0.2, 0.2, 1.15, 14), c, COIR, 0, [1.3, 1.1]).add(new THREE.CylinderGeometry(0.1, 0.1, 1.17, 10), 0x5a2438, PLAIN).add(new THREE.CylinderGeometry(0.206, 0.206, 0.07, 14), H.cream).pop(); } strap(13.5, 0.66, 0xffd8a0); }
  // a lamp in a frame, that burns
  { const b = 16.1; k.box(H.wood, 0.6, 0.12, 0.6, 0, TOP - 0.04, b, PLANK); k.turn(H.brass, [[0.2, 0], [0.2, 0.05], [0.07, 0.1], [0.07, 0.2], [0.17, 0.26], [0.17, 0.3]], 0, TOP + 0.08, b, 12, BRASS); k.turn(0xffd070, [[0.13, 0], [0.19, 0.14], [0.17, 0.3], [0.08, 0.38]], 0, TOP + 0.36, b, 12, GLASS, 1.7); k.turn(H.tomato, [[0.3, 0], [0.12, 0.2], [0.05, 0.24], [0, 0.24]], 0, TOP + 0.66, b, 12); k.push(0, TOP + 0.93, b, 0, 0.6, 0).add(new THREE.TorusGeometry(0.09, 0.02, 5, 12), H.brass, BRASS).pop(); }
  // a crate with door knobs and bells
  { const b = 18.7; k.box(H.wood, 0.74, 0.36, 0.95, 0, TOP - 0.02, b, PLANK, 0, 1.05); k.box(0xc87a4a, 0.8, 0.07, 1.02, 0, TOP + 0.25, b, PLANK); for (let i = 0; i < 9; i++) k.ball([H.brass, 0xfff0d8, 0x7fe0d0][i % 3], -0.22 + (i % 3) * 0.22, TOP + 0.4 + (i % 2) * 0.05, b - 0.3 + Math.floor(i / 3) * 0.29, 0.13, i % 3 ? PLAIN : BRASS, 0, 9); strap(18.7, 0.36); }
  // bedding for himself, never used
  { const b = 21.4; k.push(0, TOP + 0.24, b, Math.PI / 2, 0, 0).add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 18), 0x2a62c8, QUILT, 0, [1.9, 0.8]).add(new THREE.CylinderGeometry(0.2, 0.2, 0.83, 14), H.cream).add(new THREE.CylinderGeometry(0.1, 0.1, 0.85, 10), 0xff7a8a).pop(); k.ball(H.cream, 0, TOP + 0.62, b, [0.36, 0.14, 0.32], PLAIN, 0, 12); strap(21.4, 0.72, 0xffd8a0); }
  // ---- the collar
  for (let i = 0; i < 3; i++) k.add(cloth(10, 24, (u, v) => { const a = v * TAU, r = 0.5 + 0.16 * Math.sin(u * Math.PI) + 0.02 * Math.sin(a * 9 + i), z = 1.38 + i * 0.17 + 0.2 * (u - 0.5); return [r * 0.98 * Math.sin(a), 0.76 + r * 0.92 * Math.cos(a), z, v * 3, u * 0.4]; }, true), [H.cream, H.tomato, H.cream][i], KNIT);
  // ---- hands: puffed sleeve, cuff, four round fingers
  for (const s of [1, -1]) { k.bone = s > 0 ? ARM : ARM + 1; const x = s * 0.5; k.ball(H.coat, x, 0.62, 2.02, [0.25, 0.3, 0.32], QUILT, 0, 14); k.turn(H.cream, [[0.14, 0], [0.18, 0.02], [0.18, 0.12], [0.15, 0.13]], x + s * 0.06, 0.24, 1.94, 12); k.ball(H.brass, x + s * 0.24, 0.3, 1.94, 0.04, BRASS, 0, 6); k.rope(newt(-9, 0), [[x + s * 0.04, 0.34, 1.96], [x + s * 0.08, 0.14, 1.88], [x + s * 0.1, 0.07, 1.76]], 0.1, 6, 9, SKIN); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.42 + s * 0.1; k.rope(HUE.skin, [[x + s * 0.1, 0.07, 1.8], [x + s * 0.1 + Math.sin(a) * 0.17, 0.08, 1.8 - Math.cos(a) * 0.17], [x + s * 0.1 + Math.sin(a) * 0.29, 0.045, 1.8 - Math.cos(a) * 0.29]], 0.042, 4, 6, SKIN); k.ball(HUE.belly, x + s * 0.1 + Math.sin(a) * 0.3, 0.05, 1.8 - Math.cos(a) * 0.3, 0.058, SKIN, 0, 8); } }
  // ---- the far end: his own feet, in slippers
  for (const s of [1, -1]) { k.bone = s > 0 ? LEG : LEG + 1; const x = s * 0.46, z = HIP; k.ball(newt(-9, 0), x, 0.5, z, [0.2, 0.32, 0.34], SKIN, 0, 14); k.rope(H.skin, [[x, 0.45, z + 0.05], [x + s * 0.05, 0.24, z + 0.05]], 0.13, 2, 9, SKIN); k.ball(H.slipper, x + s * 0.08, 0.17, z - 0.2, [0.23, 0.19, 0.44], KNIT, 0, 16); k.ball(H.cream, x + s * 0.08, 0.03, z - 0.14, [0.245, 0.055, 0.46], PLAIN, 0, 14); k.push(x + s * 0.06, 0.24, z + 0.05, Math.PI / 2).add(new THREE.TorusGeometry(0.15, 0.055, 7, 14), H.cream, KNIT, 0, [1, 0.3]).pop(); k.ball(H.cream, x + s * 0.08, 0.37, z - 0.4, 0.13, KNIT, 0, 10); } k.bone = 0;
  // the tail: a flat oar
  k.add(cloth(44, 30, (u, v) => { const b = COAT - 0.5 + (MADE - COAT + 0.5) * u, a = v * TAU, t = Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.6), rx = (0.36 * (1 - u) + 0.07) * t, ry = (0.42 - 0.1 * u + 0.1 * Math.sin(u * Math.PI)) * t; return [rx * Math.sin(a), 0.56 - 0.1 * u + ry * Math.cos(a), b, v * 2, b]; }, true), newt(0.38), SKIN);
  k.bone = TAG; k.rope(H.cream, [[0, 0.86, MADE - 0.5], [0.09, 0.6, MADE - 0.5], [0, 0.34, MADE - 0.5], [-0.09, 0.6, MADE - 0.5], [0, 0.86, MADE - 0.5]], 0.018, 12, 4); k.push(0.13, 0.42, MADE - 0.5, 0, 0, 0.25).box(H.cream, 0.025, 0.36, 0.28, 0, -0.32, 0).box(0xee3a24, 0.03, 0.2, 0.12, 0, -0.28, 0).box(0xee3a24, 0.03, 0.045, 0.045, 0, 0, 0).pop(); k.bone = 0;
  head(k); return k;
}
function head(k: Shapes) {
  const H = HUE, y0 = 0.86, z0 = 0.8; k.bone = HEAD;
  // broad, flat, kind
  k.push(0, y0, z0); { const g = new THREE.SphereGeometry(1, 48, 34), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = smooth(0.1, 1, -z), cheek = Math.exp(-((z + 0.05) ** 2) * 5) * 0.08; p.setXYZ(i, x * (0.6 + cheek + 0.1 * f), y * (y > 0 ? 0.42 - 0.13 * f : 0.38 - 0.08 * f) - 0.03 * f, z * 0.8); } g.computeVertexNormals(); k.add(g, newt(0.0), SKIN, 0, [4, 2]); } k.pop();
  // mouth, nostrils
  const M: V3[] = []; for (let i = 0; i <= 16; i++) { const a = (i / 16 - 0.5) * 2.5; M.push([Math.sin(a) * 0.655, y0 - 0.1 + 0.075 * Math.abs(Math.sin(a)) ** 2.2, z0 - 0.02 - Math.cos(a) * 0.775]); } k.rope(0x5a1a30, M, u => 0.022 * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.04 - 0.02))) + 0.006, 40, 5); for (const s of [-1, 1]) { k.ball(0x123a5a, s * 0.17, y0 + 0.13, z0 - 0.745, [0.03, 0.022, 0.02], PLAIN, 0, 7); k.ball(0xff8a8a, s * 0.55, y0 - 0.02, z0 - 0.46, [0.05, 0.075, 0.1], PLAIN, 0, 9); }
  // eyes, a bulge under each
  for (const s of [-1, 1]) { k.ball(newt(-9, 0), s * (EYE[0] - 0.07), EYE[1] - 0.03, EYE[2] + 0.02, [0.24, 0.24, 0.27], SKIN, 0, 16); k.ball(0xfff6e4, s * EYE[0], EYE[1], EYE[2], 0.225, PLAIN, 0.12, 18); }
  k.bone = EYES; for (const s of [-1, 1]) { const d = new THREE.Vector3(s * 0.63, 0.06, -0.77).normalize(), c = (r: number, col: number, size: number, flat: number, glow = 0, off: [number, number] = [0, 0]) => { k.push(s * EYE[0] + d.x * r, EYE[1] + d.y * r + off[1], EYE[2] + d.z * r + off[0], 0, Math.atan2(d.x, d.z), 0).add(new THREE.SphereGeometry(size, 16, 10).scale(1, 1, flat), col, PLAIN, glow).pop(); }; c(0.158, 0xffa224, 0.17, 0.5, 0.35); c(0.205, 0x1c0a24, 0.122, 0.45); c(0.243, 0xffffff, 0.036, 0.6, 0.7, [-0.045, 0.055]); c(0.249, 0xffffff, 0.016, 0.6, 0.6, [0.04, -0.045]); }
  k.bone = LIDS; for (const s of [-1, 1]) k.push(s * EYE[0], EYE[1], EYE[2]).add(new THREE.SphereGeometry(0.282, 22, 11, 0, TAU, 0, Math.PI / 2), 0x3f8ab0, SKIN).add(new THREE.TorusGeometry(0.277, 0.018, 6, 24).rotateX(Math.PI / 2), H.skinDark).pop();
  k.bone = BROWS; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i / 3; k.rope(H.cream, [[s * (0.27 + u * 0.22), 1.33 - u * 0.01, 0.6 + u * 0.05], [s * (0.33 + u * 0.23), 1.4 - u * 0.04, 0.53 + u * 0.05], [s * (0.4 + u * 0.23), 1.37 - u * 0.08, 0.48 + u * 0.07]], t => 0.045 * Math.sin(Math.PI * (0.15 + t * 0.8)) + 0.012, 5, 6); }
  // a moustache as white as linen
  k.bone = JAW; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i / 3; k.rope(i % 2 ? 0xfff6e8 : 0xf4e2cc, [[s * 0.03, y0 + 0.02 - u * 0.04, z0 - 0.8], [s * (0.2 + u * 0.06), y0 - 0.02 - u * 0.07, z0 - 0.83 + u * 0.03], [s * (0.42 - u * 0.06), y0 - 0.12 - u * 0.05, z0 - 0.68], [s * (0.52 - u * 0.1), y0 - 0.1 - u * 0.12, z0 - 0.58]], t => 0.066 * Math.sin(Math.PI * (0.2 + t * 0.78)) + 0.008, 9, 7); }
  // the nightcap: a rolled band, stripes, and a tip that falls over
  k.bone = HEAD; k.push(0, 1.13, 0.98, 0.3); const R = 0.46; k.push(0, 0, 0, Math.PI / 2).add(new THREE.TorusGeometry(R, 0.1, 10, 28), H.cream, KNIT, 0, [3, 0.7]).pop();
  const cone = (y: number) => R * (1 - y * 0.62) + 0.02 * Math.sin(y * 9); for (let i = 0; i < 5; i++) { const a = i * 0.13, b = a + 0.13; k.turn(i % 2 ? H.cream : H.cap, Array.from({ length: 4 }, (_, j) => { const y = a + ((b - a) * j) / 3; return [cone(y), y] as [number, number]; }), 0, 0, 0, 26, KNIT); } k.pop();
  k.bone = CAP; const S: V3[] = [[0, 1.62, 1.14], [0, 1.86, 1.27], [0.03, 1.92, 1.55], [0.06, 1.72, 1.82], [0.08, 1.42, 1.93]], curve = new THREE.CatmullRomCurve3(S.map(p => new THREE.Vector3(...p))); for (let i = 0; i < 7; i++) { const pts: V3[] = []; for (let j = 0; j <= 4; j++) { const p = curve.getPoint((i + j / 4) / 7); pts.push([p.x, p.y, p.z]); } k.rope(i % 2 ? H.cap : H.cream, pts, u => 0.3 - 0.23 * ((i + u) / 7) ** 0.8, 4, 14, KNIT); } k.bone = POM; k.ball((x, y, z, o) => mix(0xfff6e8, 0xffd0a0, noise(x * 12, y * 12, z * 12), o), 0.08, 1.33, 1.95, 0.18, COIR, 0.05, 14);
  // the keys, on a red ribbon
  k.bone = KEYS; k.rope(H.tomato, [[-0.2, 0.62, 1.2], [0, 0.42, 1.08], [0.2, 0.62, 1.2]], 0.035, 8, 5); k.push(0, 0.24, 1.06, 0, 0.5).add(new THREE.TorusGeometry(0.17, 0.028, 7, 22), H.brass, BRASS).pop(); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.36; k.push(Math.sin(a) * 0.15, 0.24 - Math.cos(a) * 0.17, 1.06 - Math.sin(a) * 0.08, 0, 0.5 + a * 0.4, a * 0.7); k.add(new THREE.TorusGeometry(0.06, 0.02, 5, 12).translate(0, -0.05, 0), i % 2 ? 0xffd070 : H.brass, BRASS); k.box(i % 2 ? 0xffd070 : H.brass, 0.035, 0.24, 0.03, 0, -0.33, 0, BRASS); k.box(i % 2 ? 0xffd070 : H.brass, 0.09, 0.035, 0.03, 0.05, -0.33, 0, BRASS); k.box(i % 2 ? 0xffd070 : H.brass, 0.07, 0.035, 0.03, 0.045, -0.26, 0, BRASS); k.pop(); } k.bone = 0;
}

/** One end of him at each of two doors at the same time, and nothing between: for the board, where he looks out of the front and out of the back. `front`, `back`: where a door stands and which way it looks (`turn` 0: towards +z); `out`: how far each end is out, 0 to 1. Hand the result to `show` as `at`, with `long: 12`. */
export interface AtDoor { x: number; y: number; z: number; turn: number }
export function twoDoors(front: AtDoor, back: AtDoor, out: [number, number], long = 12): Pose['at'] {
  return (b, o) => { const head = b < long / 2, d = head ? front : back, u = head ? 3.2 * out[0] - b : 3.6 * out[1] - (long - b); return o.set(d.x + Math.sin(d.turn) * u, d.y, d.z + Math.cos(d.turn) * u, smooth(-0.75, -0.05, u)); };
}
export interface WendBody { group: THREE.Group; show(p: Pose): void; /** where a point of him is after `show`, in the group's space: `b` behind his nose, `up` above the floor, `side` */ point(b: number, up: number, side: number, out: THREE.Vector3): THREE.Vector3; triangles: number }
let made: Shapes | null = null;
export function createWendBody(): WendBody {
  const group = new THREE.Group(), k = (made ??= build()), N = 256, data = new Float32Array(N * 4), tex = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.FloatType); tex.magFilter = tex.minFilter = THREE.NearestFilter; group.name = 'wend-body';
  const bend: Bend = { uSpine: { value: tex }, uLay: { value: new THREE.Vector4(MADE, MADE, END, SPAN) }, uBone: { value: Array.from({ length: BONES }, () => new THREE.Matrix4()) } }, m = k.build({ mat: stuff({ bend, rim: 0.5, lit: { value: Array(SLOTS).fill(1) as number[] } }) }); m.customDepthMaterial = shade(bend); group.add(m); m.addEventListener('dispose', () => tex.dispose());
  const v = new THREE.Vector4(), O = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Vector3(), M = new THREE.Matrix4(), F = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), up = new THREE.Vector3(0, 1, 0);
  const read = (b: number, out: THREE.Vector3) => { const q = Math.max(0, Math.min(N - 1.001, (b / SPAN) * (N - 1))), i = Math.floor(q), f = q - i, j = i * 4; return out.set(data[j] * (1 - f) + data[j + 4] * f, data[j + 1] * (1 - f) + data[j + 5] * f, data[j + 2] * (1 - f) + data[j + 6] * f); }, width = (b: number) => data[Math.max(0, Math.min(N - 1, Math.round((b / SPAN) * (N - 1)))) * 4 + 3];
  const frame = (b: number, o: THREE.Matrix4) => { read(b, O); T.subVectors(read(b - 0.2, A), read(b + 0.2, B)); if (T.lengthSq() < 1e-8) T.set(1, 0, 0); T.normalize(); S.crossVectors(T, up).normalize(); Q.crossVectors(S, T); const w = Math.max(1e-4, width(b)); return o.makeBasis(S.multiplyScalar(w), Q.multiplyScalar(w), T.multiplyScalar(-w)).setPosition(O); };
  /** Bone `i`, turned about its own point; `on`: the bone that carries it. */
  const turn = (i: number, base: THREE.Matrix4, from: V3, rx: number, ry: number, rz: number, dx = 0, dy = 0, dz = 0) => { const q = PIV[i]; bend.uBone.value[i].copy(base).multiply(M.makeTranslation(q[0] - from[0] + dx, q[1] - from[1] + dy, q[2] - from[2] + dz)).multiply(M.makeRotationFromEuler(E.set(rx, ry, rz))).multiply(M.makeTranslation(-q[0], -q[1], -q[2])); };
  return { group, triangles: k.triangles,
    point(b, u, side, out) { frame(b, F); return out.set(side, u, 0).applyMatrix4(F); },
    show(p) {
      const L = p.long, rear = p.rear ?? 0, sway = p.sway ?? 1, step = p.step ?? 0, flat = p.flat ?? 0, tail = p.tail ?? 0; bend.uLay.value.x = L;
      for (let i = 0; i < N; i++) { const b = (i / (N - 1)) * SPAN; p.at(Math.min(b, L + 0.2), v); const e = L - b, f = smooth(3.4, 0, b); let y = rear * (0.95 * f * f + 0.35 * f), side = sway * 0.07 * Math.sin(b * 1.15 - step * 0.5) * smooth(0.8, 3, b); y += sway * 0.022 * (1 + Math.sin(step * 2 - b * 1.7)) * (1 - flat) - flat * 0.2 * smooth(1.5, 2.6, b) * smooth(-0.5, 1, e);
        if (e < 2.6) { const t = smooth(2.6, -0.2, e); y += tail * 1.1 * t * t; side += (p.tailSide ?? 0) * t * t + 0.14 * sway * t * Math.sin(step - 1); } data[i * 4] = v.x; data[i * 4 + 1] = v.y + y; data[i * 4 + 2] = v.z + side; data[i * 4 + 3] = v.w; }
      tex.needsUpdate = true; const st = p.stride ?? 0, h = PIV[HEAD];
      frame(h[2], F); const base = F.clone(); turn(HEAD, base, [0, 0, h[2]], p.pitch ?? 0, p.yaw ?? 0, p.roll ?? 0); const hd = bend.uBone.value[HEAD], on = (i: number, rx: number, ry: number, rz: number, dx = 0, dy = 0, dz = 0) => { const q = PIV[i]; bend.uBone.value[i].copy(hd).multiply(M.makeTranslation(q[0] + dx, q[1] + dy, q[2] + dz)).multiply(M.makeRotationFromEuler(E.set(rx, ry, rz))).multiply(M.makeTranslation(-q[0], -q[1], -q[2])); };
      const cap = p.cap ?? 0, cs = p.capSide ?? 0; on(CAP, cap, 0, cs); bend.uBone.value[POM].copy(bend.uBone.value[CAP]); const l = p.lids ?? 0.45; on(LIDS, l < 0.45 ? 1 - 1.1 * l : 0.5 - (l - 0.45) * 3, 0, 0); const shut = smooth(0.5, 0.95, l); on(EYES, 0, 0, 0, 0, (p.look?.[1] ?? 0) * 0.07 * (1 - shut), -(p.look?.[0] ?? 0) * 0.085 * (1 - shut) + 0.09 * shut); on(BROWS, 0, 0, 0, 0, (p.brows ?? 0) * 0.07 - Math.max(0, l - 0.45) * 0.1, 0); on(JAW, (p.jaw ?? 0) * 0.3, 0, 0, 0, -(p.jaw ?? 0) * 0.03, 0);
      frame(PIV[KEYS][2], F); turn(KEYS, F.clone(), [0, 0, PIV[KEYS][2]], p.keys ?? 0, 0, p.keysSide ?? 0);
      for (const [i, s] of [[0, 1], [1, -1]] as const) { const own = p.hands?.[i], a = step + (s > 0 ? 0 : Math.PI); frame(PIV[ARM][2], F); const lift = own ? 0 : Math.max(0, Math.sin(a)) * 0.16 * st; turn(ARM + i, F.clone(), [0, 0, PIV[ARM][2]], own ? own[0] : Math.cos(a) * 0.62 * st, 0, own ? own[1] * s : 0, 0, lift - (own ? 0 : 0.0) - flat * 0.1, 0); }
      const hb = L - (MADE - HIP); for (const [i, s] of [[0, 1], [1, -1]] as const) { const a = step + (s > 0 ? Math.PI : 0) + 0.6; frame(hb, F); turn(LEG + i, F.clone(), [0, 0, HIP], Math.cos(a) * 0.6 * st, 0, 0, 0, Math.max(0, Math.sin(a)) * 0.16 * st + flat * 0.12, 0); }
      frame(L - 0.5, F); turn(TAG, F.clone(), [0, 0, MADE - 0.5], 0.5 * Math.sin(step) * st + tail * 0.4, 0, 0.12 * Math.sin(step * 0.7));
    } };
}
