/** Mother Hush's soft parts, built from thousands of small curved tufts. Model front is +z, feet at y = 0. */
import * as THREE from 'three';
import { rng, lathe, merge, tube } from './art';
import { at, clamp, smooth } from './actors-kit';
import { METAL, gp, taper } from './props-kit';

type V3 = [number, number, number];
const C = (h: number) => new THREE.Color(h);
/** Pairs of [dust, honey]. */
export const HUE = {
  cream: [C(0xd3cbd6), C(0xf0cf94)], lilac: [C(0x9488a8), C(0xdb8b36)], plum: [C(0x443a5a), C(0xa83a48)], mid: [C(0x665a82), C(0xcf6248)], rose: [C(0x7f7196), C(0xdc6a68)], deep: [C(0x362a55), C(0x7a2a3c)],
} as const;
export type Hue = readonly [THREE.Color, THREE.Color];

/** Collects geometry with a dust colour, a honey colour and a softness (`tip`) at every vertex. */
export class Soft {
  private p: number[] = []; private n: number[] = []; private c: number[] = []; private w: number[] = []; private t: number[] = []; private i: number[] = [];
  private a = new THREE.Vector3(); private s = new THREE.Vector3(); private d = new THREE.Vector3(); private q = new THREE.Vector3();
  private push(x: number, y: number, z: number, nx: number, ny: number, nz: number, h: Hue, k: number, tip: number) {
    const l = Math.hypot(nx, ny, nz) || 1; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.c.push(h[0].r * k, h[0].g * k, h[0].b * k); this.w.push(h[1].r * k, h[1].g * k, h[1].b * k); this.t.push(tip);
  }
  /** One tuft: a flattened curved leaf from `o`, growing along `dir`, shaded as part of a mass whose surface normal is `nor`. */
  tuft(o: V3, dir: THREE.Vector3, nor: THREE.Vector3, len: number, wide: number, sag: number, h: Hue, tip = 0.4, root = 0.55, end = 1.08) {
    const { a, s, d, q } = this, S = 4, b = this.p.length / 3; d.copy(dir).normalize(); s.crossVectors(d, nor); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); a.crossVectors(s, d).normalize();
    for (const [u, w] of [[0, 0.8], [0.5, 1], [0.86, 0.66]]) for (let j = 0; j < S; j++) {
      const g = (j / S) * 6.2832, cx = Math.cos(g) * w * wide, cz = Math.sin(g) * w * wide * 0.5; q.copy(d).multiplyScalar(u * len).addScaledVector(s, cx).addScaledVector(a, cz);
      this.push(o[0] + q.x, o[1] + q.y - sag * u * u * len, o[2] + q.z, nor.x + (s.x * Math.cos(g) + a.x * Math.sin(g)) * 0.32, nor.y + (s.y * Math.cos(g) + a.y * Math.sin(g)) * 0.32, nor.z + (s.z * Math.cos(g) + a.z * Math.sin(g)) * 0.32, h, root + (end - root) * u, tip * u * u);
    }
    this.push(o[0] + d.x * len, o[1] + d.y * len - sag * len, o[2] + d.z * len, nor.x, nor.y, nor.z, h, end, tip);
    for (let r = 0; r < 2; r++) for (let j = 0; j < S; j++) { const x = b + r * S + j, y = b + r * S + (j + 1) % S; this.i.push(x, y, x + S, y, y + S, x + S); }
    for (let j = 0; j < S; j++) this.i.push(b + 2 * S + j, b + 2 * S + (j + 1) % S, b + 3 * S);
  }
  add(g: THREE.BufferGeometry, h: Hue | ((x: number, y: number, z: number) => Hue), k = 1, tip = 0) {
    const b = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) this.push(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), typeof h === 'function' ? h(p.getX(i), p.getY(i), p.getZ(i)) : h, k, tip);
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.i.push(b + i);
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (n: string, a: number[], s: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('warm', this.w, 3); f('tip', this.t, 1); g.setIndex(this.i); return g;
  }
}
const blend = (a: Hue, b: Hue, k: number): Hue => [a[0].clone().lerp(b[0], k), a[1].clone().lerp(b[1], k)];

/** Tufts spread evenly over an ellipsoid. `f` sees the unit direction and may skip a tuft by returning null. */
function coat(out: Soft, c: V3, r: V3, n: number, seed: number, core: Hue, f: (d: THREE.Vector3, v: number) => { len: number; wide: number; hue: Hue; sag?: number; droop?: number; tip?: number; lift?: number } | null) {
  const R = rng(seed), u = new THREE.Vector3(), nor = new THREE.Vector3(), dir = new THREE.Vector3();
  out.add(at(new THREE.SphereGeometry(1, 24, 18), c[0], c[1], c[2], r[0] * 0.97, r[1] * 0.97, r[2] * 0.97), core, 0.7);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + R() * 0.35, s = Math.sqrt(1 - y * y); u.set(Math.cos(a) * s, y, Math.sin(a) * s);
    const t = f(u, R()); if (!t) continue; nor.set(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
    dir.copy(nor).multiplyScalar(t.lift ?? 0.75); dir.y -= t.droop ?? 0.6; dir.x += (R() - 0.5) * 0.35; dir.z += (R() - 0.5) * 0.35;
    const l = t.len * (0.75 + R() * 0.5); out.tuft([c[0] + u.x * r[0] * 0.96, c[1] + u.y * r[1] * 0.96, c[2] + u.z * r[2] * 0.96], dir, nor, l, t.wide * (0.8 + R() * 0.4), t.sag ?? 0.25, t.hue, t.tip ?? 0.3);
  }
}

export const LANTERN: V3 = [0, 0.86, 1.13];
export function bodyGeometry() {
  const o = new Soft(), H = HUE;
  // Plump belly with soft moth bands.
  coat(o, [0, 0.84, -0.08], [1.0, 0.86, 0.9], 1700, 3, H.plum, (d, v) => {
    const band = Math.sin((d.y + 0.12 * Math.abs(d.x)) * 8.5 + 0.6), hue = band > 0.15 ? blend(H.lilac, H.cream, 0.25 + v * 0.5) : blend(H.plum, H.mid, v * 0.8);
    return d.y > 0.72 ? null : { len: 0.27, wide: 0.048, hue, droop: 0.9, sag: 0.1, tip: 0.12 };
  });
  // The ruff: long layered plumes, palest at the collar.
  coat(o, [0, 1.52, -0.02], [0.74, 0.5, 0.62], 1500, 8, H.mid, (d, v) => {
    if (d.y > 0.82) return null; const low = smooth(d.y, 0.55, -0.75), front = Math.max(0, d.z);
    return { len: 0.46 + 0.26 * low - 0.12 * front, wide: 0.064, hue: blend(blend(H.cream, H.rose, low * 0.8 * (0.5 + v)), H.cream, v > 0.72 ? 0.8 : 0), droop: 0.35 + 0.35 * low, sag: 0.45, tip: 0.85, lift: 0.9 };
  });
  for (const s of [1, -1]) {
    // Two pairs of little arms round the lantern, with cream mittens.
    for (const [p, r] of [[[[0.62, 1.3, 0.5], [0.72, 1.08, 0.86], [0.5, 0.98, 1.12], [0.3, 0.96, 1.2]], 0.078], [[[0.62, 0.86, 0.62], [0.66, 0.68, 0.92], [0.46, 0.62, 1.12], [0.27, 0.66, 1.18]], 0.068]] as [V3[], number][]) {
      const q = p.map(k => [k[0] * s, k[1], k[2]] as V3); o.add(taper(q, u => r * (1.15 - 0.4 * u), 14, 8), blend(H.plum, H.mid, 0.35)); const e = q[3], cv = new THREE.CatmullRomCurve3(q.map(k => new THREE.Vector3(...k))), R = rng(9), d = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < 110; i++) { const u = i / 110, c = cv.getPoint(u), t = cv.getTangent(u), a = i * 2.4, k = r * (1.1 - 0.4 * u); n.set(Math.cos(a), Math.sin(a), 0.6 * Math.sin(a * 1.7)).addScaledVector(t, -n.dot(t)).normalize(); d.copy(t).addScaledVector(n, 0.55); o.tuft([c.x + n.x * k, c.y + n.y * k, c.z + n.z * k], d, n, 0.1 + R() * 0.05, 0.032, 0.1, blend(H.plum, H.lilac, 0.25 + R() * 0.5), 0.05); }
      coat(o, e, [0.1, 0.09, 0.09], 60, 5, H.lilac, () => ({ len: 0.06, wide: 0.026, hue: H.cream, tip: 0, droop: 0.1 }));
    }
    coat(o, [s * 0.42, 0.1, 0.52], [0.27, 0.14, 0.34], 130, 6, H.mid, (d, v) => (d.y < -0.5 ? null : { len: 0.12, wide: 0.05, hue: blend(H.lilac, H.cream, v), droop: 0.5, tip: 0.05 }));
  }
  return o.build();
}

export const EYE = { x: 0.29, y: 0.03, z: 0.385, r: [0.235, 0.265, 0.16] as V3, turn: 0.36 };
/** Head around its own centre. */
export function headGeometry() {
  const o = new Soft(), H = HUE;
  coat(o, [0, 0, 0], [0.64, 0.52, 0.5], 1150, 12, H.lilac, (d, v) => {
    const px = Math.abs(d.x) * 0.64, py = d.y * 0.52, e = Math.hypot((px - EYE.x) / 0.27, (py - EYE.y) / 0.3); if (d.z > 0.25 && e < 0.92) return null;
    const mask = d.z > 0.1 ? smooth(e, 1.75, 1.05) : 0, cheek = d.z > 0.2 ? smooth(Math.hypot(px - 0.42, py + 0.24), 0.2, 0.06) : 0, blaze = d.z > 0 ? smooth(px, 0.12, 0.03) : 0;
    let hue: Hue = blend(H.lilac, H.cream, clamp(0.35 + d.y * 0.35 + v * 0.35, 0, 1)); hue = blend(hue, H.plum, mask * 0.85); hue = blend(hue, H.cream, blaze * 0.9); hue = blend(hue, [H.mid[0], C(0xff7f7a)], cheek * 0.85);
    return { len: d.z > 0.1 ? 0.13 - 0.05 * mask : 0.22, wide: 0.044, hue, droop: d.z > 0.1 ? 0.35 : 0.5, tip: 0.1, sag: 0.1 };
  });
  // A crown of longer plumes between the antennae.
  const R = rng(31), d = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.28, r = 0.04 + R() * 0.17; n.set(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.4).normalize(); d.set(Math.cos(a) * 0.75, 1, Math.sin(a) * 0.5 - 0.1); o.tuft([Math.cos(a) * r, 0.44, Math.sin(a) * r * 0.8], d, n, 0.24 + R() * 0.16, 0.055, 0.35, blend(H.cream, H.lilac, R() * 0.6), 0.5); }
  return o.build();
}
/** A plumed brow; its inner end is the origin side, x outward. */
export function browGeometry(s: number) {
  const o = new Soft(), d = new THREE.Vector3(), n = new THREE.Vector3(0, 0.3, 1);
  for (let i = 0; i < 9; i++) { const u = i / 8; d.set(s * 1, 0.25 + 0.5 * (1 - u), 0.15); o.tuft([s * (-0.17 + 0.3 * u), 0.015 * Math.sin(u * 3.14), 0.02 * Math.sin(u * 3)], d, n, 0.17 + 0.06 * Math.sin(u * 3.14), 0.042, 0.12, blend(HUE.cream, HUE.lilac, 0.1), 0.25, 0.8, 1.12); }
  return o.build();
}
/** A long fern of an antenna, rooted at the origin, sweeping outward along s. */
export function antennaGeometry(s: number) {
  const o = new Soft(), H = HUE, pts: V3[] = [[0, 0, 0], [0.13, 0.36, 0.05], [0.42, 0.7, 0.08], [0.84, 0.8, 0.04], [1.24, 0.6, -0.02], [1.42, 0.34, -0.04]], q = pts.map(p => [p[0] * s, p[1], p[2]] as V3);
  const c = new THREE.CatmullRomCurve3(q.map(p => new THREE.Vector3(...p))), N = 30, d = new THREE.Vector3(), nor = new THREE.Vector3(0, 0, 1), side = new THREE.Vector3();
  const stem = taper(q, u => 0.034 - 0.022 * u, 26, 6); o.add(stem, blend(H.lilac, H.cream, 0.5));
  for (let i = 2; i <= N; i++) {
    const u = i / N, p = c.getPointAt(u), t = c.getTangentAt(u), l = 0.34 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.7) + 0.05; side.set(-t.y, t.x, 0);
    for (const k of [1, -1]) { d.copy(side).multiplyScalar(k).addScaledVector(t, 0.75); d.z += 0.12; o.tuft([p.x, p.y, p.z], d, nor, l, 0.024, 0.12, blend(H.cream, H.rose, 0.2 + 0.5 * u), 0.35 + 0.6 * u, 0.7, 1.1); }
  }
  return o.build();
}
/** Both eyes in one mesh, in head space. */
export function eyesGeometry() {
  const g: THREE.BufferGeometry[] = [];
  for (const s of [1, -1]) {
    const e = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56); e.rotateX(Math.PI / 2); e.deleteAttribute('uv'); const p = e.attributes.position, a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) a.set([p.getX(i) * s, p.getY(i), s], i * 3); e.setAttribute('eye', new THREE.BufferAttribute(a, 3));
    g.push(at(e, s * EYE.x, EYE.y, EYE.z, EYE.r[0], EYE.r[1], EYE.r[2], 0, s * EYE.turn, 0));
  }
  return merge(g);
}
export const mouthGeometry = () => { const g = new THREE.TorusGeometry(0.075, 0.017, 7, 16, Math.PI); g.translate(0, -0.03, 0); return g; };

/** The stolen lantern: a small brass cage with a ring, about 0.75 tall, centred on the origin. */
export function lanternGeometry() {
  const brass = 0xd9a04c, dark = 0x9a6428, g: THREE.BufferGeometry[] = [
    gp(lathe([[0, -0.36], [0.2, -0.36], [0.24, -0.33], [0.24, -0.29], [0.19, -0.25], [0.17, -0.23], [0, -0.23]], 16), brass, METAL),
    gp(lathe([[0.17, 0.22], [0.25, 0.23], [0.25, 0.26], [0.17, 0.31], [0.1, 0.38], [0.06, 0.4], [0.06, 0.43], [0, 0.44]], 16), (_x, y, _z, o) => o.set(y > 0.3 ? dark : brass), METAL),
    gp(new THREE.TorusGeometry(0.085, 0.018, 8, 20).translate(0, 0.51, 0), brass, METAL)];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.52, c = Math.cos(a), s = Math.sin(a); g.push(gp(tube([[c * 0.18, -0.25, s * 0.18], [c * 0.235, -0.1, s * 0.235], [c * 0.235, 0.1, s * 0.235], [c * 0.18, 0.24, s * 0.18]], 0.016, 8, 5), dark, METAL)); }
  return merge(g);
}
