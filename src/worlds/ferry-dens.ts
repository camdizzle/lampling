/** Who lives in the cut earth under the quays of the Late Ferry, and in the rock under the rims of the Deep End: small lit rooms, seen from the side as in a doll's house. Everybody in them is asleep. All of it lies flat against the cut, before the front of the sea. */
import * as THREE from 'three';
import { BRASS, Build, CLOTH, GLASS, PLANK, type Glow, type P3 } from './ferry-kit';

const tone = new THREE.Color(), FLAT: P3 = [1, 1, 0.24];
/** A hollow with a lamp in it, `w` wide and `h` high, its floor at the origin. `round`: 0 an arch cut by somebody, 1 dug by paws. */
function hollow(k: Build, w: number, h: number, rim: number, warm: number, dark: number, lamp: [number, number], round: number) {
  const X = w / 2, out = (g: number) => { const n = 26, p: number[][] = []; for (let i = 0; i <= n; i++) { const a = -Math.PI * 0.12 * round + (i / n) * Math.PI * (1 + 0.24 * round), q = round ? 1 : 0.8, wob = round ? 0.05 * Math.sin(a * 5 + w * 3) : 0; p.push([Math.cos(a) * (X + g + wob), h * 0.34 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q * (h * 0.66 + g + wob)]); } p.push([-X - g + 0.12 * round, -g * 0.8], [X + g - 0.12 * round, -g * 0.8]); return p; };
  k.cut(rim, out(0.13), 0.02, 0.35, 0, 0.04); k.cut((x, y, _z, o) => { const m = k.m.elements, d = Math.hypot(x - m[12] - lamp[0], y - m[13] - lamp[1]) / (w * 0.62); o.set(warm).lerp(tone.set(dark), Math.min(1, d) ** 0.8); }, out(0), 0.035, 0, 0, 0.62);
  k.lamp(lamp[0], lamp[1] - 0.2, 0.06, 0xffd070, 0.62, 0x4a2a30, 1.4);
}
/** Somebody small under a quilt: ears or a cap, a shut eye, a nose. */
function small(k: Build, x: number, y: number, s: number, fur: number, cap: number | null, side: number) {
  k.push(x, y, 0.09, 0, [s * side, s, s * 0.24]); k.ball(fur, 0.3, 0, 0.2, 0, 0, 0.16, 0.86, 11); k.ball(fur, 0.12, 0.27, 0.13, 0.05, 0, 0.16, 0.8, 9); k.ball(0x5a2a3a, 0.045, 0.38, 0.15, 0.06, 0, 0, 1, 7); k.rope(0x4a2434, [[0.07, 0.2, 0.3], [0.13, 0.165, 0.32], [0.19, 0.2, 0.3]], 0.016, 5, 4);
  if (cap === null) for (const e of [-0.08, -0.24]) { k.ball(fur, 0.13, e, 0.45, e * 0.2, 0, 0.16, 1.05, 9); k.ball(0xffa0a0, 0.07, e, 0.45, 0.12, 0, 0.12, 1.05, 8); } else { k.rope(cap, [[-0.06, 0.34, 0], [-0.14, 0.58, 0], [-0.34, 0.62, 0], [-0.48, 0.38, 0.05]], t => 0.2 * (1 - t) ** 0.7 + 0.03, 8, 8, CLOTH, 0.1); k.ball(0xfff4e0, 0.07, -0.49, 0.33, 0.05, 0, 0.15, 1, 8); } k.pop();
}
const quilt = (k: Build, x0: number, x1: number, y: number, h: number, c: number, d: number) => k.skin((u, v) => { const x = x0 + (x1 - x0) * u, b = Math.sin(u * Math.PI) ** 0.4 * (0.86 + 0.14 * Math.sin(u * 9)); return [x, y + v * h * b, 0.08 + 0.06 * Math.sin(v * Math.PI * 0.9)]; }, 18, 4, (x, py, _z, o) => { const q = Math.floor((x + 40) * 2.6) + Math.floor((py + 40) * 3.2); o.set(q & 1 ? c : d); }, CLOTH, 0.14);
export interface Den { x: number; y: number; z: number; w: number; h: number; kind: 'nest' | 'bed' | 'jars' | 'kettle'; rock?: boolean; side?: number }
export function dens(k: Build, g: Glow[], all: Den[]) {
  for (const [n, d] of all.entries()) {
    const s = d.side ?? (n & 1 ? -1 : 1), lamp: [number, number] = [s * d.w * 0.27, d.h * 0.72], rim = d.rock ? 0xa8ffd8 : 0xffb08a; k.push(d.x, d.y, d.z); hollow(k, d.w, d.h, rim, 0xffc070, d.rock ? 0x7a3a5a : 0x8a2c3a, lamp, d.rock ? 0 : 1); const X = d.w / 2;
    if (d.kind === 'nest') { small(k, -0.55 * s, 0.16, 0.95, 0xd8a078, null, 1); small(k, 0.02, 0.12, 0.72, 0xf0c090, null, 1); small(k, 0.44, 0.1, 0.56, 0xe8b080, null, -1); quilt(k, -X * 0.74, X * 0.62, 0.02, 0.36, 0x3a9ab0, 0xfff0d8); }
    if (d.kind === 'bed') { k.box(0xb8604a, d.w * 0.74, 0.14, 0.07, 0, 0.26, 0.07, PLANK); for (const q of [-1, 1]) k.box(0xb8604a, 0.1, q === s ? 0.62 : 0.98, 0.07, q * d.w * 0.37, 0, 0.07, PLANK); k.push(-s * d.w * 0.2, 0.44, 0.07, 0, FLAT); k.ball(0xfff8ec, 0.34, 0, 0.02, 0, CLOTH, 0.2, 0.5, 12); k.pop(); small(k, -s * d.w * 0.19, 0.44, 0.9, 0xffd0a8, 0xe8402e, s); quilt(k, s > 0 ? -d.w * 0.1 : -d.w * 0.36, s > 0 ? d.w * 0.36 : d.w * 0.1, 0.38, 0.42, 0xf0b040, 0xe85a5a); }
    if (d.kind === 'jars') for (const y of [0.02, 0.78]) { if (y > 0.4) k.box(0xa85a48, d.w * (y > 1 ? 0.5 : 0.78), 0.08, 0.1, 0, y - 0.08, 0.07, PLANK); const m = Math.floor(d.w * (y > 1 ? 1.0 : 1.7)); for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * 0.42, c = [0xff8a4a, 0x6af0c0, 0xffd050, 0xff7ab0, 0x8ab8ff][(i * 3 + n + (y > 0.4 ? 2 : 0)) % 5]; if (Math.abs(x - lamp[0]) < 0.3 && y > 0.4) continue; k.push(x, y, 0.09, 0, FLAT); k.turn(c, [[0.12, 0], [0.17, 0.05], [0.17, 0.32], [0.1, 0.42]], 0, 0, 0, 9, GLASS, 0.75); k.turn(0xa85a3a, [[0.13, 0.4], [0.13, 0.49], [0.001, 0.5]], 0, 0, 0, 8); k.pop(); } }
    if (d.kind === 'kettle') { k.push(-s * d.w * 0.2, 0, 0.09, 0, FLAT); k.turn(0x3a3a5a, [[0.36, 0], [0.4, 0.1], [0.38, 0.62], [0.42, 0.68], [0.001, 0.7]], 0, 0, 0, 12); k.ball(0xff7a30, 0.17, 0, 0.32, 0.34, GLASS, 1.3, 0.8, 9); k.turn(0xffa224, [[0.2, 0.7], [0.27, 0.8], [0.22, 1.0], [0.08, 1.08]], 0, 0, 0, 11, BRASS); k.rope(0xffa224, [[0.22, 0.84, 0], [0.38, 0.9, 0], [0.44, 1.04, 0]], 0.05, 5, 6, BRASS); k.pop(); k.rope(0x3a3a5a, [[-s * d.w * 0.2 - 0.3 * s, 0.6, 0.06], [-s * d.w * 0.36, 0.9, 0.06], [-s * d.w * 0.36, d.h * 0.7, 0.06]], 0.07, 8, 6); k.push(s * d.w * 0.18, 0, 0, 0, 0.9); small(k, 0, 0.1, 1, 0xf0c8a0, 0x2a8a7a, -s); k.pop(); quilt(k, Math.min(0, s * d.w * 0.36), Math.max(0, s * d.w * 0.36), 0.0, 0.32, 0x8a5ac0, 0xffd8a0); }
    k.pop(); g.push({ x: d.x + lamp[0], y: d.y + lamp[1], z: d.z + 0.45, s: d.w * 0.75, c: 0xffa040, a: 0.3, live: 0.3 });
  }
}
