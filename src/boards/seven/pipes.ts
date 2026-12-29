/** The pipes between the islands: he goes in at one mouth, a lump runs along the brass, and he comes out at the other. And the great organ, that all of them lead to somehow. */
import * as THREE from 'three';
import { along, roadLines, type Line } from '../../board/road';
import { C, Kit, LAKE, ORGAN, SLOT, SPACE, V, ball, box, clamp, fbm, mat, rod, st, turn, type ColFn } from './kit';
import { SEVEN } from './web';

export const LINES = roadLines(SPACE), R = 0.19, UP = 0.17;
const COPPER = [0xc8693c, 0xf0a468], BRASS = [0xc88a34, 0xf6ca70], GREEN = 0x5fb8a0;
/** Metal that has stood in the rain: green runs down from every joint. */
export const metal = ([a, c]: number[], seed = 0, green = 0.55): ColFn => (x, y, z, o) => { o.set(a).lerp(C(c), clamp(fbm(x * 3 + seed, z * 3 + y * 2) * 1.5 - 0.2, 0, 1)); const g = fbm(x * 2.1 + seed + 9, y * 2.4 + z * 2.1); if (g > green) o.lerp(C(GREEN), clamp((g - green) * 6, 0, 0.9)); };
/** Where a mouth stands on this road: so far from the stop. */
export const MOUTH = 0.62;
const P = V(0, 0, 0), H = V(0, 0, 0);
export const spot = (l: Line, s: number) => { along(l, s, P, H); return { p: V(P.x, P.y + UP, P.z), h: H.clone() }; };
export function buildPipes(t: Kit) {
  SEVEN.roads.forEach((r, i) => {
    if (!r.bare) return; const l = LINES[i], paint = metal(i % 2 ? COPPER : BRASS, i * 3.1), shine = metal(i % 2 ? BRASS : COPPER, i * 1.7, 0.8); t.free(); t.slot = st(r.a); t.glowSlot = SLOT.road + i;
    const n = Math.ceil((l.len - 2 * MOUTH) / 0.14), pts = Array.from({ length: n + 1 }, (_, k) => spot(l, MOUTH + (k / n) * (l.len - 2 * MOUTH)).p); t.lit(-1, () => t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, R, 14), paint));
    const ring = (s: number, rad: number, half: number, c: ColFn = shine) => { const { p, h } = spot(l, s); t.lit(-1, () => t.add(new THREE.CylinderGeometry(rad, rad, half * 2, 16).rotateZ(Math.PI / 2), c, mat(p.x, p.y, p.z, Math.atan2(-h.z, h.x)))); };
    // a bell at each end, open towards the stop
    for (const e of [0, 1]) { const s = e ? l.len - MOUTH : MOUTH, { p, h } = spot(l, s), ry = Math.atan2(-h.z, h.x) + (e ? Math.PI : 0); t.lit(-1, () => t.add(new THREE.LatheGeometry([[R, 0.28], [R + 0.015, 0.14], [R + 0.06, 0.05], [R + 0.1, 0], [R + 0.105, -0.03], [R + 0.07, -0.035], [R * 0.9, 0.05]].map(q => new THREE.Vector2(q[0], q[1])), 20).rotateZ(-Math.PI / 2), shine, mat(p.x, p.y, p.z, ry))); t.add(new THREE.CircleGeometry(R * 0.95, 18).rotateY(-Math.PI / 2), 0x2a1430, mat(p.x + Math.cos(ry) * 0.05, p.y, p.z - Math.sin(ry) * 0.05, ry)); box(t, 0x8a4a3c, 0.12, 0.2, 0.34, p.x + Math.cos(ry) * 0.14, p.y - 0.24, p.z - Math.sin(ry) * 0.14, ry); }
    // a collar and a small window at every square, and a leg down to the sea where there is no land under it
    const m = r.via.length + 1; for (let k = 1; k < m; k++) { const s = (k / m) * l.len; if (s < MOUTH + 0.3 || s > l.len - MOUTH - 0.3) continue; ring(s - 0.21, R + 0.035, 0.035); ring(s + 0.21, R + 0.035, 0.035); const { p } = spot(l, s); t.lit(-1, () => t.add(new THREE.TorusGeometry(0.095, 0.022, 7, 16).rotateX(-0.95), shine, mat(p.x, p.y + R * 0.82, p.z + R * 0.58))); t.lit(0.75, () => t.add(new THREE.SphereGeometry(0.088, 12, 6).scale(1, 1, 0.45).rotateX(-0.95), 0xffc468, mat(p.x, p.y + R * 0.80, p.z + R * 0.56))); if (k % 2) { rod(t, 0x6a3a44, V(p.x, LAKE - 0.1, p.z), V(p.x, p.y - R * 0.7, p.z), 0.07, 8); t.add(new THREE.CylinderGeometry(0.13, 0.16, 0.12, 10), 0x8a7a90, mat(p.x, LAKE + 0.02, p.z)); } }
  });
}
/** The wheel on the long pipe, round its own middle, lying a little towards us. */
export function wheel(t: Kit) { t.add(new THREE.TorusGeometry(0.34, 0.045, 8, 28).rotateX(Math.PI / 2), 0xd8402e, mat(0, 0, 0)); for (let i = 0; i < 3; i++) t.add(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 7).rotateZ(Math.PI / 2), 0xd8402e, mat(0, 0, 0, i * 1.047)); t.lit(-1, () => ball(t, 0xf6ca70, 0.08, 0, 0.02, 0, 0.8, 2)); for (let i = 0; i < 6; i++) ball(t, 0xf4675a, 0.055, Math.cos(i * 1.047) * 0.34, 0, Math.sin(i * 1.047) * 0.34, 1, 1); }
/** Heights of the great organ's pipes, from its middle outwards. */
export const RANKS_AT = [[-0.98, 1.05], [-0.7, 1.35], [-0.42, 1.68], [-0.14, 2.05], [0.14, 2.05], [0.42, 1.68], [0.7, 1.35], [0.98, 1.05]] as const;
export function buildOrgan(t: Kit) {
  const wood: ColFn = (x, y, z, o) => { o.set(0x5e2a3a).lerp(C(0xa85a4a), clamp(fbm(x * 3 + 2, y * 9 + z * 6) * 1.3 - 0.1, 0, 1)); }; t.slot = st('K'); t.glowSlot = SLOT.rank; t.at(ORGAN[0], ORGAN[1], 1);
  box(t, wood, 2.5, 0.5, 0.72, 0, 0.25, 0); box(t, 0xd9a050, 2.6, 0.06, 0.8, 0, 0.52, 0); for (const e of [-1, 1]) { box(t, wood, 0.16, 1.15, 0.5, e * 1.2, 0.8, -0.05); ball(t, 0xd9a050, 0.1, e * 1.2, 1.46, -0.05, 1, 2); }
  // the desk: two rows of keys, a stool and an empty page
  box(t, 0x7a3a44, 0.95, 0.10, 0.34, 0, 0.40, 0.48); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { box(t, 0xfff2dc, 0.062, 0.03, 0.15, -0.38 + i * 0.069, 0.47 + j * 0.05, 0.56 - j * 0.12); if (i % 7 !== 2 && i % 7 !== 6) box(t, 0x2a1830, 0.034, 0.03, 0.08, -0.345 + i * 0.069, 0.49 + j * 0.05, 0.52 - j * 0.12); } box(t, 0xfff6e4, 0.36, 0.26, 0.015, 0, 0.72, 0.37, 0, -0.25); for (let j = 0; j < 4; j++) box(t, 0x7a5a78, 0.3, 0.007, 0.01, 0, 0.64 + j * 0.05, 0.4 - j * 0.013, 0, -0.25); t.add(new THREE.CylinderGeometry(0.15, 0.13, 0.07, 14), 0xc23a4a, mat(0, 0.27, 0.86)); rod(t, 0xd9a050, V(0, 0, 0.86), V(0, 0.25, 0.86), 0.03, 6);
  for (const e of [-1, 1]) for (let j = 0; j < 3; j++) t.lit(-1, () => ball(t, 0xf6ca70, 0.035, e * (0.62 + j * 0.13), 0.40, 0.375, 1, 1));
  RANKS_AT.forEach(([x, h], i) => { const r = 0.128, y = 0.55; t.glowSlot = SLOT.rank + i; t.lit(-1, () => { turn(t, metal(i % 2 ? COPPER : BRASS, i * 2.3, 0.62), [[0.05, 0], [r, 0.22], [r, h], [r + 0.018, h + 0.01], [r + 0.018, h + 0.05], [r * 0.8, h + 0.05], [r * 0.8, h - 0.1]], x, y, 0, 18); }); t.add(new THREE.SphereGeometry(r * 0.72, 12, 8).scale(1, 0.62, 0.4), 0x3a1a34, mat(x, y + 0.31, r * 0.86)); t.lit(2.2, () => t.add(new THREE.SphereGeometry(r * 0.6, 12, 8).scale(1, 0.55, 0.4), 0xffb850, mat(x, y + 0.31, r * 0.95))); t.lit(1.6, () => t.add(new THREE.CircleGeometry(r * 0.8, 16).rotateX(-Math.PI / 2), 0xffc468, mat(x, y + h - 0.02, 0))); });
}
