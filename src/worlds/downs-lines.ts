/** The upper storey of The Snoring Downs: quilts airing over washing lines, and one great cotton reel standing in the mist. */
import * as THREE from 'three';
import { rng } from '../art';
import { C, Chunks, V, h1, lerp, limb, type ColFn } from '../scenery-kit';
import { noise } from '../art';
import type { Solid } from '../level';
import { Cloths, HUE, K, type Cloth, type Style } from './downs-cloth';

export const grain: ColFn = (x, y, z, o) => { o.copy(HUE.woodDark).lerp(HUE.wood, 0.25 + noise(x * 7, y * 1.6, z * 7) * 0.9); };
export const pale: ColFn = (x, y, z, o) => { o.copy(HUE.wood).lerp(HUE.woodLight, 0.2 + noise(x * 5, y * 5, z * 2) * 0.9); };
const DRAPE: Style[] = [{ k: K.squares, pal: 0, s: 0.62, seed: 2 }, { k: K.diamonds, pal: 1, s: 0.5, seed: 5 }, { k: K.wheels, pal: 2, s: 0.6, seed: 3 }, { k: K.hexes, pal: 0, s: 0.6, seed: 8 }, { k: K.squares, pal: 3, s: 0.62, seed: 4 }];

/** A sheet hanging from its two pegs. */
function hung(c: Cloth, wood: Chunks, x: number, y: number, z: number, w: number, h: number, fill: THREE.Color, st: Style, seed: number) {
  const nu = 12, nv = 12, bow = 0.10 + 0.06 * h1(seed);
  c.sheet(nu, nv, (u, v, p) => { const sag = bow * Math.sin(Math.PI * u) * (1 - v * 0.6), f = Math.sin(u * 9 + seed) * 0.10 * v + Math.sin(u * 17 + seed * 2) * 0.04 * v; p.set(x + (u - 0.5) * w * (1 - 0.05 * Math.sin(v * 3)), y - sag - v * h + 0.05 * Math.sin(u * 5 + seed) * v, z + f + 0.05 * v); }, (u, v) => [u * w, v * h], fill, st, { sway: (_u, v) => v * v * 0.2 });
  for (const s of [-1, 1]) { const m = wood.at(x), g = new THREE.BoxGeometry(0.05, 0.2, 0.07); m.add(g, HUE.woodLight, new THREE.Matrix4().makeTranslation(x + s * w * 0.46, y + 0.01, z)); }
}
function rope(wood: Chunks, a: THREE.Vector3, b: THREE.Vector3, sag: number, r = 0.022) { const p: THREE.Vector3[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push(V(lerp(a.x, b.x, t), lerp(a.y, b.y, t) - sag * 4 * t * (1 - t), lerp(a.z, b.z, t))); } wood.at((a.x + b.x) / 2).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 14, r, 5), C(HUE.linen).multiplyScalar(0.8)); }

export function washing(cl: Cloths, wood: Chunks, o: Solid, n: number) {
  const x0 = o.x, x1 = o.x + o.w, top = o.y + o.h, c = cl.at((x0 + x1) / 2), st = DRAPE[n % DRAPE.length], r = rng(n * 37 + 5);
  // The quilt you stand on, folded over two tight lines. Its top is level.
  const prof: [number, number][] = [[-0.60, -1.5], [-0.66, -0.9], [-0.67, -0.35], [-0.62, -0.08], [-0.52, 0], [0, 0], [0.50, 0], [0.61, -0.07], [0.67, -0.28], [0.68, -0.6], [0.66, -0.95]]; let len = 0; const along = prof.map((p, i) => (i ? (len += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1])) : 0));
  const M = prof.length - 1, nu = Math.round(o.w / 0.16);
  c.sheet(nu, M, (u, v, p) => { const j = Math.round(v * M), [z, y] = prof[j], low = Math.max(0, -y - 0.3), f = low * (0.07 * Math.sin(u * o.w * 3.1 + n) + 0.03 * Math.sin(u * o.w * 7.3)); p.set(lerp(x0, x1, u), top + y - (j === M ? 0.05 * Math.abs(Math.sin(u * o.w * 3.14)) : 0), z + Math.sign(z) * (f + low * 0.10)); }, (u, v) => [u * o.w, along[Math.round(v * M)]], new THREE.Color(1, 1, 1), st, { sway: (_u, v) => (v > 0.8 ? (v - 0.8) * 0.12 : v < 0.12 ? (0.12 - v) * 0.3 : 0) });
  // Under it: its padding, seen from below.
  c.sheet(nu, 6, (u, v, p) => { const a = v * Math.PI; p.set(lerp(x0 + 0.02, x1 - 0.02, u), top - 0.06 - 0.22 * Math.sin(a) ** 0.6, 0.6 * Math.cos(a)); }, (u, v) => [u * o.w, v * 1.4], HUE.linen, { k: K.blanket, pal: st.pal, seed: 0.3 });
  // A clothes post at each end, standing behind the hills, its arm reaching forward over the road.
  for (const s of [-1, 1]) { const x = (s < 0 ? x0 : x1) + s * 0.75, z = -3.7, m = wood.at(x), foot = -6, lean = s * 0.12;
    limb(m, [V(x + lean * 3, foot, z), V(x + lean, lerp(foot, top, 0.6), z + 0.05), V(x, top - 0.12, z), V(x, top + 0.42, z)], 0.15, 0.10, 14, 8, grain, 0.08, 0.6); limb(m, [V(x, top - 0.16, z - 0.35), V(x, top - 0.13, -1.6), V(x, top - 0.18, 0.62)], 0.095, 0.075, 8, 7, pale, 0.05, 0.4); limb(m, [V(x, top - 1.5, z), V(x, top - 0.75, -2.7), V(x, top - 0.2, -1.9)], 0.06, 0.05, 6, 6, pale, 0.05); m.add(new THREE.SphereGeometry(0.17, 10, 8), HUE.marigold, new THREE.Matrix4().makeTranslation(x, top + 0.5, z)); }
  for (const z of [-0.45, 0.45]) rope(wood, V(x0 - 0.75, top - 0.09, z), V(x1 + 0.75, top - 0.09, z), 0.0, 0.028);
  for (const z of [-1.5, -2.6]) { const a = V(x0 - 0.75, top - 0.05, z), b = V(x1 + 0.75, top - 0.05, z); rope(wood, a, b, 0.12); let x = x0 - 0.3 + r() * 0.5; const fills = [HUE.cream, HUE.sky, HUE.linen, HUE.rose, HUE.butter, HUE.lilac];
    for (let k = 0; x < x1 - 0.3; k++) { const w = 0.95 + r() * 0.9, h = z < -2 ? 2.3 + r() * 0.8 : 1.5 + r() * 0.9; if (x + w > x1 + 0.4) break; const q = r(), t = (x + w / 2 - a.x) / (b.x - a.x); hung(c, wood, x + w / 2, top - 0.05 - 0.48 * t * (1 - t), z, w, h, q < 0.75 ? fills[Math.floor(r() * 6)] : new THREE.Color(1, 1, 1), q < 0.4 ? { k: K.felt } : q < 0.75 ? { k: K.blanket, pal: k % 3, seed: r() } : { k: K.squares, pal: (k + n) % 3, s: 0.42, seed: k }, k * 3.1 + n + z); x += w + 0.12 + r() * 0.35; } }
}

/** Giants' cotton reels, piled up out of the mist. The wooden rim of the topmost is the ledge. */
export function reel(cl: Cloths, wood: Chunks, o: Solid) {
  const x = o.x + o.w / 2, z = -0.15, R = o.w / 2, c = cl.at(x), w = wood.at(x), H = 2.05, pts = (a: [number, number][]) => a.map(([r, y]) => new THREE.Vector2(r, y));
  for (const [k, hue, dx, r1] of [[0, HUE.sky, 0, R], [1, HUE.marigold, 0.16, R * 1.16], [2, HUE.lilac, -0.1, R * 1.24]] as const) {
    const top = o.y + o.h - k * H, X = x + dx, disc = (y: number) => w.add(new THREE.LatheGeometry(pts([[0.001, y], ...(k || y ? [] : [0.52, 0.525, 0.64, 0.645].map(q => [r1 * q, y] as [number, number])), [r1 - 0.06, y], [r1, y - 0.05], [r1, y - 0.12], [r1 - 0.06, y - 0.17], [0.001, y - 0.17]]), 40), k ? pale : (px, py, pz, q) => { pale(px, py, pz, q); q.lerp(HUE.butter, 0.30); const d = Math.hypot(px - X, pz - z) / r1; if (!y && d > 0.523 && d < 0.642) q.copy(HUE.berry); }, new THREE.Matrix4().makeTranslation(X, top, z));
    disc(0); disc(-H + 0.17); const N = 11, full = r1 * 0.93;
    c.sheet(40, N * 4, (u, v, p) => { const a = -u * Math.PI * 2, q = v * N + u, r = full - 0.05 + 0.055 * Math.abs(Math.sin(q * Math.PI)) + 0.04 * Math.sin(v * Math.PI); p.set(X + Math.cos(a) * r, top - 0.17 - v * (H - 0.34), z + Math.sin(a) * r); }, (u, v) => [u * 9, v * 2], (_x, y, _z, q) => { q.copy(hue).multiplyScalar(0.72 + 0.28 * Math.abs(Math.sin(((top - 0.17 - y) / (H - 0.34)) * N * Math.PI))); }, { k: 0 }, { round: true });
  }
  // A loose end, over the rim and down.
  const y = o.y + o.h; limb(w, [V(x + R * 0.86, y - 0.55, 0.75), V(x + R * 1.0, y - 1.2, 1.15), V(x + R * 0.7, y - 2.0, 1.5), V(x + R * 0.95, y - 2.9, 1.55), V(x + R * 0.8, y - 4.4, 1.6)], 0.035, 0.03, 16, 5, HUE.sky, 0);
}
