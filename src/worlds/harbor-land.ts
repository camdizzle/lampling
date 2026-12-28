/** The town itself: where every stack, house, crane, bridge, boat and kite stands. */
import * as THREE from 'three';
import { level } from '../level';
import { enliven, noise, rng } from '../art';
import { C, Mesher, V, clamp, h1, lerp, limb, sceneMat, type ColFn } from '../scenery-kit';
import { Builder, CLOTH, HP, chalk, frontZ, hazed, house, jetty, lamp, lampPost, mat4, pine, planks, roll, rope, tint, turf, type Bags } from './harbor-kit';
import { flock, type Kite, type Pin } from './harbor-kites';

export interface Scatter { kites: Kite[]; pins: Pin[] }
/** Rough height of the path at x; the background follows it upwards. */
const PATH: [number, number][] = [[-20, 0], [14, 0], [22, 6], [60, 8], [92, 9.5], [98, 15.5], [116, 14.5], [137, 17.5], [160, 23], [178, 27], [192, 33], [215, 34]];
export const pathY = (x: number) => { for (let i = 1; i < PATH.length; i++) if (x < PATH[i][0]) { const [a, p] = PATH[i - 1], [b, q] = PATH[i]; return lerp(p, q, clamp((x - a) / (b - a), 0, 1)); } return 34; };
const near = () => level.solids.filter(s => s.kind === 'ground' && s.h > 1.3).map((s, i) => ({ x0: s.x, x1: s.x + s.w, top: s.y + s.h, seed: i * 17 + 3, w: s.w }));
const topAt = (x: number) => Math.max(-99, ...near().filter(s => x >= s.x0 && x <= s.x1).map(s => s.top));

// ---------------------------------------------------------------- small things
export function crate(b: Bags, x: number, y: number, z: number, s: number, seed: number, c?: THREE.Color) {
  const r = h1(seed), B = new Builder(b.wood.at(x), mat4(x, y, z, 0, (r - 0.5) * 0.9, 0, s)), col = c ?? [HP.timberLight, HP.timber, HP.saffron, HP.sea][Math.floor(h1(seed + 2) * 4)];
  for (let i = 0; i < 4; i++) { B.box(0.68, 0.155, 0.03, tint(col, h1(seed + i), 0.35), 0, 0.09 + i * 0.17, 0.34); B.box(0.03, 0.155, 0.68, tint(col, h1(seed + i + 9), 0.35), 0.34, 0.09 + i * 0.17, 0); B.box(0.03, 0.155, 0.68, tint(col, h1(seed + i + 5), 0.35), -0.34, 0.09 + i * 0.17, 0); }
  B.box(0.66, 0.6, 0.66, C(col).multiplyScalar(0.35), 0, 0.33, 0); B.box(0.72, 0.05, 0.72, tint(col, 0.9), 0, 0.68, 0); for (const k of [-1, 1]) B.box(0.09, 0.7, 0.05, tint(HP.timberDark, 0.8), k * 0.31, 0.35, 0.36); B.box(0.08, 0.86, 0.04, tint(HP.timberDark, 0.8), 0, 0.35, 0.36, 0, 0, 0.75);
}
export function barrel(b: Bags, x: number, y: number, z: number, s: number, seed: number, c = HP.timber) {
  const g = new THREE.LatheGeometry([[0.001, 0.72], [0.22, 0.72], [0.24, 0.76], [0.26, 0.72], [0.31, 0.5], [0.32, 0.38], [0.31, 0.24], [0.25, 0], [0.001, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 14); b.wood.at(x).add(g, (X, Y, Z, o) => { const h = (Y - y) / s, st = h1(Math.floor(Math.atan2(Z - z, X - x) * 3.2) + seed); o.copy(c).multiplyScalar(0.75 + st * 0.35); if (Math.abs(h - 0.58) < 0.06 || Math.abs(h - 0.16) < 0.06) o.copy(HP.flint).multiplyScalar(0.7); }, mat4(x, y, z, 0, h1(seed) * 6, 0, s));
}
export function coil(b: Bags, x: number, y: number, z: number, s: number) { for (let i = 0; i < 4; i++) b.wood.at(x).add(new THREE.TorusGeometry((0.27 - i * 0.02) * s, 0.05 * s, 6, 18), tint(HP.rope, h1(i + x), 0.3), mat4(x + 0.02 * i, y + (0.05 + i * 0.085) * s, z, Math.PI / 2 + 0.05 * (i % 2), 0, 0)); }
export function bollard(b: Bags, x: number, y: number, z: number, s = 1) { b.wood.at(x).add(new THREE.LatheGeometry([[0.14, 0], [0.12, 0.34], [0.2, 0.42], [0.2, 0.5], [0.12, 0.56], [0.001, 0.57]].map(([r, h]) => new THREE.Vector2(r * s, h * s)), 12), HP.flint, mat4(x, y, z)); b.wood.at(x).add(new THREE.TorusGeometry(0.15 * s, 0.035 * s, 5, 12), HP.rope, mat4(x, y + 0.2 * s, z, Math.PI / 2 + 0.15)); }
/** Net hung with glass floats that glow. */
function floats(b: Bags, x: number, y: number, z: number, w: number, seed: number) {
  const f = b.flora.at(x), n = 7; for (let i = 0; i <= n; i++) { const u = i / n; f.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x + u * w, y, z), V(x + u * w + 0.05, y - 0.5, z + 0.05), V(x + lerp(0.15, 0.85, u) * w, y - 0.95 - 0.35 * Math.sin(u * 3.14), z + 0.04)]), 5, 0.011, 3), HP.rope); }
  for (const k of [0.3, 0.6, 0.9]) f.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => V(x + lerp(u, lerp(0.15, 0.85, u), k) * w, y - k * (0.95 + 0.35 * Math.sin(u * 3.14)), z + 0.05))), 10, 0.011, 3), HP.rope);
  for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.2, X = x + u * w, Y = y - 1.05 - 0.35 * Math.sin(u * 3.14), c = [0x58e0c0, 0xffb04a, 0x58e0c0, 0xff7a5a][(i + seed) % 4]; b.glow.at(x).add(new THREE.SphereGeometry(0.1, 9, 7), C(c).multiplyScalar(0.55), mat4(X, Y, z + 0.08)); b.glows.add(X, Y, z + 0.15, 0.6, c, 0.3); }
}
/** Lit rooms cut into the chalk, with a crooked timber frame. */
function cliffWindow(b: Bags, x: number, y: number, z: number, s: number, seed: number) {
  const B = new Builder(b.wood.at(x), mat4(x, y, z, 0, 0, (h1(seed) - 0.5) * 0.12, s)), G = new Builder(b.glow.at(x), B.f), door = h1(seed + 4) < 0.25, w = 0.46, h = door ? 0.95 : 0.55, c = tint(HP.timberDark, h1(seed + 1), 0.4);
  G.box(w, h, 0.1, C(0xff9f40), 0, 0, 0); G.put(new THREE.CylinderGeometry(w / 2, w / 2, 0.1, 12, 1, false, 0, Math.PI), C(0xffb458), 0, h / 2, 0, Math.PI / 2, Math.PI / 2, 0);
  B.put(new THREE.TorusGeometry(w / 2 + 0.05, 0.065, 6, 12, Math.PI), c, 0, h / 2, 0.05); for (const k of [-1, 1]) B.box(0.12, h, 0.3, c, k * (w / 2 + 0.05), 0, -0.03); B.box(w + 0.34, 0.1, 0.42, HP.timberLight, 0, -h / 2 - 0.04, 0.05); B.box(0.035, h + w / 2, 0.05, c, 0, w / 4, 0.06); B.box(w, 0.035, 0.05, c, 0, 0.06, 0.06);
  if (!door && h1(seed + 6) < 0.6) { const cl = CLOTH[Math.floor(h1(seed + 7) * 5)]; B.put(new THREE.CylinderGeometry(0.001, 0.62, 0.34, 4, 1, true, -Math.PI / 4, Math.PI / 2), cl, 0, h / 2 + 0.42, 0.02); } // a small awning
  if (door) for (let i = 0; i < 7; i++) B.box(0.44, 0.045, 0.05, HP.timber, 0, -h / 2 - 0.3 - i * 0.27, 0.12); if (door) for (const k of [-1, 1]) B.box(0.05, 2, 0.05, HP.timberDark, k * 0.22, -h / 2 - 1.1, 0.1);
  b.glows.add(x, y + 0.1, z + 0.3, 1.5 * s, 0xff9438, 0.42, 0.1);
}
export function crane(b: Bags, x: number, y: number, z: number, s: number, dir: number, seed: number, load = true) {
  const f = mat4(x, y, z, 0, 0, dir * -0.03, s, s, s), B = new Builder(b.wood.at(x), f), D = HP.timberDark, T = tint(HP.timber, 0.9), H = 4.6, w = 0.42, J: [number, number, number] = [dir * 4.1, H + 2.3, 0.2];
  for (const a of [-1, 1]) for (const c of [-1, 1]) B.beam([a * w * 1.25, -0.2, c * w * 1.1], [a * w * 0.6, H, c * w * 0.6], 0.075, D); for (let i = 0; i < 4; i++) { const k0 = i / 4, k1 = (i + 1) / 4, r = (k: number) => lerp(w * 1.25, w * 0.6, k); for (const q of [1]) { B.beam([-r(k0), k0 * H, q * r(k0) * 0.9], [r(k1), k1 * H, q * r(k1) * 0.9], 0.04, T); B.beam([r(k0), k0 * H, q * r(k0) * 0.9], [-r(k1), k1 * H, q * r(k1) * 0.9], 0.04, T); } B.box(r(k1) * 2.1, 0.09, 0.09, D, 0, k1 * H, r(k1) * 0.95); }
  B.box(1.15, 0.14, 1.1, T, 0, H, 0); B.beam([dir * -0.2, H, 0.2], J, 0.12, HP.red, 7); B.beam([dir * -0.2, H, -0.2], [J[0], J[1], 0], 0.09, HP.red, 6); B.beam([0, H, 0], [dir * -0.55, H + 2.7, 0], 0.1, D, 6); for (let i = 1; i < 6; i++) { const k = i / 6; B.beam([lerp(dir * -0.2, J[0], k), lerp(H, J[1], k), 0.2], [lerp(dir * -0.2, J[0], k), lerp(H, J[1], k), -0.2 * (1 - k)], 0.04, HP.cream); }
  for (const e of [J, [dir * 2.2, H + 1.24, 0.1], [dir * -1.5, H + 0.1, 0]] as [number, number, number][]) B.beam([dir * -0.55, H + 2.7, 0], e, 0.022, HP.rope, 4); B.box(0.85, 0.7, 0.8, HP.timber, dir * -1.05, H + 0.3, 0);
  B.put(new THREE.TorusGeometry(0.72, 0.07, 6, 22), T, 0, 1.25, 0.62); for (let i = 0; i < 6; i++) B.box(1.4, 0.05, 0.05, T, 0, 1.25, 0.62, 0, 0, (i * Math.PI) / 6); // treadwheel
  if (load) { const L = 2.6 + h1(seed) * 1.6; B.beam([J[0], J[1], 0.1], [J[0], J[1] - L, 0.1], 0.02, HP.rope, 4); const p = V(J[0], J[1] - L, 0.1).applyMatrix4(f); if (h1(seed + 3) < 0.5) { crate(b, p.x, p.y - 0.72 * s, p.z, s, seed); } else { barrel(b, p.x, p.y - 0.8 * s, p.z, s * 1.05, seed, HP.red); } }
  const t = V(J[0], J[1], 0.1).applyMatrix4(f); lamp(b, t.x, t.y - 0.3 * s, t.z + 0.1, 0.9 * s, 0xff8a4a, 0.5); return V(dir * -0.55, H + 2.7, 0).applyMatrix4(f);
}
/** Planks on two ropes, sagging between stacks. */
function bridge(b: Bags, a: THREE.Vector3, e: THREE.Vector3, sag: number, seed: number) {
  const f = (t: number) => V(lerp(a.x, e.x, t), lerp(a.y, e.y, t) - sag * 4 * t * (1 - t), lerp(a.z, e.z, t)), n = Math.round(a.distanceTo(e) / 0.42), m = b.wood.at((a.x + e.x) / 2), an = Math.atan2(e.z - a.z, e.x - a.x);
  for (let i = 0; i <= n; i++) { if (h1(i + seed) < 0.06) continue; const p = f(i / n); m.add(new THREE.BoxGeometry(0.28, 0.07, 1.15), tint(HP.timber, h1(i * 3 + seed), 0.5), mat4(p.x, p.y, p.z, 0, -an, (h1(i * 7 + seed) - 0.5) * 0.14)); }
  for (const s of [-1, 1]) { const o = V(Math.sin(an) * -0.55 * s, 0, Math.cos(an) * 0.55 * s); rope(b, a.clone().add(o).add(V(0, 1, 0)), e.clone().add(o).add(V(0, 1, 0)), sag * 0.92, 0.035, s > 0 ? Math.round(a.distanceTo(e) * 0.7) : 0, seed, 0.36); for (let i = 1; i < n; i += 3) { const p = f(i / n).add(o); m.add(new THREE.CylinderGeometry(0.018, 0.018, 1, 4), HP.rope, mat4(p.x, p.y + 0.5, p.z)); } }
}
/** Mast with a run of cloth streamers. */
function streamers(b: Bags, x: number, y: number, z: number, h: number, seed: number, k = 1) {
  const m = b.wood.at(x); limb(m, [V(x, y - 0.2, z), V(x + 0.05, y + h * 0.5, z), V(x + 0.22, y + h, z)], 0.075 * k, 0.035 * k, 7, 6, HP.timberDark, 0.05, 1, 0.4); m.add(new THREE.SphereGeometry(0.09 * k, 8, 6), HP.saffron, mat4(x + 0.22, y + h + 0.05, z));
  const cl = b.cloth.at(x); for (let i = 0; i < 4; i++) { const Y = y + h - 0.25 * k - i * 0.52 * k, X = x + 0.2 - i * 0.03, L = (2.1 - i * 0.25) * k, w = 0.19 * k, c = CLOTH[(i + seed) % 5], c2 = CLOTH[(i + seed + 2) % 5], N = 10; let P0 = V(X, Y, z);
    for (let j = 0; j < N; j++) { const t = (j + 1) / N, P1 = V(X + L * t, Y + Math.sin(t * 5 + i + seed) * 0.12 * k * t + L * 0.06 * t, z + 0.06 + Math.cos(t * 4 + i) * 0.14 * k * t), wa = w * (1 - (j / N) * 0.6), wb = w * (1 - t * 0.6), s0 = (j / N) * 0.16, s1 = t * 0.16, q = j % 3 === 2 ? c2 : c;
      const v = (p: THREE.Vector3, o: number, s: number) => cl.vert(p.x, p.y + o, p.z, 0.2, 0.3 + o, 0.93, q, s); v(P0, -wa, s0); v(P1, -wb, s1); v(P1, wb, s1); v(P0, -wa, s0); v(P1, wb, s1); v(P0, wa, s0); P0 = P1; } }
}

// ---------------------------------------------------------------- the path
export function town(b: Bags, sc: Scatter) {
  const S = near(); S.forEach(s => chalk(b.rock.at((s.x0 + s.x1) / 2), b.turf.at((s.x0 + s.x1) / 2), { x0: s.x0, x1: s.x1, top: s.top, seed: s.seed, zB: s.w < 3 ? -1.6 : s.x0 > 170 ? -12 : -5.2, zF: undefined, round: s.w < 3 ? 0.9 : 1.1 }));
  jetty(b, 36.5, 50, 6, x => (x < 42.4 ? -0.5 : -17), 5);
  jetty(b, 196, 203, 33.5, () => 0, 9, 1.7, -4.2, -5.3); jetty(b, 179, 187, 35.5, () => 0, 12, 1.8, -4.6, -7.2, 178.7);
  // Houses that stand on the path itself, always behind the walking line.
  const H: [number, number, number, number, number, number?][] = [[-10.4, 0, -3.3, 1.12, 1, 2], [-5.6, 0, -3.5, 1, 2, 1], [2.9, 0, -3.4, 1.15, 3, 2], [8.9, 0, -3.5, 0.95, 4, 1], [18.6, 6, -3.4, 1, 5, 1], [23.4, 6, -3.5, 1.12, 6, 2], [40.6, 6, -2.4, 0.86, 7, 1], [46.4, 6, -2.4, 0.92, 8, 2], [68.4, 9, -3.4, 1.05, 9, 2], [83.6, 9, -3.4, 1, 10, 1], [97.6, 15.5, -3.4, 1.1, 11, 2], [115.4, 14.5, -3.4, 0.95, 12, 1], [136.6, 17.5, -3.4, 1.08, 13, 2], [175.2, 26, -3.6, 1, 14, 1]];
  H.forEach(([x, y, z, s, seed, fl], i) => { const t = house(b, x, y, z, s, seed, { floors: fl, stilts: y === 6 && x > 36 ? 0.3 : undefined, wall: [HP.saffron, HP.cream, HP.sea, HP.rose, HP.cream, HP.red, HP.sea, HP.saffron, HP.cream, HP.rose, HP.saffron, HP.sea, HP.red, HP.cream][i], roof: [HP.indigo, HP.red, HP.red, HP.sea, HP.red, HP.indigo, HP.red, HP.indigo, HP.red, HP.indigo, HP.red, HP.red, HP.indigo, HP.sea][i] });
    flock(sc.kites, t.x, t.y, t.z, 3, 7, 0.62, seed); sc.pins.push({ x: t.x + 0.75 * s, y: t.y + 0.5, z: t.z + 0.2, s: 0.42, c: i % 5, d: (i + 2) % 5, v: 5 + (i % 3) }); b.wood.at(x).add(new THREE.CylinderGeometry(0.025, 0.03, 0.75, 5), HP.timberDark, mat4(t.x + 0.75 * s, t.y + 0.15, t.z)); });
  const G = (x: number, z: number) => topAt(x) + roll(x, z);
  for (const [x, z, s] of [[-13, -3.4, 1.15], [-1.2, -3.8, 1.05], [5.8, -4, 0.8], [16.9, -4.2, 0.8], [26, -3.6, 0.92], [31, -3.4, 0.85], [64.6, -3.8, 0.85], [72, -3.7, 1.1], [81.9, -3.9, 0.7], [87, -4, 0.95], [94.9, -4, 0.7], [100.2, -3.7, 0.9], [113, -3.9, 0.85], [139.4, -3.8, 0.85], [134.3, -4, 0.62], [180.6, -3, 0.72]]) pine(b, x, G(x, z), z, s, Math.round(x * 3 + 50));
  // Masts, lamps, ropes.
  for (const [x, z, h, k] of [[-7.8, -1.9, 4.4, 1], [6.1, -2, 4.2, 1], [21, -2, 4.4, 1], [43.6, -2.6, 4.6, 1], [70.4, -2.2, 4.4, 1], [92.8, -3.4, 5, 1.1], [140.3, -2.3, 4, 0.9], [159, -0.95, 2.6, 0.7], [182.2, -2.6, 4.2, 1], [201.8, -3.2, 4.8, 1.1]]) streamers(b, x, x > 36 && x < 50 ? 6 : x > 195 ? 33.5 : G(x, z), z, h, Math.round(x + 20), k);
  for (const [x, z, d] of [[-3.2, -1.7, 1], [11, -1.8, -1], [24.6, -1.6, 1], [30.4, -1.8, 1], [66.2, -1.7, -1], [74, -1.7, -1], [86, -1.8, 1], [98.8, -2.3, -1], [134.8, -1.7, 1], [173.9, -1.8, 1], [182, -2, -1]]) lampPost(b, x, G(x, z), z, 2.3 + h1(x) * 0.4, d);
  lampPost(b, 38.2, 6, -2.4, 2.4, 1); lampPost(b, 196.6, 33.5, -2.6, 2.4, 1); lampPost(b, 180, 35.5, -3.4, 2.2, -1); lampPost(b, 186.4, 35.5, -3.2, 2.2, -1);
  const R = (a: [number, number, number], e: [number, number, number], sag: number, n: number, s = 1) => rope(b, V(...a), V(...e), sag, 0.022, n, s);
  R([-7.7, 4.4, -1.9], [6.2, 4.2, -2], 1, 20, 1); R([6.2, 4.2, -2], [18.6, 9.6, -2.6], 0.9, 18, 2); R([21.1, 10.4, -2], [27.6, 9.4, -3.4], 0.6, 9, 3); R([43.7, 10.6, -2.6], [38, 9.2, -2.6], 0.5, 9, 4); R([43.7, 10.6, -2.6], [49.4, 8.6, -2.4], 0.5, 9, 0); R([50, 9, -6], [64.4, 14.4, -5.5], 1.4, 20, 2);
  R([70.5, 13.4, -2.2], [64.4, 11.8, -3], 0.5, 9, 1); R([70.5, 13.4, -2.2], [83.6, 13, -3], 1.5, 18, 3); R([92.9, 14, -3.4], [83.6, 13.2, -3], 0.8, 13, 0); R([92.9, 14, -3.4], [97.6, 20.4, -3.2], 0.5, 9, 2); R([98.6, 20.4, -3.4], [113, 18.6, -4], 1.6, 18, 4); R([115.8, 18.2, -3.4], [134.4, 21, -5.4], 2.2, 24, 1); R([140.4, 21.5, -2.3], [136.6, 22.5, -3.4], 0.3, 6, 3); R([159, 25.4, -1], [173.6, 29.4, -4], 1.8, 20, 0); R([182.3, 30.2, -2.6], [175.2, 29.4, -3.4], 0.6, 11, 2);
  crane(b, 89.6, G(89.6, -4), -4.1, 0.95, 1, 3); crane(b, 111.9 + 1.6, 14.5, -4.6, 0.8, -1, 8); crane(b, 33.8, -0.5, -4.4, 1.25, 1, 5); crane(b, 134.6, 17.5, -5, 0.85, -1, 6);
  // Quay clutter, in tidy heaps behind the line and a few small things in front.
  for (const [x, z, n] of [[-8.4, -1.6, 3], [0, -1.7, 2], [10.4, -2.2, 3], [19.6 + 1.6, -1.9, 2], [32.8, -2.2, 3], [39.8, -1.35, 0], [44.6, -1.5, 3], [65.4, -1.9, 2], [73.2, -2, 3], [85.4, -1.9, 3], [88.4, -2.1, 2], [95.6, -1.9, 2], [100.6, -1.6, 1], [116.4, -2.2, 3], [138.6, -1.8, 2], [174, -2, 2], [179.6, -2, 3], [198.6, -2.4, 3], [202.2, -1.4, 1], [180.6, -2.8, 1]]) {
    const y = x > 195 ? 33.5 : x > 179.9 && x < 187 && z < -2.5 ? 35.5 : x > 36.5 && x < 50 ? 6 : G(x, z), s = Math.round(x * 7 + 90); if (n > 0) crate(b, x, y, z, 0.95, s); if (n > 1) barrel(b, x + 0.82, y, z + 0.18, 0.95, s, [HP.red, HP.timber, HP.sea][s % 3]); if (n > 2) crate(b, x + 0.12, y + 0.68, z - 0.05, 0.72, s + 5); coil(b, x - 0.75, y, z + 0.25, 0.9); }
  for (const [x, z] of [[-12.6, 1.2], [-1.6, 1.15], [15.2, 1.25], [27.2, 1.2], [37, 1.35], [49.5, 1.35], [74.3, 1.2], [81.7, 1.2], [101.4, 1.2], [112.6, 1.2], [117.4, 1.2], [140.4, 1.2], [173.6, 1.2], [202.5, 1.3]]) bollard(b, x, x > 195 ? 33.5 : x > 36.5 && x < 50 ? 6 : topAt(x), z, 0.8);
  for (const [x, y, w] of [[38.4, 5.55, 2.4], [44, 5.55, 2.8], [197.4, 33.05, 2.4], [181, 35.05, 2.6]]) floats(b, x, y, 1.62, w, Math.round(x));
  S.forEach(s => { if (s.w < 3) return; const n = Math.round(s.w * 0.42); for (let i = 0; i < n; i++) { const x = lerp(s.x0 + 1.4, s.x1 - 1.4, (i + 0.5) / n) + (h1(i * 3 + s.seed) - 0.5) * 1.1, y = s.top - 1.75 - h1(i * 5 + s.seed) * 3.2; if (h1(i * 11 + s.seed) < 0.3) continue; cliffWindow(b, x, y, frontZ(x, s.seed) - 0.12, 0.95, i * 7 + s.seed); }
    // Ropes looped along the cliff face.
    for (let i = 0; i < s.w / 5; i++) { const x = lerp(s.x0 + 0.8, s.x1 - 3, h1(i * 9 + s.seed)), y = s.top - 0.75 - h1(i + s.seed) * 0.5; rope(b, V(x, y, 2.02), V(x + 2.4 + h1(i) * 1.2, y - 0.1, 2.02), 0.35, 0.028, i % 2 ? 7 : 0, i, 0.3); } });
  // The needle carries one lamp and a small shrine of pinwheels.
  for (let i = 0; i < 5; i++) { const x = 158.75 + i * 0.44, h = 0.7 + h1(i) * 0.8; b.wood.at(x).add(new THREE.CylinderGeometry(0.02, 0.025, h, 5), HP.timberDark, mat4(x, 23 + h / 2, -0.95 - (i % 2) * 0.25)); sc.pins.push({ x, y: 23 + h, z: -0.85 - (i % 2) * 0.25, s: 0.26, c: i, d: (i + 2) % 5, v: 7 }); }
  for (const [x, n] of [[-9.2, 5], [12, 4], [17.6, 3], [26.8, 4], [63.9 + 1.2, 3], [86.6, 4], [140, 3], [182.4, 3]]) for (let i = 0; i < n; i++) { const X = Math.min(x + (i - n / 2) * 0.5, x + 0.4), z = -2.3 - (i % 2) * 0.4, y = G(X, z), h = 0.9 + h1(i + x) * 0.9; b.wood.at(X).add(new THREE.CylinderGeometry(0.02, 0.028, h, 5), HP.timberDark, mat4(X, y + h / 2, z)); sc.pins.push({ x: X, y: y + h, z: z + 0.1, s: 0.24 + h1(i * 3 + x) * 0.12, c: (i + Math.round(x)) % 5, d: (i + 2) % 5, v: 5 + i }); }
  weathervane(b, sc);
}

/** The striped tower the whole harbor steers by. */
export const VANE = V(178.7, 47.4, -8.9);
function weathervane(b: Bags, sc: Scatter) {
  const m = b.wood.at(183), cx = VANE.x, cz = VANE.z, prof = (y: number) => lerp(3.5, 2.55, clamp((y - 26) / 10, 0, 1)) + 0.7 * Math.exp(-(y - 26) / 0.9), NA = 60, NY = 46, Y1 = 38.8, TW = 0.42, n = V(0, 0, 0), q = C(0);
  // Clapboards that follow the stripe as it winds up.
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const y0 = lerp(25.6, Y1, j / NY), y1 = lerp(25.6, Y1, (j + 1) / NY), P = (k: number, y: number, o: number) => { const a = (k / NA) * 6.2832 - (y - 26) * TW, r = prof(y) + o; return V(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); }, A = P(i, y0, 0.07), B = P(i + 1, y0, 0.07), D = P(i + 1, y1, 0), F = P(i, y1, 0), E = P(i, y0, 0), G = P(i + 1, y0, 0), id = h1(i * 3.1 + j * 7.7), stripe = Math.floor((i / NA) * 6) % 2;
    q.copy(stripe ? HP.red : HP.cream).multiplyScalar(0.74 + 0.2 * id + 0.08 * h1(j)); if (h1(i * 1.7 + j * 9.1) > 0.965) q.lerp(HP.timber, 0.6); for (const [a, c, d, dk] of [[A, D, B, 1], [A, F, D, 1], [E, A, B, 0.45], [E, B, G, 0.45]] as [THREE.Vector3, THREE.Vector3, THREE.Vector3, number][]) { n.crossVectors(c.clone().sub(a), d.clone().sub(a)).normalize(); const c2 = q.clone().multiplyScalar(dk); for (const v of [a, c, d]) m.vert(v.x, v.y, v.z, n.x, n.y, n.z, c2); } }
  const B = new Builder(m, mat4(cx, 0, cz)), G = new Builder(b.glow.at(cx), mat4(cx, 0, cz));
  for (const [y, da, s] of [[28.4, 0.35, 1], [30.6, -0.5, 1], [32.8, 0.15, 1.05], [34.2, -0.75, 0.9]]) { const a = Math.PI / 2 - da, r = prof(y) + 0.02; G.box(0.5 * s, 0.75 * s, 0.1, C(0xffa040), Math.cos(a) * r, y, Math.sin(a) * r, 0, da, 0); B.box(0.68 * s, 0.1, 0.3, HP.timberDark, Math.cos(a) * r, y - 0.42 * s, Math.sin(a) * r, 0, da, 0); B.box(0.68 * s, 0.1, 0.24, HP.timberDark, Math.cos(a) * r, y + 0.42 * s, Math.sin(a) * r, 0, da, 0); for (const k of [-1, 0, 1]) B.box(k ? 0.09 : 0.04, 0.8 * s, 0.18, HP.timberDark, Math.cos(a) * r + Math.cos(da) * k * 0.29 * s, y, Math.sin(a) * r - Math.sin(da) * k * 0.29 * s, 0, da, 0); b.glows.add(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r + 0.3, 2, 0xff9438, 0.45, 0.15); }
  B.put(new THREE.CylinderGeometry(3.3, 2.7, 0.45, 28), HP.timber, 0, 39, 0); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832; B.beam([Math.cos(a) * 3.15, 39.2, Math.sin(a) * 3.15], [Math.cos(a) * 3.15, 40.05, Math.sin(a) * 3.15], 0.05, HP.timberDark); } B.put(new THREE.TorusGeometry(3.15, 0.07, 6, 40), HP.red, 0, 40.05, 0, Math.PI / 2);
  B.put(new THREE.CylinderGeometry(1.9, 2, 0.5, 20), HP.sea, 0, 39.4, 0); G.put(new THREE.CylinderGeometry(1.45, 1.45, 2, 20), C(0xc8742c), 0, 40.6, 0); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832; B.beam([Math.cos(a) * 1.75, 39.5, Math.sin(a) * 1.75], [Math.cos(a) * 1.7, 41.7, Math.sin(a) * 1.7], 0.07, HP.timberDark); } b.glows.add(cx, 40.7, cz + 2.2, 7, 0xff9a40, 0.4, 0.2);
  const roof = new THREE.LatheGeometry([[2.65, 41.45], [2.45, 41.75], [1.6, 42.7], [0.8, 43.9], [0.3, 45], [0.16, 45.8], [0.001, 45.9]].map(([r, y]) => new THREE.Vector2(r, y)), 28); B.put(roof, (x, y, z, o) => { const a = Math.atan2(z - cz, x - cx); o.copy(Math.floor(((a + 3.1416) / 6.2832) * 14) % 2 ? HP.red : HP.saffron).multiplyScalar(0.8 + 0.25 * noise(x * 2, y * 4, z * 2)); }); B.put(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 28), HP.timberDark, 0, 41.45, 0); B.beam([0, 45.6, 0], [0, 47.6, 0], 0.07, HP.timberDark);
  for (const [x, y, z, sag, n] of [[163, 33, -12, 3, 30], [168, 28, -6, 2.6, 28], [203, 36, -9, 3, 26], [212, 32, -16, 3.4, 34], [197, 38.3, -3.4, 1.8, 20]]) rope(b, V(cx + (x < cx ? -2.4 : 2.4), 41.5, cz), V(x, y, z), sag, 0.035, n, Math.round(x) % 5, 0.62);
  flock(sc.kites, cx, 45, cz, 9, 11, 1.1, 77); flock(sc.kites, 200, 36, -8, 6, 9, 0.8, 78);
  chalk(b.rock.at(200), b.turf.at(200), { x0: 191.5, x1: 208, top: 33.1, zF: -4.4, zB: -13, seed: 311, step: 0.75, round: 3 }); house(b, 199.4, 33.2, -7.4, 1.35, 41, { floors: 2, wall: HP.sea, roof: HP.red }); house(b, 204.6, 33.2, -7.8, 1.2, 42, { floors: 1, wall: HP.saffron, roof: HP.indigo }); pine(b, 194, 33.2, -6.6, 1.2, 43);
}
/** A golden kite-fish that always swims into the wind. */
export function vaneGeometry() {
  const m = new Mesher(), B = new Builder(m), g = HP.saffron, d = C(0xb8752c); const s = new THREE.Shape(); s.moveTo(-1.7, 0); s.quadraticCurveTo(-0.7, 1.15, 0.5, 0.5); s.lineTo(1.5, 0.12); s.lineTo(2.5, 0.85); s.quadraticCurveTo(2.1, 0, 2.5, -0.8); s.lineTo(1.5, -0.1); s.quadraticCurveTo(0, -1.05, -1.7, 0);
  B.put(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 14 }), g, 0, 0, -0.08); B.put(new THREE.ConeGeometry(0.3, 0.95, 4), HP.red, -0.1, 0.95, 0, 0, 0, -0.5); B.put(new THREE.SphereGeometry(0.14, 12, 8), HP.cream, -0.95, 0.18, 0.13); B.put(new THREE.SphereGeometry(0.07, 8, 6), HP.indigo, -0.98, 0.18, 0.25); for (let i = 0; i < 3; i++) B.box(0.05, 0.9 - i * 0.2, 0.34, d, -0.3 + i * 0.5, 0.02, 0); return m.build();
}

// ---------------------------------------------------------------- behind the path
export function backdrop(b: Bags, sc: Scatter) {
  const R = rng(9090); let prev: { x1: number; top: number; z: number } | null = null; const list: [number, number, number, number][] = [];
  for (let x = -24; x < 222; x += 9.5 + R() * 5.5) list.push([x, pathY(x) + (R() - 0.62) * 6.5, -12.5 - R() * 6, 5 + R() * 3.5]);
  list.forEach(([x, t, z, w], i) => { if (Math.abs(x - 181) < 10 || Math.abs(x - 199) < 11) { prev = null; return; } const top = Math.max(-4, t), m = b.rock.at(x); chalk(m, m, { x0: x - w / 2, x1: x + w / 2, top, zF: z + w * 0.38, zB: z - w * 0.4, seed: i * 23 + 400, step: 1, round: w * 0.3 });
    const n = w > 6.4 ? 2 : 1; for (let k = 0; k < n; k++) { const p = house(b, x + (n > 1 ? (k - 0.5) * w * 0.46 : -0.5), top, z + 0.6 - k * 0.5, 1.12 + R() * 0.25, i * 5 + k + 100, { simple: z < -16 }); flock(sc.kites, p.x, p.y, p.z, 3, 9, 0.8, i * 3 + k); sc.pins.push({ x: p.x, y: p.y + 0.55, z: p.z + 0.2, s: 0.5, c: i % 5, d: (i + 2) % 5, v: 4 + R() * 3 }); }
    if (R() < 0.75) pine(b, x + w * 0.36, top, z - 0.2, 1.05 + R() * 0.35, i + 300); if (R() < 0.42) crane(b, x - w * 0.36, top, z - 0.5, 1.1, R() < 0.5 ? -1 : 1, i); if (R() < 0.6) streamers(b, x + w * 0.1, top, z + w * 0.3, 5, i, 1.35);
    // A jetty reaching into the sky, for boats.
    if (R() < 0.5) { const jx = x + w / 2 - 0.4; planks(b.wood.at(jx), jx, jx + 3.4, top - 0.4, z + 1.2, z - 0.6, i); const B = new Builder(b.wood.at(jx)); B.beam([jx - 0.2, top - 3.6, z + 0.6], [jx + 2.9, top - 0.6, z + 0.6], 0.13, HP.timberDark); B.beam([jx - 0.2, top - 2, z + 0.6], [jx + 1.5, top - 0.6, z + 0.6], 0.1, HP.timber); lamp(b, jx + 3.2, top + 0.35, z + 1.1, 1.2); }
    if (prev && x - w / 2 - prev.x1 < 9 && Math.abs(prev.top - top) < 5.5) bridge(b, V(prev.x1 - 0.5, prev.top + 0.05, prev.z + 1), V(x - w / 2 + 0.5, top + 0.05, z + 1), 0.7 + R() * 0.7, i * 3); prev = { x1: x + w / 2, top, z }; });
  // Further out: groves of pillars, smaller and simpler with distance.
  for (let i = 0; i < 46; i++) { const deep = i < 22 ? 0 : 1, z = deep ? -52 - R() * 60 : -25 - R() * 20, x = deep ? -70 + (i - 22) * 14.5 + R() * 9 : -40 + i * 12.6 + R() * 7, w = (deep ? 6 : 4.5) + R() * 5, top = Math.max(-5, pathY(x) * (deep ? 0.75 : 0.95) + (R() - 0.55) * (deep ? 20 : 11)), m = b.rock.at(x); if (!deep && Math.abs(x - 183) < 7) continue;
    chalk(m, m, { x0: x - w / 2, x1: x + w / 2, top, zF: z + w * 0.4, zB: z - w * 0.4, seed: i * 29 + 900, step: deep ? 2.5 : 1.7, round: w * 0.32 }); const s = deep ? 1.9 : 1.45, n = 1 + Math.floor(R() * 2.4);
    for (let k = 0; k < n; k++) { const p = house(b, x + ((k + 0.5) / n - 0.5) * w * 0.8, top, z + (R() - 0.3) * w * 0.3, s * (0.9 + R() * 0.3), i * 7 + k + 700, { simple: true }); if (k === 0) flock(sc.kites, p.x, p.y, p.z, deep ? 2 : 3, deep ? 20 : 13, deep ? 1.9 : 1.25, i + 60); }
    if (R() < 0.6) pine(b, x + w * 0.3, top, z, s * 1.05, i + 500); }
}

// ---------------------------------------------------------------- plants
export function grass(into: THREE.Object3D) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], R = rng(33), lo = C(0x5c8f92), hi = C(0xfff3cc);
  for (let i = 0; i < 6; i++) { const cx = (R() - 0.5) * 0.26, cz = (R() - 0.5) * 0.2, w = 0.032 + R() * 0.016, H = 0.62 + R() * 0.4, lean = 0.34 + R() * 0.4, lz = (R() - 0.5) * 0.2; const pt = (t: number, s: number) => [cx + lean * t * t * H * 1.15 + s * w * (1 - t), H * t * (1 - 0.22 * t), cz + lz * t], c = (t: number) => lo.clone().lerp(hi, t);
    for (const [a, b] of [[0, 0.55], [0.55, 1]]) for (const [t, s] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]]) { const p = pt(t, s), q = c(t); pos.push(...p); nor.push(-0.25, 0.95, 0.35); col.push(q.r, q.g, q.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.normalizeNormals();
  const mat = sceneMat({ side: THREE.DoubleSide }, { wind: 0.2, parts: true, noFlip: true, rim: 0.1, through: 0.07 }), spots = new Map<number, number[][]>();
  near().forEach(s => { const back = s.w < 3 ? -1.3 : -4.8; for (let i = 0; i < s.w * 40; i++) { const x = s.x0 + 0.15 + R() * (s.w - 0.4), z = lerp(back, frontZ(x, s.seed) - 0.12, Math.pow(R(), 0.85)), e = Math.min(x - s.x0, s.x1 - x), clump = noise(x * 0.7, 11, z * 0.8); if (e < 0.9 && z > 0.8 + e) continue; if (clump < 0.36 && R() < 0.82) continue; const walk = z > -0.75 && z < 0.8, sc = walk ? 0.2 + R() * 0.12 : z >= 0.8 ? 0.27 + R() * 0.17 : lerp(0.42, 0.92, clamp((-z - 0.75) / 2, 0, 1)) * (0.6 + R() * 0.45 + clump * 0.35); if (walk && R() < 0.4) continue; const k = Math.floor(x / 20); if (R() < 0.13) { const fx = s.x0 + 0.5 + R() * (s.w - 1); if (!spots.has(Math.floor(fx / 20))) spots.set(Math.floor(fx / 20), []); spots.get(Math.floor(fx / 20))!.push([fx, s.top - 0.05, frontZ(fx, s.seed) - 0.12 - R() * 0.12, 0.34 + R() * 0.2, R()]); } if (!spots.has(k)) spots.set(k, []); spots.get(k)!.push([x, s.top + roll(x, z) - 0.02, z, sc, R()]); } });
  // The stack behind the last jetty is close enough to need its own.
  for (let i = 0; i < 520; i++) { const x = 192.4 + R() * 14.8, z = -5.2 - Math.pow(R(), 1.4) * 5, k = Math.floor(x / 20); if (noise(x * 0.7, 11, z * 0.8) < 0.4) continue; if (!spots.has(k)) spots.set(k, []); spots.get(k)!.push([x, 33.08, z, 0.45 + R() * 0.4, R()]); }
  const out: { m: THREE.InstancedMesh; n: number }[] = [], o = new THREE.Object3D(), q = C(0);
  for (const L of spots.values()) { const m = new THREE.InstancedMesh(g, mat, L.length); L.sort((a, b) => a[4] - b[4]).forEach(([x, y, z, s, r], i) => { o.position.set(x, y, z); o.rotation.set(0, (h1(i + x) - 0.5) * 0.9, 0); o.scale.set(s * 1.25, s, s * 1.25); o.updateMatrix(); m.setMatrixAt(i, o.matrix); turf(x, y, z, q); q.multiplyScalar(0.95 + r * 0.25); if (h1(i * 3 + x) > 0.8) q.lerp(HP.straw, 0.6); m.setColorAt(i, q); }); m.receiveShadow = true; m.computeBoundingSphere(); m.matrixAutoUpdate = false; into.add(m); out.push({ m, n: L.length }); }
  return out;
}
/** Sea-thrift, pebbles and samphire. */
export function flora(b: Bags) {
  const R = rng(177), stem = C(0x4a8f76), pinks = [C(0xf28a9c), C(0xff9f8a), C(0xf7c7c0), C(0xffd27a)];
  near().forEach(s => { if (s.w < 3) return; for (let i = 0; i < s.w * 0.85; i++) { const cx = s.x0 + 0.6 + R() * (s.w - 1.2), back = R() < 0.7, cz = back ? lerp(-3.4, -1, R()) : lerp(0.95, 1.55, R()), n = 4 + Math.floor(R() * 7), c = pinks[Math.floor(R() * 4)], f = b.flora.at(cx), y0 = s.top + roll(cx, cz);
      f.add(new THREE.IcosahedronGeometry(0.15, 1), HP.grassDark, mat4(cx, y0 + 0.02, cz, 0, 0, 0, 1.5, 0.55, 1)); for (let k = 0; k < n; k++) { const x = cx + (R() - 0.5) * 0.5, z = cz + (R() - 0.5) * 0.3, h = (back ? 0.3 : 0.17) + R() * 0.16, sw = 0.05; f.vert(x - 0.012, y0, z, 0, 0.6, 0.8, stem, 0); f.vert(x + 0.012, y0, z, 0, 0.6, 0.8, stem, 0); f.vert(x + h * 0.35, y0 + h, z, 0, 0.6, 0.8, stem, sw); f.add(new THREE.IcosahedronGeometry(0.058 + R() * 0.022, 0), (_x, y, _z, o) => o.copy(c).multiplyScalar(0.72 + clamp((y - y0 - h) * 5, -0.2, 0.3)), mat4(x + h * 0.35, y0 + h, z, 0, 0, 0, 1, 0.8, 1), sw); } }
    for (let i = 0; i < s.w * 0.7; i++) { const x = s.x0 + 0.5 + R() * (s.w - 1), z = R() < 0.5 ? lerp(-3.6, -0.9, R()) : lerp(0.8, 1.6, R()), r = 0.05 + R() * R() * (z < 0 ? 0.3 : 0.09), g = new THREE.IcosahedronGeometry(r, r > 0.14 ? 1 : 0); b.flora.at(x).add(g, C(HP.chalk).lerp(HP.flint, R() * 0.7), mat4(x, s.top + roll(x, z) + r * 0.2, z, R() * 3, R() * 3, 0, 1.25, 0.75, 1)); } });
}

// ---------------------------------------------------------------- sky boats
function boatGeometry() {
  const m = new Mesher(), B = new Builder(m), sail = new Mesher(), NX = 22, N = 10, L = 1.95, pos: number[] = [], ix: number[] = [];
  const beam = (u: number) => 0.72 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.7) + 0.03, sheer = (u: number) => 0.42 * u * u + (u < -0.6 ? (-u - 0.6) * 0.9 : 0);
  for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1, w = beam(u), d = 0.85 * (1 - Math.pow(Math.abs(u), 2.2)) + 0.1; for (let j = 0; j <= N; j++) { const a = (j / N) * Math.PI; pos.push(u * L, sheer(u) - Math.pow(Math.sin(a), 0.75) * d * (1 + 0.05 * (j % 2)), -Math.cos(a) * w * (1 + 0.05 * (j % 2))); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + 1, s = p + N + 1, t = s + 1; ix.push(p, q, s, q, t, s); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setIndex(ix); h.computeVertexNormals();
  m.add(h, (x, y, z, o) => { o.copy(HP.timber).lerp(HP.timberLight, h1(Math.floor((y - sheer(x / L)) * 7)) * 0.7).multiplyScalar(0.8 + 0.3 * noise(x * 5, y * 9, z)); if (y > sheer(x / L) - 0.17) o.copy(HP.red); }); B.box(L * 1.5, 0.05, 1.1, HP.timberLight, 0, -0.1, 0);
  for (const s of [-1, 1]) m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1; return V(u * L, sheer(u) + 0.02, s * (beam(u) + 0.02)); })), 26, 0.05, 5), HP.timberDark);
  limb(m, [V(-L + 0.05, 0.6, 0), V(-L - 0.25, 1.05, 0), V(-L - 0.05, 1.4, 0), V(-L + 0.2, 1.25, 0)], 0.1, 0.04, 10, 6, HP.saffron); B.beam([0.1, -0.2, 0], [0.22, 3.5, 0], 0.065, HP.timberDark, 7); B.beam([1.5, 0.2, 0], [1.75, 1.1, 0], 0.03, HP.timberDark); B.put(new THREE.SphereGeometry(0.13, 8, 6), C(0xffc060), 1.78, 1.2, 0); B.box(0.62, 0.55, 0.7, HP.sea, 0.95, 0.12, 0); B.box(0.8, 0.08, 0.9, HP.red, 0.95, 0.43, 0);
  // Battened sail, bellied by the wind, and two fins that row the air.
  const panel = (f: (u: number, v: number) => THREE.Vector3, nu: number, nv: number, stripe: number) => { const g = new THREE.BufferGeometry(), p: number[] = [], id: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = f(i / nu, j / nv); p.push(v.x, v.y, v.z); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; id.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); let k = 0; const wh = C(0xffffff), cr = C(0xffe9c4), n = nu * nv * 6; sail.add(g, (_x, _y, _z, o) => { const cell = Math.floor((k % n) / 6), row = Math.floor(cell / nu); k++; o.copy(row % stripe === stripe - 1 ? cr : wh).multiplyScalar(0.9 + 0.14 * h1(cell * 1.7 + stripe)); }); };
  panel((u, v) => V(lerp(-0.95 + 0.25 * v, 1.35 - 0.7 * v * v, u) + 0.15, 0.62 + v * 2.75 + 0.16 * u, 0.12 + 0.42 * Math.sin(u * 3.14) * (0.6 + 0.4 * Math.sin(v * 3.14))), 6, 10, 2); for (let i = 0; i <= 5; i++) { const v = i / 5; B.beam([-0.8 + 0.25 * v, 0.62 + v * 2.75, 0.14], [1.5 - 0.7 * v * v, 0.78 + v * 2.75, 0.14], 0.025, HP.timberDark, 4); }
  for (const s of [-1, 1]) panel((u, v) => V(-0.5 + u * (1.35 - v * 0.7) + v * 0.75, -0.15 - v * 0.35 + Math.sin(u * 3.14) * 0.12, s * (0.7 + v * 1.25)), 5, 4, 2); panel((u, v) => V(1.9 + v * 0.85, 0.35 + (u - 0.5) * (0.5 + v * 1.1), 0.02), 4, 4, 2);
  return { hull: m.build(), sail: sail.build() };
}
export function fleet(group: THREE.Group) {
  const R = rng(616), { hull, sail } = boatGeometry(), list: { x: number; y: number; z: number; s: number; v: number; p: number; dir: number }[] = [];
  for (const [x, y, z, s] of [[-16.5, -1.2, -6.5, 1.05], [12.8, 3.4, -9, 1], [33, 5.6, -8.5, 1.05], [55.5, 3.6, -8, 1.15], [59, 15.4, -11, 0.95], [78.4, 4.6, -7.6, 1.15], [106.5, 12, -7.5, 1.25], [130.6, 8.6, -13, 1.1], [148, 15, -8, 1.1], [152.5, 21.6, -10, 1.1], [167.5, 21, -8, 1.15], [169, 32, -11, 1.05], [189.4, 23.4, -8.5, 1], [208, 30, -4, 1.15]]) list.push({ x, y, z, s, v: 0, p: R() * 9, dir: R() < 0.7 ? 1 : -1 });
  for (let i = 0; i < 20; i++) { const z = -20 - Math.pow(R(), 1.2) * 62, x = -50 + R() * 300; list.push({ x, y: pathY(x) + (R() - 0.35) * 13 + 1.5, z, s: 1.1 + R() * 0.7, v: 0.35 + R() * 0.8, p: R() * 9, dir: 1 }); }
  const mk = (g: THREE.BufferGeometry, far: boolean, n: number) => { const m = new THREE.InstancedMesh(g, hazed({ side: THREE.DoubleSide }, { through: 0.06 }, far ? 0.4 : 0.16, far ? 0.45 : 0.3), n); m.frustumCulled = false; group.add(m); return m; }, nn = 14, fn = list.length - nn, H = [mk(hull, false, nn), mk(hull, true, fn)], S = [mk(sail, false, nn), mk(sail, true, fn)];
  list.forEach((_, i) => S[i < nn ? 0 : 1].setColorAt(i < nn ? i : i - nn, CLOTH[[0, 1, 3, 2, 4, 0, 1][i % 7]])); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(0, 0, 0), sc = V(1, 1, 1);
  return (t: number) => { list.forEach((o, i) => { let x = o.x + t * o.v; if (o.v) x = ((x + 60) % 320) - 60; e.set(Math.sin(t * 0.6 + o.p) * 0.05, (o.dir < 0 ? Math.PI : 0) + 0.32 + Math.sin(t * 0.2 + o.p) * 0.08, Math.sin(t * 0.8 + o.p) * 0.055); p.set(x + Math.sin(t * 0.5 + o.p) * 0.25, o.y + Math.sin(t * 0.9 + o.p * 2) * 0.22, o.z); M.compose(p, q.setFromEuler(e), sc.setScalar(o.s)); const k = i < nn ? 0 : 1, j = i < nn ? i : i - nn; H[k].setMatrixAt(j, M); S[k].setMatrixAt(j, M); }); for (const m of [...H, ...S]) m.instanceMatrix.needsUpdate = true; };
}
export const vaneMat = () => enliven(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.4 }));
export type { ColFn };
