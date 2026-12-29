/** World 6: the solid things, by their `skin` in the level data: trodden snow, ice, a wall of it, stone, frozen fountains, snow clouds, green hills under a little snow, the works and the sledge. What bears him is always flat on top. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { Chunks, V, clamp, h1, lerp, smoothstep, type Mesher } from '../scenery-kit';
import type { Solid } from '../level';
import { bank, box, lump, mixc, pebble, sheet, stalk, woodCol, type Bags, type P3, type Theme } from './tall-kit';
import { metalOf, platesOf, wallOf } from './airy-stuff';

export interface ColdBags extends Bags { /** what is ice: smooth, and it shines */ ice: Chunks }
const Q = new THREE.Color();
export const SNOW = 0xf4f8ff, SHADE = 0x8fa6dc, WARM = 0xffb45a, RED = 0xd9483c, GOLD = 0xf3bd48, TEAL = 0x3f8f96;
/** The colour of snow: blue where it lies deep or in shade. */
export const snowCol = (x: number, y: number, z: number, o: THREE.Color, deep = 0) => { mixc(o, SNOW, SHADE, clamp(0.16 * noise(x * 0.7, y, z * 0.7) + deep, 0, 1)); const s = noise(x * 17, y * 17, z * 17); if (s > 0.82) o.multiplyScalar(1.12); return o; };
/** Ice, seen from the side: pale at the top, deep below, with bands and bubbles in it. */
export const iceCol = (x: number, y: number, z: number, o: THREE.Color, d: number) => { mixc(o, 0xd6f3ff, 0x4f9fd0, smoothstep(d, 0.05, 1.6)); o.lerp(Q.set(0x24508e), clamp((d - 1.2) / 6, 0, 0.85)); const b = noise(x * 0.35 + 4, y * 1.7, z * 0.4); if (b > 0.6) o.lerp(Q.set(0xbfeaff), (b - 0.6) * 1.1); const c = Math.abs(noise(x * 0.8 + y * 0.5, y * 0.3, 7) - 0.5); if (c < 0.018 && d < 5) o.lerp(Q.set(0xffffff), 0.55); return o; };
/** Icicles along an edge. */
export function icicles(m: Mesher, x0: number, x1: number, y: number, z: number, seed: number, long = 1, every = 0.34, thick = 1) {
  const r = rng(Math.floor(seed * 61) + 5); for (let x = x0 + 0.12; x < x1 - 0.08; x += every * (0.5 + r())) { const l = (0.16 + r() * r() * 1.1) * long, w = (0.045 + 0.05 * l) * thick; m.add(new THREE.ConeGeometry(w, l, 5, 1, true).rotateX(Math.PI).translate(x, y - l / 2, z + (r() - 0.5) * 0.12), (_x, Y, _z, o) => mixc(o, 0xeafaff, 0x7cc3ea, (y - Y) / l)); }
}
/** Snow that lies on top of something: soft edges, a little over the side. */
export function cap(m: Mesher, o: Solid, seed: number, thick = 0.42, zF = 1.72, zB = -4.4, over = 0.1) {
  const top = o.y + o.h; lump(m, { ...o, x: o.x - over, w: o.w + 2 * over, y: top - thick, h: thick }, (c, n, q) => { snowCol(c.x, c.y, c.z, q, n.y < 0.2 ? 0.28 : 0); }, { round: Math.min(1.1, o.w * 0.3), roll: Math.min(0.24, thick * 0.42), rough: 0.12, zF, zB, step: 0.5 });
  const r = rng(Math.floor(seed * 43) + 1), n = Math.round(o.w * 0.8); for (let i = 0; i < n; i++) { const x = lerp(o.x + 0.3, o.x + o.w - 0.3, (i + r()) / n), R = 0.16 + r() * 0.24; m.add(new THREE.SphereGeometry(1, 9, 6).scale(R * 1.7, R * 1.1, R * 0.7).translate(x, top - thick - 0.02 + R * 0.25, zF - 0.12), (X, Y, Z, q) => snowCol(X, Y, Z, q, 0.25)); }
}
/** Ground that is only snow on top. */
function snowBank(b: ColdBags, o: Solid, seed: number) {
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.firm.at(x), deep = Math.min(o.h, 11);
  if (deep > 1) lump(m, { ...o, x: o.x + 0.12, w: o.w - 0.24, y: top - deep, h: deep - 0.25 }, (c, _n, q, d) => { const l = d * 0.62 + 0.8 * noise(c.x * 0.22, 3) + 0.25 * noise(c.x * 1.1, 5), i = Math.floor(l), S = [0xdbe6fb, 0xa9bce6, 0x7d8cc4, 0x5a6098, 0x4b4a7c, 0x5a5488]; mixc(q, S[Math.min(5, i)], S[Math.min(5, i + 1)], smoothstep(l - i, 0.7, 1)); q.multiplyScalar(0.84 + 0.28 * noise(c.x * 3, c.y * 4, c.z * 3)); }, { round: 1.1, rough: 0.4, roll: 0.35, step: 0.6, zF: 1.62, zB: -4.6 });
  cap(m, o, seed, Math.min(0.62, o.h * 0.7)); const r = rng(Math.floor(seed * 91) + 3); if (deep < 2) return; for (let i = 0; i < o.w * 0.3; i++) pebble(m, o.x + 0.8 + r() * (o.w - 1.6), top - 2.2 - r() * Math.min(5, deep - 3), 1.34, 0.12 + r() * r() * 0.4, [0x8a90b4, 0x6a6f9c, 0xa8a4c0][i % 3], r() * 99);
  icicles(b.ice.at(x), o.x + 0.3, o.x + o.w - 0.3, top - 0.58, 1.62, seed, 0.75, 0.62);
}
function iceBlock(b: ColdBags, o: Solid, seed: number, wall: boolean) {
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.ice.at(x), h = Math.min(o.h, 14); lump(m, { ...o, y: top - h, h }, (c, n, q, d) => { iceCol(c.x, c.y, c.z, q, wall ? d * 0.22 + 0.5 : d); if (n.y > 0.7) { mixc(q, 0xc4ecfb, 0x7cc4e8, noise(c.x * 0.5, 2, c.z * 1.1)); const s = Math.abs(noise(c.x * 0.28 + c.z * 0.5, 3, c.z * 0.9) - 0.5); if (s < 0.03) q.set(0xffffff); } }, { round: 0.35, roll: Math.min(0.16, h * 0.3), rough: wall ? 0.3 : 0.2, step: 0.5, zF: 1.68, zB: -4.4, f: 0.7 });
  // Things that lay there when it froze: leaves, a mitten, a fish.
  const r = rng(Math.floor(seed * 77) + 9); if (h > 2.4 && !wall) for (let i = 0; i < o.w / 4; i++) { const X = o.x + 0.8 + r() * (o.w - 1.6), Y = top - 1 - r() * Math.min(3, h - 1.6), k = r(), M = new THREE.Matrix4().compose(V(X, Y, 1.62), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, r() * 6)), V(1, 1, 0.25)); if (k < 0.55) b.firm.at(X).add(new THREE.SphereGeometry(0.22 + r() * 0.12, 8, 6).scale(1.5, 0.7, 1), [0xc9643c, 0xe0a040, 0x9a4a5a][i % 3], M); else { b.firm.at(X).add(new THREE.SphereGeometry(0.3, 10, 7).scale(1.5, 0.75, 1), 0xf0a458, M.clone()); b.firm.at(X).add(new THREE.ConeGeometry(0.24, 0.36, 4).rotateZ(-1.57).translate(-0.55, 0, 0), 0xe07a3a, M); } }
  if (o.h < 14) icicles(m, o.x + 0.2, o.x + o.w - 0.2, o.y + 0.04, 1.35, seed, wall ? 0.35 : 1.2, wall ? 0.22 : 0.4);
  // A little snow blown into the corner at the back.
  for (let i = 0; i < o.w * 0.28; i++) { const X = o.x + 0.8 + r() * Math.max(0.1, o.w - 1.6), R = 0.5 + r() * 0.8; b.firm.at(x).add(new THREE.SphereGeometry(1, 11, 7).scale(R * 1.9, R * 0.5, R * 0.8).translate(X, top, -3.4 - r() * 0.9), (a, c, d, q) => snowCol(a, c, d, q, 0.08)); }
}
/** A fountain that froze while it was playing. */
function fountain(b: ColdBags, o: Solid, seed: number) {
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.ice.at(x), R = o.w / 2; iceBlock(b, { ...o, y: top - 0.9, h: 0.9 }, seed, false); m.add(new THREE.CylinderGeometry(R * 0.55, R * 0.8, 13, 16, 12).translate(x, top - 7.2, -0.9), (X, Y, Z, q) => iceCol(X, Y, Z, q, (top - Y) * 0.4 + 0.5));
  const r = rng(Math.floor(seed * 31) + 2); for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, q = 0.5 + r() * 0.7, l = 3 + r() * 9, X = x + Math.cos(a) * R * 0.92, Z = -0.7 + Math.sin(a) * 1.9; stalk(m, [[X, top - 0.5, Z], [X + Math.cos(a) * 0.12, top - 1.4, Z], [X - Math.cos(a) * 0.3 * R, top - l * 0.6, Z * 0.85], [X - Math.cos(a) * 0.4 * R, top - l, Z * 0.8]], 0.3 * q, 0.05, (A, Y, C, o2) => iceCol(A, Y, C, o2, (top - Y) * 0.32), 8, 6); }
}
/** A cloud that has snow in it. */
function cloudOf(b: ColdBags, o: Solid, seed: number) {
  const x0 = o.x, x1 = o.x + o.w, top = o.y + o.h, m = b.firm.at((x0 + x1) / 2), r = rng(Math.floor(seed * 71) + 3), tint = (y: number, x: number, q: THREE.Color) => { mixc(q, 0xf6f8ff, 0x6f7fc4, clamp((top - y) / Math.min(o.h + 1, 4.6), 0, 1) * 0.95); q.lerp(Q.set(0xffb7a0), 0.22 * smoothstep(noise(x * 0.3, y * 0.5), 0.5, 0.85)); };
  lump(m, o, (c, _n, q) => tint(c.y, c.x, q), { round: 1.5, bulge: 0.3, rough: 0.16, roll: Math.min(0.5, o.h * 0.3), step: 0.55, zF: 1.7, zB: -4.2, f: 0.8 }); const n = Math.round(o.w * 1.1);
  for (let i = 0; i < n; i++) { const x = lerp(x0 + 0.5, x1 - 0.5, (i + 0.5) / n) + (r() - 0.5) * 0.6, R = 0.7 + r() * 0.8, y = top - 0.35 - R * 0.8 - r() * Math.max(0, Math.min(o.h, 4) - 1.3); m.add(new THREE.SphereGeometry(1, 12, 8).scale(clamp(R * 1.25, 0.4, Math.min(x - x0, x1 - x) + 0.35), R * 0.82, R).translate(x, Math.min(y, top - R * 0.82 - 0.04), 0.55 + r() * 0.6), (X, Y, _Z, q) => tint(Y, X, q)); }
  for (let i = 0; i < o.w * 0.4; i++) { const x = x0 + 1 + r() * Math.max(0.1, o.w - 2), R = 0.9 + r() * 1.2; m.add(new THREE.SphereGeometry(1, 11, 7).scale(R * 1.4, R, R).translate(x, top - R * 0.45 + r() * 0.5, -3.9 - r() * 1.5), (X, Y, _Z, q) => tint(Y - 1, X, q)); }
}
const GREEN: Theme = { blade: [[0x3f8a4a, 0xb4e07a], [0x4f9a4a, 0xd0ec8a], [0x2f7a58, 0x94d69a]], moss: [0x4c9a52, 0xb8e67c], pebble: [0xbcc4d8, 0x98a2c4, 0xe4e6f0], stem: 0x5a9a4a, vein: 0xe8ffc0, soil: [0x5a4a5c, 0x7a6478, 0x48405c, 0x8c7484], petal: [0xffffff, 0xf3d0e8, 0xffe08a, 0xb4c8ff], heart: 0xf3a83a };
export const KNOLL = GREEN;
export function solid(b: ColdBags, o: Solid, seed: number, joinL: boolean, joinR: boolean) {
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.firm.at(x);
  switch (o.skin) {
    case undefined: case 'snow': snowBank(b, o, seed); break;
    case 'ice': iceBlock(b, o, seed, false); break;
    case 'icewall': iceBlock(b, o, seed, true); cap(m, o, seed, 0.4); break;
    case 'pillar': fountain(b, o, seed); break;
    case 'cloud': cloudOf(b, o, seed); break;
    case 'brick': wallOf(m, o, seed, 0x4f5c86, 0x8c9cc4, [0x9fb0d2, 0xdfeaf8], 0.32); if (o.h > 0.9) { for (let i = 0; i < o.w * 0.35; i++) { const X = o.x + 0.6 + h1(i + seed) * (o.w - 1.2); m.add(new THREE.SphereGeometry(1, 9, 6).scale(0.5 + 0.5 * h1(i * 3), 0.12, 0.3).translate(X, top, 1.5), SNOW); } icicles(b.ice.at(x), o.x + 0.2, o.x + o.w - 0.2, top - Math.min(0.45, o.h * 0.4), 1.74, seed, 0.7, 0.8); } break;
    case 'knoll': { bank(b, o, GREEN, seed, joinL, joinR); for (let i = 0; i < o.w * 0.3; i++) { const X = o.x + 0.8 + h1(i + seed) * Math.max(0.1, o.w - 1.6), R = 0.45 + 0.9 * h1(i * 3 + seed); m.add(new THREE.SphereGeometry(1, 12, 6).scale(R * 1.8, 0.16 + R * 0.12, R * 0.7).translate(X, top + 0.02, -2.4 - 2 * h1(i * 5)), (a, c, d, q) => snowCol(a, c, d, q)); } break; }
    case 'works': platesOf(m, o, seed, 0x2c4460, 0x6f9ab8, 0xb8d4e4, 0xf3bd48); break;
    case 'belt': { platesOf(m, { ...o, x: o.x + 0.5, w: o.w - 1, h: Math.min(o.h, 14) - 0.5, y: Math.max(o.y, top - 14) }, seed, 0x24364e, 0x4f7896, 0xf3bd48, 0xffe0a0); for (const X of [o.x + 0.55, o.x + o.w - 0.55]) m.add(new THREE.CylinderGeometry(0.42, 0.42, 3.4, 18).rotateX(1.57).translate(X, top - 0.55, 0), metalOf(0x9a6a2a, 0xffd890)); break; }
    case 'sled': { const h = Math.min(o.h, 6); lump(m, { ...o, y: top - h, h }, (c, n, q, d) => { if (d < 0.16 || n.y > 0.7) { woodCol(0x9a5a3a, 0xd89a64)(c.x, c.y, c.z, q); if (Math.abs(((c.z * 1.6 + 90) % 1) - 0.5) > 0.45) q.multiplyScalar(0.6); } else { mixc(q, 0xa8342c, 0xd9584a, noise(c.x * 0.6, c.y * 3, c.z)); if (Math.abs(d - 0.62) < 0.16) q.set(GOLD); if (d > h - 0.5) q.set(0x5a2a30); q.multiplyScalar(lerp(1, 0.6, clamp(d / 6, 0, 1))); } }, { round: 0.3, roll: 0.12, step: 0.5, zF: 1.55, zB: -3.8 }); for (let X = o.x + 0.9; X < o.x + o.w - 0.4; X += 1.7) m.add(new THREE.SphereGeometry(0.11, 8, 6).translate(X, top - 0.62, 1.6), 0xfff0c0); for (let i = 0; i < o.w * 0.3; i++) m.add(new THREE.SphereGeometry(1, 9, 6).scale(0.8 * (0.5 + h1(i + seed)), 0.18, 0.5).translate(o.x + 0.6 + h1(i * 7 + seed) * (o.w - 1.2), top, -2.8 - h1(i)), SNOW); icicles(b.ice.at(x), o.x + 0.2, o.x + o.w - 0.2, top - h + 0.05, 1.3, seed, 0.9, 0.5); break; }
  }
}
export type ColdFloor = 'plank' | 'branch' | 'grate';
/** Thin floors: ice, a board with snow on it, a branch of a fir, a grating. */
export function thinFloor(b: ColdBags, o: Solid, kind: ColdFloor, seed: number) {
  const x = o.x + o.w / 2, top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, m = b.firm.at(x);
  if (o.skin === 'ice') { const i = b.ice.at(x); lump(i, { ...o, y: top - 0.42, h: 0.42 }, (c, n, q, d) => { iceCol(c.x, c.y, c.z, q, d * 1.4); if (n.y > 0.7) mixc(q, 0xe2f8ff, 0x9ad8f4, noise(c.x * 0.8, 1, c.z * 1.4)); }, { round: 0.5, roll: 0.13, rough: 0.12, zF: 1.2, zB: -1.6, step: 0.3 }); icicles(i, x0 + 0.1, x1 - 0.1, top - 0.38, 0.9, seed, 1.15, 0.26); icicles(i, x0 + 0.4, x1 - 0.4, top - 0.38, -0.8, seed + 3, 1.6, 0.5); return; }
  if (kind === 'grate') { for (const z of [1.1, -1.3]) box(m, x0, x1, top - 0.3, top, z - 0.12, z + 0.12, metalOf(0x9a6a2a, 0xf0c070)); const n = Math.round(o.w / 0.36); for (let i = 0; i <= n; i++) { const X = lerp(x0 + 0.07, x1 - 0.07, i / n); box(m, X - 0.07, X + 0.07, top - 0.2, top, -1.3, 1.1, metalOf(0x35506e, 0x86b0cc)); } for (const X of [x0 + 0.3, x1 - 0.3]) stalk(m, [[X, top - 0.2, -1.2], [X, top - 1.4, -2.4], [X, top - 1.8, -4.4]], 0.09, 0.09, metalOf(0x35506e, 0x86b0cc), 8, 6); return; }
  if (kind === 'branch') { const d = h1(seed) < 0.5 ? 1 : -1; stalk(m, [[x - d * (o.w / 2 + 0.2), top - 0.2, -0.1], [x, top - 0.24, -0.1], [x + d * (o.w / 2 + 0.6), top - 0.5, -0.9], [x + d * (o.w / 2 + 2.4), top - 2.6, -4.6]], 0.08, 0.24, woodCol(0x4a3040, 0x7a5060), 16, 7); for (let i = 0; i < o.w * 9; i++) { const X = lerp(x0, x1, h1(i + seed)), z = (h1(i * 3 + seed) - 0.5) * 2.6; stalk(m, [[X, top - 0.16, z * 0.2], [X - d * 0.24, top - 0.2, z * 0.7], [X - d * 0.4, top - 0.42 - 0.2 * h1(i), z]], 0.07, 0.015, (_a, Y, _c, q) => mixc(q, 0x1f5a54, 0x4f9a7c, (Y - top + 0.7) * 1.6), 4, 4); } cap(m, { ...o, x: x0 + 0.15, w: o.w - 0.3 }, seed, 0.24, 0.85, -1.05, 0.02); return; }
  box(m, x0 + 0.02, x1 - 0.02, top - 0.32, top - 0.1, -1.5, 1.05, woodCol(0x6a4a5a, 0xa87a74)); cap(m, o, seed, 0.2, 1.0, -1.45, 0); for (const X of [x0 + 0.3, x1 - 0.3]) { stalk(m, [[X, top - 0.2, 0.7], [X, top - 1.1, -1.1], [X, top - 2, -3.6]], 0.1, 0.1, woodCol(0x5a3e50, 0x8a6470, 'y'), 6, 6); } icicles(b.ice.at(x), x0 + 0.1, x1 - 0.1, top - 0.3, 0.98, seed, 0.6, 0.3);
}
/** A fir, with the snow still on it. */
export function fir(m: Mesher, x: number, y: number, z: number, h: number, seed: number, seg = 11, snow = 1) {
  m.add(new THREE.CylinderGeometry(h * 0.025, h * 0.045, h * 0.4, 6).translate(x, y + h * 0.15, z), 0x4a3448); const n = 5; for (let i = 0; i < n; i++) { const u = i / n, R = h * 0.27 * (1 - u * 0.82), H = h * 0.34, Y = y + h * (0.16 + u * 0.72), g = new THREE.ConeGeometry(R, H, seg, 2, true), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), t = 0.5 - p.getY(k) / H, w = 1 + 0.16 * Math.sin(a * 5 + seed + i * 2) * t; p.setXYZ(k, p.getX(k) * w, p.getY(k) - 0.09 * H * Math.abs(Math.sin(a * 2.5 + i)) * t, p.getZ(k) * w); } g.computeVertexNormals(); m.add(g.rotateY(i + seed).translate(x, Y, z), (X, yy, Z, o) => { const t = (Y + H / 2 - yy) / H, s = noise(X * 1.4 + seed, yy * 1.1, Z * 1.4); mixc(o, 0x2f6a6a, 0x173f52, t); if (snow && (t < 0.4 + 0.5 * s)) snowCol(X, yy, Z, o, t * 0.5); }); }
}
/** Someone built from three balls. */
export function snowman(b: Bags, x: number, y: number, z: number, s: number, k: number) {
  const m = b.firm.at(x), S = (a: number, c: number, d: number, q: THREE.Color) => void snowCol(a, c, d, q); for (const [Y, R] of [[0.55, 0.7], [1.45, 0.5], [2.14, 0.36]]) m.add(new THREE.SphereGeometry(R * s, 16, 11).translate(x, y + Y * s, z), S); const c = [RED, TEAL, GOLD, 0x7a5ab0][k % 4]; m.add(new THREE.TorusGeometry(0.33 * s, 0.1 * s, 7, 18).rotateX(1.57).translate(x, y + 1.84 * s, z), c); sheet(b.thin.at(x), 5, 2, (v, u) => [x + 0.22 * s + (u - 0.5) * 0.2 * s, y + (1.84 - v * 0.8) * s, z + 0.4 * s], (v, _u, o) => o.set(Math.floor(v * 5) % 2 ? 0xffffff : c), v => 0.1 * v); m.add(new THREE.ConeGeometry(0.07 * s, 0.42 * s, 7).rotateX(1.57).translate(x + 0.04, y + 2.14 * s, z + 0.52 * s), 0xf08a34);
  for (const d of [-1, 1]) { m.add(new THREE.SphereGeometry(0.05 * s, 7, 5).translate(x + d * 0.13 * s, y + 2.24 * s, z + 0.33 * s), 0x1a1a30); stalk(m, [[x + d * 0.4 * s, y + 1.5 * s, z], [x + d * 0.85 * s, y + (1.7 + 0.3 * h1(k + d)) * s, z + 0.1], [x + d * 1.15 * s, y + (2 + 0.3 * h1(k + d)) * s, z + 0.1]], 0.05 * s, 0.03 * s, 0x5a3e50, 5, 5); } m.add(new THREE.CylinderGeometry(0.26 * s, 0.28 * s, 0.42 * s, 14).translate(x, y + 2.62 * s, z), 0x2a2a4a); m.add(new THREE.CylinderGeometry(0.44 * s, 0.44 * s, 0.06 * s, 16).translate(x, y + 2.42 * s, z), 0x2a2a4a);
}
/** A street lamp that burns: World 6 keeps its warmth in small places. */
export function lampPost(b: Bags, x: number, y: number, z: number, h: number, k = 0) {
  const m = b.firm.at(x); stalk(m, [[x, y - 0.3, z], [x, y + h * 0.6, z], [x, y + h, z]], 0.12, 0.07, 0x3a3a5c, 5, 7); m.add(new THREE.CylinderGeometry(0.24, 0.3, 0.3, 10).translate(x, y + 0.1, z), 0x3a3a5c); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; stalk(m, [[x + Math.cos(a) * 0.2, y + h, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.3, y + h + 0.62, z + Math.sin(a) * 0.3]], 0.025, 0.025, 0x3a3a5c, 2, 4); } m.add(new THREE.ConeGeometry(0.44, 0.3, 10).translate(x, y + h + 0.78, z), SNOW); b.glow.at(x).add(new THREE.CylinderGeometry(0.26, 0.18, 0.54, 10).translate(x, y + h + 0.32, z), k ? 0x9ad8ff : 0xffc46a); b.glows.add(x, y + h + 0.35, z + 0.4, 3.4, k ? 0x7cc0ff : 0xffac50, 0.62);
}
/** A house with somebody at home. */
export function cottage(b: Bags, x: number, y: number, z: number, w: number, h: number, seed: number) {
  const m = b.firm.at(x), c = [0xb45a50, 0x5f7ab0, 0x4f8a86, 0xc99a5a, 0x8a5f9a][Math.floor(h1(seed) * 5)], roof = h * 0.72; box(m, x - w / 2, x + w / 2, y - 1, y + h, z - w * 0.35, z, (X, Y, Z, o) => { mixc(o, C2(c, 0.62), c, noise(X * 0.8, Y * 3, Z)); if (Math.abs(((Y * 2.4 + 90) % 1) - 0.5) < 0.06) o.multiplyScalar(0.8); });
  sheet(m, 3, 1, (u, v) => [x + (u - 0.5) * w, y + h + (1 - Math.abs(u * 2 - 1)) * roof * (v ? 1 : 1) - 0, z - v * 0.01], (_u, _v, o) => o.set(c)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, y + h, z, x + w / 2, y + h, z, x, y + h + roof, z], 3)); g.computeVertexNormals(); m.add(g, C2(c, 0.85));
  for (const d of [-1, 1]) sheet(m, 5, 6, (u, v) => { const t = u * 1.12; return [x + d * (w / 2) * t * 1.02, y + h + roof * (1 - t) + 0.26 + 0.1 * Math.sin(v * 9 + u * 4), z + 0.4 - v * (w * 0.35 + 0.8)]; }, (_u, _v, o, p) => { snowCol(p.x, p.y, p.z, o, 0.05); }, undefined, d < 0);
  box(m, x + w * 0.18, x + w * 0.34, y + h + roof * 0.3, y + h + roof * 1.25, z - w * 0.22, z - w * 0.1, 0x7a5f78); m.add(new THREE.SphereGeometry(w * 0.11, 9, 6).scale(1, 0.4, 0.9).translate(x + w * 0.26, y + h + roof * 1.27, z - w * 0.16), SNOW);
  const win = (X: number, Y: number, W: number, H: number) => { box(m, X - W / 2 - 0.1, X + W / 2 + 0.1, Y - 0.1, Y + H + 0.1, z, z + 0.08, 0xf0e4e0); b.glow.at(X).add(new THREE.BoxGeometry(W, H, 0.06).translate(X, Y + H / 2, z + 0.08), 0xffc05c); box(m, X - 0.04, X + 0.04, Y, Y + H, z + 0.1, z + 0.14, 0xf0e4e0); box(m, X - W / 2, X + W / 2, Y + H * 0.5 - 0.04, Y + H * 0.5 + 0.04, z + 0.1, z + 0.14, 0xf0e4e0); m.add(new THREE.SphereGeometry(1, 8, 5).scale(W * 0.65, 0.12, 0.16).translate(X, Y - 0.08, z + 0.12), SNOW); b.glows.add(X, Y + H / 2, z + 0.5, W * 3, 0xffa848, 0.42); }; for (const d of [-1, 1]) win(x + d * w * 0.27, y + h * 0.42, w * 0.2, h * 0.32); win(x, y + h + roof * 0.2, w * 0.16, roof * 0.3); box(m, x - w * 0.09, x + w * 0.09, y - 1, y + h * 0.5, z, z + 0.1, 0x5a3448); m.add(new THREE.TorusGeometry(w * 0.055, 0.05, 6, 14).translate(x, y + h * 0.36, z + 0.16), 0x3f8a5a);
}
const C2 = (c: number, k: number) => new THREE.Color(c).multiplyScalar(k).getHex();
/** A heap of snow, for anywhere further back. */
export const drift = (m: Mesher, x: number, y: number, z: number, w: number, h: number) => m.add(new THREE.SphereGeometry(1, 16, 7).scale(w, h, w * 0.45).translate(x, y, z), (X, Y, Z, o) => { snowCol(X, Y, Z, o, clamp((y + h - Y) / (h * 2.4), 0, 0.5)); });
/** A toboggan. */
export function toboggan(m: Mesher, x: number, y: number, z: number, s: number, lean = 0, c = RED) { const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.25, lean)), V(s, s, s)); for (const d of [-1, 1]) { const g: P3[] = [[-1.1, 0.08, d * 0.34], [0.6, 0.06, d * 0.34], [1.1, 0.2, d * 0.34], [1.22, 0.6, d * 0.34]], t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(g.map(p => V(...p))), 12, 0.05, 5); m.add(t, 0xcfe0ee, M.clone()); for (const X of [-0.7, 0.5]) m.add(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 5).translate(X, 0.25, d * 0.34), 0x8a5a4a, M.clone()); } for (let i = -2; i <= 2; i++) m.add(new THREE.BoxGeometry(1.9, 0.07, 0.15).translate(-0.1, 0.46, i * 0.18), i % 2 ? c : 0xe0a860, M.clone()); }
