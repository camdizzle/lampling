/** World 5: the solid things. Each is known by its `skin` in the level data. What bears him is always flat on top. */
import * as THREE from 'three';
import { lathe, noise, rng } from '../art';
import { C, V, h1, lerp, smoothstep, clamp, type ColFn, type Mesher } from '../scenery-kit';
import type { Solid } from '../level';
import { bank, box, lump, mixc, sheet, stalk, woodCol, type Bags, type P3, type Theme } from './tall-kit';

const TAU = Math.PI * 2, Q = new THREE.Color();
export const LINEN = 0xfff4e2, SHADE = 0xb9b4d6, PEG = [0xb9854c, 0xe9bd80] as const;
/** Cloth: a colour, a second one, and how they meet. */
export const CLOTHS: [number, number, 'plain' | 'stripes' | 'checks' | 'dots' | 'hem'][] = [[0xfff4e2, 0xf4e6d2, 'plain'], [0xfff4e2, 0xd9523c, 'stripes'], [0xfff4e2, 0x4f82bd, 'stripes'], [0x4f82bd, 0xfff4e2, 'dots'], [0xf3bd48, 0xfff4e2, 'checks'], [0xd9523c, 0xfff4e2, 'checks'], [0xfff4e2, 0x6aa79a, 'hem'], [0xf0a48c, 0xfff4e2, 'hem']];
/** The colour of cloth number `k` at (u, v), both in units of length; `d`: how far from its lower edge. */
export function cloth(o: THREE.Color, k: number, u: number, v: number, d = 9) {
  const [a, b, how] = CLOTHS[((k % CLOTHS.length) + CLOTHS.length) % CLOTHS.length], f = (x: number) => x - Math.floor(x);
  const on = how === 'stripes' ? f(u * 1.7) < 0.42 : how === 'checks' ? f(u * 1.2) < 0.5 !== f(v * 1.2) < 0.5 : how === 'dots' ? Math.hypot(f(u * 1.6 + (Math.floor(v * 1.6) % 2) * 0.5) - 0.5, f(v * 1.6) - 0.5) < 0.24 : how === 'hem' ? d < 0.35 && d > 0.12 : false; return o.set(on ? b : a);
}
/** A clothes-peg, standing, its mouth at (x, y, z). */
export function peg(m: Mesher, x: number, y: number, z: number, s = 1, tilt = 0, c: readonly [number, number] = PEG) {
  const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, tilt)), V(s, s, s)), w = woodCol(c[0], c[1], 'y');
  for (const d of [-1, 1]) m.add(new THREE.BoxGeometry(0.12, 0.8, 0.16).translate(d * 0.085, 0.16, 0).rotateZ(-d * 0.09), w, M.clone()); m.add(new THREE.TorusGeometry(0.1, 0.032, 5, 10).translate(0, 0.2, 0.09), 0x9aa6b0, M.clone());
}
/** Something that hangs on a line: sheet, shirt, trousers, sock or towel; (x, y) the middle of its upper edge. */
export function hung(b: Bags, x: number, y: number, z: number, what: 'sheet' | 'shirt' | 'trousers' | 'sock' | 'towel', s: number, k: number, seed: number) {
  const m = b.thin.at(x), sway = (v: number) => 0.13 * s * v * v, fold = (u: number, v: number, w: number) => 0.13 * s * Math.sin(u * w * 3.1 + seed * 7) * (0.35 + v) + 0.07 * Math.sin(u * w * 7 + seed);
  const flat = (cx: number, w: number, l: number, y0 = y, taper = 0, nu = 14, nv = 8) => sheet(m, nv, nu, (v, u) => { const q = (u - 0.5) * w * (1 + taper * v); return [cx + q, y0 - v * l + 0.05 * s * Math.sin(u * 13 + seed) * v, z + fold(u, v, w)]; }, (v, u, o) => { cloth(o, k, (u - 0.5) * w * 1.1 + 40, v * l + 40, (1 - v) * l); }, v => sway(v));
  if (what === 'sheet') flat(x, 3.4 * s, 3.6 * s, y, 0, 18, 9); else if (what === 'towel') flat(x, 1.5 * s, 2.6 * s, y, 0, 8, 7);
  else if (what === 'shirt') { flat(x, 1.9 * s, 2.5 * s, y, 0.08, 12, 8); for (const d of [-1, 1]) sheet(m, 7, 5, (v, u) => [x + d * (0.85 + v * 0.75 + (u - 0.5) * 0.45 * (1 - v * 0.2)) * s, y - (v * 2.0 + Math.abs(u - 0.5) * 0.1) * s - 0.05, z + 0.12 * Math.sin(u * 6 + seed) - 0.05], (v, u, o) => { cloth(o, k, u * 0.6 + 40, v * 2 + 40, (1 - v) * 2); }, v => sway(v)); }
  else if (what === 'trousers') { flat(x, 1.5 * s, 0.9 * s, y, 0, 8, 3); for (const d of [-1, 1]) flat(x + d * 0.42 * s, 0.68 * s, 2.3 * s, y - 0.85 * s, 0.1, 6, 7); }
  else sheet(m, 10, 7, (v, u) => { const a = u * TAU, r = 0.3 * s * (1 + 0.12 * Math.sin(v * 5)), bend = v > 0.6 ? (v - 0.6) / 0.4 : 0; return [x + Math.cos(a) * r + bend * 0.75 * s, y - Math.min(v, 0.72) * 2.4 * s + Math.sin(a) * r * bend * 0.8 - bend * 0.1, z + Math.sin(a) * r * 0.6 * (1 - bend * 0.3)]; }, (v, _u, o) => { const c = CLOTHS[1 + (k % 5)]; o.set(v < 0.12 || v > 0.86 ? c[1] : Math.floor(v * 11) % 2 ? c[0] : c[1]); }, v => sway(v));
  const w = what === 'sheet' ? 1.5 : what === 'shirt' ? 0.7 : what === 'sock' ? 0 : 0.55; for (const d of w ? [-1, 1] : [0]) peg(b.firm.at(x), x + d * w * s, y - 0.05, z + 0.02, 0.62 * s + 0.12, d * 0.1);
}
/** A line from post to post with washing on it. */
export function washing(b: Bags, x0: number, x1: number, y: number, z: number, seed: number, s = 1, sag = 0.7, full = 0.8, posts = true) {
  const at = (x: number) => y - sag * (1 - (2 * (x - x0) / (x1 - x0) - 1) ** 2), r = rng(Math.floor(seed * 31) + 7), m = b.firm.at((x0 + x1) / 2); stalk(m, Array.from({ length: 7 }, (_, i) => { const x = lerp(x0, x1, i / 6); return [x, at(x), z] as P3; }), 0.045, 0.045, 0xf3dfb4, 24, 5);
  if (posts) for (const x of [x0, x1]) { const f = b.firm.at(x); stalk(f, [[x, y - 11 * s, z - 0.05], [x, y + 0.45, z - 0.05]], 0.16, 0.12, woodCol(0x8a5c38, 0xc79a64, 'y'), 4, 7); f.add(new THREE.SphereGeometry(0.2, 9, 7).translate(x, y + 0.55, z - 0.05), 0xd9523c); }
  for (let x = x0 + 1.6 * s; x < x1 - 1.4 * s;) { const q = r(), what = q < 0.3 ? 'sheet' : q < 0.55 ? 'shirt' : q < 0.7 ? 'towel' : q < 0.85 ? 'trousers' : 'sock', w = (what === 'sheet' ? 3.5 : what === 'shirt' ? 2.6 : 1.7) * s; if (x + w > x1 - 0.4) break; if (r() < full) hung(b, x + w / 2, at(x + w / 2) + 0.03, z, what, s * (0.9 + 0.2 * r()), Math.floor(r() * 97), r() * 9); x += w + 0.25 + r() * 0.9 * s; }
}
/** The front of a wall: a plain body, a cap to walk on, and bricks that stand out of it here and there. */
function wallOf(m: Mesher, o: Solid, seed: number, a: number, b: number, cap: [number, number], every = 0.3, zF = 1.55) {
  const top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, y0 = o.y, thick = Math.min(0.45, o.h * 0.4), nx = Math.max(1, Math.round(o.w / 3)), ny = Math.max(1, Math.round((o.h - thick) / 3)), body: ColFn = (x, y, z, q) => { mixc(q, a, b, noise(x * 0.5, y * 0.5, z)); q.multiplyScalar(0.8 + 0.25 * noise(x * 3, y * 3, z * 3)); };
  const g = new THREE.BoxGeometry(o.w - 0.04, o.h - thick, zF + 3.8, nx, ny, 1).translate(x0 + o.w / 2, y0 + (o.h - thick) / 2, (zF - 3.8) / 2); m.add(g, body);
  lump(m, { ...o, y: top - thick, h: thick }, (c, _n, q) => { mixc(q, cap[0], cap[1], noise(c.x * 0.9, c.y * 2, c.z * 0.9)); if (Math.abs(((c.x * 0.5 + 90) % 1) - 0.5) < 0.05) q.multiplyScalar(0.7); }, { round: 0.12, roll: Math.min(0.12, thick * 0.3), zF: zF + 0.22, zB: -3.95, step: 0.5 });
  const r = rng(Math.floor(seed * 53) + 9); for (let j = 0, y = top - thick - 0.42; y > y0 + 0.1; y -= 0.46, j++) for (let x = x0 + 0.1 + (j % 2) * 0.55; x < x1 - 0.5; x += 1.1) { if (r() > every) continue; const w = Math.min(1.02, x1 - x - 0.08), t = r(); Q.set(a).lerp(C(b), t).multiplyScalar(0.85 + 0.35 * r()); m.add(new THREE.BoxGeometry(w, 0.39, 0.16).translate(x + w / 2, y + 0.2, zF + 0.03 + 0.04 * t), Q.getHex()); }
}
/** Cloud, that is, washing: a heap of soft linen, flat where one walks. */
function cloudOf(b: Bags, o: Solid, seed: number) {
  const x0 = o.x, x1 = o.x + o.w, top = o.y + o.h, m = b.firm.at((x0 + x1) / 2), r = rng(Math.floor(seed * 71) + 3), tint = (c: THREE.Vector3 | { x: number; y: number; z: number }, q: THREE.Color) => { const d = clamp((top - c.y) / Math.min(o.h + 0.8, 4.4), 0, 1); mixc(q, 0xfffaf0, 0xc3b8de, d * 0.95); q.lerp(Q.set(0xffd9a8), 0.22 * smoothstep(noise(c.x * 0.4, c.y * 0.5, c.z * 0.4), 0.45, 0.8)); };
  lump(m, o, (c, _n, q) => tint(c, q), { round: 1.5, bulge: 0.3, rough: 0.16, roll: Math.min(0.5, o.h * 0.3), step: 0.55, zF: 1.7, zB: -4.2, f: 0.8 });
  // Folds that hang over the edge and swell below.
  const n = Math.round(o.w * 1.05); for (let i = 0; i < n; i++) { const x = lerp(x0 + 0.5, x1 - 0.5, (i + 0.5) / n) + (r() - 0.5) * 0.6, R = 0.75 + r() * 0.85, y = top - 0.35 - R * 0.8 - r() * Math.max(0, Math.min(o.h, 4) - 1.3), z = 0.55 + r() * 0.6; m.add(new THREE.SphereGeometry(1, 12, 8).scale(clamp(R * 1.25, 0.4, Math.min(x - x0, x1 - x) + 0.35), R * 0.82, R).translate(x, Math.min(y, top - R * 0.82 - 0.04), z), (X, Y, Z, q) => tint({ x: X, y: Y, z: Z }, q)); }
  for (let i = 0; i < o.w * 0.45; i++) { const x = x0 + 1 + r() * Math.max(0.1, o.w - 2), R = 0.9 + r() * 1.3; m.add(new THREE.SphereGeometry(1, 12, 8).scale(R * 1.4, R, R).translate(x, top - R * 0.45 + r() * 0.7, -3.8 - r() * 1.6), (X, Y, Z, q) => { tint({ x: X, y: Y - 1.2, z: Z }, q); }); }
  // Its seam, in blue thread, and now and then a peg that was forgotten.
  for (let x = x0 + 0.35; x < x1 - 0.5; x += 0.62) stalk(m, [[x, top - 0.06, 1.5], [x + 0.16, top - 0.02, 1.62], [x + 0.32, top - 0.07, 1.52]], 0.035, 0.035, 0x5c8fca, 4, 4);
  for (let i = 0; i < o.w / 9; i++) { const x = x0 + 1 + r() * (o.w - 2); peg(m, x, top - 0.55, 1.95, 0.85, (r() - 0.5) * 0.5); }
}
/** Folded sheets, one upon the other. */
function stackOf(m: Mesher, o: Solid, seed: number) {
  const top = o.y + o.h, L = 0.62, n = Math.min(7, Math.max(1, Math.round(o.h / L))), l = n < 7 ? o.h / n : L; for (let j = 0; j < n; j++) { const k = Math.floor(h1(seed + j * 3.3) * 40), dx = j ? 0.06 + 0.16 * h1(seed + j) : 0, y = top - (j + 1) * l; lump(m, { ...o, x: o.x + dx, w: o.w - 2 * dx, y, h: l - 0.02 }, (c, nn, q) => { cloth(q, k, c.x * 0.8 + 90, c.z * 0.8 + 90); if (nn.z > 0.6 && Math.abs(c.y - y - l * 0.5) < 0.09) q.multiplyScalar(0.72); q.multiplyScalar(1 - 0.05 * j); }, { round: 0.35, roll: Math.min(0.24, l * 0.4), zF: 1.7 - 0.12 * h1(seed + j * 2), zB: -3.8, step: 0.62 }); }
  if (n === 7) box(m, o.x + 0.1, o.x + o.w - 0.1, o.y, top - n * l + 0.1, -3.6, 1.5, (x, y, _z, q) => { cloth(q, 1, y * 0.9 + 50, x + 50); q.multiplyScalar(0.7); });
}
const metalOf = (a: number, b: number): ColFn => (x, y, z, q) => mixc(q, a, b, 0.5 + 0.5 * Math.sin(x * 1.3 + y * 3 + z * 2 + noise(x, y, z) * 5));
/** Plates with rivets. */
function platesOf(m: Mesher, o: Solid, seed: number, a: number, b: number, rim: number, rivet: number) {
  const top = o.y + o.h, h = Math.min(o.h, 14), x0 = o.x, x1 = o.x + o.w; lump(m, o, (c, n, q, d) => { metalOf(a, b)(c.x, c.y, c.z, q); if (d > 1.2) q.multiplyScalar(lerp(1, 0.55, clamp(d / 10, 0, 1))); if (n.y > 0.6) q.lerp(Q.set(rim), 0.35); }, { round: 0.35, roll: 0.14, step: 0.7, zF: 1.55, zB: -3.8 });
  box(m, x0 - 0.02, x1 + 0.02, top - 0.42, top - 0.14, 1.4, 1.74, metalOf(rim, 0xffe2a0)); const N = Math.max(1, Math.round(o.w / 3.4)); for (let i = 0; i <= N; i++) { const x = lerp(x0 + 0.12, x1 - 0.12, i / N); box(m, x - 0.12, x + 0.12, top - h + 0.1, top - 0.45, 1.5, 1.66, metalOf(a, rim)); for (let y = top - 0.9; y > top - Math.min(h, 7); y -= 0.75) m.add(new THREE.SphereGeometry(0.075, 6, 4).translate(x, y, 1.68), rivet); }
  for (let x = x0 + 0.5; x < x1 - 0.2; x += 0.85) m.add(new THREE.SphereGeometry(0.065, 6, 4).translate(x, top - 0.28, 1.75), rivet); void seed;
}
export function solid(b: Bags, o: Solid, th: Theme, seed: number, joinL: boolean, joinR: boolean) {
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.firm.at(x);
  switch (o.skin) {
    case undefined: bank(b, o, th, seed, joinL, joinR); break;
    case 'bale': { const k = Math.floor(h1(seed) * 8); lump(m, o, (c, _n, q, d) => { const j = Math.floor(d / 0.85 + 0.3 * noise(c.x * 0.6, 2)); cloth(q, k + j * 3, c.x + 90, d + c.z + 90); q.multiplyScalar((0.8 + 0.25 * noise(c.x * 2, c.y * 2, c.z * 2)) * (Math.abs(((d / 0.85) % 1) - 0.04) < 0.07 ? 0.65 : 1) * lerp(1, 0.6, clamp(d / 9, 0, 1))); }, { round: 1, bulge: 0.35, rough: 0.12, roll: 0.45, step: 0.4 }); for (const u of o.w > 8 ? [0.15, 0.4, 0.65, 0.88] : [0.24, 0.76]) { const X = lerp(o.x, o.x + o.w, u); stalk(m, [[X, top + 0.01, -3], [X, top + 0.02, 0.9], [X, top - 0.25, 1.68], [X, top - 1.5, 1.98], [X, top - 4, 2.12], [X, top - 9, 1.9]], 0.075, 0.075, 0xe0b878, 18, 6); m.add(new THREE.TorusGeometry(0.2, 0.07, 6, 12).translate(X - 0.18, top - 0.75, 1.98), 0xe0b878); m.add(new THREE.TorusGeometry(0.2, 0.07, 6, 12).translate(X + 0.18, top - 0.72, 1.98), 0xe0b878); } break; }
    case 'brick': wallOf(m, o, seed, 0x8e4a36, 0xc97a52, [0xb9a894, 0xe6d8c0]); break;
    case 'post': { // A post as wide as a house, with thread wound round it.
      box(m, o.x + 0.3, o.x + o.w - 0.3, o.y, top - 0.5, -3.6, 1.1, woodCol(0x7a4c30, 0xb27c4e, 'y')); lump(m, { ...o, y: top - 0.9, h: 0.9 }, (c, _n, q) => woodCol(0x9a6640, 0xd8a56c)(c.x, c.y, c.z, q), { round: 0.5, roll: 0.2 });
      for (let y = o.y + 0.4, j = 0; y < top - 1.1; y += 0.34, j++) { if (Math.floor(j / 13) % 4 === 3) continue; const c = [0xd9523c, 0xf3bd48, 0x5f93c8, 0xf0ead8][Math.floor(j / 13) % 4], t = (h1(j + seed) - 0.5) * 0.12; stalk(m, [[o.x, y - t, 0.6], [o.x + 0.5, y - t, 1.2], [x, y, 1.5], [o.x + o.w - 0.5, y + t, 1.2], [o.x + o.w, y + t, 0.6]], 0.19, 0.19, (X, Y, _z, q) => { q.set(c).multiplyScalar(0.82 + 0.25 * Math.sin((X + Y * 3) * 9) * 0.5 + 0.1); }, 6, 5); } break; }
    case 'cloud': cloudOf(b, o, seed); break;
    case 'reel': { const R = o.w / 2, c = [0xd9523c, 0x5f93c8, 0xf3bd48, 0x6aa79a][Math.floor(h1(seed) * 4)]; m.add(lathe([[0, 0], [R * 0.24, 0], [R * 0.26, -0.04], [R, 0], [R, -0.22], [R * 0.72, -0.34], [R * 0.78, -o.h * 0.5], [R * 0.72, -o.h + 0.34], [R, -o.h + 0.22], [R, -o.h], [0, -o.h]], 30).translate(x, top, 0), (X, Y, Z, q) => { const d = top - Y; if (d > 0.3 && d < o.h - 0.3) { q.set(c).multiplyScalar(0.8 + 0.25 * Math.sin(Y * 30)); } else woodCol(0xb07c48, 0xe6bd86)(X, Y, Z, q); }); for (let y = top - 0.42; y > o.y + 0.4; y -= 0.13) m.add(new THREE.TorusGeometry(R * 0.76, 0.07, 5, 26).rotateX(1.57 + 0.03).translate(x, y, 0), C(c).multiplyScalar(0.85 + 0.3 * h1(y)).getHex()); break; }
    case 'linen': stackOf(m, o, seed); break;
    case 'iron': platesOf(m, o, seed, 0x3a4252, 0x77879a, 0xc98f3a, 0xffd88a); break;
    case 'copper': platesOf(m, o, seed, 0x9a4a24, 0xe08a4c, 0xd8b070, 0xffd8a0); for (let i = 0; i < o.w * 0.4; i++) { const X = o.x + 0.3 + h1(i + seed) * (o.w - 0.6), l = 0.6 + 1.8 * h1(i * 3 + seed); if (o.h > 3) sheet(m, 4, 2, (v, u) => [X + (u - 0.5) * 0.34 * (1 - v), top - 0.5 - v * l, 1.565], (_v, _u, q) => q.set(0x5fa890), undefined, false); } break;
  }
}
/** Thin floors: a board with a cloth over it, a strip of cloth held tight, a cushion, a grating. */
export type AiryFloor = 'board' | 'cushion' | 'grate' | 'shelf';
export function thinFloor(b: Bags, o: Solid, kind: AiryFloor, seed: number) {
  const x = o.x + o.w / 2, top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, m = b.firm.at(x), k = Math.floor(h1(seed) * 40);
  if (kind === 'cushion') { const c = k; lump(m, { ...o, y: top - 0.85, h: 0.85 }, (p, n, q) => { cloth(q, c, p.x + 90, p.z + 90); if (Math.abs(p.y - top + 0.42) < 0.09 && n.y < 0.5) q.set(0xf3bd48); q.multiplyScalar(0.88 + 0.12 * noise(p.x * 2, p.z * 2)); }, { round: 0.75, roll: 0.36, bulge: 0.1, zF: 1.15, zB: -1.5, step: 0.25 }); for (const [X, Z] of [[x0 + 0.05, 1.05], [x1 - 0.05, 1.05], [x0 + 0.05, -1.4], [x1 - 0.05, -1.4]]) { for (let i = 0; i < 5; i++) { const a = i * 1.25; stalk(m, [[X, top - 0.45, Z], [X + (X < x ? -0.14 : 0.14), top - 0.6, Z + 0.08 * Math.cos(a)], [X + (X < x ? -0.2 : 0.2) + 0.06 * Math.sin(a), top - 0.98, Z + 0.1 * Math.cos(a)]], 0.035, 0.03, 0xf3bd48, 4, 4); } m.add(new THREE.SphereGeometry(0.11, 8, 6).translate(X + (X < x ? -0.1 : 0.1), top - 0.52, Z), 0xd9523c); } return; }
  if (kind === 'grate') { for (const z of [1.1, -1.3]) box(m, x0, x1, top - 0.3, top, z - 0.12, z + 0.12, metalOf(0x8a5a2a, 0xe0ab60)); const n = Math.round(o.w / 0.36); for (let i = 0; i <= n; i++) { const X = lerp(x0 + 0.07, x1 - 0.07, i / n); box(m, X - 0.07, X + 0.07, top - 0.2, top, -1.3, 1.1, metalOf(0x55483e, 0xa88a68)); } for (const X of [x0 + 0.3, x1 - 0.3]) stalk(m, [[X, top - 0.2, -1.2], [X, top - 1.4, -2.4], [X, top - 1.8, -4.4]], 0.09, 0.09, metalOf(0x8a5a2a, 0xe0ab60), 8, 6); return; }
  // A board, with a cloth laid over it that hangs down in front.
  box(m, x0 + 0.02, x1 - 0.02, top - 0.26, top - 0.03, -1.7, 1, woodCol(0x9a6a40, 0xd8aa70)); if (kind === 'shelf') { for (const X of [x0 + 0.4, x1 - 0.4]) stalk(m, [[X, top - 0.25, 0.8], [X, top - 1.2, -1], [X, top - 2, -3.6]], 0.09, 0.09, 0x55606e, 8, 5); }
  const nu = Math.max(8, Math.round(o.w * 3.2)), hang = 0.75 + 0.5 * h1(seed + 2), t = b.thin.at(x); sheet(t, 11, nu, (v, u) => { const X = lerp(x0 + 0.05, x1 - 0.05, u), w = v * (2.6 + hang), z = w < 2.6 ? -1.55 + w : 1.06 + 0.05 * Math.sin(X * 5 + seed) * Math.min(1, (w - 2.6) * 3), y = w < 2.6 ? top + 0.005 : top - (w - 2.6) - 0.06 * Math.abs(Math.sin(X * 2.4 + seed)) * (w - 2.6); return [X, y, z]; }, (v, u, q) => cloth(q, k, u * o.w * 1.1 + 40, v * (2.6 + hang) + 40, (1 - v) * (2.6 + hang)), v => (v > 0.75 ? (v - 0.75) * 0.12 : 0));
  if (kind === 'board') for (const X of [x0 + 0.25, x1 - 0.25]) { stalk(m, [[X, top - 0.1, 0.9], [X + (X < x ? -0.1 : 0.1), top - 0.2, -0.3], [X, top - 0.1, -1.6]], 0.05, 0.05, 0xf3dfb4, 6, 5); stalk(m, [[X, top - 0.1, -1.6], [X * 0.9 + x * 0.1, top + 7, -2.4], [X * 0.85 + x * 0.15, top + 26, -3.4]], 0.035, 0.035, 0xf3dfb4, 6, 4); peg(m, X, top + 0.15, -1.62, 0.8); }
}
/** What lies about: pegs, buttons, a sock whose fellow is lost. */
export function litter(b: Bags, x0: number, x1: number, y: number, seed: number, soft: boolean) {
  const r = rng(Math.floor(seed * 19) + 5); for (let x = x0 + 1; x < x1 - 1; x += 2.4 + r() * 5) { const k = r(), z = -2.3 - r() * 1.6, m = b.firm.at(x); if (k < 0.35) { const M = new THREE.Matrix4().compose(V(x, y + 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.5, 0, r() * 6)), V(1, 1, 1)), w = woodCol(PEG[0], PEG[1], 'x'); for (const d of [-1, 1]) m.add(new THREE.BoxGeometry(0.13, 0.85, 0.16).translate(d * 0.085, 0, 0).rotateZ(-d * 0.08), w, M.clone()); }
    else if (k < 0.7) { const R = 0.2 + r() * 0.2, c = [0xd9523c, 0x5f93c8, 0xf3bd48, 0xfff4e2, 0x6aa79a][Math.floor(r() * 5)], a = r() * 0.5; m.add(lathe([[0, 0.03], [R * 0.7, 0.03], [R * 0.8, 0.09], [R, 0.07], [R, 0], [0, 0]], 18).rotateX(0.5 + a).translate(x, y + 0.16, z), (X, Y, Z, q) => { q.set(c); const d = Math.hypot(Math.abs(X - x) - R * 0.24, (Z - z) * 1.15 + 0.02 - R * 0.0); void Y; if (d < R * 0.17) q.set(0x3a2a30); }); }
    else if (soft) { const R = 0.35 + r() * 0.4; m.add(new THREE.SphereGeometry(R, 14, 10).scale(1.2, 0.8, 1).translate(x, y + R * 0.6, z), 0xfffaf0); } else hungFlat(b, x, y, z, Math.floor(r() * 90)); }
}
function hungFlat(b: Bags, x: number, y: number, z: number, k: number) { sheet(b.firm.at(x), 9, 7, (v, u) => { const a = u * TAU, bend = v > 0.62 ? (v - 0.62) / 0.38 : 0; return [x + (v - 0.5) * 1.5, y + 0.14 + 0.13 * Math.sin(a), z + Math.cos(a) * 0.22 + bend * 0.45]; }, (v, _u, q) => { const c = CLOTHS[1 + (k % 5)]; q.set(v < 0.14 || v > 0.84 ? c[1] : Math.floor(v * 9) % 2 ? c[0] : c[1]); }); }
void V;
