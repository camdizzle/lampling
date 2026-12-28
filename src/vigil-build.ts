/** Old Vigil's parts. Body, wings, neck and head are each one mesh of overlapping feathers; model front is +z, his left is +x. */
import * as THREE from 'three';
import { noise, rng } from './art';
import { at, clamp, smooth } from './actors-kit';
import { C, INKED, PAPER, Plumes, loft, type V3 } from './vigil-plume';

const CREAM = C(0xf7ead2), WARM = C(0xecd2ae), BLUE = C(0x8d9bd6), DEEP = C(0x4d5a9c), MAUVE = C(0xbca6c4), PLUM = C(0x5c4a86), SLATE = C(0x55659f);
const CYAN = C(0x2ad4e8), VIOLET = C(0x7a55ff), PINK = C(0xff6fc0), MOON = C(0x6f9cff);
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mixed = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, clamp(k, 0, 1));
/** Half sizes of the body. */
export const BODY: V3 = [5.5, 5.3, 7.4];
const onBody = (theta: number, phi: number, k = 1) => v(Math.sin(theta) * Math.cos(phi) * BODY[0] * k, Math.sin(theta) * Math.sin(phi) * BODY[1] * k, Math.cos(theta) * BODY[2] * k);
const bodyNormal = (p: THREE.Vector3) => v(p.x / BODY[0] ** 2, p.y / BODY[1] ** 2, p.z / BODY[2] ** 2).normalize();

export function bodyGeometry() {
  const o = new Plumes(), R = rng(5), rows = 32, core = new THREE.SphereGeometry(1, 36, 24); core.scale(BODY[0] * 0.965, BODY[1] * 0.965, BODY[2] * 0.965); core.computeVertexNormals(); o.solid(core, DEEP);
  for (let r = 0; r < rows; r++) {
    const th = 0.1 + (r / (rows - 1)) * 2.86, n = Math.round(5 + 31 * Math.sin(th));
    for (let q = 0; q < n; q++) {
      const ph = ((q + (r % 2) * 0.5) / n) * Math.PI * 2 + (R() - 0.5) * 0.06, p = onBody(th, ph), nor = bodyNormal(p), e = 0.02, d = onBody(th + e, ph).sub(onBody(th - e, ph)); d.normalize().y -= 0.35 * (1 - Math.abs(nor.y));
      const back = smooth(nor.y, -0.1, 0.85), breast = smooth(p.z, 1, 7) * (1 - back * 0.6), fleck = noise(p.x * 0.55 + 9, p.y * 0.55, p.z * 0.55), color = mixed(mixed(CREAM, BLUE, back * 0.55 + (fleck > 0.6 ? 0.28 : 0)), WARM, breast * 0.55 + R() * 0.18);
      const k = R(), lum = mixed(mixed(CYAN, VIOLET, smooth(p.z, -5, 5)), PINK, smooth(nor.y, -0.1, -0.8)).multiplyScalar((0.10 + 0.16 * fleck) * (k > 0.93 ? 4.2 : 1));
      o.feather(p, d, nor, 2.25 * (0.88 + R() * 0.26) * (1 + 0.25 * smooth(r, rows * 0.62, rows)), 1.5 * (0.9 + R() * 0.22), { color, lum, lift: 0.13, droop: 0.05 });
    }
  }
  // A bib of long soft plumes where the neck comes out of the breast.
  for (let i = 0; i < 150; i++) { const k = i / 150, th = 0.62 * Math.sqrt(1 - k) + 0.03, ph = i * 2.39996, p = onBody(th, ph, 1.02 + 0.03 * k), nor = bodyNormal(p); if (p.y > 3.4) continue; o.feather(p, v(nor.x * 0.7, -1, 0), nor, 2.5 + R() * 0.7, 1.0 + R() * 0.2, { color: mixed(CREAM, WARM, 0.2 + R() * 0.6), lift: 0.10, droop: 0.06, lum: mixed(VIOLET, PINK, R()).multiplyScalar(0.12) }); }
  // Loose down under the belly and long coverts where the tail begins.
  for (let i = 0; i < 90; i++) { const ph = -Math.PI / 2 + (R() - 0.5) * 1.7, p = onBody(1.0 + R() * 1.0, ph, 0.98), nor = bodyNormal(p); o.feather(p, v((R() - 0.5) * 0.6, -1, -0.35), v(nor.x, -0.1, 0.9), 2.4 + R(), 1.0, { color: mixed(CREAM, WARM, R()), lift: 0.05, droop: 0.1, lum: C(0xff6fc0).multiplyScalar(0.06) }); }
  for (let i = 0; i < 46; i++) { const ph = R() * Math.PI * 2, p = onBody(2.55 + R() * 0.35, ph, 0.98), nor = bodyNormal(p); o.feather(p, v(nor.x * 0.6, nor.y * 0.6 - 0.25, -1), v(nor.x, nor.y, 0.1), 3.6 + R() * 1.6, 1.5, { color: mixed(CREAM, BLUE, R() * 0.6), lift: 0.05, droop: 0.12, lum: C(0x2ad4e8).multiplyScalar(0.16) }); }
  return o.build();
}

/** Where a wing hinges, along the top of his back. */
export const HINGE: V3 = [2.5, 4.15, 0];
/** A folded wing for side s: short coverts at the shoulder, then longer and longer quills reaching past the tail. */
export function wingGeometry(s: number) {
  const o = new Plumes(), R = rng(s > 0 ? 21 : 22), rows = 8;
  for (let r = rows - 1; r >= 0; r--) {
    const k = r / (rows - 1), ph = 0.98 - k * 1.42, n = Math.round(19 - k * 5);
    for (let q = n - 1; q >= 0; q--) {
      const u = q / (n - 1), th = 0.98 + 0.10 * Math.abs(k - 0.4) + u * (1.12 - 0.1 * k), p = onBody(th, ph + 0.05 * Math.sin(q * 2.1), 1.075 + 0.035 * (1 - k)), nor = bodyNormal(p), long = 1.9 + 2.9 * k * k * (0.35 + 0.65 * u) + u * 0.8;
      const d = v(0, -0.18 - 0.24 * k, -1), edge = r === rows - 1 || r === rows - 3, color = mixed(mixed(CREAM, BLUE, 0.35 + 0.35 * k), DEEP, edge ? 0.42 : (q % 3 === 0 ? 0.1 : 0)); p.x *= s; nor.x *= s;
      o.feather(p.sub(v(HINGE[0] * s, HINGE[1], 0)), d, nor, long, 1.25 + 0.25 * k + R() * 0.1, { color, lift: 0.055, droop: 0.03 + 0.05 * k, cup: 0.34, lum: mixed(MOON, CYAN, k).multiplyScalar(edge ? 0.55 : 0.2) });
    }
  }
  return o.build();
}

/** Two pale columns, ringed like old masonry. Only their upper part is ever seen here. */
export function legsGeometry(feet: [number, number][]) {
  const o = new Plumes();
  for (const [x, z] of feet) {
    const pts: THREE.Vector2[] = []; for (let i = 0; i <= 120; i++) { const y = -24 + i * 0.55, knee = Math.exp(-(((y - 22) / 2.2) ** 2)) * 0.55, ring = Math.pow(Math.abs(Math.sin(y * 1.15)), 14) * 0.16; pts.push(new THREE.Vector2(1.02 + knee + ring + 0.5 * smooth(y, 34, 41), y)); }
    const g = new THREE.LatheGeometry(pts, 20); g.deleteAttribute('uv'); g.translate(x, 0, z);
    o.solid(g, (_x, y, _z, c) => { const band = Math.abs(Math.sin(y * 1.15)); c.copy(CREAM).lerp(BLUE, 0.35 + 0.3 * noise(y * 0.6, x)); if (band > 0.93) c.copy(SLATE); if (Math.abs(y - 26.5) < 0.7) c.set(0xc98a9a); }, PAPER, C(0x2ad4e8).multiplyScalar(0.05));
    const R = rng(x * 7 | 0); for (let i = 0; i < 60; i++) { const a = R() * 6.283, p = v(x + Math.cos(a) * 1.5, 37 + R() * 4, z + Math.sin(a) * 1.5); o.feather(p, v(Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35), v(Math.cos(a), 0.2, Math.sin(a)), 2.6 + R(), 1.1, { color: mixed(CREAM, WARM, R()), lift: 0.08 }); }
  }
  return o.build();
}

/** The neck at rest stands straight up y; bones bend it. */
export const NECK = { bones: 16, seg: 1.05 };
export function neckGeometry() {
  const o = new Plumes(), R = rng(9), L = NECK.seg * (NECK.bones - 1), wide = (u: number) => 0.74 + 1.95 * Math.pow(1 - u, 2.5) + 0.22 * smooth(u, 0.88, 1), rows = 46;
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 40; i++) pts.push(new THREE.Vector2(wide(i / 40) * 0.93, (i / 40) * L)); const core = new THREE.LatheGeometry(pts, 18); core.deleteAttribute('uv'); o.solid(core, DEEP);
  for (let r = 0; r < rows; r++) {
    const u = 0.02 + (r / (rows - 1)) * 0.98, w = wide(u), n = Math.round(8 + w * 8), y = u * L;
    // Three faded bands, as on his legs.
    const ring = Math.min(Math.abs(u - 0.36), Math.abs(u - 0.60), Math.abs(u - 0.80)), band = ring < 0.024;
    for (let q = 0; q < n; q++) { const a = ((q + (r % 2) * 0.5) / n) * Math.PI * 2 + (R() - 0.5) * 0.1, nor = v(Math.cos(a), 0, Math.sin(a)), color = band ? mixed(SLATE, C(0xc98a9a), ring < 0.012 ? 0 : 0.75) : mixed(CREAM, BLUE, 0.12 + 0.3 * R());
      o.feather(v(nor.x * w, y, nor.z * w), v(0, -1, 0), nor, (1.2 + (1 - u) * 0.9) * (0.9 + R() * 0.25), 0.60 + (1 - u) * 0.65, { color, lift: 0.17, lum: band ? C(0xff6fc0).multiplyScalar(0.5) : mixed(CYAN, VIOLET, u).multiplyScalar(0.13 + (R() > 0.95 ? 0.6 : 0)) }); }
  }
  return o.build(NECK);
}

/** Head measures, in head space: a skull of radius about 1. */
export const HEAD = { size: 1.95, eye: [0.55, 0.06, 0.60] as V3, turn: 0.56, ball: 0.37, bill: [0, -0.20, 0.80] as V3, jaw: [0, -0.33, 0.72] as V3, tip: [0, -0.50, 1.40] as V3 };
export function headGeometry() {
  const o = new Plumes(), R = rng(31), S: V3 = [1.0, 0.93, 0.98], core = new THREE.SphereGeometry(1, 28, 20); core.scale(S[0] * 0.95, S[1] * 0.95, S[2] * 0.95); core.computeVertexNormals(); o.solid(core, mixed(CREAM, BLUE, 0.5));
  const n = 760;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y), p = v(Math.cos(a) * s * S[0], y * S[1], Math.sin(a) * s * S[2]), nor = v(p.x / S[0] ** 2, p.y / S[1] ** 2, p.z / S[2] ** 2).normalize();
    const ex = Math.abs(p.x) - 0.58, ey = p.y - 0.06, eye = p.z > 0 ? Math.hypot(ex / 0.36, ey / 0.40) : 9; if (eye < 0.86 || (p.z > 0.6 && Math.hypot(p.x / 0.26, (p.y + 0.27) / 0.2) < 1)) continue;
    // Feathers flow back from the bill and part round the eyes.
    const d = v(p.x * 0.9, p.y * 0.9 - 0.15, -1); if (p.z > 0.1 && eye < 2) { d.x += Math.sign(p.x) * ex * 1.4; d.y += ey * 1.4; }
    const mask = p.z > 0 ? smooth(1.75 - eye, 0, 0.7) : 0, cheek = p.z > 0 ? smooth(0.42 - Math.hypot(Math.abs(p.x) - 0.62, p.y + 0.38), 0, 0.3) : 0, crown = smooth(p.y, 0.45, 0.85);
    const color = mixed(mixed(mixed(CREAM, WARM, R() * 0.4), MAUVE, mask * 0.45), C(0xffa99a), cheek * 0.75); color.lerp(BLUE, crown * 0.45);
    o.feather(p.multiplyScalar(0.98), d, nor, (0.36 - 0.1 * mask) * (0.85 + R() * 0.35), 0.21, { color, lift: 0.3 - 0.12 * mask, lum: mixed(mixed(CYAN, VIOLET, crown), PINK, cheek).multiplyScalar(0.12 + 0.14 * mask + 0.35 * cheek) });
  }
  // Puffed cheeks, and the bags of somebody who has not slept for a very long time.
  for (const s of [1, -1]) {
    for (const [r, w] of [[0.415, 0.026], [0.48, 0.019]]) { const g = new THREE.TorusGeometry(r, w, 6, 22, 1.9); g.rotateZ(Math.PI + 0.62); g.deleteAttribute('uv'); o.solid(at(g, s * HEAD.eye[0], HEAD.eye[1] - 0.02, HEAD.eye[2] + 0.13 - (r - 0.41) * 1.2, 1, 1, 1, 0.12, s * (HEAD.turn + 0.06)), PLUM, INKED); }
    for (let i = 0; i < 26; i++) { const a = R() * 6.283, l = Math.sqrt(R()) * 0.26, p = v(s * (0.62 + Math.cos(a) * l * 0.8), -0.42 + Math.sin(a) * l * 0.8, 0.62 - l * 0.5); o.feather(p, v(s * 0.75, -0.5, -0.4), v(s * 0.6, -0.15, 0.8), 0.36 + R() * 0.12, 0.2, { color: mixed(CREAM, C(0xffb3a0), 0.35), lift: 0.28, lum: C(0xff6fc0).multiplyScalar(0.12) }); }
  }
  // An old man's beard.
  for (let i = 0; i < 20; i++) { const x = (R() - 0.5) * 0.44; o.feather(v(x, -0.72 - R() * 0.12, 0.52 + R() * 0.12), v(x * 0.7, -1, 0.22), v(x * 0.5, 0.25, 1), 0.5 + R() * 0.32, 0.17, { color: mixed(CREAM, BLUE, R() * 0.35), lift: 0.05, droop: 0.05, bend: (R() - 0.5) * 0.3, lum: C(0x6f9cff).multiplyScalar(0.3) }); }
  // Collar where the neck joins.
  for (let i = 0; i < 80; i++) { const a = R() * 6.283, p = v(Math.cos(a) * 0.62, -0.28 + Math.sin(a) * 0.55, -0.66 - R() * 0.2); o.feather(p, v(Math.cos(a) * 0.5, Math.sin(a) * 0.5 - 0.1, -1), v(Math.cos(a), Math.sin(a), 0.2), 0.62, 0.32, { color: mixed(CREAM, BLUE, R() * 0.4), lift: 0.16, lum: C(0x7a55ff).multiplyScalar(0.12) }); }
  return o.build();
}
/** One brow: long plumes sweeping out past the face and hanging down, rooted at the origin. */
export function browGeometry(s: number) {
  const o = new Plumes();
  for (let i = 0; i < 9; i++) { const u = i / 8; o.feather(v(s * (-0.26 + 0.44 * u), 0.03 * Math.sin(u * 3.1), -0.08 * u), v(s * 1, 0.42 - 0.2 * u, 0.05 - 0.25 * u), v(-s * 0.1, 0.35, 1), 0.52 + 0.78 * u * u + (i === 7 ? 0.24 : 0), 0.17, { color: mixed(CREAM, BLUE, 0.05 + 0.1 * (i % 2)), lift: 0.05, droop: 0.12 + 0.62 * u * u, cup: 0.4, lum: C(0x9fd0ff).multiplyScalar(0.42) }); }
  return o.build();
}
/** Bed-head: a few limp plumes flopped to one side, rooted on the crown. */
export function crestGeometry() {
  const o = new Plumes(), R = rng(3);
  for (let i = 0; i < 11; i++) { const u = i / 10, a = -0.5 + u * 1.5; o.feather(v((u - 0.5) * 0.36, 0.02 * (i % 2), 0.12 - 0.32 * u), v(0.62 + a * 0.35, 1.15 - 0.3 * u, -0.25 + 0.35 * Math.sin(i * 2.4)), v(-0.6, 0.5, 0.75), 0.8 + 0.55 * Math.sin(u * 3.1) + R() * 0.15, 0.2, { color: mixed(CREAM, i % 3 ? BLUE : C(0xc98a9a), 0.3), lift: -0.12, droop: 0.68, cup: 0.4, lum: mixed(CYAN, PINK, u).multiplyScalar(0.45) }); }
  return o.build();
}
const horn = (_x: number, y: number, z: number, c: THREE.Color) => { c.copy(SLATE).lerp(C(0xd9cbe0), smooth(z, 0.25, 0.6) * 0.6); c.multiplyScalar(0.88 + 0.12 * Math.sin(z * 26 + y * 6)); };
/** Upper bill, hinged at its root. Short, thick and turned down at the end. */
export function billGeometry() {
  const o = new Plumes(), pts: V3[] = [[0, 0.02, -0.14], [0, 0.055, 0.12], [0, 0.0, 0.36], [0, -0.13, 0.53], [0, -0.28, 0.58]];
  o.solid(loft(pts, u => [(0.36 - 0.15 * u) * Math.sqrt(1 - Math.pow(u, 5)) + 0.004, (0.205 - 0.07 * u) * Math.sqrt(1 - Math.pow(u, 5)) + 0.004], 30, 20), horn, INKED, C(0x6f9cff).multiplyScalar(0.10));
  for (const s of [1, -1]) o.solid(at(new THREE.SphereGeometry(1, 8, 6), s * 0.15, 0.175, 0.2, 0.024, 0.03, 0.055, 0.2), C(0x2a2f5c), INKED); return o.build();
}
/** Lower bill with the tongue lying in it, hinged at its root. */
export function jawGeometry() {
  const o = new Plumes(); o.solid(loft([[0, -0.01, -0.08], [0, -0.06, 0.14], [0, -0.10, 0.32], [0, -0.17, 0.44]], u => [(0.325 - 0.13 * u) * Math.sqrt(1 - Math.pow(u, 4)) + 0.004, 0.09 * Math.sqrt(1 - Math.pow(u, 4)) + 0.004], 20, 16), horn, INKED, C(0x6f9cff).multiplyScalar(0.10));
  o.solid(loft([[0, 0.05, -0.02], [0, 0.10, 0.12], [0, 0.10, 0.27], [0, 0.17, 0.37]], u => [0.19 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.35 + u * 0.65)), 0.6) + 0.005, 0.045], 12, 12), C(0xf08aa0), INKED, C(0xff6fa0).multiplyScalar(0.30)); return o.build();
}
/** Half a shell over an eyeball of radius 1, with its creases and a dark lash line. Its front edge starts level and swings about x. */
export function lidGeometry(upper: boolean, s: number) {
  const o = new Plumes(), y = upper ? 1 : -1, R = upper ? 1.09 : 1.07, shell = new THREE.SphereGeometry(R, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2 + 0.03); if (!upper) shell.rotateX(Math.PI); shell.deleteAttribute('uv');
  o.solid(shell, (_x, yy, _z, c) => { const h = yy * y / R; c.copy(MAUVE).lerp(PLUM, 0.75 * Math.max(0, 1 - Math.abs(h - 0.34) / 0.035) + 0.55 * Math.max(0, 1 - Math.abs(h - 0.55) / 0.03)).lerp(C(0xd8c6dc), smooth(h, 0.5, 0.95) * 0.7); }, INKED, C(0x7a6cff).multiplyScalar(0.05));
  const lash = new THREE.TorusGeometry(R + 0.01, upper ? 0.06 : 0.035, 7, 40); lash.rotateX(Math.PI / 2); lash.deleteAttribute('uv'); o.solid(lash, C(0x353060), INKED);
  if (upper) for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.27; o.feather(v(Math.cos(a) * R * s, 0, Math.sin(a) * R), v(Math.cos(a) * s * 1.0, -0.35, Math.sin(a) * 0.8), v(0, 1, 0.3), 0.42 - 0.03 * i, 0.12, { color: C(0x353060), lift: 0.35, lum: C(0x6f9cff).multiplyScalar(0.2) }); }
  return o.build();
}
/** One of his chicks, fast asleep: a ball of slate down with a pale face, its short bill turned down like his. About 1 tall. */
export function chickGeometry() {
  const o = new Plumes(), R = rng(8), slate = C(0x5367c2), lilac = C(0x8b70d4), face = C(0xf6e6ee), tip = C(0xe3e6ff), c = new THREE.Color(), cy = 0.42;
  const tone = (x: number, y: number, z: number) => c.copy(slate).lerp(lilac, smooth(y - cy, -0.05, 0.4)).lerp(face, smooth(z, 0.18, 0.36) * smooth(0.36 - Math.hypot(x * 0.85, y - cy - 0.05), 0, 0.12)).clone();
  const core = new THREE.SphereGeometry(0.42, 20, 14); core.translate(0, cy, 0); core.deleteAttribute('uv'); o.solid(core, (x, y, z, out) => out.copy(tone(x, y, z)), INKED, C(0x8f9ae4).multiplyScalar(0.05));
  for (let i = 0; i < 250; i++) { const y = 1 - (2 * (i + 0.5)) / 250, a = i * 2.39996 + R() * 0.3, s = Math.sqrt(1 - y * y), p = v(Math.cos(a) * s * 0.42, cy + y * 0.4, Math.sin(a) * s * 0.42); if (p.y < 0.05 || (p.z > 0.27 && Math.abs(p.y - cy - 0.04) < 0.17 && Math.abs(p.x) < 0.29)) continue; o.feather(p, v(p.x * 0.8 + (R() - 0.5) * 0.2, -0.5, p.z * 0.5 - 0.1), v(Math.cos(a) * s, y, Math.sin(a) * s), 0.17 + R() * 0.08, 0.075, { color: mixed(tone(p.x, p.y, p.z), tip, 0.15), lift: 0.34, cup: 0.5, lum: tip.clone().multiplyScalar(0.10) }); }
  o.solid(loft([[0, 0.43, 0.38], [0, 0.42, 0.50], [0, 0.36, 0.56]], u => [0.085 * Math.sqrt(1 - u * u * 0.96), 0.055 * Math.sqrt(1 - u * u * 0.96)], 10, 10), C(0x4a4596), INKED, C(0x6a5cb4).multiplyScalar(0.2));
  for (const s of [1, -1]) { for (const [r, w, y] of [[0.082, 0.017, 0.50], [0.11, 0.009, 0.485]]) { const g = new THREE.TorusGeometry(r, w, 6, 14, Math.PI * 0.86); g.rotateZ(Math.PI * 1.07); g.deleteAttribute('uv'); o.solid(at(g, s * 0.185, y, 0.395, 1, 0.8, 1, 0.05, s * 0.42), w > 0.01 ? C(0x2a2450) : C(0x7a6bb8), INKED); } for (let k = 0; k < 3; k++) o.feather(v(s * 0.38, 0.48 - 0.06 * k, 0.05 - 0.07 * k), v(s * 0.15, -1, -0.5), v(s, 0.1, 0.1), 0.34 - 0.03 * k, 0.17, { color: C(0x7f8dda), lift: 0.1, lum: C(0x8f9ae4).multiplyScalar(0.3) }); }
  for (let i = 0; i < 4; i++) o.feather(v((i - 1.5) * 0.03, cy + 0.38, 0), v((i - 1.5) * 0.35, 1, -0.1), v(0, 0.2, 1), 0.27, 0.08, { color: mixed(lilac, tip, 0.5), lift: 0, droop: 0.4, lum: C(0x9fd0ff).multiplyScalar(0.4) });
  return o.build();
}
