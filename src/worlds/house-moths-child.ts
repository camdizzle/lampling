/** Mother Hush's children. Like her, every one is painted twice, dusty lilac while cold and honey once warm, with her moon eyes and a moon on every wing. One mesh each: wings, feelers, feet, lids and blanket all move in the shader. */
import * as THREE from 'three';
import { U, halo, merge, noise, rng } from '../art';
import { at, clamp } from '../actors-kit';
import { taper } from '../props-kit';

type V3 = [number, number, number];
const C = (h: number) => new THREE.Color(h);
/** What makes each of the five somebody. Lengths at size 1. `wide`, `tall`: build. `head`: how big a head. `eye`: how big its eyes. `lid`: how far they hang at rest. `ant`: length of the feelers. `crown`: how wild its hair is. */
interface Look { fur: number; band: number; pale: number; wing: number; edge: number; wide: number; tall: number; head: number; eye: number; lid: number; ant: number; crown: number; span: number; brow: number }
export const LOOKS: Look[] = [
  /* the eldest, who means to be brave */ { fur: 0xeac792, band: 0xb0683a, pale: 0xfff3dc, wing: 0xcf7a3a, edge: 0x8a3a3c, wide: 1, tall: 1.05, head: 0.96, eye: 0.94, lid: 0.12, ant: 1.35, crown: 0.7, span: 1.08, brow: 1 },
  /* the tall one */ { fur: 0xeca04e, band: 0xc87434, pale: 0xffe9c0, wing: 0xe3a04e, edge: 0x9a4a3a, wide: 0.86, tall: 1.2, head: 0.92, eye: 1, lid: 0.05, ant: 1.15, crown: 0.4, span: 0.95, brow: 0 },
  /* the round one */ { fur: 0xe0826f, band: 0xb8544f, pale: 0xffe0cc, wing: 0xd9685a, edge: 0x7d2f48, wide: 1.24, tall: 0.95, head: 1.02, eye: 0.92, lid: 0.1, ant: 0.8, crown: 0.5, span: 0.86, brow: 0 },
  /* the sleepy one, hair in her eyes */ { fur: 0xf0b894, band: 0xcf8468, pale: 0xfff0e0, wing: 0xe8a878, edge: 0xa0506a, wide: 0.98, tall: 1, head: 1.04, eye: 0.96, lid: 0.42, ant: 1, crown: 1.7, span: 1, brow: 0 },
  /* Crumb */ { fur: 0xfbc050, band: 0xec9336, pale: 0xffe6a6, wing: 0xf5a83e, edge: 0xb8543a, wide: 1.04, tall: 0.86, head: 1.2, eye: 1.2, lid: 0, ant: 0.9, crown: 1, span: 0.86, brow: 0 },
];
/** Her dust: the same colours asleep. */
const dusty = (c: THREE.Color, k = 1) => { const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; return new THREE.Color(0.44 * k * (0.16 + l), 0.38 * k * (0.16 + l), 0.68 * k * (0.16 + l)); };

const woolly = (c: THREE.Color) => c.clone().multiplyScalar(0.62).lerp(dusty(c), 0.3);

/** Parts: 0 fur, 1 eyes, 2 wings, 3 feelers, 4 blanket, 5 feet, 6 mouth, 7 wool. `aV`: for fur how loosely it hangs, for eyes a place on the lens and the side, else the side and how far out. `aM`: for the blanket, the way from open cape to wrapped up tight. */
class Hide {
  private f = new Float32Array(19 * 24576); private n = 0;
  /** `mx`, `my`, `mz`: what goes into `aM`. */
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, d: THREE.Color, k: number, part: number, v0 = 0, v1 = 0, v2 = 0, mx = 0, my = 0, mz = 0) {
    const l = Math.hypot(nx, ny, nz) || 1; let { f } = this, i = this.n++ * 19; if (i + 19 > f.length) { this.f = new Float32Array(f.length * 2); this.f.set(f); f = this.f; }
    f[i++] = x; f[i++] = y; f[i++] = z; f[i++] = nx / l; f[i++] = ny / l; f[i++] = nz / l; f[i++] = c.r * k; f[i++] = c.g * k; f[i++] = c.b * k; f[i++] = d.r * k; f[i++] = d.g * k; f[i++] = d.b * k; f[i++] = part; f[i++] = v0; f[i++] = v1; f[i++] = v2; f[i++] = mx; f[i++] = my; f[i] = mz;
  }
  /** One tuft: a soft three-sided thorn, shaded as part of the round it grows from. */
  tuft(o: THREE.Vector3, dir: THREE.Vector3, nor: THREE.Vector3, len: number, wide: number, sag: number, c: THREE.Color, part = 0, loose = 0.5, side = 0) {
    const s = S.crossVectors(dir, nor); if (s.lengthSq() < 1e-6) s.set(1, 0, 0); s.normalize(); const q = Q.crossVectors(s, dir).normalize(), d = dusty(c), pt = (u: number, j: number, w: number) => { const g = (j / 3) * 6.2832 + 0.5, a = Math.cos(g) * w * wide, b = Math.sin(g) * w * wide * 0.6; this.vert(o.x + dir.x * u * len + s.x * a + q.x * b, o.y + (dir.y * u - sag * u * u) * len + s.y * a + q.y * b, o.z + dir.z * u * len + s.z * a + q.z * b, nor.x + s.x * a * 5, nor.y + s.y * a * 5, nor.z + s.z * a * 5, c, d, 0.8 + 0.24 * u, part, part === 3 ? side : loose * u * u, u); };
    for (let j = 0; j < 3; j++) { pt(0, j, 0.85); pt(0, j + 1, 0.85); pt(0.55, j, 1); pt(0.55, j, 1); pt(0, j + 1, 0.85); pt(0.55, j + 1, 1); pt(0.55, j, 1); pt(0.55, j + 1, 1); pt(1, 0, 0); }
  }
  /** Wool keeps most of its colour, however cold it is. */
  add(g: THREE.BufferGeometry, col: THREE.Color | ((x: number, y: number, z: number) => THREE.Color), part: number, v: (x: number, y: number, z: number) => V3 = () => [0, 0, 0], k = 1) {
    const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), c = typeof col === 'function' ? col(x, y, z) : col; this.vert(x, y, z, N.getX(i), N.getY(i), N.getZ(i), c, part === 7 ? woolly(c) : dusty(c), k, part, ...v(x, y, z)); }
  }
  /** Tufts spread evenly over an ellipsoid. */
  coat(c: V3, r: V3, n: number, seed: number, core: THREE.Color, f: (d: THREE.Vector3, v: number) => { len: number; wide: number; c: THREE.Color; droop?: number; sag?: number; loose?: number } | null) {
    const R = rng(seed), u = new THREE.Vector3(), o = new THREE.Vector3(), dir = new THREE.Vector3(), nor = new THREE.Vector3(); this.add(at(new THREE.SphereGeometry(1, 14, 10), c[0], c[1], c[2], r[0] * 0.98, r[1] * 0.98, r[2] * 0.98), core, 0, undefined, 0.8);
    for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + R() * 0.4, s = Math.sqrt(1 - y * y); u.set(Math.cos(a) * s, y, Math.sin(a) * s); const t = f(u, R()); if (!t) continue; nor.set(u.x / r[0], u.y / r[1], u.z / r[2]).normalize(); dir.copy(nor).multiplyScalar(0.75); dir.y -= t.droop ?? 0.5; dir.x += (R() - 0.5) * 0.4; dir.z += (R() - 0.5) * 0.4; dir.normalize(); o.set(c[0] + u.x * r[0] * 0.95, c[1] + u.y * r[1] * 0.95, c[2] + u.z * r[2] * 0.95); this.tuft(o, dir, nor, t.len * (0.75 + R() * 0.5), t.wide, t.sag ?? 0.15, t.c, 0, t.loose ?? 0.4); }
  }
  build() { const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(this.f.slice(0, this.n * 19), 19); ([['position', 3, 0], ['normal', 3, 3], ['color', 3, 6], ['aDust', 3, 9], ['aP', 1, 12], ['aV', 3, 13], ['aM', 3, 16]] as const).forEach(([k, n, o]) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, n, o))); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.1); return g; }
}
const S = new THREE.Vector3(), Q = new THREE.Vector3();
const mix = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, clamp(k, 0, 1));

/** One wing: petals from the shoulder. Its hem, band, veins and moon are drawn in the shader; `aM` holds the place along the rim and the place seen from the middle of the moon, in moon sizes. */
function wing(h: Hide, L: Look, s: number, hind: boolean) {
  const a0 = hind ? -1.5 : -0.12, a1 = hind ? -0.2 : 1.08, len = (hind ? 0.36 : 0.52) * L.span, K = hind ? 10 : 16, T = 5, base = C(L.wing), pale = C(L.pale);
  const l = (k: number) => len * (0.72 + 0.32 * Math.sin(Math.min(1, k * 1.05) * 2.2 + 0.2)) * (1 - 0.04 * Math.abs(Math.sin(k * 13))), P = (k: number, t: number): V3 => { const a = a0 + (a1 - a0) * k + 0.12 * Math.sin(t * 3.1), q = l(k) * t; return [s * (0.07 + Math.cos(a) * q), (hind ? 0.0 : 0.06) + Math.sin(a) * q, -0.09 - (hind ? 0.02 : 0) + 0.03 * Math.sin(t * 3)]; }, E = P(0.54, 0.58), er = len * 0.23;
  for (let i = 0; i < K; i++) for (let j = 0; j < T; j++) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const k = (i + u) / K, t = (j + v) / T, p = P(k, t), c = mix(pale, base, 0.3 + t * 1.6); h.vert(p[0], p[1], p[2], s * -0.25, 0.1, 1, c, dusty(c, 1.05), 0.9 + 0.15 * t, 2, s, t, hind ? 1 : 0, k, ((p[0] - E[0]) * s) / er, (p[1] - E[1]) / er); }
}
/** Her blanket: tied at the neck. `aM` leads from a cape that flies behind to a bundle with only the face looking out. */
function blanket(h: Hide, L: Look, color: number) {
  const main = C(color), light = mix(main, C(0xfff0d8), 0.55), deep = mix(main, C(0x40203a), 0.45), nu = 18, nv = 7, w = L.wide;
  const open = (u: number, v: number): V3 => { const a = (u - 0.5) * 2.5, f = 1 + v * 0.75, r = 0.125 * w; return [Math.sin(a) * r * f * (1 + 0.25 * v), 0.085 - v * 0.31 * L.tall, -Math.cos(a) * (r * 0.92 + v * 0.14) - 0.02 + 0.018 * Math.sin(u * 19) * v]; };
  const shut = (u: number, v: number): V3 => { const a = (u - 0.5) * 6.05, f = Math.sin(0.5 + v * 1.75), r = 0.225 * w; return [Math.sin(a) * r * f, 0.13 - v * 0.42 * L.tall, -Math.cos(a) * r * 0.95 * f + 0.02 + 0.012 * Math.sin(u * 25) * v]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const patch = Math.floor(i / 3) * 3 + Math.floor((j + 1) / 2) * 5, k = noise(patch * 3.7, 4.1), c = j === nv - 1 ? light : k > 0.62 ? light : k > 0.38 ? main : deep, seam = (i % 3 === 0 ? 0.9 : 1), d = woolly(c);
    for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const u = (i + a) / nu, v = (j + b) / nv, p = open(u, v), q = shut(u, v), t = (u - 0.5) * 4; h.vert(p[0], p[1], p[2], Math.sin(t), 0.25, -Math.cos(t), c, d, seam, 4, u - 0.5, v, 0, q[0] - p[0], q[1] - p[1], q[2] - p[2]); }
  }
  // The tie, and a knot with two ends.
  h.add(at(new THREE.TorusGeometry(0.112 * w, 0.03, 6, 20), 0, 0.082, 0.012, 1, 0.92, 0.9, Math.PI / 2 - 0.15), (x, _y, z) => (Math.sin(Math.atan2(z, x) * 9) > 0.2 ? light : main), 7);
  h.add(merge([at(new THREE.SphereGeometry(0.036, 8, 6), 0, 0.066, 0.13), at(new THREE.ConeGeometry(0.03, 0.1, 5), 0.032, 0.005, 0.14, 1, 1, 0.5, -0.15, 0, 0.35), at(new THREE.ConeGeometry(0.03, 0.085, 5), -0.034, 0.012, 0.14, 1, 1, 0.5, -0.15, 0, -0.4)].map(g => g.toNonIndexed())), main, 7);
}
export const HEAD = 0.225;
function geometry(L: Look, scarf: number, seed: number) {
  const h = new Hide(), fur = C(L.fur), band = C(L.band), pale = C(L.pale), blush = C(0xff8f7a), w = L.wide, t = L.tall, hd = L.head;
  h.coat([0, -0.085 * t, 0], [0.142 * w, 0.165 * t, 0.13 * w], 104, seed, band, (d, v) => (d.y > 0.7 ? null : { len: 0.06, wide: 0.025, c: Math.sin(d.y * 9 + 0.8) > 0 ? mix(pale, fur, 0.3 + v * 0.3) : mix(band, fur, 0.1 + v * 0.2), droop: 0.75, loose: 0.15 }));
  h.coat([0, 0.055 * t, 0], [0.135 * w, 0.07, 0.12 * w], 84, seed + 1, fur, (d, v) => (d.y > 0.75 ? null : { len: d.z > 0.5 ? 0.062 : 0.1, wide: 0.024, c: mix(pale, fur, 0.35 + v * 0.35), droop: 0.35, sag: 0.35, loose: 0.7 }));
  const hy = HEAD * (0.55 + 0.45 * t), ex = 0.088 * hd, ey = -0.004, er = 0.074 * hd * L.eye;
  h.coat([0, hy, 0.015], [0.205 * hd, 0.172 * hd, 0.165 * hd], 176, seed + 2, fur, (d, v) => {
    const px = Math.abs(d.x) * 0.205 * hd, py = d.y * 0.172 * hd, e = Math.hypot((px - ex) / (er * 1.05), (py - ey) / (er * 1.25)); if (d.z > 0.2 && e < 0.98) return null; if (d.z > 0.75 && py < -0.04 && py > -0.09 && px < 0.03) return null;
    const ring = d.z > 0.1 ? 1 - clamp((e - 1) / 0.45, 0, 1) : 0, cheek = d.z > 0.2 ? 1 - clamp((Math.hypot(px - 0.132 * hd, py + 0.076 * hd) - 0.02) / 0.03, 0, 1) : 0; let c = mix(fur, pale, 0.12 + v * 0.2 + (d.z > 0.3 && px < 0.035 ? 0.5 : 0) + (d.z > 0.3 && py < -0.04 ? 0.35 : 0)); c = mix(c, band, ring * 0.42); c = mix(c, blush, cheek * 0.85);
    return { len: d.z > 0.2 ? 0.034 : 0.062, wide: 0.026, c, droop: d.z > 0.2 ? 0.4 : 0.5, loose: 0.12 };
  });
  // Hair between the feelers; the sleepy one's falls over an eye.
  const R = rng(seed + 9), o = new THREE.Vector3(), dir = new THREE.Vector3(), nor = new THREE.Vector3(), n = Math.round(9 + 7 * L.crown);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28, r = 0.012 + R() * 0.05; o.set(Math.cos(a) * r, hy + 0.15 * hd, 0.02 + Math.sin(a) * r); nor.set(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(); if (L.crown > 1.4) dir.set(0.5 + 0.5 * R(), 0.25, 0.75).normalize(); else dir.set(Math.cos(a) * 0.6 + 0.2, 1, Math.sin(a) * 0.45).normalize(); h.tuft(o, dir, nor, (0.09 + R() * 0.06) * (0.6 + 0.45 * L.crown), 0.026, L.crown > 1.4 ? 0.75 : 0.35, mix(pale, fur, R()), 0, 0.6); }
  for (const s of [1, -1]) {
    // Eyes: two glossy domes, drawn in the shader.
    const e = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55); e.rotateX(Math.PI / 2); const q = e.toNonIndexed(), P = q.attributes.position, lens: V3[] = []; for (let i = 0; i < P.count; i++) lens.push([P.getX(i) * s, P.getY(i), s]); at(q, s * ex, hy + ey, 0.137 * hd, er, er * 1.2, er * 0.62, 0, s * 0.36, 0); let k = 0; h.add(q, C(0xffffff), 1, () => lens[k++]);
    if (L.brow) for (let i = 0; i < 4; i++) { o.set(s * (ex - 0.035 + 0.022 * i), hy + er * 1.45 + 0.008 * Math.sin(i), 0.16 * hd); dir.set(s, 0.35, 0.1).normalize(); nor.set(0, 0.3, 1).normalize(); h.tuft(o, dir, nor, 0.045, 0.014, 0.1, band, 0, 0.05); }
    // Feelers like little ferns.
    const l = 0.2 * L.ant, root: V3 = [s * 0.062 * hd, hy + 0.135 * hd, 0.03], pts: V3[] = [root, [root[0] + s * l * 0.22, root[1] + l * 0.55, 0.05], [root[0] + s * l * 0.62, root[1] + l * 0.92, 0.05], [root[0] + s * l * 1.02, root[1] + l * 0.86, 0.045]], cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), T = new THREE.Vector3();
    h.add(taper(pts, u => 0.011 - 0.005 * u, 8, 5), band, 3, (x, y) => [s, clamp((y - root[1]) / l, 0, 1), 0]); for (let i = 2; i <= 9; i++) { const u = i / 9; cv.getPointAt(u, o); cv.getTangentAt(u, T); for (const g of [1, -1]) { dir.set(-T.y * g + T.x * 0.6, T.x * g + T.y * 0.6, 0.1).normalize(); nor.set(0, 0, 1); h.tuft(o, dir, nor, 0.03 + 0.05 * Math.sin(u * 2.9), 0.011, 0.1, mix(pale, fur, 0.2), 3, 0, s); } }
    // Mittens held to the chest, and small round feet.
    h.add(at(new THREE.SphereGeometry(1, 9, 7), s * 0.062 * w, -0.012, 0.138 * w, 0.034, 0.03, 0.03), pale, 0); h.add(at(new THREE.SphereGeometry(1, 9, 7), s * 0.066 * w, -0.26 * t, 0.035, 0.05, 0.034, 0.066), mix(pale, band, 0.35), 5, () => [s, 0, 0]);
    wing(h, L, s, true); wing(h, L, s, false);
  }
  h.add(at(new THREE.SphereGeometry(1, 10, 6), 0, hy - 0.066 * hd, 0.176 * hd, 0.027, 0.022, 0.014), C(0x5a1626), 6, (x, y) => [0, y - (hy - 0.066 * hd), 0]);
  blanket(h, L, scarf); return h.build();
}

export interface Pose {
  /** 0 wings folded, 1 flying */ flap: number; /** beats a second */ beat: number; /** 0 her honey self, 1 dusty blue and shivering */ cold: number; /** which way it looks, -1..1 */ turn: number; /** 0..1 lying down, eyes shut */ asleep: number;
  /** 0 the blanket flies behind like a cape, 1 it is wrapped up in it */ wrap: number; /** 0..1 */ yawn: number; /** where the eyes look, -1..1 */ lx: number; ly: number; /** 0..1, eyes like two small bows */ smile: number; /** feet and feelers trail: how fast it goes, along and up */ vx: number; vy: number;
  /** how brightly it glows */ glow: number }
export const pose = (): Pose => ({ flap: 0, beat: 5, cold: 0, turn: 0, asleep: 0, wrap: 0, yawn: 0, lx: 0, ly: 0, smile: 0, vx: 0, vy: 0, glow: 1 });
export interface Mothling { group: THREE.Group; pose(t: number, p: Pose): void }

const VERT = /* glsl */ `attribute vec3 aDust, aV, aM; attribute float aP; varying vec3 vDust, vV, vM; varying float vP; uniform vec4 uMove, uFace; uniform vec3 uPiv; uniform float uTime, uSleep;
  mat2 turn(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  void kid(inout vec3 p, inout vec3 n){ int part = int(aP + 0.5);
    if (part == 0) p += aV.x * vec3(uMove.y * 0.10 + 0.012 * sin(uTime * 2.3 + p.y * 9.0), uMove.z * 0.10, 0.0);
    else if (part == 2) { p.xy = mix(p.xy, vec2(aV.x * 0.05, 0.0), uSleep * 0.62); float s = aV.x, a = -s * (uMove.x * (1.0 - 0.25 * aV.z) - aV.y * 0.25 * uMove.w); vec2 q = p.xz - vec2(s * 0.07, -0.09); mat2 m = turn(a); q = m * q; p.xz = q + vec2(s * 0.07, -0.09); n.xz = m * n.xz; p.y += uMove.w * 0.05 * aV.y * aV.y; }
    else if (part == 3) { vec2 q = p.xy - vec2(aV.x * uPiv.x, uPiv.y); float a = aV.x * uFace.w + uMove.y * 0.5; q = turn(a) * q; p.xy = q + vec2(aV.x * uPiv.x, uPiv.y); p.z += uMove.z * -0.05 * aV.y; }
    else if (part == 4) { p += aM * uPiv.z; float k = 1.0 - uPiv.z; p.x += k * aV.y * aV.y * (uMove.y * 0.32 + 0.02 * sin(uTime * 7.0 + aV.x * 8.0)); p.y += k * aV.y * aV.y * (0.16 * min(1.0, abs(uMove.y) * 1.4) + 0.15 * uMove.z); p.z += k * aV.y * 0.02 * sin(uTime * 6.0 + aV.y * 5.0 + aV.x * 5.0); if (uPiv.z > 0.5) n = normalize(vec3(sin(aV.x * 6.0), 0.3, -cos(aV.x * 6.0))); }
    else if (part == 5) { p.x += uMove.y * 0.05; p.z -= 0.03 * abs(uMove.y); p.y += 0.012 * sin(uTime * 5.0 + aV.x * 1.5); }
    else if (part == 6) { p.y += aV.y * (uFace.z * 2.0 - 0.72 * (1.0 - uFace.z)) - 0.012 * uFace.z; p.x *= 1.0 + 0.25 * uFace.z; } }`;
function skin(u: Record<string, { value: unknown }>) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uTime: U.uTime, uDawn: U.uDawn });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 kp = position; kid(kp, objectNormal); vDust = aDust; vV = aV; vM = aM; vP = aP;').replace('#include <begin_vertex>', 'vec3 transformed = kp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDust, vV, vM; varying float vP; uniform vec4 uFace; uniform vec2 uEyes; uniform vec3 uFur, uEdge, uPale; uniform float uCold, uGlow, uDawn; vec3 gEye; float gOpen;`)
      .replace('#include <color_fragment>', /* glsl */ `float part = floor(vP + 0.5); gEye = vec3(0.0); gOpen = 0.0; diffuseColor.rgb = mix(vColor.rgb, vDust, uCold);
        if (part == 1.0) { vec2 p = vV.xy; float lid = uEyes.x, smile = uEyes.y, up = mix(1.3, -0.12, lid) - 0.2 * p.x * p.x, lo = -1.3; up = mix(up, 0.12 - 0.55 * p.x * p.x, smile); lo = mix(lo, 0.02 - 0.55 * p.x * p.x, smile); float shut = max(smoothstep(0.8, 1.0, lid), 0.0) * (1.0 - smile); up = mix(up, -0.06 + 0.42 * p.x * p.x, shut); lo = mix(lo, -0.14 + 0.42 * p.x * p.x, shut);
          gOpen = smoothstep(-0.05, 0.05, up - p.y) * smoothstep(-0.05, 0.05, p.y - lo); float line = max(smoothstep(0.24, 0.12, abs(p.y - up - 0.05)) * smoothstep(0.02, 0.2, lid + smile), max(shut, smile) * smoothstep(0.26, 0.14, abs(p.y - lo)));
          vec3 fur = mix(uFur, vec3(0.20, 0.17, 0.36), uCold) * (0.92 + 0.14 * p.y); vec2 q = p - vec2(uFace.x * vV.z, uFace.y) * 0.22; float r = length(q);
          vec3 moon = mix(vec3(1.0, 0.50, 0.10), vec3(0.40, 0.55, 1.0), uCold); float ring = smoothstep(0.98, 0.84, r) * smoothstep(0.60, 0.76, r) * (0.55 + 0.45 * smoothstep(0.5, -0.7, q.y));
          float spark = smoothstep(0.27, 0.17, length(p - vec2(-0.24 * vV.z * 0.0 - 0.22, 0.40))) + 0.7 * smoothstep(0.14, 0.07, length(p - vec2(0.28, -0.30)));
          gEye = (moon * ring * 0.75 + vec3(1.0, 0.97, 0.92) * spark * 1.05) * gOpen; diffuseColor.rgb = mix(mix(fur, vec3(0.13, 0.05, 0.09), line), vec3(0.035, 0.018, 0.045), gOpen); }
        else if (part == 2.0) { float t = vV.y, k = vM.x, w = 0.018 * sin(k * 34.0), q = length(vM.yz), a = fwidth(q) * 1.2, b = fwidth(t); vec3 edge = mix(uEdge, vec3(0.13, 0.10, 0.27), uCold), pale = mix(uPale, vec3(0.36, 0.32, 0.55), uCold), c = diffuseColor.rgb;
          c = mix(c, edge, 0.34 * pow(max(0.0, cos(k * 31.4)), 8.0) * smoothstep(0.72, 0.5, t)); c = mix(c, pale, smoothstep(-b, b, t + w - 0.75)); c = mix(c, edge, smoothstep(-b, b, t + w - 0.84));
          float d = length(vM.yz - vec2(0.30, 0.16)); c = mix(c, pale, smoothstep(a, -a, q - 1.18)); c = mix(c, edge * 0.55, smoothstep(a, -a, q - 1.0)); c = mix(c, mix(vec3(1.0, 0.80, 0.36), vec3(0.62, 0.70, 1.0), uCold), smoothstep(a, -a, q - 0.74) * smoothstep(-a, a, d - 0.58)); diffuseColor.rgb = c; }
        else if (part == 4.0) { diffuseColor.rgb *= 0.93 + 0.07 * sin(vV.y * 70.0) * sin(vV.x * 110.0); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.95, 0.2, gOpen);')
      .replace('#include <emissivemap_fragment>', /* glsl */ `{ vec3 N = normalize(normal), V = normalize(vViewPosition); float f = pow(1.0 - abs(dot(N, V)), 2.6), up = 0.35 + 0.65 * smoothstep(-0.5, 0.7, N.y); if (part == 2.0) f *= 0.25;
          vec3 rim = mix(vec3(1.0, 0.72, 0.42), vec3(0.42, 0.54, 1.0), uCold); totalEmissiveRadiance += (diffuseColor.rgb * mix(vec3(0.30, 0.22, 0.17) * (0.65 + 0.7 * uGlow), vec3(0.20, 0.22, 0.30), uCold) + rim * f * up * 0.38 * mix(1.0, 0.25, uDawn)) * (1.0 - gOpen) + gEye; diffuseColor.rgb *= 1.0 - f * uDawn * 0.35; }`);
  };
  m.customProgramCacheKey = () => 'mothchild'; return m;
}
/** Shadows bend with the wings. */
function shade(u: Record<string, { value: unknown }>) { const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u, { uTime: U.uTime }); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT}`).replace('#include <begin_vertex>', 'vec3 kn = vec3(0.0, 0.0, 1.0), transformed = position; kid(transformed, kn); vP = aP; vV = aV; vM = aM; vDust = aDust;'); }; m.customProgramCacheKey = () => 'mothchildshade'; return m; }

/** One moth child, about 0.8 across the wings at `size` 1, its middle at the origin. `who`: which of the five. */
export function mothling(size = 1, scarf = 0xe5443a, who = 4, shadow = true): Mothling {
  const L = LOOKS[who], group = new THREE.Group(), body = new THREE.Group(), hy = HEAD * (0.55 + 0.45 * L.tall);
  const u = { uMove: { value: new THREE.Vector4() }, uFace: { value: new THREE.Vector4() }, uEyes: { value: new THREE.Vector2() }, uPiv: { value: new THREE.Vector3(0.062 * L.head, hy + 0.135 * L.head, 0) }, uCold: { value: 0 }, uSleep: { value: 0 }, uGlow: { value: 1 }, uFur: { value: C(L.fur).multiplyScalar(0.92) }, uEdge: { value: C(L.edge) }, uPale: { value: mix(C(L.pale), C(L.wing), 0.18) } };
  const o = new THREE.Mesh(geometry(L, scarf, 11 + who * 17), skin(u)); if ((o.castShadow = shadow)) o.customDepthMaterial = shade(u); body.add(o); body.scale.setScalar(size); group.add(body);
  const glow = halo(0xffa850, 1.7 * size, 0.2); glow.position.z = -0.35; glow.renderOrder = -1; group.add(glow); let phase = who * 1.3, was = 0;
  return { group, pose(t, p) {
    const dt = clamp(t - was, 0, 0.1); was = t; phase += dt * p.beat * 6.2832; const sn = Math.sin(phase), up = 1 - p.asleep, sh = p.cold * p.wrap;
    // Folded back while it sits, spread and beating while it flies; the tips come after.
    u.uMove.value.set(p.flap * (0.12 + 0.72 * sn) + (1 - p.flap) * 1.12, clamp(-p.vx * 0.16, -0.7, 0.7) * up, clamp(-p.vy * 0.16, -0.7, 0.7) * up, p.flap * Math.cos(phase - 0.4));
    const cyc = (t + who * 1.7) % (3.4 + who * 0.4), blink = cyc < 0.2 ? Math.sin((cyc / 0.2) * Math.PI) : 0; u.uEyes.value.set(clamp(Math.max(L.lid + p.yawn * 0.95 + p.asleep * 2 + p.cold * 0.12, blink), 0, 1), p.smile * up * (1 - p.yawn));
    u.uFace.value.set(p.lx, p.ly, p.yawn, -0.5 * p.asleep - 0.42 * p.cold - 0.25 * p.yawn + 0.07 * Math.sin(t * 2.1 + who)); u.uPiv.value.z = p.wrap; u.uCold.value = p.cold; u.uSleep.value = p.asleep; u.uGlow.value = p.glow;
    // On its side in bed, half turned to the room.
    body.position.set(sh * 0.012 * Math.sin(t * 43 + who), p.flap * -0.03 * sn * size, 0); body.rotation.set(0.12 * p.asleep - 0.1 * p.yawn, p.turn * 0.72 * up - 0.12 * p.asleep, clamp(-p.vx * 0.05, -0.3, 0.3) * up - 1.02 * p.asleep + sh * 0.02 * Math.sin(t * 37)); const br = 1 + 0.018 * Math.sin(t * (p.asleep ? 1.9 : 2.7) + who); body.scale.set(size * (1 - (br - 1) * 0.4), size * br * (1 + 0.05 * p.yawn), size);
    glow.material.opacity = (0.17 + 0.03 * Math.sin(t * 2 + who)) * (1 - p.cold) * p.glow;
  } };
}
