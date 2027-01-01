/** The land of The Snoring Downs: firm ground piled up from folded blankets under felt, and far hills tucked in for the night. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { C, Chunks, Glows, V, clamp, h1, lerp, limb, smoothstep, type ColFn } from '../scenery-kit';
import { level, type Solid } from '../level';
import { Cloths, HUE, K, mix3, type Cloth, type Style } from './downs-cloth';
import { grain } from './downs-lines';
import { slopeTop } from '../sim-roll';

export interface Bags { cloth: Cloths; /** blankets under the felt: what lies on them throws their shadow */ stack: Cloths; /** cloth too far off to throw a shadow on the road */ far: Cloths; wood: Chunks; glow: Chunks; glows: Glows; /** things that ride on far hills, and how those breathe */ tucked: { x: number; y: number; z: number; lift: [number, number]; wood: Chunks; glow: Chunks }[] }
const E = new THREE.Euler(), Qn = new THREE.Quaternion();
export const mat4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), Qn.setFromEuler(E.set(rx, ry, rz)), V(sx, sy, sz));
const ONE = new THREE.Color(1, 1, 1);

// ---------------------------------------------------------------- firm ground
/** 0 at the ends of a piece of ground, 1 further in. Before the first and behind the last there is always more. */
const GROUND = () => level.solids.filter(o => o.kind === 'ground');
const inland = (x: number) => { let k = 1; const g = GROUND(), a = g[0], z = g[g.length - 1]; for (const o of g) if (x >= o.x && x <= o.x + o.w) k = smoothstep(Math.min(o === a ? 9 : x - o.x, o === z ? 9 : o.x + o.w - x), 0, 2.2); return k; };
/** Height of the felt above `top`: level where the hero walks. */
export const swell = (x: number, z: number) => smoothstep(-z, 1.3, 4.6) * inland(x) * (0.15 + 0.75 * noise(x * 0.23, 7, z * 0.2));
const felt: ColFn = (x, _y, z, o) => { const n = noise(x * 0.45, 0, z * 0.6), m = noise(x * 1.7, 4, z * 1.5); const w = noise(x * 0.16 + 9, 2, z * 0.34); o.copy(HUE.pine).lerp(HUE.moss, clamp(0.05 + n * 1.1 - 0.05 * Math.max(0, -z - 1.6), 0, 1)).lerp(HUE.leaf, clamp((m - 0.3) * 0.6, 0, 0.35) + 0.34 * Math.exp(-z * z * 0.9) + 0.45 * smoothstep(w, 0.50, 0.72)); };
interface P { x: number; z: number; nx: number; nz: number; s: number }
function outline(x0: number, x1: number, zF: number, zB: number, r: number, step: number): P[] {
  const out: P[] = []; let s = 0; const push = (x: number, z: number, nx: number, nz: number) => { const l = out[out.length - 1]; if (l) s += Math.hypot(x - l.x, z - l.z); out.push({ x, z, nx, nz, s }); };
  for (let i = 0; i <= 4; i++) push(x0, lerp(zB, zF - r, i / 4), -1, 0); for (let i = 1; i < 5; i++) { const a = (i / 5) * Math.PI / 2; push(x0 + r - Math.cos(a) * r, zF - r + Math.sin(a) * r, -Math.cos(a), Math.sin(a)); }
  const n = Math.max(2, Math.round((x1 - x0 - 2 * r) / step)); for (let i = 0; i <= n; i++) push(lerp(x0 + r, x1 - r, i / n), zF, 0, 1);
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; push(x1 - r + Math.sin(a) * r, zF - r + Math.cos(a) * r, Math.sin(a), Math.cos(a)); } for (let i = 1; i <= 4; i++) push(x1, lerp(zF - r, zB, i / 4), 1, 0); return out;
}
const PILE = [0x7a4a86, 0xc85a5a, 0x5a78b8, 0xe0a050, 0x3f8f8a, 0xd88a96, 0x8a74b8, 0xe6cfa6, 0x46629a, 0xb8465c].map(C);
/** The dell's front edge steps back behind the hills that stand in it, which hang down over it. */
const dent = (x: number) => { let d = 0; for (const o of level.solids) if (o.kind === 'hill' && o.y + o.h === 0 && o.x > 73 && o.x < 110) d = Math.max(d, smoothstep(x, o.x - 0.7, o.x + 0.5) * (1 - smoothstep(x, o.x + o.w - 0.5, o.x + o.w + 0.7))); return d * 2.3; };
/** How much higher than the ground it lies on a slope is at x; 0 where there is none. */
const rise = (x: number) => { let k = 0; for (const o of level.solids) if (o.kind === 'slope' && x > o.x && x < o.x + o.w) k = Math.max(k, slopeTop(o, x) - o.y); return k; };
/** A slope: the same blankets, each folded thinner towards the foot, and the meadow lying over them. */
function ramp(b: Bags, o: Solid, seed: number) {
  const n = Math.round(o.w / 0.5), at = (u: number) => o.x + u * o.w, up = (x: number) => slopeTop(o, x) - o.y, folds = Math.max(3, Math.round(o.h / 0.75)), CH = 14, runs = Math.ceil(o.w / CH), back = (x: number, z: number) => swell(x, z) * smoothstep(up(x), 0, 0.8);
  for (let r = 0; r < runs; r++) {
    const u0 = r / runs, u1 = (r + 1) / runs, L = Math.ceil(n / runs), U = (u: number) => lerp(u0, u1, u), mid = at((u0 + u1) / 2), c = b.cloth.at(mid), s = b.stack.at(mid);
    for (let k = 0; k < folds; k++) { const c0 = PILE[Math.floor(h1(k * 5.1 + seed * 2.3) * PILE.length)], jut = (h1(k * 9.7 + seed) - 0.5) * 0.26, st: Style = { k: h1(k * 4.3 + seed) < 0.62 ? K.blanket : K.knit, pal: k % 3, seed: h1(k * 2.9 + seed), s: 1 };
      s.sheet(L, 5, (u, v, p) => { const x = at(U(u)), h = up(x), y1 = h * (1 - k / folds), y0 = h * (1 - (k + 1) / folds), bulge = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)), thin = Math.min(1, h / 1.2); p.set(x, o.y + lerp(y1, y0, v) - 0.02, 1.74 + (jut + 0.26 * bulge) * thin); }, (u, v) => [U(u) * o.w, v], (x, yv, _z, q) => { const dn = o.y + up(x) - yv; q.copy(c0).multiplyScalar(0.8 + 0.25 * noise(x * 0.7, yv * 0.8, seed)); if (dn < 0.9) q.multiplyScalar(0.45 + dn * 0.6); }, st); }
    const rows = [-0.09, 0, 0.2, 0.4, 0.58, 0.74, 0.88, 1], hem = (x: number) => (0.5 + 0.24 * noise(x * 0.8 + seed, 3) + 0.08 * Math.sin(x * 2.2)) * Math.min(1, 0.25 + up(x) * 0.8), foot = 0.012;
    c.sheet(L, rows.length - 1, (u, v, p) => { const x = at(U(u)), t = rows[Math.round(v * (rows.length - 1))], z = lerp(-5.9, 1.9, t); p.set(x, o.y + up(x) + back(x, z) + foot - (t < 0 ? 0.7 : 0), z); }, (_u, _v, p) => [p.x, p.z], felt, { k: K.felt });
    c.sheet(L, 6, (u, v, p) => { const x = at(U(u)), d = hem(x), k = [[-0.08, 0], [0.02, -0.02], [0.1, -0.09], [0.13, -0.4 * d], [0.12, -0.75 * d], [0.09, -d], [-0.12, -d + 0.04]][Math.round(v * 6)]; p.set(x, o.y + up(x) + foot + k[1], 1.98 + k[0]); }, (u, v) => { const x = at(U(u)); return [U(u) * o.w, [0.9, 0.7, 0.5, Math.max(0.24, 0.6 * hem(x)), 0.25 * hem(x), 0, 0][Math.round(v * 6)]]; }, (x, yv, z, q) => { felt(x, yv, z, q); q.lerp(HUE.leaf, 0.22); }, { k: K.hem });
  }
}
/** Blankets folded and stacked, a felted meadow thrown over the pile. */
function pile(b: Bags, o: Solid, seed: number, x0 = o.x, x1 = o.x + o.w) {
  const top = o.y + o.h, cut = (e: P) => (top < -0.5 && e.nz > 0.5 ? dent(e.x) : 0), step = 14, ring = outline(x0, x1, 1.72, -5.6, 0.7, 0.75), parts: P[][] = []; for (let i = 0; i < ring.length - 1; i += Math.round(step / 0.75)) parts.push(ring.slice(i, Math.min(ring.length, i + Math.round(step / 0.75) + 1)));
  let y = top - 0.12; for (let k = 0; y > -9.5; k++) { const h = 0.42 + 0.5 * h1(k * 3.7 + seed) + k * 0.09, c0 = PILE[Math.floor(h1(k * 5.1 + seed * 2.3) * PILE.length)], jut = k ? (h1(k * 9.7 + seed) - 0.5) * 0.34 : -0.34, stripes = h1(k * 4.3 + seed) < 0.62, folds = 1 + Math.floor(h1(k * 8.1 + seed) * 2.2), st: Style = { k: stripes ? K.blanket : K.knit, pal: k % 3, seed: h1(k * 2.9 + seed), s: 1 }, yy = y;
    for (const part of parts) { const c = b.stack.at(part[Math.floor(part.length / 2)].x), L = part.length - 1;
      c.sheet(L, folds * (yy < top - 5 ? 2 : 3), (u, v, p) => { const e = part[Math.round(u * L)], f = v * folds, t = f - Math.floor(Math.min(f, folds - 0.001)), bulge = Math.pow(Math.max(0, 1 - Math.pow(2 * t - 1, 2)), 0.5), side = Math.abs(e.nx), out = (jut + 0.30 * bulge + 0.16 * (noise(e.s * 0.35, k * 3, seed) - 0.5) + 0.05 * Math.sin(e.s * 1.7 + k)) * (1 - side) - 0.02 * side; p.set(e.x + e.nx * out, yy - v * h + (noise(e.s * 0.28 + seed, k * 1.7) - 0.5) * 0.22 * (1 - side), e.z + e.nz * out - cut(e)); },
        (u, v) => { const e = part[Math.round(u * L)]; return [e.s, v * folds]; }, (x, yv, _z, q) => { const dn = top - yv; q.copy(c0).multiplyScalar(0.80 + 0.25 * noise(x * 0.7, yv * 0.8, seed)); if (dn < 0.9) q.multiplyScalar(0.45 + dn * 0.6); }, st); }
    y -= h * 0.97; }
  for (const part of parts) { const c = b.cloth.at(part[Math.floor(part.length / 2)].x), L = part.length - 1; c.sheet(L, 1, (u, v, p) => { const e = part[Math.round(u * L)]; p.set(e.x - e.nx * 0.3, top - 0.1 - v * 11, e.z - e.nz * 0.42 - cut(e)); }, (u, v) => [u, v], C(0x35223f), { k: K.felt }); }
  // The felt, its hem sewn with blanket stitch and hanging a little over the pile.
  const edge = outline(x0, x1, 1.98, -5.9, 0.85, 0.34), hang = (e: P) => (0.50 + 0.24 * noise(e.s * 0.8 + seed, 3) + 0.08 * Math.sin(e.s * 2.2)) * (1 - 0.4 * Math.abs(e.nx)), n = Math.round(step / 0.34);
  const top0 = edge.findIndex(e => e.nz > 0) - 1, top1 = edge.length - 1 - [...edge].reverse().findIndex(e => e.nz > 0) + 1, rows = [-0.09, 0, 0.2, 0.4, 0.58, 0.74, 0.88, 1];
  for (let i = top0; i < top1; i += n) { const part = edge.slice(i, Math.min(top1, i + n) + 1), L = part.length - 1, c = b.cloth.at(part[Math.floor(L / 2)].x);
    // The meadow itself, from its far hem to the near one.
    c.sheet(L, rows.length - 1, (u, v, p) => { const e = part[Math.round(u * L)], t = rows[Math.round(v * (rows.length - 1))], X = e.x - e.nx * 0.05, Z = lerp(-5.9, e.z - e.nz * 0.12 - cut(e), t); p.set(X, top + swell(X, Z) - (t < 0 ? 0.7 : 0), Z); }, (_u, _v, p) => [p.x, p.z], felt, { k: K.felt }); }
  for (let i = 0; i < edge.length - 1; i += n) { const part = edge.slice(i, Math.min(edge.length, i + n + 1)), L = part.length - 1, c = b.cloth.at(part[Math.floor(L / 2)].x);
    c.sheet(L, 6, (u, v, p) => { const e = part[Math.round(u * L)], d = hang(e), k = [[-0.12, 0], [-0.02, -0.02], [0.06, -0.09], [0.09, -0.4 * d], [0.08, -0.75 * d], [0.05, -d], [-0.16, -d + 0.04]][Math.round(v * 6)]; const back = swell(e.x - e.nx * 0.05, e.z - e.nz * 0.12); p.set(e.x + e.nx * k[0] * (Math.abs(e.nx) > 0.9 && k[0] > 0 ? 0.4 : 1), top + k[1] + back, e.z + e.nz * k[0] - cut(e)); }, (u, v) => { const e = part[Math.round(u * L)]; return [e.s, [0.9, 0.7, 0.5, Math.max(0.24, 0.6 * hang(e)), 0.25 * hang(e), 0, 0][Math.round(v * 6)]]; }, (x, yv, z, q) => { felt(x, yv, z, q); q.lerp(HUE.leaf, 0.22); if (yv < top - 0.05) q.multiplyScalar(clamp(1.05 - (top - yv) * 0.3, 0.5, 1)); }, { k: K.hem }); }
}

// ---------------------------------------------------------------- what grows there
/** A cotton tree: a crooked trunk under a crown of soft bolls, small lights asleep in them. */
export function cottonTree(b: Bags, x: number, y: number, z: number, s: number, seed: number, tint = HUE.cream, simple = false) {
  const R = rng(seed * 331 + 9), H = (2.1 + R() * 0.7) * s, l = (R() - 0.5) * 0.8 * s, c = (simple ? b.far : b.cloth).at(x), cx = x + l, cy = y + H + 0.55 * s;
  const cv = limb(b.wood.at(x), [V(x, y - 0.4, z), V(x - l * 0.35, y + H * 0.35, z), V(x + l * 0.5, y + H * 0.7, z + 0.05), V(cx, y + H * 1.12, z)], 0.17 * s, 0.07 * s, simple ? 5 : 10, simple ? 5 : 8, grain, 0.12, 1.2, 0.8), low = mix3(tint, HUE.plum, 0.62), n = simple ? 5 : 9;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), q = i === 0 ? 0 : 0.62 + R() * 0.55, r = (i === 0 ? 1.0 : 0.52 + R() * 0.3) * s, px = cx + Math.cos(a) * q * 1.25 * s, py = cy + (i === 0 ? 0.25 : Math.sin(a * 1.7) * 0.55) * s, pz = z + Math.sin(a) * q * 0.7 * s, g = new THREE.IcosahedronGeometry(r, simple ? 2 : i ? 3 : 4), A = g.attributes.position; for (let k = 0; k < A.count; k++) { const X = A.getX(k) / r, Y = A.getY(k) / r, Z = A.getZ(k) / r; let f = 0; for (let j = 0; j < 22; j++) { const yy = 1 - (2 * (j + 0.5)) / 22, q2 = Math.sqrt(1 - yy * yy), an = j * 2.4 + i * 1.3, dt = X * Math.cos(an) * q2 + Y * yy + Z * Math.sin(an) * q2; f = Math.max(f, (0.8 + 0.4 * h1(j + i * 31)) * Math.sqrt(Math.max(0, 1 - (1 - dt) / 0.13))); } f = 0.86 + 0.24 * f; A.setXYZ(k, X * r * f, Y * r * f * 0.9, Z * r * f); }
    if (!simple && i % 2) { const dx = (R() - 0.5) * 1.1, dy = (R() - 0.6) * 0.8, l2 = Math.sqrt(Math.max(0.2, 1 - (dx * dx + dy * dy) * 0.5)), lx = px + dx * r * 0.8, ly = py + dy * r * 0.8, lz = pz + l2 * r * 1.04; b.glow.at(lx).add(new THREE.SphereGeometry(0.065, 8, 6), C(0xffb45a), mat4(lx, ly, lz)); b.glows.add(lx, ly, lz + 0.1, 0.9, 0xffa04a, 0.42); }
    soften(g); c.add(g, (_X, Y, _Z, o) => { o.copy(low).lerp(tint, smoothstep(Y, cy - 1.05 * s, cy + 0.7 * s)); }, mat4(px, py, pz), { k: K.fluff }); if (!simple && i) { const p = cv.getPoint(0.8); limb(b.wood.at(x), [p, V(lerp(p.x, px, 0.6), lerp(p.y, py, 0.4), lerp(p.z, pz, 0.6)), V(px, py, pz)], 0.05 * s, 0.03 * s, 4, 5, grain); } }
}
/** Smooth normals over a shape whose corners are stored more than once. */
function soften(g: THREE.BufferGeometry) { const P = g.attributes.position, N = new Map<string, THREE.Vector3>(), key = (i: number) => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`, a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); b.cross(c); for (let k = 0; k < 3; k++) { const q = key(i + k); let v = N.get(q); if (!v) N.set(q, (v = V(0, 0, 0))); v.add(b); } } const G = g.attributes.normal; for (let i = 0; i < P.count; i++) { const v = N.get(key(i))!; a.copy(v).normalize(); G.setXYZ(i, a.x, a.y, a.z); } }
const PEARL = [0xff8a5c, 0xffc25a, 0x7fd8e8, 0xff7a9a, 0xb89aff].map(C);
/** Glass-headed pins, stuck in the felt like flowers. */
function pin(b: Bags, x: number, y: number, z: number, h: number, seed: number) { const lx = (h1(seed) - 0.5) * 0.4, c = PEARL[Math.floor(h1(seed + 3) * 5)], tx = x + lx * h, tz = z + (h1(seed + 5) - 0.5) * 0.2; limb(b.wood.at(x), [V(x, y - 0.05, z), V((x + tx) / 2, y + h / 2, (z + tz) / 2), V(tx, y + h, tz)], 0.017, 0.015, 2, 4, C(0xc9d0e6), 0); const r = 0.075 + 0.03 * h1(seed + 7); b.glow.at(x).add(new THREE.SphereGeometry(r, 10, 8), c, mat4(tx, y + h, tz)); b.glows.add(tx, y + h, tz + 0.05, 0.55, c, 0.20); }
/** Lavender, the plant of sleep. */
function lavender(b: Bags, x: number, y: number, z: number, s: number, seed: number) { const R = rng(seed * 97 + 1), c = b.cloth.at(x), w = b.wood.at(x), n = 5 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const a = (R() - 0.5) * 0.9, h = (0.5 + R() * 0.4) * s, tx = x + a * h + (R() - 0.5) * 0.12, tz = z + (R() - 0.5) * 0.3, bx = x + (R() - 0.5) * 0.16; limb(w, [V(bx, y - 0.04, z), V(lerp(bx, tx, 0.4), y + h * 0.5, lerp(z, tz, 0.5)), V(tx, y + h, tz)], 0.014 * s, 0.01 * s, 3, 3, HUE.moss, 0); const q = mix3(C(0x8a62c8), C(0xb79af0), R()); for (let k = 0; k < 4; k++) c.add(new THREE.OctahedronGeometry(0.052 * s * (1.15 - k * 0.16), 0), q, mat4(tx + a * 0.06 * k, y + h - 0.12 * s + k * 0.075 * s, tz, 0, k * 0.7, 0, 1.15, 0.9, 1.15), { k: 0 }, 0.02); } }
/** Tufts of yarn for grass, each a knot of drooping ends. */
export function yarn(into: THREE.Object3D, mat: THREE.Material) {
  const p: number[] = [], n: number[] = [], c: number[] = [], q = C(0); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.4, l = 0.13 + 0.07 * h1(i * 3 + 1), h = 0.20 + 0.10 * h1(i * 5), w = 0.028, cx = Math.cos(a), sz = Math.sin(a) * 0.7, pt = (t: number): [number, number, number] => [cx * l * t, h * Math.sin(Math.min(1, t * 0.86) * Math.PI * 0.62), sz * l * t]; for (let k = 0; k < 3; k++) { const A = pt(k / 3), B = pt((k + 1) / 3), wa = w * (1 - k / 3.6), wb = w * (1 - (k + 1) / 3.6); for (const [P, e] of [[A, -wa], [A, wa], [B, wb], [A, -wa], [B, wb], [B, -wb]] as const) { p.push(P[0] + e, P[1], P[2]); n.push(e * 9, 0.75, 0.6); q.copy(HUE.pine).lerp(HUE.leaf, clamp(P[1] * 4.2, 0, 1)); c.push(q.r, q.g, q.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const R = rng(404), at = new Map<number, THREE.Matrix4[]>(), D = new THREE.Object3D(); for (const o of level.solids) if (o.kind === 'ground') { const top = o.y + o.h, dell = top < -0.5; for (let i = 0, m = Math.round(o.w * 11); i < m; i++) { const x = o.x + 0.25 + R() * (o.w - 0.5), z = R() < 0.24 ? 1.15 + R() * 0.7 : -0.95 - Math.pow(R(), 1.2) * 4.4; if (dell && inHill(x)) continue; if (noise(x * 0.8, 3, z * 0.8) < 0.36) continue; D.position.set(x, top + swell(x, z) + rise(x) - 0.02, z); D.rotation.set(0, R() * 6.3, 0); D.scale.setScalar(z > 0 ? 0.62 + R() * 0.35 : 0.8 + R() * 0.75); D.updateMatrix(); const k = Math.floor(x / 40); if (!at.has(k)) at.set(k, []); at.get(k)!.push(D.matrix.clone()); } }
  return [...at.values()].map(l => { const m = new THREE.InstancedMesh(g, mat, l.length); l.sort(() => R() - 0.5).forEach((k, i) => m.setMatrixAt(i, k)); m.computeBoundingSphere(); m.receiveShadow = true; into.add(m); return { m, n: l.length }; });
}
const inHill = (x: number) => level.solids.some(o => o.kind === 'hill' && x > o.x - 0.6 && x < o.x + o.w + 0.6);
const busy = (x: number, r = 1.1) => [...level.blooms, ...level.posts, level.goal].some(p => Math.abs(p.x - x) < r);
function pillow(c: Cloth, x: number, y: number, z: number, w: number, h: number, d: number, ry: number, rz: number, fill: THREE.Color, st: Style) {
  const m = mat4(x, y, z, 0, ry, rz), shape = (s: number) => (u: number, v: number, p: THREE.Vector3) => { const a = u * 2 - 1, b = v * 2 - 1, k = (1 - Math.pow(Math.abs(a), 4)) * (1 - Math.pow(Math.abs(b), 4)), pinch = 1 - 0.10 * (1 - Math.abs(a)) * Math.abs(b) ** 6; p.set((a * w * (1 - 0.07 * (1 - b * b))) / 2, s * h * 0.5 * Math.pow(Math.max(0, k), 0.42), (-b * d * pinch * (1 - 0.07 * (1 - a * a))) / 2).applyMatrix4(m); };
  c.sheet(12, 10, shape(1), (u, v) => [u * w, v * d], fill, st); c.sheet(12, 10, (u, v, p) => shape(-1)(1 - u, v, p), (u, v) => [u * w, v * d], fill, st);
}

// ---------------------------------------------------------------- far hills
/** A cottage up to its windows in quilt, the top sheet folded down. */
function cottage(b: Bags, x: number, z: number, s: number, seed: number, on: { at(x: number, z: number): number; lift: [number, number] }) {
  const lift = on.lift, y = on.at(x, z + 0.8 * s) - 0.1 * s, R = rng(seed * 53 + 17), T = { x, y, z, lift, wood: new Chunks(4000), glow: new Chunks(4000) }, w = T.wood.at(0), g = T.glow.at(0), c = b.far.at(x), W = 1.7 + R() * 0.7, D = 1.5, H = 1.15 + R() * 0.35, wall = [HUE.cream, C(0xe8b8a0), C(0xcfd8e8), HUE.butter][Math.floor(R() * 4)], roof = [HUE.berry, HUE.navy, C(0x8a4a6a), HUE.pine][Math.floor(R() * 4)], ry = (R() - 0.5) * 0.7, M = mat4(x, y, z, 0, ry, (R() - 0.5) * 0.10, s), put = (q: THREE.BufferGeometry, col: THREE.Color | ColFn, X: number, Y: number, Z: number, rx = 0, rz = 0) => w.add(q, col, mat4(X, Y, Z, rx, 0, rz).premultiply(M));
  put(new THREE.BoxGeometry(W, H + 1.4, D), (_x, yy, _z, o) => o.copy(wall).multiplyScalar(0.72 + 0.28 * smoothstep(yy, y, y + H * s)), 0, H / 2 - 0.7, 0);
  // A thick thatch that comes well down over the walls.
  { const nu = 14, nv = 12, rise = 1.15 + R() * 0.4, col = mix3(roof, HUE.cream, 0.08), ov = 0.32, L = W / 2 + ov, dd = D / 2 + 0.42; c.lift = lift; c.sheet(nu, nv, (u, v, p) => { const a = v * 2 - 1, e = Math.abs(a), t = u * 2 - 1, hip = 1 - 0.20 * Math.pow(Math.abs(t), 3); p.set(t * L * (1 - 0.10 * (1 - e)), H + rise * hip * (1 - Math.pow(e, 1.5)) - 0.16 * e * e + 0.05, -a * -dd * (0.25 + 0.75 * e) * (e > 0.95 ? 0.97 : 1)); p.y -= e > 0.95 ? 0.14 : 0; p.applyMatrix4(M); }, (u, v) => [u * W * 1.6, v * 4], (_x, yy, _z, o) => o.copy(col).multiplyScalar(0.62 + 0.45 * smoothstep(yy, y + H * s, y + (H + rise) * s)), { k: K.knit, s: 1 }); }
  // Never two windows side by side: one broad one, or three small ones in a row.
  const three = R() < 0.4, wide = three ? 0.24 : 0.52, tall = three ? 0.30 : 0.44, Y = H * 0.62, z1 = D / 2 + 0.02; for (const X of three ? [-0.48, 0, 0.48] : [(R() - 0.5) * 0.5]) { g.add(new THREE.BoxGeometry(wide, tall, 0.04), C(0xffbf68), mat4(X, Y, z1).premultiply(M)); for (const k of [-1, 1]) { put(new THREE.BoxGeometry(0.055, tall + 0.1, 0.08), HUE.woodDark, X + k * wide / 2, Y, z1); put(new THREE.BoxGeometry(wide + 0.1, 0.055, 0.08), HUE.woodDark, X, Y + k * tall / 2, z1); } if (!three) { put(new THREE.BoxGeometry(0.035, tall, 0.05), HUE.woodDark, X - wide / 6, Y, z1 + 0.02); put(new THREE.BoxGeometry(0.035, tall, 0.05), HUE.woodDark, X + wide / 6, Y, z1 + 0.02); } put(new THREE.BoxGeometry(wide, 0.03, 0.05), HUE.woodDark, X, Y + 0.02, z1 + 0.02); }
  { const p = V(0, Y, z1 + 0.3).applyMatrix4(M); b.glows.add(p.x, p.y, p.z, 2.6 * s, 0xff9a48, 0.34, 0.75); }
  const cx = (R() < 0.5 ? -1 : 1) * W * 0.3; put(new THREE.CylinderGeometry(0.14, 0.17, 1.0, 8), mix3(HUE.rust, HUE.plum, 0.4), cx, H + 1.15, -0.1); put(new THREE.TorusGeometry(0.15, 0.05, 5, 10), HUE.linen, cx, H + 1.66, -0.1, Math.PI / 2);
  c.lift = [0, 0]; b.tucked.push(T);
}
interface Mound { x: number; z: number; y: number; w: number; h: number; d: number; k?: number; pal?: number; s?: number }
const PATTERN = [K.squares, K.wheels, K.squares, K.diamonds, K.hexes, K.squares];
/** One far hill under its own quilt. Returns the height of its top at (x, z), and how it breathes. */
function mound(b: Bags, o: Mound, seed: number) {
  const lift: [number, number] = [0.10 + o.h * 0.055, h1(seed) * 6.28], nu = Math.round(clamp(o.w * 1.15, 14, 30)), nv = Math.round(clamp(o.d * 0.7, 8, 12)), c = b.far.at(o.x), st: Style = { k: o.k ?? PATTERN[seed % 6], pal: o.pal ?? seed % 4 % 3, s: o.s ?? (o.z > -20 ? 1.5 : o.z > -40 ? 2.2 : 3.4), seed: seed * 1.7 };
  const f = (lx: number, lz: number) => { const q = (2 * lx / o.w) ** 2 + (2 * lz / o.d) ** 2; return o.h * Math.pow(Math.max(0, 1 - q), 0.62) * (1 + 0.05 * Math.sin((lx / o.w) * 9 + seed)); };
  c.lift = lift; const nr = nv; c.sheet(Math.round(nu * 1.6), nr, (u, v, p) => { const a = u * Math.PI * 2, r = Math.pow(v, 0.8) * 0.5, lx = Math.cos(a) * r * o.w, lz = Math.sin(a) * r * o.d, y = f(lx * 0.9995, lz * 0.9995); p.set(o.x + lx, o.y + y - (v > 0.999 ? 3 : 0), o.z + lz); }, (_u, _v, p) => { const y = Math.min(o.h, o.y + o.h - p.y); return [(p.x - o.x) * (1 + 0.02 * y), (p.z - o.z) * 0.8 + y * 0.9 * Math.sign(p.z - o.z)]; }, ONE, st, { round: true }); c.lift = [0, 0];
  return { at: (x: number, z: number) => o.y + f(x - o.x, z - o.z), lift };
}
/** A ball of yarn as big as a church, two knitting needles left in it. Nobody here has ever wondered who was knitting. */
function yarnBall(b: Bags, x: number, y: number, z: number, r: number, c: THREE.Color, seed: number, lift: [number, number]) {
  const cl = b.far.at(x), T = { x, y, z, lift, wood: new Chunks(4000), glow: new Chunks(4000) }, tilt = mat4(x, y, z, 0.5, seed, 0.6), N = 26; cl.lift = lift;
  cl.sheet(22, 14, (u, v, p) => { const a = -u * Math.PI * 2, q = v * Math.PI; p.set(Math.cos(a) * Math.sin(q) * r, Math.cos(q) * r, Math.sin(a) * Math.sin(q) * r).applyMatrix4(tilt); }, (_u, v) => [_u * 40, v * N], c, { k: K.knit }, { round: true });
  // Loose windings that cross each other.
  for (let i = 0; i < 9; i++) { const m = mat4(x, y, z, h1(seed + i) * 3, h1(seed + i * 3) * 6, 0), w = 0.5 * r, o = (h1(i * 5 + seed) - 0.5) * 0.5 * r; cl.sheet(26, 3, (u, v, p) => { const a = u * Math.PI * 2, h = o + (v - 0.5) * w, k = Math.sqrt(Math.max(0, r * r - h * h)) + 0.06 * r * Math.sin(v * Math.PI); p.set(Math.cos(a) * k, h, -Math.sin(a) * k).applyMatrix4(m); }, (u, v) => [u * 30, v * 5], mix3(c, HUE.cream, 0.08 + 0.12 * (i % 3)), { k: K.blanket, pal: 0, seed: h1(i) }, { round: true }); }
  cl.lift = [0, 0];
  // Both lean the same way, one through the other, and their points come out below.
  for (const [ax, ay, ex, ey, c2] of [[-1.05, -0.35, 1.75, 1.05, HUE.marigold], [-0.35, -0.75, 1.05, 1.85, HUE.sky]] as const) { const a = V(x + ax * r, y + ay * r, z + r * 0.5), e = V(x + ex * r, y + ey * r, z + r * 0.35); limb(T.wood.at(0), [a, a.clone().lerp(e, 0.5), e], r * 0.03, r * 0.065, 3, 8, HUE.woodLight, 0); T.wood.at(0).add(new THREE.CylinderGeometry(r * 0.16, r * 0.16, r * 0.08, 12), c2, new THREE.Matrix4().compose(e, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(a).normalize()), V(1, 1, 1))); }
  b.tucked.push(T);
}

// ---------------------------------------------------------------- all of it
export function lay(b: Bags) {
  const G = level.solids.filter(o => o.kind === 'ground'), R = rng(1990), first = G[0], last = G[G.length - 1];
  level.solids.filter(o => o.kind === 'slope').forEach((o, i) => ramp(b, o, i * 5.7 + 3));
  G.forEach((o, i) => pile(b, o, i * 7.3 + 1, o === first ? o.x - 24 : o.x, o === last ? o.x + o.w + 34 : o.x + o.w));
  // Close behind the road: trees, lavender, pins, pillows.
  for (const o of G) { const top = o.y + o.h, dell = top < -0.5, x0 = o === first ? o.x - 20 : o.x, x1 = o === last ? o.x + o.w + 28 : o.x + o.w; for (let x = x0 + 1; x < x1 - 0.8; x += 1.0 + R() * 1.3) { if (dell && inHill(x)) continue; const z = -1.5 - R() * 3.4, y = top + swell(x, z) + rise(x), q = R(); if (q < 0.40) lavender(b, x, y, z, 0.9 + R() * 0.5, x * 7); else if (q < 0.68) { for (let k = 0; k < 2 + R() * 2; k++) pin(b, x + (R() - 0.5) * 0.8, y, z + (R() - 0.5) * 0.4, 0.35 + R() * 0.5, x * 3 + k); } else if (q < 0.77 && !busy(x, 1.8)) pillow(b.cloth.at(x), x, y + 0.30, Math.min(z, -2.9), 1.9 + R() * 0.7, 0.95, 1.4, (R() - 0.5) * 0.9, (R() - 0.5) * 0.36, [HUE.cream, HUE.rose, HUE.sky, HUE.lilac][Math.floor(R() * 4)], R() < 0.5 ? { k: K.blanket, pal: Math.floor(R() * 3), seed: R() } : { k: K.squares, pal: Math.floor(R() * 3), s: 0.45, seed: R() * 9 });
      if (R() < 0.5) lavender(b, x + 0.5, top + rise(x + 0.5), 1.5 + R() * 0.25, 0.5, x * 11); } }
  const tint = [HUE.cream, C(0xf3c7c0), C(0xd8c8f0), HUE.cream, C(0xf7dca8)]; for (const [i, [x, z, s]] of ([[-19, -4.2, 1.3], [-10, -4.4, 1.15], [-3.5, -4.6, 1.35], [20.5, -4.5, 1.2], [27.5, -4.3, 1.4], [34, -4.8, 1.0], [52.5, -4.6, 1.25], [60, -4.4, 1.35], [68, -5, 1.1], [95.1, -4.7, 1.0], [111, -4.7, 1.3], [119, -4.6, 1.1], [165, -5, 1.1], [170, -4.8, 0.9], [190.5, -4.6, 1.2], [197, -4.4, 1.3], [207.5, -4.7, 1.0], [219.5, -4.6, 1.2], [233, -4.7, 1.1], [240, -4.5, 1.4], [248, -4.8, 1.15], [259.5, -4.6, 1.4], [268, -4.4, 1.2]] as [number, number, number][]).entries()) { const o = G.find(q => (x > q.x || q === first) && (x < q.x + q.w || q === last))!; cottonTree(b, x, o.y + o.h + swell(x, z) + rise(x), z, s, i + 1, tint[i % 5]); }
  // Hills behind hills. The valley of mist (x 118 to 166) stays open to the moon.
  const open = (x: number) => smoothstep(x, 112, 122) * (1 - smoothstep(x, 160, 170)); let n = 0;
  for (let x = -34; x < 290; x += 7.5 + R() * 4) { const q = open(x); if (q > 0.4) continue; const w = 13 + R() * 8, o = { x, z: -11 - R() * 3, y: -4.4, w, h: 4.2 + R() * 2.4, d: 9 + R() * 2 }, m = mound(b, o, n++); if (R() < 0.42) { const X = x + (R() - 0.5) * w * 0.3, Z = o.z + o.d * 0.10; cottage(b, X, Z, 1.15 + R() * 0.25, n, m); } }
  for (let x = -44; x < 303; x += 9 + R() * 6) { const q = open(x), w = 21 + R() * 12, o = { x, z: -24 - R() * 7, y: -8 - q * 1.5, w, h: 9.5 + R() * 4.5 - q * 5, d: 15 + R() * 5 }, m = mound(b, o, n++); for (let k = 0; k < 2; k++) if (R() < 0.55) { const X = x + (R() - 0.5) * w * 0.55, Z = o.z + o.d * (0.05 + R() * 0.2); cottage(b, X, Z, 1.25 + R() * 0.3, n * 3 + k, m); } else { const X = x + (R() - 0.5) * w * 0.6, Z = o.z + 1; b.far.at(X).lift = m.lift; cottonTree(b, X, m.at(X, Z), Z, 1.5, n + k, tint[(n + k) % 5], true); b.far.at(X).lift = [0, 0]; } }
  for (let x = -70; x < 338; x += 17 + R() * 12) { const q = open(x), w = 44 + R() * 26, o = { x, z: -54 - R() * 14, y: -12, w, h: 18 + R() * 8 - q * 9, d: 26 + R() * 8 }, m = mound(b, o, n++), ball = n % 4 === 1; if (ball) { const X = x + (R() - 0.5) * 8, r = 3.4 + R(); yarnBall(b, X, m.at(X, o.z) + r * 0.72, o.z, r, [HUE.berry, HUE.blue, HUE.marigold][n % 3], n, m.lift); } for (let k = ball ? 2 : 0; k < 3; k++) if (R() < 0.6) { const X = x + (R() - 0.5) * w * 0.6, Z = o.z + o.d * 0.15; cottage(b, X, Z, 1.7 + R() * 0.4, n * 5 + k, m); } }
}
