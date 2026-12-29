/** World 4, The Tall Morning: what its giant garden is made of. Everything here only adds triangles to a Mesher; the places put it together (tall-land.ts, tall-places.ts). */
import * as THREE from 'three';
import { lathe, noise, rng, tube } from '../art';
import { C, Chunks, Glows, V, clamp, h1, lerp, ring, skin, smoothstep, type ColFn, type Mesher } from '../scenery-kit';
import type { Solid } from '../level';

export type P3 = [number, number, number];
export interface Bags { /** what casts shadows */ firm: Chunks; /** thin things the light comes through; they sway */ thin: Chunks; /** behind everything, in the haze */ far: Chunks; /** shines by itself */ glow: Chunks; glows: Glows; /** where dew sits: x, y, z, radius */ dew: number[][] }
/** The colours of a place. */
export interface Theme { /** colours of the leaves he stands on, where they are not those of the grass */ leaf?: [number, number][]; /** blades of grass, from the foot up */ blade: [number, number][]; soil: number[]; moss: [number, number]; pebble: number[]; stem: number; vein: number; petal: number[]; heart: number }
const T0 = V(0, 0, 0), T1 = V(0, 0, 0), T2 = V(0, 0, 0), Q = new THREE.Color(), Q2 = new THREE.Color();
export const mixc = (out: THREE.Color, a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, k: number) => out.set(a).lerp(Q2.set(b), clamp(k, 0, 1));

/** A bent sheet: `f` gives the place of (u, v), 0..1 each; smooth all over. */
export function sheet(m: Mesher, nu: number, nv: number, f: (u: number, v: number) => P3, col: (u: number, v: number, out: THREE.Color, p: THREE.Vector3) => void, sway: (u: number, v: number) => number = () => 0, flip = false) {
  const W = nv + 1, p: THREE.Vector3[] = [], n: THREE.Vector3[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(V(...f(i / nu, j / nv))); n.push(V(0, 0, 0)); }
  const tris: [number, number, number][] = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + W; for (const t of [[a, b, a + 1], [b, b + 1, a + 1]] as [number, number, number][]) { if (flip) t.reverse(); tris.push(t); T2.crossVectors(T0.subVectors(p[t[1]], p[t[0]]), T1.subVectors(p[t[2]], p[t[0]])); for (const k of t) n[k].add(T2); } }
  for (const q of n) { if (q.lengthSq() < 1e-14) q.set(0, 1, 0); q.normalize(); }
  for (const t of tris) for (const k of t) { const u = Math.floor(k / W) / nu, v = (k % W) / nv; col(u, v, Q, p[k]); m.vert(p[k].x, p[k].y, p[k].z, n[k].x, n[k].y, n[k].z, Q, sway(u, v)); }
}

/** One blade of grass as high as a house: folded along its middle, bent by its own weight. */
export function blade(m: Mesher, x: number, y: number, z: number, h: number, w: number, lean: number, c: [number, number], seed: number, rows = 9, swing = 1) {
  const a = (h1(seed) - 0.5) * 1.5, ca = Math.cos(a), sa = Math.sin(a), dz = (h1(seed + 3) - 0.5) * h * 0.16, droop = 0.1 + 0.25 * h1(seed + 5), pale = h1(seed + 7);
  sheet(m, rows, 2, (t, v) => { const s = v * 2 - 1, k = w * Math.min(1, 0.5 + t * 3) * Math.pow(1 - t, 0.55) + 0.01, f = Math.abs(s) * k * 0.34; return [x + lean * t * t + (s * ca + 0) * k * 0.5 + f * sa, y + h * (t - droop * t * t * t * Math.min(1, Math.abs(lean) / 2)), z + dz * t * t - s * sa * k * 0.5 + f * ca]; },
    (t, v, o) => { const s = Math.abs(v * 2 - 1); mixc(o, c[0], c[1], Math.pow(t, 0.7) * (0.8 + 0.3 * pale)); o.multiplyScalar(0.88 + 0.12 * Math.sin(v * 25)); if (s < 0.1) o.lerp(Q2.set(0xf0f7b0), 0.35); }, t => 0.05 * h * 0.12 * swing * t * t);
}
/** A row of them, dense at the foot. */
export function meadow(m: Mesher, x0: number, x1: number, y: (x: number) => number, z: [number, number], every: number, h: [number, number], th: Theme, seed: number, rows = 8, wide = 0.5) {
  const r = rng(seed); for (let x = x0; x < x1; x += every * (0.6 + r() * 0.8)) { const H = lerp(h[0], h[1], r()); blade(m, x, y(x) - 0.3, lerp(z[0], z[1], r()), H, wide * (0.7 + r() * 0.7) * (0.7 + H * 0.03), (r() - 0.5) * H * 0.55, th.blade[Math.floor(r() * th.blade.length)], r() * 1000, rows); }
}

/** A leaf one can stand on: dead flat over the span, its stalk going back into the thicket. */
export function broadLeaf(m: Mesher, firm: Mesher, o: Solid, th: Theme, seed: number, to?: P3) {
  const w = o.w, top = o.y + o.h, cx = o.x + w / 2, dir = h1(seed) < 0.5 ? -1 : 1, L = w / 2 + 0.55, set = th.leaf ?? th.blade, c = set[Math.floor(h1(seed + 2) * set.length)];
  const half = (t: number) => (0.5 + Math.min(1.5, 0.35 + w * 0.2) * Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.86, 0, 1)), 0.7)) * smoothstep(1.04 - t, 0, 0.22);
  sheet(m, 22, 10, (t, v) => { const s = v * 2 - 1, k = half(t), e = Math.max(0, Math.abs(s) - 0.35) / 0.65, over = Math.max(0, Math.abs((t * 2 - 1) * L) - w / 2), wave = 0.05 * Math.sin(t * 40) * e; return [cx + dir * (t * 2 - 1) * L, top + 0.01 - (s > 0 ? 0.32 : 0.1) * e * e - over * over * 0.5 + wave * (s > 0 ? 1 : 0), -0.25 + s * k]; },
    (t, v, o2) => { const s = v * 2 - 1, rib = Math.abs(((t * 9 + Math.abs(s) * 1.6) % 1) - 0.5) * 2; mixc(o2, c[0], c[1], 0.45 + 0.4 * Math.abs(s)); if (rib > 0.78 || Math.abs(s) < 0.09) o2.lerp(Q2.set(th.vein), 0.6); /* a darker hem, so that its edge shows against the light */ if (Math.abs(s) > 0.8) o2.multiplyScalar(0.62); }, undefined, dir > 0);
  const e: P3 = to ?? [cx - dir * (L + 1.2 + h1(seed + 5) * 2), top - 3.5 - h1(seed + 6) * 3, -4.5]; stalk(firm, [[cx + dir * w * 0.36, top - 0.13, -0.25], [cx - dir * w * 0.3, top - 0.16, -0.28], [cx - dir * L, top - 0.3, -0.5], [lerp(cx - dir * L, e[0], 0.6), lerp(top, e[1], 0.35), e[2] * 0.55], e], 0.05, 0.17, th.stem, 18);
}
/** A round stalk through points; thickness from first to last. */
export function stalk(m: Mesher, pts: P3[], r0: number, r1: number, c: THREE.ColorRepresentation | ColFn, seg = 16, rad = 7) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), g = new THREE.TubeGeometry(cv, seg, 1, rad), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, T0); const k = lerp(r0, r1, i / seg); for (let j = 0; j <= rad; j++) { const n = i * (rad + 1) + j; p.setXYZ(n, T0.x + (p.getX(n) - T0.x) * k, T0.y + (p.getY(n) - T0.y) * k, T0.z + (p.getZ(n) - T0.z) * k); } } m.add(g, c);
}
/** Turns a flower's face towards `n`, at `at`. */
const facing = (at: P3, n: P3, s = 1) => new THREE.Matrix4().compose(V(...at), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...n).normalize()), V(s, s, s));
function petals(m: Mesher, M: THREE.Matrix4, n: number, r0: number, r1: number, w: number, cup: number, a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, turn = 0, swing = 0.03) {
  for (let i = 0; i < n; i++) { const an = turn + (i / n) * 6.283 + (h1(i + n) - 0.5) * 0.1, ca = Math.cos(an), sa = Math.sin(an), l = r1 * (0.92 + 0.14 * h1(i * 3.3));
    sheet(m, 6, 3, (t, v) => { const s = (v * 2 - 1) * w * Math.pow(Math.sin(Math.PI * clamp(0.12 + t * 0.8, 0, 1)), 0.7), q = lerp(r0, l, t), y = cup * Math.sin(t * 1.9) - 0.12 * w * (1 - (v * 2 - 1) ** 2) + (i % 2) * 0.03; const p = V(ca * q - sa * s, y, sa * q + ca * s).applyMatrix4(M); return [p.x, p.y, p.z]; }, (t, v, o) => { mixc(o, a, b, t); o.multiplyScalar(0.93 + 0.07 * Math.cos((v * 2 - 1) * 9)); }, t => swing * t); }
}
/** A flower as wide as a cartwheel, on a stem that comes up from `foot`. */
export function flower(b: Bags, at: P3, r: number, face: P3, th: Theme, kind: 'daisy' | 'poppy' | 'star' | 'bell' | 'thistle', seed: number, foot?: P3) {
  const M = facing(at, face), thin = b.thin.at(at[0]), firm = b.firm.at(at[0]), c = th.petal[Math.floor(h1(seed) * th.petal.length)], light = C(c).lerp(C(0xffffff), 0.35);
  if (kind === 'daisy') { petals(thin, M, 17, r * 0.24, r, r * 0.15, r * 0.1, 0xf4f0d8, 0xffffff); petals(thin, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.05 * r, 0)), 17, r * 0.24, r * 0.95, r * 0.15, r * 0.02, 0xe2ddc8, 0xf6d9e2, 0.18); firm.add(new THREE.SphereGeometry(r * 0.31, 16, 9, 0, 6.3, 0, 1.6).scale(1, 0.6, 1), (x, y, z, o) => mixc(o, 0xf6a81c, 0xffdf4a, noise(x * 9, y * 9, z * 9)), M); }
  else if (kind === 'poppy') { petals(thin, M, 4, 0, r, r * 0.8, r * 0.62, 0x5c0f1c, c, 0.4); petals(thin, M, 4, 0, r * 0.9, r * 0.75, r * 0.72, 0x5c0f1c, light, 1.2); firm.add(new THREE.SphereGeometry(r * 0.2, 10, 8).scale(1, 1.2, 1).translate(0, r * 0.2, 0), 0x3d4a2a, M); for (let i = 0; i < 14; i++) { const a = i * 0.45; firm.add(new THREE.SphereGeometry(r * 0.035, 5, 4).translate(Math.cos(a) * r * 0.34, r * 0.32, Math.sin(a) * r * 0.34), 0x2a1a2a, M); } }
  else if (kind === 'star') { petals(thin, M, 6, 0, r, r * 0.24, r * 0.34, light, c, 0.2); petals(thin, M, 6, 0, r * 0.7, r * 0.16, r * 0.5, 0xfff4c0, light, 0.7); firm.add(new THREE.SphereGeometry(r * 0.12, 8, 6), th.heart, M); }
  else if (kind === 'bell') { const g = lathe([[0.02, 0], [0.24, -0.05], [0.36, -0.3], [0.4, -0.62], [0.52, -0.9], [0.62, -1.0]], 15), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.12 * Math.cos(a * 5) * smoothstep(-p.getY(i), 0.5, 1); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } g.computeVertexNormals(); const N = new THREE.Matrix4().compose(V(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(face[2] * 0.3, 0, -face[0] * 0.4)), V(r, r, r)); thin.add(g, (_x, y, _z, o) => mixc(o, light, c, (at[1] - y) / r), N, 0.03); firm.add(new THREE.SphereGeometry(0.08, 7, 6).translate(0, -0.95, 0), th.heart, N); }
  else { const g = new THREE.SphereGeometry(r * 0.5, 14, 10).scale(1, 0.9, 1); firm.add(g, (x, y, z, o) => mixc(o, th.stem, 0x2f5a35, noise(x * 8, y * 8, z * 8)), M); for (let i = 0; i < 70; i++) { const a = i * 2.4, k = Math.sqrt(i / 70) * 0.9, l = r * (0.75 + 0.35 * h1(i)); thin.add(new THREE.ConeGeometry(r * 0.035, l, 4).translate(0, l / 2, 0).applyMatrix4(facing([Math.cos(a) * k * r * 0.42, r * 0.28, Math.sin(a) * k * r * 0.42], [Math.cos(a) * k * 0.9, 1, Math.sin(a) * k * 0.9])), (_x, y, _z, o) => mixc(o, c, light, (y - at[1]) / r - 0.3), M, 0.02); } }
  if (foot) stalk(firm, [at, [at[0] - face[0] * r * 0.25, at[1] - r * 0.6, at[2] - face[2] * r * 0.3], [lerp(at[0], foot[0], 0.55) + (h1(seed + 9) - 0.5), lerp(at[1], foot[1], 0.5), lerp(at[2], foot[2], 0.8)], foot], r * 0.06 + 0.03, r * 0.1 + 0.06, th.stem, 16);
}
/** Three hearts on a stalk, each with its pale mark. */
export function clover(b: Bags, x: number, y: number, z: number, h: number, r: number, th: Theme, seed: number, n = 3) {
  const lean = (h1(seed) - 0.5) * h * 0.5, at: P3 = [x + lean, y + h, z], M = facing(at, [lean * 0.12, 1, 0.45]), m = b.thin.at(x), c = th.blade[Math.floor(h1(seed + 1) * th.blade.length)];
  for (let i = 0; i < n; i++) { const an = h1(seed + 4) * 6 + (i / n) * 6.283, ca = Math.cos(an), sa = Math.sin(an); sheet(m, 7, 6, (t, v) => { const s = v * 2 - 1, k = r * 0.6 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75) * 0.86 + 0.02), 0.8), notch = 0.2 * r * (1 - Math.abs(s)) * smoothstep(t, 0.7, 1), q = t * r - notch, p = V(ca * q - sa * s * k, r * 0.16 * (t + Math.abs(s) * 0.6), sa * q + ca * s * k).applyMatrix4(M); return [p.x, p.y, p.z]; }, (t, v, o) => { mixc(o, c[0], c[1], 0.3 + t * 0.4); if (Math.abs(t - 0.5 - Math.abs(v * 2 - 1) * -0.18) < 0.09) o.lerp(Q2.set(0xe9f5c0), 0.55); }, () => 0.03); }
  stalk(b.firm.at(x), [[at[0], at[1], at[2]], [x + lean * 0.4, y + h * 0.5, z], [x, y - 0.3, z]], 0.04 * r + 0.02, 0.06 * r + 0.03, th.stem, 10, 6);
}
/** A dandelion that has gone to seed: a ball of little parasols. `whole` 0..1: how much of it is still there. */
export function clock(b: Bags, x: number, y: number, z: number, r: number, foot: P3, seed: number, whole = 1, n = 110) {
  const m = b.thin.at(x); b.firm.at(x).add(new THREE.SphereGeometry(r * 0.15, 10, 8).translate(x, y, z), 0xb59a62); stalk(b.firm.at(x), [[x, y - r * 0.1, z], [lerp(x, foot[0], 0.35) + (h1(seed) - 0.5), lerp(y, foot[1], 0.4), lerp(z, foot[2], 0.6)], foot], 0.05 * r + 0.03, 0.08 * r + 0.05, (_x, yy, _z, o) => mixc(o, 0x9aa55a, 0xb07a5a, noise(yy * 0.4)), 18);
  for (let i = 0; i < n; i++) { if (h1(i * 1.7 + seed) > whole) continue; const yy = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, k = Math.sqrt(1 - yy * yy), d = V(Math.cos(a) * k, yy, Math.sin(a) * k); parasol(m, V(x, y, z).addScaledVector(d, r * 0.14), d, r * 0.86, r * 0.17, 6); }
}
/** One seed's parasol, thin as a hair: a stalk and a star of `n` filaments. */
export function parasol(m: Mesher, from: THREE.Vector3, d: THREE.Vector3, l: number, r: number, n: number, c0 = C(0xc9b98a), c1 = C(0xffffff)) {
  const u = V(0, 0, 0).crossVectors(d, Math.abs(d.y) > 0.9 ? T1.set(1, 0, 0) : T1.set(0, 1, 0)).normalize(), v = V(0, 0, 0).crossVectors(d, u), tip = from.clone().addScaledVector(d, l), w = r * 0.05;
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, ca: THREE.Color, cb: THREE.Color) => { m.vert(a.x, a.y, a.z, d.x, d.y, d.z, ca, 0.01); m.vert(b.x, b.y, b.z, d.x, d.y, d.z, ca, 0.01); m.vert(c.x, c.y, c.z, d.x, d.y, d.z, cb, 0.03); };
  tri(from.clone().addScaledVector(u, w * 0.8), from.clone().addScaledVector(u, -w * 0.8), tip, c0, c1);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, e = V(0, 0, 0).addScaledVector(u, Math.cos(a)).addScaledVector(v, Math.sin(a)), s = V(0, 0, 0).addScaledVector(u, -Math.sin(a)).addScaledVector(v, Math.cos(a)), end = tip.clone().addScaledVector(e, r).addScaledVector(d, r * 0.4); tri(tip, end.clone().addScaledVector(s, w * 3.4), end.clone().addScaledVector(s, -w * 3.4), c1, c1); }
}
export function pebble(m: Mesher, x: number, y: number, z: number, r: number, c: THREE.ColorRepresentation, seed: number, flat = 0.7) {
  const g = new THREE.SphereGeometry(1, 11, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.34 * noise(p.getX(i) * 1.3 + seed, p.getY(i) * 1.3, p.getZ(i) * 1.3); p.setXYZ(i, p.getX(i) * k * (1 + 0.3 * h1(seed)), p.getY(i) * k * flat, p.getZ(i) * k); } g.computeVertexNormals();
  m.add(g, (X, Y, Z, o) => { o.set(c).multiplyScalar(0.82 + 0.3 * noise(X * 5, Y * 5, Z * 5)); if (noise(X * 13, Y * 13, Z * 13) > 0.78) o.lerp(Q2.set(0xffffff), 0.25); }, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, h1(seed + 2) * 6, (h1(seed + 4) - 0.5) * 0.5)), V(r, r, r)));
}

/** Ground: a slice cut out of the lawn. Moss on top, hanging over the edge; under it earth in layers, with pebbles, bulbs and roots in it. */
export function bank(b: Bags, o: Solid, th: Theme, seed: number, joinL = false, joinR = false) {
  const x0 = o.x, x1 = o.x + o.w, top = o.y + o.h, w = o.w, isle = { x0, x1, top, h: o.h, zF: 1.9, zB: -5.5, seed, joinL, joinR, round: 1.3 }, ps = ring(isle, 0.55, 1.8), rows: THREE.Vector3[][] = [], cx = (x: number, k: number) => lerp(clamp(x, x0 + Math.min(1.6, w * 0.4), x1 - Math.min(1.6, w * 0.4)), x, k);
  for (const t of [0, 0.4, 0.75, 1]) rows.push(ps.map(p => { const X = cx(p.x - p.nx * 0.3, t), Z = lerp(-1.8, p.z - p.nz * 0.3, t); return V(X, top + smoothstep(-Z, 1.2, 3.5) * 0.5 * noise(X * 0.5, 7, Z * 0.6), Z); }));
  const drip = ps.map(p => { const k = p.s * 1.25 + noise(p.s * 0.6, seed) * 1.6, f = k - Math.floor(k), l = h1(Math.floor(k) * 3.1 + seed); return 0.16 + (0.2 + l * l * 0.95) * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); });
  for (const [d, k, c] of [[-0.08, 0, -0.02], [0.08, 0, -0.1], [0.17, 0.35, -0.1], [0.16, 0.8, -0.1], [0.02, 1, -0.1]]) rows.push(ps.map((p, i) => V(p.x + p.nx * d, top + c - drip[i] * k, p.z + p.nz * d)));
  const moss = b.firm.at((x0 + x1) / 2), lip = rows.length; const deep = Math.min(o.h, 11);
  skin(moss, rows, false, (c, n, q, r) => { mixc(q, th.moss[0], th.moss[1], noise(c.x * 0.7, 1, c.z * 0.9) * 0.8 + noise(c.x * 3, 2, c.z * 3) * 0.35 - 0.1); q.multiplyScalar(0.86 + 0.24 * noise(c.x * 9, c.y * 9, c.z * 9)); if (r === lip - 3 || r === lip - 2) q.lerp(Q2.set(th.moss[1]), 0.35); if (r >= lip - 1) q.multiplyScalar(0.5); if (n.y < -0.2) q.multiplyScalar(0.6); });
  const body: THREE.Vector3[][] = [], N = Math.max(5, Math.round(deep / 0.75)); for (let j = 0; j <= N; j++) { const y = top - 0.1 - (deep - 0.1) * (j / N); body.push(ps.map(p => { const d = -0.12 - 0.5 * noise(p.x * 0.45 + seed, y * 0.6, p.z * 0.45) * (1 - Math.abs(p.nx) * 0.6) - 0.16 * Math.abs(Math.sin(y * 2.1 + noise(p.s * 0.3, 4) * 3)); return V(p.x + p.nx * d, y, p.z + p.nz * d); })); }
  body.push(ps.map(p => V(cx(p.x, 0.5), top - deep - 0.6, lerp(-1.8, p.z, 0.4))));
  skin(moss, body, false, (c, _n, q) => { const d = top - c.y, l = (d + 0.7 * noise(c.x * 0.25, 3) + 0.25 * noise(c.x * 1.4, 5)) * 0.8, i = Math.floor(l), S = th.soil; mixc(q, S[i % S.length], S[(i + 1) % S.length], smoothstep(l - i, 0.75, 1)); q.multiplyScalar((0.78 + 0.4 * noise(c.x * 4, c.y * 5, c.z * 4)) * (1 - 0.5 * smoothstep(d, 2, 10)) * (d < 0.9 ? 0.6 + d * 0.45 : 1)); });
  const r = rng(Math.floor(seed * 91) + 3), n = Math.round(w * 0.7); for (let i = 0; i < n; i++) { const x = x0 + 0.6 + r() * (w - 1.2), d = 1.3 + r() * Math.min(5, deep - 2), s = 0.1 + r() * r() * 0.42; pebble(moss, x, top - d, 1.55 - 0.1 * r(), s, th.pebble[Math.floor(r() * th.pebble.length)], r() * 99); }
  for (let i = 0; i < w * 0.35; i++) { const x = x0 + 0.5 + r() * (w - 1), l = 0.7 + r() * 1.9, s = (r() - 0.5) * 0.9; stalk(moss, [[x, top - 0.35, 1.7], [x + s * 0.4, top - 0.35 - l * 0.5, 1.86], [x + s, top - 0.35 - l, 1.72], [x + s * 1.3, top - 0.5 - l * 1.15, 1.5]], 0.045, 0.012, 0xd8c39a, 7, 4); }
  fuzz(b.thin.at((x0 + x1) / 2), x0 + 0.2, x1 - 0.2, top, th, seed);
}
/** The nap of the moss: what is grass to moss. */
export function fuzz(m: Mesher, x0: number, x1: number, y: number, th: Theme, seed: number, dense = 9, z: [number, number] = [-4.6, 1.75]) {
  const r = rng(Math.floor(seed * 37) + 11), a = C(0), b = C(0); for (let i = 0; i < (x1 - x0) * dense; i++) { const x = lerp(x0, x1, r()), q = r(), Z = lerp(z[1], z[0], q * q), h = (0.14 + r() * 0.24) * (Math.abs(Z) < 0.5 ? 0.6 : 1.2), w = 0.035 + r() * 0.03, l = (r() - 0.5) * 0.2, Y = y + smoothstep(-Z, 1.2, 3.5) * 0.4 * noise(x * 0.5, 7, Z * 0.6) - 0.02; mixc(a, th.moss[0], th.moss[1], r()); mixc(b, th.moss[1], 0xf4ffb8, r() * 0.7);
    for (const [s, zz] of [[1, 0.3], [-0.4, 1]] as const) { m.vert(x - w * s, Y, Z - w * zz, 0, 0.9, 0.4, a); m.vert(x + w * s, Y, Z + w * zz, 0, 0.9, 0.4, a); m.vert(x + l, Y + h, Z, 0, 0.9, 0.4, b, 0.04); } }
}
/** A solid thing of any stuff: flat on top where he walks, rounded elsewhere. `bulge`: how far its sides swell. */
export function lump(m: Mesher, o: Solid, col: (c: THREE.Vector3, n: THREE.Vector3, out: THREE.Color, d: number) => void, k: { round?: number; bulge?: number; rough?: number; zF?: number; zB?: number; roll?: number; step?: number; flat?: boolean; f?: number } = {}) {
  const x0 = o.x, x1 = o.x + o.w, top = o.y + o.h, zF = k.zF ?? 1.7, zB = k.zB ?? -3.6, h = Math.min(o.h, 14), ps = ring({ x0, x1, top, h, zF, zB, round: k.round ?? 1.2, seed: 0.4 }, k.step ?? 0.5, 1.4), roll = Math.min(k.roll ?? 0.3, h * 0.45), rows: THREE.Vector3[][] = [], mid = (x: number, t: number) => lerp(clamp(x, x0 + Math.min(1.5, o.w * 0.4), x1 - Math.min(1.5, o.w * 0.4)), x, t), zc = (zF + zB) / 2;
  for (const t of [0, 0.5, 0.85, 1]) rows.push(ps.map(p => V(mid(p.x - p.nx * roll * 0.8, t), top, lerp(zc, p.z - p.nz * roll * 0.8, t))));
  const at = (y: number, d: number) => rows.push(ps.map(p => { const q = d + (k.bulge ?? 0) * Math.sin(Math.PI * clamp((top - y) / h, 0, 1)) * (Math.abs(p.nx) > 0.5 ? 0.15 : 1) - (k.rough ?? 0) * noise(p.x * (k.f ?? 1.1), y * (k.f ?? 1.1), p.z * (k.f ?? 1.1)) * (Math.abs(p.nx) > 0.5 ? 0.3 : 1); return V(p.x + p.nx * q, y, p.z + p.nz * q); }));
  at(top - roll * 0.3, -roll * 0.22); at(top - roll, 0); const n = Math.max(1, Math.round((h - roll * 2) / 0.8)); for (let j = 1; j < n; j++) at(top - roll - ((h - roll * 2) * j) / n, 0); at(top - h + roll, 0); at(top - h + roll * 0.3, -roll * 0.25); rows.push(ps.map(p => V(mid(p.x, 0.6), top - h, lerp(zc, p.z, 0.6))));
  skin(m, rows, !!k.flat, (c, nn, q) => { col(c, nn, q, top - c.y); });
}
/** A plank or any box, from corner to corner. */
export function box(m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: THREE.ColorRepresentation | ColFn, tilt = 0) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); if (tilt) g.rotateZ(tilt); m.add(g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c); }
export const woodCol = (a: number, b: number, along: 'x' | 'y' = 'x'): ColFn => (x, y, z, o) => { const u = along === 'x' ? y * 7 + z * 5 : x * 7 + z * 5, l = along === 'x' ? x : y; mixc(o, a, b, 0.5 + 0.5 * Math.sin(u + noise(l * 0.6, u * 0.2) * 7)); };
export { tube };
