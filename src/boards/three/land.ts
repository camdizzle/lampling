/** The land of World 3's board: islands laid out in a spiral, the skirts that the low sea shows, the arches the roads cross the water on, the hamlets where everybody sleeps with the lamps on, and all that floats (docs/world3/plan.md 4.1, 4.8). */
import * as THREE from 'three';
import { rng } from '../../art';
import { along, roadLines } from '../../board/road';
import { sheet } from '../../board/space';
import { C, FOOT, Kit, POOLS, SLOT, SPACE, V, X, Z, ball, base, box, clamp, f2, fbm, keeper, land, lerp, mat, paint, rod, shoal, shore, tri, turn, type RGB } from './kit';
import { THREE as WEB } from './web';

// ------------------------------------------------------------------ measured once, for the ground and for the sea
/** The board in fine squares: `STEP` to a side, from column `C0` and row `R0`. */
export const PER = 12, C0 = -2.2, R0 = -2.4, NX = Math.round(22.8 * PER), NZ = Math.round(16 * PER);
export interface Maps { a: THREE.IUniform; b: THREE.IUniform; c: THREE.IUniform; high: Float32Array; d: Float32Array }
function measure(): Maps {
  const a = new Uint16Array(NX * NZ * 4), b = new Uint8Array(NX * NZ * 4), c = new Uint8Array(NX * NZ * 4), high = new Float32Array(NX * NZ), ds = new Float32Array(NX * NZ), h = THREE.DataUtils.toHalfFloat, g = C(0), k = C(0), q = C(0), GR = POOLS.map(p => C(p.grass)), RK = POOLS.map(p => C(p.rock));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = C0 + (i + 0.5) / PER, z = R0 + (j + 0.5) / PER, n = j * NX + i, e = n * 4, d = Math.max(-2.5, shore(x, z)), away = d < -0.8 ? 9 : SPACE.roadAway(x, z), y = d < -0.95 && shoal(x, z) === 0 ? base(z) - 1.6 : land(x, z, d, away); high[n] = y; ds[n] = d; a[e] = h(d); a[e + 1] = h(y - base(z)); a[e + 2] = h(away); a[e + 3] = h(fbm(x * 3, z * 3));
    // whose ground it is: neighbours melt into each other over a short way
    let sum = 0; g.setRGB(0, 0, 0); k.setRGB(0, 0, 0); if (d > -1.2) { const v = fbm(x * 2, z * 2) * 9; POOLS.forEach((p, l) => { const u = (Math.hypot(p.c - x, p.r - z) + 0.12 * Math.sin(v + l * 2.4)) / p.w; if (u > 3) return; const w = Math.exp(-u * 7) * (p.id === 'T' || p.id === 'P' ? 0.5 : 1); sum += w; g.add(q.copy(GR[l]).multiplyScalar(w)); k.add(q.copy(RK[l]).multiplyScalar(w)); }); }
    if (sum > 0) { g.multiplyScalar(1 / sum); k.multiplyScalar(1 / sum); } b.set([g.r, g.g, g.b].map(v => Math.sqrt(clamp(v, 0, 1)) * 255), e); c.set([k.r, k.g, k.b].map(v => Math.sqrt(clamp(v, 0, 1)) * 255), e); b[e + 3] = c[e + 3] = 255;
  }
  const tex = (d: Uint16Array | Uint8Array, type: THREE.TextureDataType) => { const t = sheet(new THREE.DataTexture(d as Uint8Array<ArrayBuffer>, NX, NZ, THREE.RGBAFormat, type)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t }; };
  return { a: tex(a, THREE.HalfFloatType), b: tex(b, THREE.UnsignedByteType), c: tex(c, THREE.UnsignedByteType), high, d: ds };
}
/** Where a spot of the board lies in the maps. `uMa`: distance to the shore (above 0 on land), height of the ground, distance to the nearest road, a noise. */
export const LOOKUP = /* glsl */ `uniform sampler2D uMa, uMb, uMc; vec2 mapUv(vec2 w){ return (w + vec2(${f2(9 - C0)}, ${f2(5.5 - R0)})) / vec2(${f2(NX / PER)}, ${f2(NZ / PER)}); }`;

const GROUND = /* glsl */ `${LOOKUP}
vec3 groundAt(vec3 p, vec3 wn){ vec2 uv = mapUv(p.xz); vec4 a = texture2D(uMa, uv); vec3 g = texture2D(uMb, uv).rgb, k = texture2D(uMc, uv).rgb; g *= g; k *= k; float h = p.y - baseZ(p.z), n = fbm(p.xz * 2.6), m = vn(p.xz * 11.0), s = vn(vec2(p.x * 26.0 + p.z * 6.0, p.z * 9.0));
  // meadow: brush strokes, paler on the crowns, and a line where one level lies on the next
  vec3 c = g * (0.62 + 0.62 * n) * (0.84 + 0.30 * s); c = mix(c, c * 1.35 + g * vec3(0.12, 0.12, 0.02), smoothstep(0.10, 0.45, h)); float t = fract(h * 9.0 + n * 0.8); c *= 1.0 - 0.20 * smoothstep(0.16, 0.0, t) * step(0.02, h); c = mix(c, c * vec3(0.62, 0.72, 0.70), smoothstep(0.40, 0.22, a.z) * 0.55);
  { vec2 q = p.xz * 7.0, id = floor(q), f = fract(q) - 0.5; float r = h21(id + 2.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.5; c = mix(c, mix(vec3(1.0, 0.86, 0.50), vec3(1.0, 0.62, 0.52), step(0.5, h21(id + 5.0))), step(0.86, r) * smoothstep(0.17, 0.09, length(f)) * smoothstep(0.02, 0.2, a.x) * step(0.72, wn.y)); }
  // the skirt: turf hanging over, a line of shells where the high sea leaves off, warm ribs of rock, weed, and rippled sand at the foot
  float lip = -0.055 - 0.075 * vn(p.xz * 7.0) - 0.03 * m, y = h + (n - 0.5) * 0.10; vec3 rock = mix(mix(k, vec3(0.86, 0.42, 0.20), 0.45), vec3(0.42, 0.13, 0.22), smoothstep(-0.20, -0.72, h)); float lay = floor(y * 17.0), l = h21(vec2(lay, 3.0)); rock *= 0.72 + 0.50 * l; rock *= 1.0 - 0.30 * smoothstep(0.20, 0.02, fract(y * 17.0)); rock *= 0.86 + 0.28 * vn(vec2((p.x + p.z) * 13.0, h * 30.0));
  rock = mix(rock, vec3(0.05, 0.24, 0.16), smoothstep(0.52, 0.66, n + 0.10 * m) * smoothstep(-0.24, -0.40, h) * 0.8); rock = mix(rock, vec3(1.0, 0.88, 0.70), smoothstep(0.035, 0.012, abs(h + 0.165 + 0.02 * (n - 0.5))) * step(0.25, vn(p.xz * 19.0)) * 0.85);
  float w = sin((p.x * 0.9 + p.z * 3.2 + n * 2.4) * 7.0); vec3 sand = mix(vec3(0.94, 0.58, 0.28), vec3(1.0, 0.78, 0.46), smoothstep(-0.4, 0.8, w)) * (0.82 + 0.25 * m); float low = smoothstep(-0.60, -0.70, y); rock = mix(rock, sand, max(low, smoothstep(-0.35, -0.55, a.x) ));
  return mix(rock, c, smoothstep(lip - 0.025, lip + 0.01, h)); }`;

function terrain(maps: Maps, group: THREE.Group) {
  const p: number[] = [], ix: number[] = [], id = new Int32Array(NX * NZ).fill(-1), at = (n: number) => { if (id[n] < 0) { id[n] = p.length / 3; p.push(X(C0 + ((n % NX) + 0.5) / PER), maps.high[n], Z(R0 + (Math.floor(n / NX) + 0.5) / PER)); } return id[n]; };
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const n = j * NX + i; if (Math.max(maps.high[n], maps.high[n + 1], maps.high[n + NX], maps.high[n + NX + 1]) < base(R0 + j / PER) - 1.45) continue; const q = [n, n + NX, n + 1, n + NX + 1].map(at); /* the shorter fold */ if (Math.abs(maps.high[n] - maps.high[n + NX + 1]) < Math.abs(maps.high[n + 1] - maps.high[n + NX])) ix.push(q[0], q[1], q[3], q[0], q[3], q[2]); else ix.push(q[0], q[1], q[2], q[2], q[1], q[3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, paint({}, { ground: { a: maps.a, b: maps.b, c: maps.c, glsl: GROUND } })); o.receiveShadow = true; o.name = 'land'; group.add(o);
}

// ------------------------------------------------------------------ small things to build with
const LAMP = 0xffa63a;
/** A small house, its ridge along x: a base of tiles, plaster, a roof that sags a little with a knob at each end, two front doors one above the other. (x, y, z) is the middle of its foot. */
export function cottage(t: Kit, x: number, y: number, z: number, w: number, h: number, o: { roof: RGB; wall: RGB; tile?: RGB; ry?: number; lit?: number; seed?: number; deep?: number }) {
  const s = o.seed ?? 1, d = w * (o.deep ?? 0.78), W = w / 2, D = d / 2, e = h * 0.60, cs = Math.cos(o.ry ?? 0), sn = Math.sin(o.ry ?? 0), P = (a: number, b: number, c: number) => V(x + a * cs + c * sn, y + b, z - a * sn + c * cs), slab = (c: RGB, ww: number, hh: number, dd: number, a: number, b: number, q: number) => { const v = P(a, b, q); box(t, c, ww, hh, dd, v.x, v.y, v.z, o.ry ?? 0); };
  slab(o.wall, w, e + 0.16, d, 0, (e - 0.16) / 2, 0); slab(o.tile ?? 0x2a8a80, w + 0.014, h * 0.20 + 0.16, d + 0.014, 0, h * 0.10 - 0.08, 0); const roof = C(o.roof), dark = roof.clone().multiplyScalar(0.80), N = 4, ov = 0.035, line = (i: number, top: boolean, front: number) => { const u = i / N, a = lerp(-W - ov, W + ov, u), sag = (1 - (2 * u - 1) ** 2) * 0.05 * h; return top ? P(a, h - sag, 0) : P(a, e - sag * 0.6, front * (D + ov)); };
  for (let i = 0; i < N; i++) for (const f of [1, -1]) { const a = line(i, false, f), b = line(i + 1, false, f), c = line(i + 1, true, f), g = line(i, true, f), m = (u: THREE.Vector3, v: THREE.Vector3) => u.clone().lerp(v, 0.5), ag = m(a, g), bc = m(b, c); tri(t, a, b, bc, dark, [0, 0, 0], 0.1); tri(t, a, bc, ag, dark, [0, 0, 0], 0.1); tri(t, ag, bc, c, roof, [0, 0, 0], 0.1); tri(t, ag, c, g, roof, [0, 0, 0], 0.1); }
  for (const q of [-1, 1]) { const wall = C(o.wall); tri(t, P(q * W, e - 0.01, D), P(q * W, e - 0.01, -D), P(q * W, h - 0.02, 0), wall); const k = P(q * (W + 0.02), h + 0.012, 0); ball(t, 0xffd9a0, 0.022, k.x, k.y, k.z, 1, 0); }
  slab(dark, 0.055, h * 0.34, 0.055, W * 0.5, h * 0.98, -D * 0.25); slab(o.wall, 0.075, 0.025, 0.075, W * 0.5, h * 1.15, -D * 0.25);
  t.lit(o.lit ?? 1.5, () => { const n = Math.max(2, Math.round(w / 0.125)), rows = Math.max(1, Math.round(e / 0.17)); for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) if ((k * 7 + r * 5 + s * 3) % 5) slab(LAMP, 0.052, 0.075, 0.012, -W + ((k + 0.5) / n) * w, 0.075 + r * (e / rows), D + 0.006); });
  slab(0xc83a2a, 0.06, 0.10, 0.014, -W + ((((s % 3) + 0.5) / 3) * w), 0.045, D + 0.010);
}
/** Trees by the kind of place they grow in. */
const crown = (lo: RGB, hi: RGB) => { const a = C(lo), b = C(hi); return (x: number, y: number, z: number, o: THREE.Color) => { o.copy(a).lerp(b, clamp((y - 0.2) * 2.4 + fbm(x * 9, z * 9) * 0.6 - 0.2, 0, 1)); }; };
export function roundTree(t: Kit, c: number, r: number, s: number, lo: RGB, hi: RGB, seed = 0) { t.at(c, r, s, seed); rod(t, 0x5a3040, V(0, -0.04, 0), V(0.01, 0.2, 0), 0.028, 5, 0.018); const q = crown(lo, hi); ball(t, q, 0.17, 0, 0.33, 0, 0.94, 2); ball(t, q, 0.10, 0.12, 0.26, 0.06, 0.9, 1); ball(t, q, 0.09, -0.11, 0.27, 0.05, 0.9, 1); }
const spire = (t: Kit, c: number, r: number, s: number, col: RGB) => { t.at(c, r, s); turn(t, crown(C(col).multiplyScalar(0.55), col), [[0.012, -0.03], [0.065, 0.07], [0.082, 0.2], [0.055, 0.42], [0, 0.62]], 0, 0, 0, 8); };
const reeds = (t: Kit, c: number, r: number, R: () => number, col: RGB, tip: RGB) => { t.at(c, r, 1); const q = C(col); for (let i = 0; i < 7; i++) { const a = R() * 6.28, h = 0.2 + R() * 0.2, x = Math.cos(a) * 0.07, z = Math.sin(a) * 0.05; tri(t, V(x - 0.011, 0, z), V(x + 0.011, 0, z), V(x * 1.7, h, z * 1.6), q, [0, 0, 0.022]); if (i % 2) box(t, tip, 0.018, 0.07, 0.018, x * 1.6, h * 0.94, z * 1.5); } };
const post = (t: Kit, x: number, y: number, z: number, h: number, on = 1.7) => { rod(t, 0x4a2a3a, V(x, y - 0.05, z), V(x, y + h, z), 0.012, 4); t.lit(on, () => ball(t, LAMP, 0.032, x, y + h + 0.015, z, 1.1, 1)); };
/** A rowing boat with a lamp on a stick. Waterline at 0. */
export function boat(k: Kit, hull: RGB, s = 1, lamp = true) { const q = C(hull), N = 8, rim = (i: number) => { const u = i / N, x = lerp(-0.2, 0.2, u) * s, w = 0.085 * s * Math.sin(Math.PI * clamp(u * 0.92 + 0.02, 0, 1)) ** 0.7; return [V(x, 0.075 * s + 0.05 * s * (2 * u - 1) ** 2, w), V(x, 0.075 * s + 0.05 * s * (2 * u - 1) ** 2, -w), V(x * 0.8, -0.05 * s, 0)]; };
  for (let i = 0; i < N; i++) { const [a, b, e] = rim(i), [c, d, f] = rim(i + 1); for (const [p, u, g, w] of [[a, c, e, f], [b, d, e, f]] as const) { tri(k, p, u, w, q); tri(k, p, w, g, q); } const inn = C(0x8a4a30), dn = V(0, -0.035 * s, 0), al = a.clone().add(dn), bl = b.clone().add(dn), cl = c.clone().add(dn), dl = d.clone().add(dn); tri(k, al, cl, dl, inn, [0, 0, 0], 1); tri(k, al, dl, bl, inn, [0, 0, 0], 1); }
  box(k, 0xffe0a8, 0.035 * s, 0.014 * s, 0.13 * s, 0.02, 0.08 * s, 0); if (lamp) { rod(k, 0x5a3040, V(-0.12 * s, 0.02, 0), V(-0.12 * s, 0.27 * s, 0), 0.009, 4); k.lit(1.9, () => ball(k, LAMP, 0.036 * s, -0.12 * s, 0.28 * s, 0, 1, 1)); } }
/** A brass bed with somebody or nobody in it. Waterline at 0; long side along x, head to the west. */
export function bed(k: Kit, quilt: RGB, other: RGB, o: { empty?: boolean; lamp?: number; s?: number } = {}) { const s = o.s ?? 1, brass = 0xffa224, b = (c: RGB, w: number, h: number, d: number, x: number, y: number, z: number) => box(k, c, w * s, h * s, d * s, x * s, y * s, z * s);
  b(0x8a4a30, 0.50, 0.05, 0.27, 0, 0.0, 0); b(0xfbf8ea, 0.48, 0.07, 0.25, 0, 0.055, 0); b(0xfbf8ea, 0.10, 0.05, 0.19, -0.17, 0.105, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b((i + j) % 2 ? quilt : other, 0.105, 0.035, 0.087, -0.06 + i * 0.105, 0.098 + (o.empty ? 0 : 0.028 * (1 - Math.abs(j - 1)) * (i < 2 ? 1 : 0.4)), (j - 1) * 0.087);
  if (!o.empty) { ball(k, 0xf0b890, 0.032 * s, -0.145 * s, 0.14 * s, 0, 0.8, 1); turn(k, other, [[0.034, 0], [0.026, 0.03], [0, 0.085]], -0.16 * s, 0.145 * s, 0, 6, s, 0.9); }
  k.lit(-1, () => { for (const [x, h] of [[-0.255, 0.27], [0.255, 0.18]]) { for (const z of [-0.135, 0.135]) { rod(k, brass, V(x * s, -0.05 * s, z * s), V(x * s, h * s, z * s), 0.013 * s, 5); ball(k, brass, 0.022 * s, x * s, (h + 0.012) * s, z * s, 1, 1); } rod(k, brass, V(x * s, (h - 0.03) * s, -0.135 * s), V(x * s, (h - 0.03) * s, 0.135 * s), 0.010 * s, 4); for (const z of [-0.06, 0, 0.06]) rod(k, brass, V(x * s, 0.05 * s, z * s), V(x * s, (h - 0.03) * s, z * s), 0.006 * s, 3); } });
  if (o.lamp) k.lit(o.lamp, () => ball(k, LAMP, 0.04 * s, 0.255 * s, 0.25 * s, 0.135 * s, 1.1, 1)); }

// ------------------------------------------------------------------ what stands about
const ROOFS: Record<string, number[]> = { '1': [0xe8452e, 0xf2a81d, 0x138a78, 0x2450c0, 0xb8204a, 0xe8452e], '2': [0x20a890, 0xf0b040, 0xff7a90], '3': [0xe8622a, 0xf2a81d, 0xc83a2a], D: [0x0f8a88, 0xe03a24, 0xf0e0b8, 0x0f6a66], '4': [0x5a4ac0, 0x8a5ad0, 0xf0ece0], '5': [0x8a1f50, 0xc83a5a, 0x5a1a4a], '6': [0x1f7a9a, 0x9a8ae0, 0x2aa8a0], '7': [0x2450c0, 0xe8452e, 0xf6e0b0, 0xffb020], '8': [0x1f9a78, 0xe8623a, 0x2a7a6a], M: [0x5a2a5a, 0x8a2a3a], '9': [0xffd040, 0x8a5ad0, 0x58c0a0], K: [0xf0a050, 0x4a7ad0], T: [0xe8623a], P: [0x2f8a4a] };
const WALLS = [0xf6dcb4, 0xf2c0a0, 0xd8e4b8, 0xf0d070, 0xa8d8c8];
const feet = Object.entries(FOOT);
/** Is this spot free for something of height `h` and half width `w`, so that it hides no road, stop or place behind it? */
function free(c: number, r: number, h: number, w: number) {
  for (const k of [0, 0.35, 0.7, 1]) for (const e of [-w, 0, w]) if (SPACE.roadAway(c + e, r - h * k * 0.82) < (k ? 0.27 : 0.32 + w * 0.6)) return false;
  for (const n of WEB.nodes) { if (Math.abs(n.x - c) < 0.5 + w && r > n.y - 0.55 && r - h * 0.82 < n.y + 0.95) return false; }
  for (const q of WEB.roads) if (q.bare) for (const [x, y] of q.via) if (Math.abs(x - c) < 0.42 + w && r > y - 0.4 && r - h * 0.82 < y + 0.4) return false;
  return feet.every(([id, f]) => Math.hypot(f[0] - c, (f[1] - r) * 1.1) > (id === 'K' ? 1.05 : id === '3' || id === 'P' || id === '4' || id === '9' ? 0.72 : id === '2' ? 0.85 : 0.58) + w);
}
/** Every house of the hamlets, on the board: the middle of its foot, how wide, high and deep, and how it is turned. For the last scene, which opens their doors. */
export const HOUSES: { x: number; y: number; z: number; w: number; h: number; deep: number; ry: number; seed: number }[] = [];
/** Hamlets: middle, how far they spread, how many houses. The town has the most; nobody lives on the ridge. */
const HAMLETS: [number, number, number, number][] = [[2.9, 10.9, 0.95, 26], [3.4, 9.2, 0.8, 8], [2.1, 9.4, 0.5, 4], [4.7, 10.6, 0.5, 4], [1.1, 10.8, 0.5, 4], [5.6, 11.4, 0.6, 7], [8.2, 11.2, 0.7, 5], [10.4, 11.3, 0.7, 6], [13.5, 11.1, 0.9, 8], [17.8, 9.5, 0.9, 16], [16.7, 10.8, 0.9, 16], [18.1, 6.3, 0.7, 9], [16.7, 6.8, 0.6, 5], [14.8, 2.9, 0.6, 2], [13.3, 2.4, 0.7, 6], [15.3, 0.5, 0.7, 4], [12.6, -0.3, 0.4, 2], [10.9, 1.5, 0.7, 5], [8.8, 0.6, 0.6, 6], [8.6, 1.3, 0.4, 3], [6.5, 0.6, 0.6, 7], [6.9, 1.5, 0.5, 3], [4.3, 0.6, 0.6, 6], [1.7, 1.6, 0.7, 6], [0.9, 0.9, 0.6, 5], [3.0, 3.6, 0.6, 9], [1.7, 3.4, 0.4, 4], [3.0, 5.5, 0.6, 5], [3.1, 6.6, 0.9, 14], [6.2, 6.5, 0.6, 6], [8.0, 6.5, 0.5, 5], [6.1, 3.3, 0.6, 6], [5.5, 2.8, 0.4, 4], [10.3, 6.4, 0.5, 4], [12.4, 6.3, 0.5, 4], [1.3, 9.9, 0.5, 3]];
function settle(t: Kit) {
  HOUSES.length = 0;
  const R = rng(77), used: number[][] = []; let i = 0;
  for (const [hc, hr, wide, n] of HAMLETS) for (let k = 0, m = 0; k < n && m < n * 40; m++) {
    const a = R() * 6.283, q = Math.sqrt(R()) * wide, c = hc + Math.cos(a) * q, r = hr + Math.sin(a) * q * 0.75, w = 0.32 + R() * 0.17, h = w * (1.10 + R() * 0.55), d = shore(c, r); if (d < -0.02 || !free(c, r, h, w / 2) || used.some(u => Math.abs(u[0] - c) < (u[2] + w) * 0.50 && Math.abs(u[1] - r) < 0.30)) continue; used.push([c, r, w]); k++; i++;
    const { pool } = keeper(c, r), roofs = ROOFS[pool.id]; t.near(c, r).free(); const y = Math.min(land(c, r), land(c, r + w * 0.4)), sunk = d < 0.12 ? 0.26 : 0; const roof = roofs[Math.floor(R() * roofs.length)], ry = (R() - 0.5) * 0.5; HOUSES.push({ x: X(c), y: y - 0.02, z: Z(r), w, h: h + sunk, deep: w * 0.78, ry, seed: i }); cottage(t, X(c), y - 0.02, Z(r), w, h + sunk, { roof, wall: pool.id === '4' ? 0xd8dcf4 : WALLS[i % 5], tile: [0x1f8a80, 0x2a5ac0, 0xb84a6a][i % 3], ry, seed: i, lit: d < 0.12 ? 1.8 : 1.45 });
    if (d < 0.14 && R() < 0.6) { const x = X(c), z = Z(r) + w * 0.55, top = base(r) - 0.055; box(t, 0xc88a5a, w * 0.8, 0.022, 0.13, x, top, z + 0.03); for (const e of [-1, 1]) rod(t, 0x5a3040, V(x + e * w * 0.34, top - 0.8, z + 0.08), V(x + e * w * 0.34, top + 0.05, z + 0.08), 0.012, 4); post(t, x + w * 0.36, top, z + 0.07, 0.17); }
  }
  // trees, each place its own
  const G: [string, number, (c: number, r: number, k: number) => void, number][] = [
    ['1', 12, (c, r, k) => (k % 3 ? roundTree(t, c, r, 0.8 + R() * 0.3, 0x1f6a34, 0x8ac43a, k) : spire(t, c, r, 1, 0x2f7a3a)), 0.55], ['2', 9, (c, r) => reeds(t, c, r, R, 0x2a9a70, 0xe0a050), 0.35], ['3', 13, (c, r, k) => roundTree(t, c, r, 0.95 + R() * 0.4, [0xc8481a, 0xb87a10, 0x3f8a24][k % 3], [0xffa03a, 0xffd84a, 0xa8d83a][k % 3], k), 0.6], ['D', 10, (c, r, k) => (k % 2 ? spire(t, c, r, 1.05, 0x1f9a80) : roundTree(t, c, r, 0.75, 0x0f5a58, 0x3ac0a0, k)), 0.6],
    ['4', 12, (c, r) => { t.at(c, r, 1); for (let i = 0; i < 4; i++) ball(t, i % 2 ? 0xc86af0 : 0x9a4ad8, 0.05 + R() * 0.035, (R() - 0.5) * 0.2, 0.03, (R() - 0.5) * 0.14, 0.8, 1); }, 0.2], ['5', 9, (c, r) => { t.at(c, r, 1); const q = C(0xb8e83a), e = C(0x7ab020); for (let i = 0; i < 5; i++) { const y = i * 0.075; for (const s of [-1, 1]) tri(t, V(0, y, 0), V(0, y + 0.06, 0), V(s * (0.12 - i * 0.017), y + 0.02, 0.03), i % 2 ? q : e, [0, 0, 0.01]); } }, 0.4],
    ['6', 11, (c, r, k) => spire(t, c, r, 0.85 + R() * 0.4, k % 3 ? 0x2aa8a0 : 0x8a7ae0), 0.6], ['7', 8, (c, r, k) => roundTree(t, c, r, 0.8, [0x1a4ab0, 0xc8481a][k % 2], [0x5aa0ff, 0xffb03a][k % 2], k), 0.5], ['8', 12, (c, r, k) => (k % 2 ? spire(t, c, r, 1, 0x1f9a70) : roundTree(t, c, r, 0.75, 0x0f5a44, 0x3ac88a, k)), 0.6], ['9', 9, (c, r, k) => roundTree(t, c, r, 0.72, [0x4a9a2a, 0x6a4ac0][k % 2], [0xe8f05a, 0xc8a0ff][k % 2], k), 0.5], ['K', 7, (c, r) => { t.at(c, r, 1); for (let i = 0; i < 5; i++) tri(t, V(-0.012 + i * 0.03, 0, 0), V(0.012 + i * 0.03, 0, 0), V(-0.05 + i * 0.05, 0.16, 0.02), C(0x7ac070), [0, 0, 0.02]); }, 0.2],
  ];
  for (const [id, n, f, h] of G) { const p = POOLS.find(q => q.id === id)!; for (let k = 0, m = 0; k < n && m < 400; m++) { const a = R() * 6.283, q = Math.sqrt(R()) * p.w * 1.25, c = p.c + Math.cos(a) * q, r = p.r + Math.sin(a) * q; if (shore(c, r) < 0.10 || !free(c, r, h, 0.12) || keeper(c, r).pool !== p || used.some(u => Math.hypot(u[0] - c, u[1] - r) < u[2] * 0.5 + 0.17)) continue; used.push([c, r, 0.16]); t.near(c, r); f(c, r, k++); } }
}
/** Where a road leaves the land it runs on over stone arches, dry at both heights of the sea. */
function arches(t: Kit) {
  // a piece of deck without the two faces towards its neighbours: seen edge on they would shine through the road as hairlines
  const deck = (c: RGB, w: number, h: number, d: number, x: number, y: number, z: number, ry: number) => { const g = new THREE.BoxGeometry(w, h, d), all = [...g.index!.array]; g.setIndex(all.slice(12)); t.add(g, c, mat(x, y, z, ry)); };
  const P = V(0, 0, 0), H = V(0, 0, 0); roadLines(SPACE).forEach((l, i) => { if (WEB.roads[i].bare) return; const wet: number[] = [], D = 0.10; for (let s = 0; s <= l.len; s += D) { along(l, s, P, H); if (shore(P.x + 9, P.z + 5.5) < 0.26) wet.push(s); }
    for (let a = 0; a < wet.length; ) { let b = a; while (b + 1 < wet.length && wet[b + 1] - wet[b] < D * 1.5) b++; const s0 = wet[a], s1 = wet[b], n = Math.max(1, Math.round((s1 - s0) / 0.62)); a = b + 1; if (s1 - s0 < 0.1) continue;
      for (let s = s0; s <= s1 + 1e-6; s += D) { along(l, s, P, H); const u = (((s - s0) / Math.max(0.1, s1 - s0)) * n) % 1, arch = Math.sqrt(Math.max(0, Math.sin(Math.PI * u))), low = -0.17 - (1 - arch) * 0.95, ry = Math.atan2(-H.z, H.x), k = Math.round(s / D), c = C([0xc88a66, 0xb87a5e, 0xd49a72, 0xac6e5a][(k * 7) % 4]); t.near(P.x + 9, P.z + 5.5).free(); deck(c, D * 1.01, -low - 0.02, 0.46, P.x, P.y + (low - 0.02) / 2, P.z, ry); for (const e of [-0.245, 0.245]) deck(0xf0c098, D * 1.01, 0.05, 0.035, P.x + Math.sin(ry) * e, P.y - 0.02, P.z + Math.cos(ry) * e, ry); } } });
}
/** The ways that hang on the sea: stones from X to 4, a string of beds from X to 5, and between Y and 8 a path down at low sea, her lifeboats at high. */
function ways(t: Kit, sea: Kit) {
  // stones: round, worn, each with a pale top, nothing like the square plates of an open road
  STONES.forEach(([c, r], i) => { t.near(c, r); t.slot = SLOT.awake; t.at(c, r, 1, i * 1.3, base(r)); turn(t, (_x, y, _z, o) => { o.set(y > -0.36 ? 0xffe2b4 : 0x8a6a8a).multiplyScalar(0.9 + 0.12 * Math.sin(i * 5)); }, [[0.20, -1.3], [0.185, -0.42], [0.165, -0.34], [0.10, -0.30], [0, -0.295]], 0, 0, 0, 9); });
  const Q = [[0xff7a90, 0xfbf8ea], [0x20b890, 0xffe0a0], [0xffa81c, 0xfbf8ea], [0x2068b8, 0xffd0d8], [0xf04a2a, 0xffe8c0]]; ([[17, 3], [17, 2], [17, 1], [16.95, 0.08], [16.05, -0.02]] as [number, number][]).forEach(([c, r], i) => { sea.slot = SLOT.awake; sea.glowSlot = SLOT.one; sea.afloat(c, r, () => bed(sea, Q[i][0], Q[i][1], { lamp: 1.7, s: 1.5 }), { ry: i < 3 ? Math.PI / 2 : i === 3 ? 0.75 : 0, slot: SLOT.strand + i }); });
  ([[7.0, 1.86], [7.0, 2.2]] as [number, number][]).forEach(([c, r], i) => { sea.slot = SLOT.awake; sea.afloat(c, r, () => boat(sea, i ? 0xf6e0b0 : 0xe8452e, 1.5, true), { ry: 0.12 - i * 0.25 }); });
  for (let i = 0; i < 6; i++) { const r = 1.5 + i * 0.19, y = base(r) - 0.06 - 0.56 * Math.sin(Math.PI * clamp((i + 0.4) / 5.8, 0, 1)); t.near(7, r); t.slot = SLOT.awake; t.free(); box(t, i % 2 ? 0xffd9a0 : 0xe8b078, 0.36 - 0.03 * (i % 2), 0.6, 0.17, X(7) + 0.03 * Math.sin(i * 2), y - 0.3, Z(r), 0.04 * Math.sin(i * 3)); }
}
/** Glass floats, boats and buoys: small signs for "this goes with the sea". */
const GLASS = [0xff5a3a, 0xffc22a, 0x3ae0b0, 0x4a8aff, 0xff6ab0, 0xb8f04a];
function adrift(sea: Kit) {
  const R = rng(31), put: number[][] = []; sea.slot = SLOT.awake; sea.glowSlot = SLOT.one;
  for (let i = 0; i < 6000 && put.length < 74; i++) { const c = -2 + R() * 22, r = -2.2 + R() * 14.6, d = shore(c, r); if (d > -0.16 || put.some(q => Math.hypot(q[0] - c, q[1] - r) < 0.5) || WEB.roads.some(q => q.bare && q.via.some(([x, y]) => Math.hypot(x - c, y - r) < 0.5)) || feet.some(([, f]) => Math.hypot(f[0] - c, f[1] - r) < 0.7) || (d < -1.0 && R() < 0.72)) continue; put.push([c, r]); const s = 0.05 + R() * 0.055, k = put.length % 6; sea.afloat(c, r, () => { sea.lit(0.55, () => ball(sea, GLASS[k], s, 0, s * 0.45, 0, 1, 1)); sea.lit(1.5, () => ball(sea, 0xffffff, s * 0.2, -s * 0.42, s * 1.02, s * 0.42, 1, 0)); box(sea, 0x6a3a2a, s * 0.5, s * 0.3, s * 0.5, 0, s * 1.4, 0); }); }
  // the lane he will sail: small floats two by two
  const lane: [number, number][] = []; for (const q of WEB.roads) if (q.gate === 'arm' || q.gate === 'home') for (const [x, y] of q.via) lane.push([x, y]);
  lane.forEach(([c, r], i) => { if (i % 2) return; const down = c > 14.5 && r < 8 && r > 6 || c === 7; for (const e of [-0.36, 0.36]) { const x = c + (down ? e : 0), y = r + (down ? 0 : e); if (shore(x, y) > -0.1) continue; sea.glowSlot = SLOT.one; sea.afloat(x, y, () => { ball(sea, 0xfff0d0, 0.045, 0, 0.02, 0, 1, 1); sea.glowSlot = SLOT.floats; sea.lit(1.6, () => ball(sea, 0xffd070, 0.030, 0, 0.06, 0, 1.2, 0)); sea.glowSlot = SLOT.one; }); } });
  ([[5.15, 9.75, 0xffd05a], [4.9, 8.6, 0x5a8aff], [10.35, 10.5, 0xff6a4a], [12.0, 10.3, 0x3ac0a8], [15.4, 10.9, 0xf07ab0], [18.4, 8.2, 0xffd05a], [18.55, 7.2, 0xff6a4a], [15.9, 6.9, 0x3ac0a8], [15.3, 1.0, 0xf07ab0], [9.8, 0.0, 0x5a8aff], [5.5, 1.7, 0xff6a4a], [3.4, 2.1, 0xffd05a], [0.3, 1.9, 0x3ac0a8], [3.5, 4.7, 0xf07ab0], [4.9, 6.7, 0x5a8aff], [8.7, 6.8, 0xffd05a], [12.9, 7.2, 0xff6a4a], [0.2, 10.9, 0x5a8aff]] as [number, number, number][]).forEach(([c, r, col], i) => { sea.slot = SLOT.awake; sea.afloat(c, r, () => boat(sea, col, 1.15), { ry: i * 1.9 }); });
}

/** Where the stones from X to 4 lie, from X on. */
export const STONES: [number, number][] = [[16.42, 4.02], [16.05, 3.95], [15.7, 4.06], [15.34, 3.96], [14.95, 4.05]];

export function buildLand(t: Kit, sea: Kit, group: THREE.Group): Maps { const maps = measure(); terrain(maps, group); arches(t); settle(t); ways(t, sea); adrift(sea); return maps; }
