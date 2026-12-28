/** What the moths carried up here: lanterns, books, silk, down; and the far-off towers. */
import * as THREE from 'three';
import { level } from '../level';
import { noise, rng } from '../art';
import { C, V, clamp, h1, leafBall, lerp } from '../scenery-kit';
import { BRASS, COPPER, IRON, SILK, TAU, WOOD, X, Y, at, box, brass, chain, cyl, gear, lathe, rope, stoneTone, type Soup } from './nest-kit';
import { floorAt, floors, pathY, type Kit } from './nest-build';
import type { Silk } from './nest-sky';

const GLOW = [0xffa53d, 0xff8a4a, 0xffc25a, 0xf2705a, 0xffb060];
/** A stolen lantern. kinds: 0 six-sided brass, 1 paper globe, 2 glass jar, 3 tall paper. (x, y) is its middle. */
export function lamp(b: Kit, x: number, y: number, z: number, s: number, kind: number, hang = 0, tint = GLOW[Math.floor(h1(x * 3.7 + z) * 5)]) {
  const m = b.near.at(x), sw = hang > 0 ? 0.03 + hang * 0.012 : 0, c = C(tint), hot = C(0xffd98a), put = { sway: sw }, metal = { sway: sw, k: -0.9 }, lit = { sway: sw, k: 1.25 };
  if (kind === 0) { m.add(cyl(0.2 * s, 0.17 * s, 0.4 * s, 6), (_x, Y, _z, o) => o.copy(c).lerp(hot, clamp(1 - Math.abs(Y - y + 0.04) / (0.2 * s), 0, 1)), at(x, y, z), lit);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; m.add(cyl(0.02 * s, 0.02 * s, 0.44 * s, 3), BRASS[0], at(x + Math.sin(a) * 0.2 * s, y, z + Math.cos(a) * 0.2 * s), metal); }
    m.add(cyl(0.05 * s, 0.27 * s, 0.16 * s, 6), BRASS[1], at(x, y + 0.28 * s, z), metal); m.add(cyl(0.2 * s, 0.24 * s, 0.07 * s, 6), BRASS[1], at(x, y - 0.23 * s, z), metal); m.add(new THREE.TorusGeometry(0.06 * s, 0.014 * s, 3, 8), BRASS[2], at(x, y + 0.42 * s, z), metal); }
  else if (kind === 2) { m.add(lathe([[0.001, -0.2], [0.15, -0.19], [0.17, -0.1], [0.17, 0.08], [0.1, 0.17]].map(([p, q]) => [p * s, q * s] as [number, number]), 12), (_x, Y, _z, o) => o.copy(c).lerp(hot, clamp(0.9 - Math.abs(Y - y + 0.08 * s) / (0.16 * s), 0, 1)).multiplyScalar(0.9), at(x, y, z), lit); m.add(cyl(0.11 * s, 0.11 * s, 0.07 * s, 10), COPPER[0], at(x, y + 0.2 * s, z), metal); m.add(new THREE.TorusGeometry(0.12 * s, 0.012 * s, 3, 8, Math.PI), IRON, at(x, y + 0.2 * s, z), put); }
  else { const tall = kind === 3, g = new THREE.SphereGeometry(0.24 * s, 11, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X0 = p.getX(i), Y0 = p.getY(i), Z0 = p.getZ(i), rib = 1 - 0.05 * Math.abs(Math.sin((Y0 / (0.24 * s)) * 7)); p.setXYZ(i, X0 * rib * (tall ? 0.72 : 1.08), Y0 * (tall ? 1.35 : 0.9), Z0 * rib * (tall ? 0.72 : 1.08)); } g.computeVertexNormals();
    m.add(g, (_x, Y, _z, o) => o.copy(c).lerp(hot, clamp(0.75 - Math.abs(Y - y + 0.05) / (0.26 * s), 0, 1)), at(x, y, z), lit); const h = tall ? 0.32 : 0.21; m.add(cyl(0.08 * s, 0.1 * s, 0.05 * s, 8), WOOD[2], at(x, y + h * s, z), put); m.add(cyl(0.09 * s, 0.07 * s, 0.05 * s, 8), WOOD[2], at(x, y - h * s, z), put); m.add(cyl(0.012, 0.004, 0.22 * s, 4), COPPER[1], at(x, y - (h + 0.13) * s, z), put); }
  if (hang > 0) { const g = new THREE.CylinderGeometry(0.012, 0.012, hang, 3, 1, true), y0 = y + 0.3 * s; g.translate(x, y0 + hang / 2, z); const P = g.toNonIndexed(), pp = P.attributes.position, nn = P.attributes.normal, q = SILK; for (let i = 0; i < pp.count; i++) m.vert(pp.getX(i), pp.getY(i), pp.getZ(i), nn.getX(i), nn.getY(i), nn.getZ(i), q.r * 0.6, q.g * 0.6, q.b * 0.6, 0, sw * clamp(1 - (pp.getY(i) - y0) / hang, 0, 1)); }
  b.glows.add(x, y, z + 0.16, 1.5 * s, tint, 0.3);
}

const COVERS = [0xb23c58, 0x4a4a94, 0x2a7f80, 0xc4853a, 0x7b3f78, 0xd0604a, 0x3f6a5a].map(C), PAGE = C(0xefdcc0);
function book(m: Soup, M: THREE.Matrix4, w: number, h: number, d: number, id: number) { const c = COVERS[Math.floor(h1(id) * 7)]; m.add(box(w, h, d), c, M.clone()); m.add(box(w * 0.94, h * 0.7, d * 0.06), PAGE, M.clone().multiply(at(0, 0, d * 0.48))); m.add(box(w * 0.08, h * 1.04, d * 1.01), 0xe0b050, M.clone().multiply(at(-w * 0.34, 0, 0))); }
export function stack(b: Kit, x: number, y: number, z: number, n: number, s: number, seed: number) { let yy = y; for (let i = 0; i < n; i++) { const h = (0.09 + h1(seed + i) * 0.08) * s, k = 1 - i * 0.03; book(b.near.at(x), at(x + (h1(seed + i * 3) - 0.5) * 0.08 * s, yy + h / 2, z, 1, 0, (h1(seed * 2 + i) - 0.5) * 0.9), 0.62 * s * k, h, 0.44 * s * k, seed * 7 + i); yy += h; } return yy; }
function openBook(b: Kit, x: number, y: number, z: number, s: number, ry: number) { const m = b.near.at(x), M = at(x, y, z, 1, 0, ry); for (const k of [-1, 1]) { const g = new THREE.PlaneGeometry(0.34 * s, 0.46 * s, 6, 1), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.17 * s) / (0.34 * s), v = k > 0 ? u : 1 - u; p.setY(i, 0.03 + 0.1 * s * Math.sin(Math.min(1, v * 1.4) * 2.2) * (1 - v * 0.5)); } g.translate(k * 0.17 * s, 0, 0); g.computeVertexNormals(); m.add(g, PAGE, M.clone()); } m.add(box(0.72 * s, 0.03, 0.5 * s), COVERS[Math.floor(h1(x) * 7)], M.clone().multiply(at(0, 0.015, 0))); }
function bookcase(b: Kit, x: number, y: number, z: number, w: number, h: number, tilt: number, seed: number) {
  const m = b.near.at(x), M = at(x, y, z, 1, 0, 0, tilt), W = WOOD[Math.floor(h1(seed) * 4)], A = (g: THREE.BufferGeometry, c: THREE.Color | number, X0: number, Y0: number, Z0: number, rz = 0) => m.add(g, c, M.clone().multiply(at(X0, Y0, Z0, 1, 0, 0, rz))), n = Math.round(h / 0.68), sh = h / n;
  A(box(w, h, 0.06), 0x3a2638, 0, h / 2, -0.24); for (const k of [-1, 1]) A(box(0.1, h + 0.1, 0.56), W, (k * w) / 2, h / 2, 0); for (let i = 0; i <= n; i++) A(box(w + 0.06, 0.08, 0.58), W, 0, i * sh + 0.02, 0); A(box(w + 0.3, 0.14, 0.7), WOOD[0], 0, h + 0.1, 0);
  for (let i = 0; i < n; i++) { let u = -w / 2 + 0.1; const y0 = i * sh + 0.06; while (u < w / 2 - 0.16) { const r = h1(seed * 5 + i * 17 + u * 9), t = 0.07 + r * 0.08, bh = sh * (0.55 + h1(r * 99) * 0.3), lean = r > 0.9 ? 0.2 : 0; if (h1(r * 55) < 0.14) { u += 0.22; continue; } A(box(t, bh, 0.36), COVERS[Math.floor(h1(r * 77) * 7)], u + t / 2 + lean * 0.3, y0 + bh / 2, 0.05, -lean); if (r > 0.4) A(box(t + 0.006, 0.03, 0.365), 0xe0b050, u + t / 2 + lean * 0.3, y0 + bh * 0.75, 0.05, -lean); u += t + 0.012 + lean * 0.5; } }
}
function longcase(b: Kit, x: number, y: number, z: number, s: number, tilt: number) {
  const m = b.near.at(x), M = at(x, y, z, s, 0, 0.12, tilt), A = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation, X0: number, Y0: number, Z0: number, k = 0, rx = 0, rz = 0) => m.add(g, c, M.clone().multiply(at(X0, Y0, Z0, 1, rx, 0, rz)), { k });
  A(box(0.86, 0.6, 0.6), WOOD[0], 0, 0.3, 0); A(box(0.62, 1.5, 0.46), WOOD[1], 0, 1.35, 0); A(box(0.34, 1.05, 0.02), 0x1c1430, 0, 1.35, 0.235); A(box(0.9, 0.84, 0.6), WOOD[0], 0, 2.5, 0); A(box(1.04, 0.09, 0.7), WOOD[3], 0, 2.12, 0); A(box(1.04, 0.09, 0.7), WOOD[3], 0, 2.93, 0); A(box(0.98, 0.08, 0.66), WOOD[3], 0, 0.62, 0);
  A(cyl(0.5, 0.5, 0.56, 18), WOOD[1], 0, 2.94, 0, 0, Math.PI / 2); A(new THREE.SphereGeometry(0.1, 10, 8), BRASS[2], 0, 3.53, 0, -1); A(cyl(0.31, 0.31, 0.03, 24), 0xffcf80, 0, 2.52, 0.3, 0.85, Math.PI / 2); A(new THREE.TorusGeometry(0.33, 0.035, 6, 26), BRASS[1], 0, 2.52, 0.31, -1); A(box(0.03, 0.24, 0.02), 0x2a1c30, 0.04, 2.61, 0.33, 0, 0, -0.35); A(box(0.035, 0.17, 0.02), 0x2a1c30, -0.06, 2.5, 0.33, 0, 0, 1.1); A(cyl(0.012, 0.012, 0.7, 4), BRASS[1], 0, 1.5, 0.26, -1); A(cyl(0.12, 0.12, 0.03, 16), BRASS[2], 0.03, 1.12, 0.27, -1, Math.PI / 2);
}
function spring(b: Kit, x: number, y: number, z: number, s: number, rz: number) { const P: THREE.Vector3[] = []; for (let i = 0; i <= 44; i++) { const a = i * 0.72; P.push(V(Math.cos(a) * 0.16 * s, i * 0.018 * s, Math.sin(a) * 0.16 * s)); } b.near.at(x).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, 0.022 * s, 3), BRASS[1], at(x, y, z, 1, 0, 0, rz), { k: -0.9 }); }
function candle(b: Kit, x: number, y: number, z: number, h: number) { const m = b.near.at(x); m.add(lathe([[0.075, 0], [0.07, h * 0.7], [0.055, h], [0.001, h - 0.02]], 9), 0xf0dcc0, at(x, y, z)); m.add(cyl(0.1, 0.12, 0.03, 9), 0xe4cdb0, at(x, y + 0.015, z)); m.add(new THREE.SphereGeometry(0.035, 6, 6), 0xffc060, at(x, y + h + 0.06, z, [1, 1.9, 1]), { k: 3 }); b.glows.add(x, y + h + 0.07, z + 0.05, 0.75, 0xffa040, 0.42); }
const DOWN = [0xd8a898, 0xb88f9c, 0xf0c8a8, 0xa88296, 0xe0b498].map(C);
/** A drift of moth-down. */
export function drift(b: Kit, x: number, y: number, z: number, w: number, h: number, seed: number) {
  const R = rng(seed * 31 + 7), n = Math.max(2, Math.round(w / 0.62)), cr = V(x, y - h * 0.6, z); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, r = (0.36 + 0.75 * h * Math.sqrt(1 - u * u * 0.9)) * (0.75 + R() * 0.45), c = V(x + u * w * 0.5, y + r * 0.22, z + (R() - 0.5) * 0.5);
    const core = new THREE.IcosahedronGeometry(r * 0.8, 1); core.scale(1, 0.72, 1); b.near.at(x).add(core, 0x8a6476, at(c.x, c.y, c.z)); leafBall(b.fluff.at(x), c, r, cr, Math.round(30 + 46 * r), 0.62, DOWN, R, 0.74, 1); } }
function cocoon(b: Kit, x: number, y: number, z: number, s: number, hang: number, lit: boolean) {
  const m = b.near.at(x), g = lathe([[0.001, -0.62], [0.13, -0.56], [0.25, -0.36], [0.3, -0.05], [0.26, 0.24], [0.15, 0.44], [0.05, 0.56], [0.02, 0.7]].map(([p, q]) => [p * s, q * s] as [number, number]), 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const Y0 = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.07 * Math.sin(Y0 / s * 30 + a * 2) + 0.05 * Math.sin(a * 5 - Y0 / s * 11); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  m.add(g, (px, py, pz, o) => { o.set(0xcdbfd2).lerp(C(lit ? 0xffa860 : 0x9a8cb0), 0.3 + 0.3 * noise(px * 5, py * 9, pz * 5)); }, at(x, y, z), { sway: 0.04, k: lit ? 0.5 : 0 }); m.add(cyl(0.012, 0.03, hang, 4).translate(0, hang / 2, 0), 0xb0a4c0, at(x, y + 0.66 * s, z), { sway: 0.02 }); if (lit) b.glows.add(x, y, z + 0.2, 1.5 * s, 0xff9a50, 0.3);
}

export function dress(b: Kit, silk: Silk) {
  const R = rng(2024), busy = [...level.blooms, ...level.posts, level.goal], clear = (x: number, y: number, r: number) => busy.every(p => Math.abs(p.x - x) > r || Math.abs(p.y - y) > 3), arena = level.boss!;
  // Furniture along the back of each floor.
  floors().forEach((s, i) => {
    const top = s.y + s.h, x0 = s.x + 0.8, x1 = Math.min(s.x + s.w - 0.8, arena.x0 - 1.5); if (s.x > 210 || x1 < x0) return;
    if (s.h < 2 && s.w < 3) { drift(b, s.x + s.w * 0.62, top, -1.95, 0.9, 0.35, i + 3); lamp(b, s.x + 0.45, top + 0.27, -1.6, 0.95, 0); candle(b, s.x + s.w - 0.4, top, 1.2, 0.18); return; }
    if (s.h < 2) { drift(b, s.x + 1.5, top, -1.7, 2.6, 0.7, i + 3); lamp(b, s.x + 0.7, top + 0.32, -1.3, 1.1, 0); lamp(b, s.x + s.w - 0.6, top + 0.26, -1.5, 0.9, 2); stack(b, s.x + s.w * 0.5, top, -1.35, 4, 0.9, i); candle(b, s.x + s.w * 0.72, top, 1.2, 0.22); return; }
    let x = x0 + R() * 0.8, last = -1; while (x < x1) {
      let k = Math.floor(R() * 7); if (k === last) k = (k + 1) % 7; last = k; const tall = clear(x, top, 1.5), seed = i * 40 + Math.floor(x * 7);
      if (k === 0 && tall) { const w = 1.3 + R() * 0.6; bookcase(b, x + w / 2, top, -3.05, w, 1.9 + R() * 1.0, (R() - 0.5) * 0.1, seed); lamp(b, x + w * 0.7, top + 3.3, -3, 0.9, 0, 3); stack(b, x + w + 0.3, top, -2.5, 3, 0.9, seed); x += w + 1.1; }
      else if (k === 1 && tall) { longcase(b, x + 0.5, top, -3.0, 0.88 + R() * 0.2, (R() - 0.5) * 0.12); x += 1.7; }
      else if (k === 2) { const w = 2 + R() * 1.4; drift(b, x + w / 2, top, -2.9, w, 0.7 + R() * 0.5, seed); lamp(b, x + w * 0.35, top + 0.62, -2.1, 1.2, 1); lamp(b, x + w * 0.7, top + 0.3, -1.9, 1, 0); x += w + 0.5; }
      else if (k === 3) { const h = stack(b, x + 0.4, top, -2.6, 7 + Math.floor(R() * 7), 1.15, seed); lamp(b, x + 0.4, h + 0.26, -2.6, 1, Math.floor(R() * 3)); stack(b, x + 1.05, top, -2.1, 4, 1, seed + 5); candle(b, x + 1.05, top + 0.5, -2.1, 0.2); x += 1.9; }
      else if (k === 4) { const r = 0.7 + R() * 0.55; gear(b.near.at(x), x + r, top + r * 0.96, -3.1, r, Math.round(r * 20), { x: x + r, y: top + r, w: 0, p: R() }, Math.floor(R() * 3), { spokes: 5 }, seed); spring(b, x + r * 2.1, top, -2.2, 1.3, 0.12); lamp(b, x + r, top + 0.28, -2.0, 1, 0); x += r * 2 + 0.9; }
      else if (k === 5) { const h = 0.7; b.near.at(x).add(box(1.1, h, 0.8), WOOD[1], at(x + 0.6, top + h / 2, -2.7, 1, 0, 0.15)); for (const e of [0.12, 0.6]) b.near.at(x).add(box(1.16, 0.09, 0.86), WOOD[3], at(x + 0.6, top + e, -2.7, 1, 0, 0.15)); for (let q = 0; q < 3; q++) lamp(b, x + 0.3 + q * 0.32, top + h + 0.24, -2.7 + (q % 2) * 0.2, 0.85, q); openBook(b, x + 1.55, top, -1.9, 1, 0.4); x += 2; }
      else { drift(b, x + 0.6, top, -3.0, 1.5, 0.5, seed); stack(b, x + 0.5, top, -1.9, 3, 1, seed); openBook(b, x + 1.3, top, -2, 1.05, -0.3); x += 2; }
    }
    // Small things in front, never higher than a knee.
    for (let q = 0; q < s.w * 0.42; q++) { const fx = lerp(x0, x1, R()), z = 1.05 + R() * 0.45, t = R(); if (!clear(fx, top, 0.5)) continue; if (t < 0.28) stack(b, fx, top, z, 1 + Math.floor(R() * 2), 0.6, q + i * 9); else if (t < 0.5) candle(b, fx, top, z, 0.1 + R() * 0.16); else if (t < 0.7) { const r = 0.16 + R() * 0.12; gear(b.near.at(fx), 0, 0, 0, r, 11, undefined, Math.floor(R() * 3), { spokes: 4, thick: 0.06 }, q); shift(b.near.at(fx), fx, top + 0.035, z); } else if (t < 0.84) openBook(b, fx, top, z, 0.62, R() - 0.5); else candle(b, fx, top, z, 0.12 + R() * 0.1); }
    // Under the edge: lanterns, silk and weights.
    for (let q = 0; q < s.w * 0.3; q++) { const ux = lerp(s.x + 0.6, Math.min(s.x + s.w, 209) - 0.6, (q + R()) / (s.w * 0.3)), t = R(); if (t < 0.55) lamp(b, ux, top - 1.5 - R() * 1.3, 2.35, 0.85 + R() * 0.3, Math.floor(R() * 4), 1); else if (t < 0.8) { const w = 1.2 + R() * 1.6; silk.sheet(V(ux - w / 2, top - 0.42, 2.12), V(ux + w / 2, top - 0.42, 2.12), 0.22, 1 + R() * 1.2, ux, 0.1); } }
  });
  // Lanterns the moths hung from every beam, in loose swarms.
  for (let x = -14; x < arena.x0 - 1; x += 1.25 + R() * 1.5) { const y = pathY(x) + 4.1 + R() * 3.4 + 1.4 * noise(x * 0.4, 2), z = -1.9 - R() * 4.6; lamp(b, x, y, z, 0.95 + R() * 0.65, Math.floor(R() * 4), 3 + R() * 4); if (R() < 0.13) cocoon(b, x + 0.7, y + 0.8, z - 0.6, 1.1 + R() * 0.7, 6, R() < 0.5); }
  for (let x = -16; x < arena.x0; x += 5.2 + R() * 3.5) { const y = pathY(x) + 6.6 + R() * 1.6, w = 3.4 + R() * 3, z = -3.6 - R() * 3; silk.sheet(V(x, y, z), V(x + w, y + (R() - 0.5) * 1.2, z - 0.4), 0.8 + R() * 0.7, 1.6 + R() * 2.2, x, 0.6); if (R() < 0.6) silk.sheet(V(x - 0.6, y + 0.7, z - 1.4), V(x + w * 0.6, y + 0.2, z - 1.2), 0.5, 2.6 + R() * 2.4, x + 9, 0.5); }
  // Silk lines from beam to beam, beaded with light.
  for (let x = -13; x < arena.x0 - 4; x += 6.5 + R() * 4) { const w = 4 + R() * 3, y = pathY(x + w / 2) + 5.6 + R(), z = -1.9 - R() * 1.6, P = [0, 0.25, 0.5, 0.75, 1].map(u => V(x + u * w, y - 1.1 * 4 * u * (1 - u) * 0.8, z)); rope(b.near.at(x), P, 0.016, 0xb8aac4, 0, 0.01, 18); for (let i = 1; i < 6; i++) { const u = i / 6, bx = x + u * w, by = y - 1.1 * 4 * u * (1 - u) * 0.8 - 0.14; b.near.at(x).add(new THREE.SphereGeometry(0.085, 8, 6), GLOW[i % 5], at(bx, by, z, [1, 1.3, 1]), { k: 1.9, sway: 0.01 }); b.glows.add(bx, by, z + 0.1, 0.6, GLOW[i % 5], 0.42); } }
  // The great nest: a rim of down and stolen light behind the arena.
  const y = arena.y; for (let i = 0; i < 9; i++) { const x = arena.x0 + 0.4 + i * 2.65, mid = Math.abs(x - 199) < 3.4; drift(b, x, y - 0.05, -6.3 - (i % 2) * 0.5, 3.1, mid ? 0.55 : 1.15 + (i % 3) * 0.25, 300 + i); if (!mid) { lamp(b, x - 0.6, y + 0.95 + (i % 3) * 0.2, -5.4, 1.35, i % 4); lamp(b, x + 0.5, y + 0.34, -4.9, 1.1, (i + 1) % 3); } stack(b, x + 1.1, y, -4.9, 3 + (i % 4), 1.05, 90 + i); }
  for (const [lx, ly] of [[190, 6.2], [192.2, 7.4], [194.6, 8.2], [203.2, 8.3], [205.6, 7.2], [207.6, 6.0], [188.6, 7.6], [209.4, 7.8]]) lamp(b, lx, y + ly, -4.2, 1.35, Math.floor(R() * 4), 3); bookcase(b, 187.7, y, -4.6, 1.6, 2.4, 0.05, 71); longcase(b, 210, y, -4.6, 1.05, -0.05);
  silk.sheet(V(186, y + 10.6, -3.4), V(192.5, y + 10.8, -3.4), 1.2, 3.6, 1.2, 0.6); silk.sheet(V(205.4, y + 10.8, -3.4), V(212.5, y + 10.6, -3.4), 1.2, 3.8, 4.1, 0.6); silk.sheet(V(191, y + 10.7, -6.8), V(198, y + 10.7, -6.8), 1.4, 1.8, 7.7, 0.5); silk.sheet(V(200.5, y + 10.7, -6.8), V(207.5, y + 10.7, -6.8), 1.4, 1.7, 2.9, 0.5);
}
/** Lays the last cog drawn at the origin down flat at (x, y, z). */
function shift(m: Soup, x: number, y: number, z: number) { for (let i = m.p.length - 3; i >= 0; i -= 3) { const a = m.p[i], b = m.p[i + 1], c = m.p[i + 2]; if (Math.abs(a) > 0.6 || Math.abs(b) > 0.6 || Math.abs(c) > 0.6) break; m.p[i] = x + a; m.p[i + 1] = y + c * 0.7; m.p[i + 2] = z - b; const nb = m.n[i + 1], nc = m.n[i + 2]; m.n[i + 1] = nc; m.n[i + 2] = -nb; } }

/** Other towers of the drowned city of clocks, small and lamplit in the haze. */
export function far(b: Kit) {
  const R = rng(909), list: [number, number, number, number][] = []; // x, top, z, half width
  for (let i = 0; i < 15; i++) list.push([-30 + i * 18 + R() * 9, -1 + R() * 15 + pathY(-30 + i * 18) * 0.55, -27 - R() * 20, 1.8 + R() * 1.4]);
  for (let i = 0; i < 14; i++) list.push([-60 + i * 25 + R() * 14, 6 + R() * 22, -62 - R() * 45, 3 + R() * 3.2]);
  for (const t of [[79, 13.5, -24, 2.6], [150, 24, -27, 2.8], [188, 19, -34, 2.8], [211.5, 24, -36, 3.2], [222, 15, -30, 3], [181, 11, -48, 3.6], [205, 9, -60, 4]] as [number, number, number, number][]) list.push(t);
  list.forEach(([x, top, z, w], i) => {
    if (z > -60 && Math.abs(x - 199) < 6) return; const m = b.far.at(x), lean = (R() - 0.5) * 0.07, base = -26, H = top - base, A = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation, X0: number, Y0: number, Z0: number, k = 0, rx = 0, ry = 0) => m.add(g, c, at(x, base, z, 1, 0, 0, lean).multiply(at(X0, Y0 - base, Z0, 1, rx, ry)), { k }), c0 = stoneTone(i * 3.7).clone().multiplyScalar(1.1);
    A(cyl(w * 1.02, w * 1.25, H, 8), c0, 0, base + H / 2, 0, 0, 0, Math.PI / 8); for (let k = 1; k < 5; k++) A(cyl(w * 1.16, w * 1.1, 0.35 * w * 0.5, 8), c0.clone().multiplyScalar(1.25), 0, top - k * w * 2.5, 0, 0, 0, Math.PI / 8);
    A(cyl(w * 1.3, w * 1.1, w * 0.34, 8), 0xb09098, 0, top + w * 0.1, 0, 0, 0, Math.PI / 8);
    const style = i % 4; if (style < 2) { A(new THREE.ConeGeometry(w * 1.3, w * (2.1 + style), 8), style ? 0x7a3f60 : 0x3f4a78, 0, top + w * (1.3 + style * 0.5), 0, 0, 0, Math.PI / 8); A(new THREE.SphereGeometry(w * 0.13, 8, 6), 0xffc060, 0, top + w * (2.42 + style), 0, 1.5); } else if (style === 2) { A(new THREE.SphereGeometry(w * 1.05, 16, 9, 0, TAU, 0, Math.PI / 2), 0x9a5a4a, 0, top + w * 0.2, 0); A(cyl(0.04 * w, 0.06 * w, w * 1.2, 5), 0xd0a050, 0, top + w * 1.7, 0); } else for (let q = 0; q < 6; q++) A(box(w * 0.42, w * (0.4 + R() * 1.1), w * 0.4), c0, Math.cos(q * 1.05) * w, top + w * 0.45, Math.sin(q * 1.05) * w);
    // A lit dial, and small warm windows.
    const dy = top - w * 1.15; A(cyl(w * 0.72, w * 0.72, 0.12, 28), 0xffbe72, 0, dy, w * 0.98, 0.85, Math.PI / 2); A(new THREE.TorusGeometry(w * 0.75, w * 0.07, 6, 30), 0xb08040, 0, dy, w * 1.06); for (let q = 0; q < 12; q++) A(box(w * 0.05, w * 0.14, 0.06), 0x4a2f40, Math.sin((q * TAU) / 12) * w * 0.58, dy + Math.cos((q * TAU) / 12) * w * 0.58, w * 1.06); const h = R() * 6; A(box(w * 0.07, w * 0.56, 0.06), 0x3a2438, Math.sin(h) * w * 0.2, dy + Math.cos(h) * w * 0.2, w * 1.08); 
    b.glows.add(x, dy, z + w + 0.6, w * 2.1, 0xffa050, 0.34, 0.7); for (let q = 0; q < 7; q++) { const wy = top - w * (2.6 + R() * 5), wx = (R() - 0.5) * w * 0.9; A(box(w * 0.13, w * 0.26, 0.1), 0xffb050, wx, wy, w * 1.06, 1.3); }
    if (i % 3 === 0) gear(b.farTurn.at(x), x + w * 1.5, top - w * 3.2, z + w * 0.4, w * 1.15, 24, { x: x + w * 1.5, y: top - w * 3.2, w: 0.12 * (i % 2 ? 1 : -1) }, i % 3 ? 0 : 1, { spokes: 6 }, i);
    // Bridges of rope and lamps to the next tower.
    if (i < 14 && i % 2 === 0) { const [nx, nt, nz] = list[i + 1], Ps = [0, 0.25, 0.5, 0.75, 1].map(u => V(lerp(x, nx, u), lerp(top - w, nt - 2, u) - 3.4 * 4 * u * (1 - u) * 0.6, lerp(z, nz, u))); rope(m, Ps, 0.06, 0x6a5070, 0, 0, 16); for (let q = 1; q < 8; q++) { const u = q / 8, p = new THREE.CatmullRomCurve3(Ps).getPoint(u); m.add(new THREE.SphereGeometry(0.17, 6, 5), 0xffb050, at(p.x, p.y - 0.25, p.z), { k: 1.6 }); b.glows.add(p.x, p.y - 0.25, p.z + 0.2, 1, 0xffa040, 0.4, 0.55); } }
  });
}
export { X, Y, chain, brass, floorAt };
