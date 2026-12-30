/** World 4's small folk, who are not small at all here: an ant on an errand, a snail (whatever is `big`), a bumblebee, a ladybird in a hurry, a spider in striped socks, a stag beetle that winds itself up, and a frog.
 * One skinned mesh for each. The models look along +x, with their feet at y = 0. */
import * as THREE from 'three';
import { lathe } from './art';
import { clamp, damp, smooth } from './actors-kit';
import { faces, rig, sew, sheet, type Joint, type Piece, type V3 } from './actors-cupboard-kit';
import type { Actors, Frame } from './contracts';
import { level, type CreatureKind, type Spawn } from './level';
import { glowMat, gp, taper } from './props-kit';
import { MORE, tallFixtures, type More } from './actors-tall-more';
import { sizeOf } from './sim-kit';
import { SPOON, spoonAt, spoonTime } from './sim-cupboard';
import { tickerPhase, type Enemy, type GameEvent, type State } from './sim';

const TAU = Math.PI * 2, C = new THREE.Color();
type Kind = 'ant' | 'snail' | 'bee' | 'bird' | 'spider' | 'stag' | 'frog' | More;
const ball = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, n = 16) => new THREE.SphereGeometry(1, n, Math.round(n * 0.7)).scale(rx, ry, rz).translate(x, y, z);
/** Two eyes, white with a dark middle that looks ahead; `lid`: how far the lids hang, which is most of a face. */
function eyes(out: Piece[], j: number, x: number, y: number, z: number, r: number, lid = 0, lidC = 0x222222) {
  for (const s of [1, -1]) { out.push([gp(ball(x, y, s * z, r, r * 1.1, r, 14), 0xfffaf0, 0.35), j], [gp(ball(x + r * 0.62, y - r * 0.05, s * (z + r * 0.38), r * 0.55, r * 0.62, r * 0.55, 10), 0x1a1220), j, true], [gp(ball(x + r * 0.98, y + r * 0.25, s * (z + r * 0.62), r * 0.17, r * 0.17, r * 0.17, 6), 0xffffff, 1), j, true]);
    if (lid) out.push([gp(new THREE.SphereGeometry(r * 1.12, 14, 8, 0, TAU, 0, Math.PI * lid).rotateZ(-0.45).translate(x, y, s * z), lidC), j]); }
}
const leg = (out: Piece[], j: number, p: V3[], r: number, c: number, foot?: number) => { out.push([gp(taper(p, u => r * (1 - 0.35 * u), 8, 7), c), j]); if (foot !== undefined) { const e = p[p.length - 1]; out.push([gp(ball(e[0] + r * 0.6, e[1] + r * 0.6, e[2], r * 1.9, r * 1.1, r * 1.3, 10), foot), j]); } };
const feeler = (out: Piece[], j: number, x: number, y: number, z: number, l: number, c: number, tip: number) => { for (const s of [1, -1]) out.push([gp(taper([[x, y, s * z], [x + l * 0.3, y + l * 0.8, s * (z + l * 0.2)], [x + l, y + l, s * (z + l * 0.45)]], () => 0.022, 8, 5), c), j, true], [gp(ball(x + l, y + l, s * (z + l * 0.45), 0.05, 0.05, 0.05, 8), tip, 0.7), j, true]); };
/** Joints: 0 everything, 1 body, 2 and 3 the two sets of legs, 4 and 5 what is special to each. */
const J = (b: [number, number], h: [number, number]): Joint[] => [[-1, 0, 0, 0], [0, b[0], b[1], 0], [0, 0, b[1], 0], [0, 0, b[1], 0], [1, h[0], h[1], 0], [1, h[0], h[1], 0]];
const walk = (b: THREE.Bone[], y: number, step: number, w: number, way = 0.09, up = 0.07) => { for (const [j, o] of [[2, 0], [3, Math.PI]] as const) b[j].position.set(Math.cos(step + o) * way * w, y + Math.max(0, Math.sin(step + o)) * up * w, 0); };

const MAKE: Record<Kind, () => { pieces: Piece[]; joints: Joint[]; reach?: number; pose: (b: THREE.Bone[], s: State, f: Frame, e: Enemy, w: number, step: number, i: number, sp: Spawn) => void }> = {
  ...MORE,
  /** On an errand, with a crumb of leaf held up like a parasol. */
  ant() {
    const out: Piece[] = [], a = 0xc8402a, d = 0x8a2420; out.push([gp(ball(-0.34, 0.4, 0, 0.29, 0.24, 0.24, 20), (x, _y, _z, o) => { o.set(Math.sin(x * 34) > 0.55 ? d : a); }, 0.1), 1], [gp(ball(0, 0.36, 0, 0.16, 0.14, 0.14), a, 0.1), 1], [gp(ball(0.31, 0.47, 0, 0.23, 0.22, 0.22, 20), a, 0.1), 1]); eyes(out, 1, 0.42, 0.53, 0.1, 0.085, 0.36, d); feeler(out, 1, 0.38, 0.64, 0.07, 0.2, d, 0xffc04a);
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const x = (k - 1) * 0.17; leg(out, (k + (s > 0 ? 0 : 1)) % 2 ? 2 : 3, [[x, 0.32, s * 0.1], [x + (k - 1) * 0.07, 0.4, s * 0.24], [x + (k - 1) * 0.16, 0.02, s * 0.33]], 0.03, d, 0x3a1a20); }
    const L = sheet((u, v) => { const q = v * 2 - 1, w = 0.3 * Math.sin(Math.PI * clamp(0.08 + u * 0.9, 0, 1)); return [-0.55 + u * 1.05, 0.98 + 0.12 * Math.sin(u * 3) + 0.05 * q * q, q * w]; }, 9, 6); out.push([faces(L, (x, _y, z, _k, o) => { o.set(Math.abs(z) < 0.035 || Math.abs(((x * 5 + Math.abs(z) * 3) % 1) - 0.5) > 0.42 ? 0xe9f59a : 0x6fb83a); }, 0.25), 4]); out.push([gp(taper([[-0.02, 0.45, 0], [0, 0.72, 0], [-0.05, 1.05, 0]], () => 0.026, 6, 6), 0x5a8a34), 4]);
    return { pieces: out, joints: J([0, 0.36], [0, 0.5]), pose(b, _s, f, _e, w, step, i) { walk(b, 0.36, step, w); b[1].position.y = 0.36 + 0.03 * Math.abs(Math.sin(step)) * w; b[1].rotation.z = 0.05 * Math.sin(step * 2) * w; b[4].rotation.set(0.2 * Math.sin(step + 1) * w, 0, 0.1 * Math.sin(step) * w + 0.04 * Math.sin(f.time * 2 + i)); } };
  },
  /** One unit high; `big` makes it a hill with eyes. He is never angry, he is only in the way. */
  snail() {
    const out: Piece[] = [], skinC = 0xe0a070, sole = 0xf6d2a0, body = lathe([[0, 0], [0.001, 0.001]], 4); void body; const slug = sheet((u, v) => { const a = v * TAU, x = -0.72 + u * 1.36, r = 0.2 * Math.pow(Math.sin(Math.PI * clamp(0.04 + u * 0.93, 0, 1)), 0.6), up = u > 0.72 ? (u - 0.72) * 1.35 : 0; return [x, Math.max(0, 0.13 + Math.sin(a) * r * 0.75 + up * (0.5 + 0.5 * Math.sin(a)) + up * 0.12), Math.cos(a) * r * 1.35]; }, 22, 14); out.push([faces(slug, (x, y, _z, _k, o) => { o.set(y < 0.06 ? sole : skinC).multiplyScalar(0.9 + 0.12 * Math.sin(x * 30)); }, 0.1), (x) => [0, 4, smooth(x, 0.18, 0.5)]]);
    // The shell: a tube that winds outwards, with bands.
    const N = 86, turns = 2.55, shell = sheet((u, v) => { const t = u * turns * TAU, R = 0.035 + 0.25 * Math.pow(u, 1.25), r = 0.035 + 0.215 * Math.pow(u, 1.15), a = v * TAU, q = R + Math.cos(a) * r; return [-0.1 + Math.cos(-t + 3.6) * q, 0.52 + Math.sin(-t + 3.6) * q, Math.sin(a) * r * 1.15 + 0.06 * (1 - u)]; }, N, 12); out.push([faces(shell, (_x, _y, _z, k, o) => { const row = Math.floor((k % (N * 2)) / 2), v = Math.floor(k / (N * 2)); o.set(v % 6 === 2 || v % 6 === 3 ? 0xfff0c8 : row % 9 < 2 ? 0x8a3a5a : 0xd9606a); }, 0.12), 1]);
    for (const s of [1, -1]) { out.push([gp(taper([[0.52, 0.36, s * 0.09], [0.58, 0.56, s * 0.13], [0.62, 0.74, s * 0.16]], () => 0.036, 7, 7), skinC, 0.1), 5], [gp(ball(0.63, 0.79, s * 0.165, 0.085, 0.09, 0.085, 14), 0xfffaf0, 0.35), 5], [gp(ball(0.69, 0.785, s * 0.185, 0.045, 0.05, 0.045, 10), 0x1a1220), 5, true], [gp(new THREE.SphereGeometry(0.095, 14, 8, 0, TAU, 0, 1.35).rotateZ(-0.35).translate(0.63, 0.79, s * 0.165), 0xc07a50), 5]); out.push([gp(ball(0.55, 0.28, s * 0.17, 0.05, 0.035, 0.03, 8), 0xf07a60, 0.2), 4, true]); } out.push([gp(taper([[0.63, 0.25, 0.1], [0.67, 0.225, 0], [0.63, 0.25, -0.1]], () => 0.014, 8, 5), 0x8a4030), 4, true]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, -0.1, 0.2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0.3, 0.1, 0], [4, 0.5, 0.36, 0]], reach: 1.3, pose(b, _s, f, _e, w, step, i) { const q = f.time * 1.6 + i; b[0].scale.set(1 + 0.05 * Math.sin(step * 0.9) * w, 1, 1); b[1].rotation.z = 0.06 * Math.sin(step * 0.9 + 1) * w; b[4].rotation.z = 0.05 * Math.sin(q); b[5].rotation.set(0.12 * Math.sin(q * 0.7), 0, 0.12 * Math.sin(q * 1.1) + (w ? 0 : 0.5)); } };
  },
  /** Far too heavy to fly. Nobody has told him either. */
  bee() {
    const out: Piece[] = [], fur = (x: number): number => (Math.abs(x - 0.02) < 0.115 || x < -0.3 ? 0x3a2436 : x < -0.18 ? 0xfff4dc : 0xffb422); { const g = new THREE.SphereGeometry(1, 34, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.06 * Math.sin(p.getX(i) * 31 + p.getY(i) * 23) * Math.sin(p.getZ(i) * 29 + p.getY(i) * 17); p.setXYZ(i, p.getX(i) * 0.47 * k, 0.44 + p.getY(i) * 0.4 * k, p.getZ(i) * 0.4 * k); } g.computeVertexNormals(); out.push([faces(g, (x, _y, _z, k, o) => { o.set(fur(x)).multiplyScalar(0.92 + 0.14 * ((k * 7) % 5) / 4); }, 0.14), 1]); }
    out.push([gp(ball(0.42, 0.5, 0, 0.2, 0.2, 0.24, 18), 0x3a2436, 0.06), 1]); eyes(out, 1, 0.54, 0.55, 0.12, 0.09, 0.42, 0x5a3a50); feeler(out, 1, 0.5, 0.66, 0.08, 0.17, 0x3a2436, 0xffd070); for (let k = 0; k < 3; k++) for (const s of [1, -1]) leg(out, k % 2 ? 2 : 3, [[(k - 1) * 0.17, 0.14, s * 0.16], [(k - 1) * 0.2, 0.0, s * 0.22], [(k - 1) * 0.2 - 0.06, -0.12, s * 0.2]], 0.028, 0x3a2436, 0xffb422);
    for (const s of [1, -1]) out.push([gp(sheet((u, v) => { const q = v * 2 - 1, w = 0.19 * Math.sin(Math.PI * clamp(0.1 + u * 0.86, 0, 1)); return [-0.02 - u * 0.12 + q * w, 0.8 + u * 0.38, s * (0.12 + u * 0.44)]; }, 7, 6), 0xdff4ff, 0.5), s > 0 ? 4 : 5]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.44, 0], [1, 0, 0.14, 0], [1, 0, 0.14, 0], [1, 0, 0.78, 0.1], [1, 0, 0.78, -0.1]], pose(b, _s, f, _e, w, _step, i) { const t = f.time + i, fl = Math.sin(t * 62) * 0.6 * w; b[1].position.y = 0.44 + 0.06 * Math.sin(t * 3.1) * w; b[1].rotation.z = -0.12 + 0.07 * Math.sin(t * 2.3); b[4].rotation.x = fl; b[5].rotation.x = -fl; b[2].rotation.z = 0.25 * Math.sin(t * 4); b[3].rotation.z = 0.25 * Math.sin(t * 4 + 1); } };
  },
  bird() {
    const out: Piece[] = [], spots: V3[] = [[0.12, 0.5, 0.2], [-0.16, 0.52, 0.2], [0.0, 0.3, 0.35], [-0.32, 0.32, 0.26], [0.24, 0.32, 0.29]]; out.push([faces(new THREE.SphereGeometry(1, 36, 20, 0, TAU, 0, Math.PI * 0.56).scale(0.47, 0.46, 0.4).translate(-0.04, 0.17, 0), (x, y, z, _k, o) => { o.set(Math.abs(z) < 0.02 ? 0x3a1420 : spots.some(p => Math.hypot(x - p[0], y - p[1], Math.abs(z) - p[2]) < 0.1) ? 0x2a1622 : 0xf03a22); }, 0.14), 1], [gp(ball(-0.04, 0.17, 0, 0.42, 0.09, 0.36), 0x2a1622), 1], [gp(ball(0.4, 0.27, 0, 0.17, 0.18, 0.21, 18), 0x2a1622), 1]); eyes(out, 1, 0.5, 0.33, 0.1, 0.09, 0.3, 0x5a3a48); feeler(out, 1, 0.46, 0.42, 0.07, 0.17, 0x2a1622, 0xffd070); for (let k = 0; k < 3; k++) for (const s of [1, -1]) leg(out, (k + (s > 0 ? 0 : 1)) % 2 ? 2 : 3, [[(k - 1) * 0.2, 0.15, s * 0.24], [(k - 1) * 0.25, 0.16, s * 0.38], [(k - 1) * 0.28, 0.02, s * 0.42]], 0.032, 0x2a1622, 0xffd070);
    return { pieces: out, joints: J([0, 0.17], [0, 0.5]), pose(b, _s, _f, _e, w, step) { walk(b, 0.17, step * 1.6, w, 0.08, 0.06); b[1].position.y = 0.17 + 0.035 * Math.abs(Math.sin(step * 1.6)) * w; b[1].rotation.z = -0.06 * w; } };
  },
  /** Eight legs, eight socks. He is only looking for the ninth. */
  spider() {
    const out: Piece[] = [], a = 0x5a4aa0, d = 0x2c2456; { out.push([faces(ball(0, 0.5, -0.02, 0.33, 0.35, 0.33, 24), (x, y, z, _k, o) => { o.set(Math.abs(y - 0.55 - 0.05 * Math.sin(Math.atan2(z, x) * 7)) < 0.05 ? 0xffc04a : a); }, 0.12), 1], [gp(ball(0, 0.28, 0.22, 0.2, 0.18, 0.18), a, 0.12), 1]); }
    for (const [s, y, r] of [[1, 0.32, 0.09], [-1, 0.32, 0.09], [2.3, 0.4, 0.045], [-2.3, 0.4, 0.045]] as const) out.push([gp(ball(s * 0.085, y, 0.37, r, r * 1.1, r, 12), 0xfffaf0, 0.4), 1], [gp(ball(s * 0.085, y - 0.01, 0.37 + r * 0.75, r * 0.5, r * 0.6, r * 0.4, 8), 0x1a1220), 1, true]); out.push([gp(taper([[-0.07, 0.17, 0.37], [0, 0.145, 0.39], [0.07, 0.17, 0.37]], () => 0.014, 7, 5), 0xffc04a, 0.3), 1, true]);
    for (let k = 0; k < 4; k++) for (const s of [1, -1]) { const z = 0.2 - k * 0.13, j = k % 2 ? 2 : 3, p: V3[] = [[s * 0.18, 0.36, z], [s * (0.44 + k * 0.03), 0.62 - k * 0.03, z * 1.3], [s * (0.6 + k * 0.03), 0.28, z * 1.6], [s * (0.55 + k * 0.03), 0.02 + k * 0.04, z * 1.6]]; const g = taper(p, () => 0.036, 20, 7); out.push([faces(g, (x, y, _z, _q, o) => { const low = y < 0.36 && Math.abs(x) > 0.4; o.set(low ? (Math.floor(y * 17 + 20) % 2 ? 0xf0502c : 0xfff0d8) : d); }, 0.15), j], [gp(ball(p[3][0], p[3][1], p[3][2] + 0.02, 0.055, 0.045, 0.075, 8), 0xf0502c, 0.15), j]); }
    out.push([gp(new THREE.CylinderGeometry(0.012, 0.012, 16, 5).translate(0, 8.8, -0.02), 0xf4f0ff, 0.7), 0, true]);
    return { pieces: out, joints: J([0, 0.5], [0, 0.5]), reach: 17, pose(b, _s, f, _e, w, _step, i) { const t = f.time * 3 + i; b[1].rotation.y = 0.2 * Math.sin(t * 0.4); for (const j of [2, 3]) { const q = Math.sin(t + (j === 2 ? 0 : 2)); b[j].scale.set(1 + 0.08 * q * w, 1 + 0.12 * q, 1); } } };
  },
  /** Front legs pawing, horns down; then he goes. */
  stag() {
    const out: Piece[] = [], a = 0x2f5ac0, d = 0x1c2a66; out.push([faces(ball(-0.14, 0.38, 0, 0.42, 0.29, 0.31, 26), (x, y, z, _k, o) => { o.set(Math.abs(z) < 0.025 && y > 0.4 ? d : y < 0.26 ? d : a).lerp(C.set(0x6fd0e8), 0.35 * Math.max(0, Math.sin(x * 9 + y * 6))); }, 0.12), 1], [gp(ball(0.3, 0.37, 0, 0.21, 0.2, 0.25, 18), d, 0.1), 1]); eyes(out, 1, 0.41, 0.46, 0.13, 0.085, 0.45, 0x3f6ad0);
    for (const s of [1, -1]) { const p: V3[] = [[0.42, 0.33, s * 0.1], [0.66, 0.4, s * 0.23], [0.86, 0.56, s * 0.17], [0.9, 0.72, s * 0.05]]; out.push([gp(taper(p, u => 0.062 * (1 - u * 0.7), 14, 8), 0xf08a28, 0.35), 4], [gp(taper([[0.7, 0.43, s * 0.22], [0.76, 0.56, s * 0.1]], u => 0.04 * (1 - u), 5, 6), 0xf08a28, 0.35), 4]); for (let k = 0; k < 3; k++) leg(out, (k + (s > 0 ? 0 : 1)) % 2 ? 2 : 3, [[(k - 1) * 0.25, 0.3, s * 0.2], [(k - 1) * 0.31, 0.34, s * 0.38], [(k - 1) * 0.36, 0.02, s * 0.42]], 0.042, d, 0xf08a28); }
    return { pieces: out, joints: J([-0.1, 0.36], [0.35, 0.36]), pose(b, s, f, _e, w, step, i) { const k = tickerPhase(s.t, i), wind = k < 0.55 ? smooth(k, 0.12, 0.5) : 0, go = k >= 0.55 ? 1 : 0; walk(b, 0.36, go ? step * 1.3 : f.time * 16 * wind, w * Math.max(go, wind), 0.12, 0.1); b[1].rotation.z = (wind * 0.22 - go * 0.1) * w + Math.sin(f.time * 50) * 0.02 * wind; b[1].position.set(-0.1 - 0.14 * wind, 0.36 - 0.05 * wind, 0); b[4].rotation.z = -0.35 * wind + 0.12 * go; } };
  },
  frog() {
    const out: Piece[] = [], a = 0x3fb85a, b0 = 0xeaf5a0; out.push([faces(ball(0, 0.02, 0, 0.36, 0.36, 0.33, 24), (x, y, z, _k, o) => { o.set(z > 0.12 && y < 0.1 ? b0 : Math.hypot(((x * 5 + 9.5) % 1) - 0.5, ((y * 5 + 9.5) % 1) - 0.5) < 0.24 && z < 0.2 ? 0x1f7a5a : a); }, 0.12), 1]); for (const s of [1, -1]) out.push([gp(ball(s * 0.17, 0.32, 0.12, 0.125, 0.13, 0.12, 14), a, 0.12), 1], [gp(ball(s * 0.17, 0.34, 0.19, 0.095, 0.1, 0.08, 14), 0xfff6c8, 0.5), 1], [gp(ball(s * 0.17, 0.35, 0.262, 0.05, 0.06, 0.03, 10), 0x1a1220), 1, true], [gp(taper([[s * 0.24, -0.08, 0.02], [s * 0.44, -0.02, 0.05], [s * 0.4, -0.34, 0.08], [s * 0.48, -0.56, 0.1]], () => 0.055, 12, 7), a, 0.1), s > 0 ? 2 : 3], [gp(ball(s * 0.5, -0.58, 0.14, 0.13, 0.035, 0.13, 10), 0xffb030, 0.2), s > 0 ? 2 : 3], [gp(taper([[s * 0.22, 0.02, 0.16], [s * 0.4, 0.16, 0.2], [s * 0.46, 0.34, 0.22]], () => 0.038, 8, 6), a, 0.1), s > 0 ? 4 : 5], [gp(ball(s * 0.47, 0.37, 0.23, 0.07, 0.07, 0.05, 8), 0xffb030, 0.2), s > 0 ? 4 : 5]); out.push([gp(taper([[-0.2, 0.1, 0.27], [0, 0.02, 0.33], [0.2, 0.1, 0.27]], () => 0.016, 10, 5), 0x1f5a3a), 1, true]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0, 0], [0, 0.24, -0.08, 0], [0, -0.24, -0.08, 0], [0, 0.22, 0.02, 0.16], [0, -0.22, 0.02, 0.16]], pose(b, s, f, _e, w, _step, _i, sp) { const u = clamp(spoonTime(sp, s.t)[1] / SPOON.air, 0, 1), rise = 1 - smooth(u, 0.25, 0.6), kick = w * Math.sin(f.time * 9) * 0.12; b[1].scale.set(1 - 0.12 * rise, 1 + 0.18 * rise, 1); for (const [j, q] of [[2, 1], [3, -1]] as const) { b[j].scale.y = 0.6 + 0.75 * rise; b[j].rotation.z = q * (0.5 - 0.7 * rise) + kick * q; } for (const [j, q] of [[4, 1], [5, -1]] as const) b[j].rotation.z = q * (rise * 0.5 - 0.6) + kick; } };
  },
};
const AS: Partial<Record<CreatureKind, Kind>> = { snuffer: 'ant', moth: 'bee', skater: 'bird', kitefish: 'spider', ticker: 'stag', spoon: 'frog', leaper: 'minnow', tosser: 'mouse', hotfoot: 'taper', darner: 'crane', roly: 'man' };
const FACE_ON: Kind[] = ['spider', 'frog'];

export function createTallfolk(): Actors {
  const group = new THREE.Group(), made = new Map<Kind, { g: THREE.BufferGeometry; m: ReturnType<(typeof MAKE)[Kind]> }>(), mat = glowMat({ life: false }, { roughness: 0.5, side: THREE.DoubleSide }); group.name = 'tallfolk';
  const all = level.spawns.map(sp => { const kind: Kind | undefined = sp.kind === 'moth' && level.waters.some(q => sp.x > q.x && sp.x < q.x + q.w && sp.y > q.y && sp.y < q.y + q.h) ? 'tadpole' : sp.big && sp.kind === 'snuffer' ? 'snail' : AS[sp.kind]; if (!kind) return null; let q = made.get(kind); if (!q) { const m = MAKE[kind](); made.set(kind, (q = { m, g: sew(m.pieces) })); } const r = rig(q.g, mat, q.m.joints, (q.m.reach ?? 1.6)); r.m.visible = false; group.add(r.m); return { kind, r, pose: q.m.pose, yaw: 0, step: 0, x: sp.x, dead: 0, how: 0, dir: 1, big: sp.big ?? 1, size: sp.big ?? 1 }; }), fixtures = tallFixtures(group);
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.72, 0.9, 32).rotateX(-1.45), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), Math.max(1, level.spawns.length * 2)), M = new THREE.Matrix4(); ring.frustumCulled = false; ring.renderOrder = 6; group.add(ring); let last: State | null = null;
  return { group,
    update(s, f) {
      last = s; const dt = Math.min(f.dt, 0.05); let rings = 0; fixtures(s, f);
      all.forEach((a, i) => { if (!a) return; const e = s.enemies[i], sp = level.spawns[i], m = a.r.m; if (e.alive) { a.dead = 0; a.how = 0; } else { if (!a.how) { a.how = 1; a.dir = s.face; } a.dead += dt; }
        const T = a.how === 2 ? 0.85 : 0.75, near = Math.abs(e.x - f.hx) < 28, front = FACE_ON.includes(a.kind); m.visible = near && a.dead < T;
        if (a.kind === 'frog' && near && e.alive) { const [, k] = spoonTime(sp, s.t), left = (sp.every ?? SPOON.every) - k; if (left < SPOON.ring) { for (const q of [0, 0.5]) { const u = (1 - left / SPOON.ring + q) % 1; ring.setMatrixAt(rings++, M.makeScale(0.35 + u * 1.1, 1, 0.35 + u * 1.1).setPosition(sp.x, level.id === 'dew' ? -3.1 : sp.y, 0.2)); } } if (!spoonAt(sp, s.t)[2]) m.visible = false; }
        if (!m.visible) { a.x = e.x; return; } const dir = e.vx < 0 ? -1 : 1, still = Math.abs(e.x - a.x) > 1 ? 0 : e.x - a.x; a.x = e.x; a.step += Math.abs(still) * (a.size > 1.2 ? 3 : 8.5); a.size = damp(a.size, sizeOf(s, sp), 9, dt);
        const to = front ? clamp((f.hx - e.x) * 0.12, -0.6, 0.6) : dir > 0 ? -0.42 : Math.PI + 0.42; a.yaw = a.yaw === 0 ? to : damp(a.yaw, to, 7, dt); const lift = a.kind === 'spider' ? -0.1 : 0;
        m.position.set(e.x, e.y + lift, 0); m.rotation.set(0, a.yaw, 0); m.scale.setScalar(a.size); a.pose(a.r.b, s, f, e, e.alive ? 1 : 0, a.step, i, sp);
        if (a.how) { const t = a.dead, gone = 1 - smooth(t, T - 0.2, T); if (a.how === 1) { const y = (0.24 + 0.76 * (1 - smooth(t, 0, 0.08)) + Math.sin(t * 36) * Math.exp(-t * 8) * 0.18), w = (1 + (1 - y) * 0.5) * gone * a.size; m.scale.set(w, Math.max(0.05, y) * gone * a.size, w); if (a.kind === 'bee' || a.kind === 'spider' || a.kind === 'frog' || a.kind === 'crane' || a.kind === 'minnow') m.position.y -= t * t * 9; } else { m.position.set(e.x + a.dir * t * 12 * (1 - t * 0.4), e.y + 7.5 * t - 14 * t * t + 0.4, t * 2.5); m.rotation.set(t * 5, a.yaw + t * 8, -a.dir * t * 15); m.scale.setScalar(gone * a.size); } }
      });
      ring.count = rings; ring.visible = rings > 0; ring.instanceMatrix.needsUpdate = true;
    },
    onEvent(e: GameEvent) { if (e.type !== 'stomp') return; const i = e.i ?? all.findIndex((a, k) => !!a && !!last && Math.abs(last.enemies[k].x - e.x) < 0.02 && Math.abs(last.enemies[k].y - e.y) < 0.02), a = all[i]; if (!a) return; const dash = !!last && (last.dashT > 0 || Math.abs(last.vx) > 12); a.how = dash ? 2 : 1; a.dir = last ? (dash ? last.dashDir : last.face) || 1 : 1; },
    reset() { last = null; for (const a of all) if (a) { a.dead = a.how = a.yaw = 0; } },
  };
}
