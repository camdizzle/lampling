/** Everything you can stand on or run into on The Still Flats, drawn from the level itself: ruins of salt brick by day, lit houses by night, their tops exactly where the simulation has them. */
import * as THREE from 'three';
import { rng } from '../art';
import { level, type Box, type Solid } from '../level';
import { HULLS, K, P, WALLS, clamp, h1, lerp, place, tint, type Carpenter, type P3 } from './flats-kit';
import { LOFT } from '../levels/flats';
import { loft } from './flats-loft';
import { belfry, cube, island, lastStone } from './flats-road';
import { at, chimney, door, float, halo, hull, lights, washing, window, type Half } from './flats-house';

/** Tall things come less far forward: they are seen from below, and would hide the hero's feet. */
const front = (top: number) => (top > 6 ? 0.52 : top > 3 ? 0.62 : 1);
/** The edge you walk on. By day a crust of salt with an inked underside; by night a pale cornice hung with lights. */
function edge(h: Half, c: Carpenter, x0: number, x1: number, top: number, zf: number, zb: number, seed: number, deep = 0.17) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.8)), w = (x1 - x0) / n;
  if (!h.whole) {
    for (let i = 0; i < n; i++) { const r = h1(i * 3.1 + seed); c.as(K.plain, seed + i).box(w - 0.025, deep, zf - zb + r * 0.05, tint(P.salt, r, 0.12), x0 + (i + 0.5) * w, top - deep / 2, (zf + zb) / 2 + r * 0.025, 0.035); }
    c.as(K.plain).box(x1 - x0 - 0.06, 0.075, zf - zb - 0.04, P.ink, (x0 + x1) / 2, top - deep - 0.03, (zf + zb) / 2);
    for (let i = 0; i < (x1 - x0) / 0.34; i++) { const r = h1(i * 5.7 + seed); if (r < 0.35) continue; const x = x0 + 0.12 + i * 0.34; if (x > x1 - 0.1) break; c.as(K.plain).turn([[0, -0.1 - r * 0.32], [0.022, -0.06 - r * 0.12], [0.05, 0]], P.salt, x, top - deep + 0.01, zf - 0.03, 5); }
  } else {
    c.as(K.wood, seed).box(x1 - x0, deep, zf - zb + 0.1, P.cream, (x0 + x1) / 2, top - deep / 2, (zf + zb) / 2 + 0.05, 0.03); c.as(K.wood, seed + 1).box(x1 - x0 - 0.08, 0.09, zf - zb, P.timberDark, (x0 + x1) / 2, top - deep - 0.045, (zf + zb) / 2 + 0.02);
    c.as(K.lamp, 0, 0.95).box(x1 - x0 - 0.03, 0.022, 0.02, P.cyan, (x0 + x1) / 2, top - 0.02, zf + 0.105);
    const m = Math.max(1, Math.round((x1 - x0) / 1.9)); for (let i = 0; i < m; i++) lights(h, c, [lerp(x0 + 0.05, x1 - 0.05, i / m), top - deep - 0.02, zf + 0.12], [lerp(x0 + 0.05, x1 - 0.05, (i + 1) / m), top - deep - 0.02, zf + 0.12], 0.14, 0.44, P.warm, 0.056);
  }
}
function ruin(h: Half, x0: number, x1: number, top: number, seed: number) {
  const R = rng(seed * 97 + 1), w = x1 - x0, xc = (x0 + x1) / 2, zf = front(top), zb = -2.5, c = at(h, xc), tall = top > 8;
  c.as(K.ruin, seed).box(w - 0.1, top - 0.16, zf - zb - 0.1, P.brick, xc, (top - 0.16) / 2, (zf + zb) / 2 - 0.02); edge(h, c, x0, x1, top, zf, zb, seed);
  // corner stones, some lost
  for (let y = 0.2, i = 0; y < top - 0.35; y += 0.4, i++) for (const s of [-1, 1]) { if (R() < 0.14) continue; const l = i % 2 ? 0.62 : 0.4; c.as(K.plain, i).box(l, 0.36, 0.4, tint(P.salt, R(), 0.26), s < 0 ? x0 + l / 2 : x1 - l / 2, y, zf - 0.17 + R() * 0.03, 0.045); }
  // the frame that once held it, floor by floor
  for (let y = 2.4; y < top - 0.5; y += 2.4) { c.as(K.wood, y + seed).box(w - 0.04, 0.2, 0.16, P.timber, xc, y, zf + 0.01, 0.02, 0, 0, (R() - 0.5) * 0.02); for (let i = 0; i < Math.round(w / 0.9); i++) c.box(0.14, 0.14, 0.34, P.timberPale, x0 + 0.45 + i * 0.9, y + 0.02, zf + 0.12, 0.02); }
  const cols = Math.max(1, Math.round(w / 1.7)), rows = Math.max(1, Math.round(top / 2.4)); if (top > 2) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = x0 + ((i + 0.5) / cols) * w, y = j * 2.4 + 1.28, q = seed * 7 + i * 3 + j * 11; if (h1(q) < 0.16) continue; window(h, c, x, y, zf - 0.02, 0.56, 0.78, q, h1(q + 1) > 0.5 ? P.indigo : null); if (h1(q + 2) > 0.55) for (const s of [-1, 1]) c.as(K.wood, q).box(0.95, 0.12, 0.05, P.timberPale, x, y + s * 0.12, zf + 0.1, 0.01, 0, 0, s * 0.5 + (h1(q) - 0.5) * 0.3); }
  // what still stands behind the ledge: broken courses, and a rib or two of the roof
  if (!tall) { let y = top; for (let x = x0 + 0.05, i = 0; x < x1 - 0.2; i++) { const l = Math.min(x1 - 0.05 - x, 0.4 + R() * 0.5), e = Math.abs((x + l / 2 - xc) / (w / 2)); y = top + clamp(0.15 + e * e * 1.5 * (h1(seed) > 0.5 === x > xc ? 1.1 : 0.35) + R() * 0.45, 0.1, 1.9); c.as(K.ruin, seed + 2).box(l, y - top + 0.3, 0.34, P.brick, x + l / 2, (y + top - 0.3) / 2, zb + 0.18, 0.03); x += l + 0.01; } }
  else for (let i = 0; i < 4; i++) { const l = w / 4, y = top + 0.3 + R() * 1.4; c.as(K.ruin, seed + 2).box(l - 0.02, y - top + 0.2, 1.1, P.saltCool, x0 + (i + 0.5) * l, (y + top - 0.2) / 2, zb + 0.6, 0.03); }
  for (let i = 0; i < w * 1.6; i++) { const s = 0.07 + R() * 0.12; c.as(K.plain, i).box(s * 2, s, s * 1.6, tint(P.salt, R()), x0 + R() * w, s * 0.4, zf + 0.12 + R() * 0.35, 0.02, 0, R() * 3); }
}
function lit(h: Half, x0: number, x1: number, top: number, seed: number) {
  const R = rng(seed * 131 + 9), w = x1 - x0, xc = (x0 + x1) / 2, zf = front(top), zb = -2.5, c = at(h, xc), wall = tint(WALLS[Math.floor(R() * WALLS.length)], 0.5, 0.3), trim = HULLS[Math.floor(R() * HULLS.length)], low = top < 3, tall = top > 8;
  c.as(K.plaster, seed).box(w - 0.08, top - 0.1, zf - zb - 0.08, wall, xc, (top - 0.1) / 2, (zf + zb) / 2 - 0.02); c.as(K.brick, seed).box(w - 0.02, 0.42, zf - zb, P.sand, xc, 0.21, (zf + zb) / 2, 0.03); edge(h, c, x0, x1, top, zf, zb, seed);
  for (let y = 0.62, i = 0; y < top - 0.35; y += 0.42, i++) for (const s of [-1, 1]) { const l = i % 2 ? 0.44 : 0.28; c.as(K.plain, i).box(l, 0.34, 0.3, tint(P.cream, R(), 0.24), s < 0 ? x0 + l / 2 : x1 - l / 2, y, zf - 0.12, 0.035); }
  for (let y = 2.4; y < top - 0.5; y += 2.4) { c.as(K.wood, y + seed).box(w + 0.02, 0.16, 0.2, trim, xc, y, zf + 0.02, 0.03); }
  const cols = Math.max(1, Math.round(w / 1.35)), rows = Math.max(1, Math.round(top / 2.4)), dx = !tall && cols > 1 ? Math.floor(R() * cols) : -1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = x0 + ((i + 0.5) / cols) * w, y = j * 2.4 + 1.32, q = seed * 7 + i * 3 + j * 11;
    if (j === 0 && i === dx) { door(h, c, x, 0.36, zf, 0.62, 1.3, trim, q); c.as(K.brick, q).box(0.9, 0.2, 0.34, P.sand, x, 0.1, zf + 0.14, 0.03); float(h, c, x + 0.52, 1.5, zf + 0.22, 0.1, P.lamp, 0.12); continue; }
    window(h, c, x, y, zf - 0.03, 0.62, 0.84, q, trim);
    if (h1(q + 4) > 0.5) { c.as(K.wood, q).box(0.8, 0.13, 0.2, P.timber, x, y - 0.56, zf + 0.12, 0.02); for (let k = 0; k < 5; k++) c.as(K.lamp, k, 0.7).ball(0.055 + 0.03 * h1(q + k), k % 2 ? P.pink : P.moss, x - 0.32 + k * 0.16, y - 0.45 + 0.05 * h1(k + q), zf + 0.13, 1, true); }
    else if (h1(q + 6) > 0.45 && j > 0) { const p: P3[][] = [0, 1, 2].map(k => Array.from({ length: 5 }, (_, n) => [x - 0.55 + n * 0.275, y + 0.66 - k * 0.1 - (k === 2 ? 0.07 : 0), zf + 0.05 + k * 0.24] as P3)); c.as(K.cloth, q).sheet(p, tint(trim, 1, 0.3), 0, k => (k === 2 ? 0.02 : 0)); }
  }
  if (tall) { float(h, c, x0 - 0.16 + (h1(seed) > 0.5 ? w + 0.32 : 0), 3.4, zf + 0.1, 0.15, P.cyan, 0.2); return; }
  // the roof garden: rail, pots, chimney, and for higher houses a small hull behind
  for (let i = 0; i <= Math.round(w / 0.5); i++) c.as(K.wood, i).box(0.045, 0.5, 0.045, P.timberPale, lerp(x0 + 0.08, x1 - 0.08, i / Math.round(w / 0.5)), top + 0.25, zb + 0.1); c.box(w - 0.1, 0.05, 0.06, P.timberPale, xc, top + 0.5, zb + 0.1);
  chimney(h, c, x0 + 0.5, top - 0.1, zb + 0.35, low ? 0.9 : 1.6, seed); for (let i = 0; i < 2; i++) { const x = lerp(x0 + 1, x1 - 0.4, i), s = 0.8 + 0.4 * R(); c.as(K.plain, i).turn([[0.12 * s, 0], [0.2 * s, 0.14 * s], [0.13 * s, 0.32 * s], [0.16 * s, 0.36 * s]], i ? P.teal : P.rose, x, top, zb + 0.4, 9); for (let k = 0; k < 7; k++) { const a = k * 0.9, l = 0.3 + 0.3 * h1(k + seed); c.as(K.lamp, k, 0.5).ball(0.05, k % 2 ? P.cyan : P.pink, x + Math.cos(a) * 0.14 * (1 + l), top + 0.36 * s + l * 0.7, zb + 0.4 + Math.sin(a) * 0.12, 1.8, true); } }
  if (!low) hull(h, c, xc + 0.2, top + 0.85, zb - 1.0, w * 0.52, 0.9, 1.1, seed + 3, { strakes: 5, runs: 9, ports: 1, droop: 0.3 });
}
/** Where a lit house stands in the reflection, the day has only its footing, set back from the path. */
function footing(h: Half, x0: number, x1: number, top: number, seed: number) {
  const c = at(h, (x0 + x1) / 2), w = x1 - x0; for (let x = x0, i = 0; x < x1 - 0.1; i++) { const l = Math.min(x1 - x, 0.4 + 0.5 * h1(i + seed)), t = 0.14 + 0.34 * h1(i * 3 + seed); c.as(K.ruin, seed).box(l - 0.03, t, 0.34, P.salt, x + l / 2, t / 2, -2.9, 0.03); x += l; }
  for (const s of [0, 1]) { const t = Math.min(top, 7) * (0.45 + 0.4 * h1(seed + s)), x = x0 + s * w, l = (h1(seed * 2 + s) - 0.5) * 0.14; c.as(K.wood, s).beam([x, 0, -3.1], [x + l * t, t, -3.1], 0.09, P.salt, 5); if (s) c.box(w * 0.8, 0.1, 0.07, P.timberPale, x0 + w * 0.42, t * 0.72, -3.06, 0.01, 0, 0, -0.16); }
}
function plank(h: Half, o: Solid, seed: number) {
  const { x, w } = o, top = o.y + o.h, c = at(h, x + w / 2), zf = 0.62, zb = -1.7, xc = x + w / 2;
  if (h.whole) { // a balcony
    edge(h, c, x, x + w, top, zf, zb, seed, 0.13); const n = Math.max(2, Math.round(w / 0.42)); for (let i = 0; i <= n; i++) c.as(K.wood, i).box(0.05, 0.52, 0.05, P.timberPale, lerp(x + 0.05, x + w - 0.05, i / n), top + 0.26, zb + 0.05); c.box(w, 0.06, 0.08, P.cream, xc, top + 0.54, zb + 0.05, 0.015);
    for (const s of [0.18, 0.82]) c.as(K.wood, s).pipe([[x + w * s, top - 0.16, zf - 0.1], [x + w * s, top - 0.5, zf - 0.7], [x + w * s, top - 1.05, zb]], 0.055, P.timberDark, 5); float(h, c, x + w * 0.5, top - 0.62, zf - 0.1, 0.13, P.cyan, 0.3);
  } else { // old boards on raking struts
    const n = 4; for (let i = 0; i < n; i++) { const d = (zf - zb) / n, r = h1(seed + i); c.as(K.wood, seed + i).box(w - (i ? r * 0.16 : 0), 0.13, d - 0.03, tint(P.timberPale, r, 0.3), xc, top - 0.065, zf - (i + 0.5) * d, 0.02); }
    c.as(K.plain).box(w - 0.04, 0.05, 0.05, P.ink, xc, top - 0.155, zf - 0.03); for (let i = 0; i <= Math.max(1, Math.round(w / 2)); i++) { const q = x + 0.18 + ((w - 0.36) * i) / Math.max(1, Math.round(w / 2)); c.as(K.wood, i).box(0.13, 0.13, zf - zb, P.timber, q, top - 0.21, (zf + zb) / 2, 0.02); c.beam([q, top - 0.25, zf - 0.25], [q, top - 1.15, zb], 0.055, P.timber, 5); }
    for (let i = 0; i < w * 2; i++) if (h1(i + seed) > 0.5) c.as(K.plain).turn([[0, -0.3 * h1(i * 2 + seed) - 0.08], [0.02, -0.06], [0.035, 0]], P.salt, x + 0.2 + i * 0.5, top - 0.13, zf - 0.04, 4);
  }
}
/** Where a day wall stands, the night has nothing one could take for a wall: low things, set back, with the way through them plainly open. */
function open(h: Half, x0: number, x1: number, kind: number, seed: number) {
  const x = (x0 + x1) / 2, z = -3.4, c = at(h, x);
  if (kind === 0) { // a garden gate that nobody shuts
    for (const s of [-1, 1]) { c.as(K.brick, seed + s).box(0.42, 1.5, 0.42, P.sand, x + s * 1.25, 0.75, z, 0.04); c.as(K.plain, s).box(0.56, 0.12, 0.56, P.cream, x + s * 1.25, 1.54, z, 0.03); const l = at(h, x, place(x + s * 1.02, 0, z + 0.1, 0, s > 0 ? -1.95 : -1.2, 0)); for (let i = 0; i < 5; i++) l.as(K.wood, seed + i).box(0.13, 1.05 + 0.22 * Math.sin((i / 4) * Math.PI), 0.05, P.teal, 0.1 + i * 0.18, 0.68, 0, 0.01); l.box(0.92, 0.07, 0.07, P.cream, 0.46, 0.42, 0.04); l.box(0.92, 0.07, 0.07, P.cream, 0.46, 0.98, 0.04); }
    const hoop: P3[] = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [x - Math.cos(a) * 1.25, 1.6 + Math.sin(a) * 0.95, z]; }); c.as(K.wood, seed).pipe(hoop, 0.045, P.timberDark, 5); for (let i = 0; i < 8; i++) lights(h, c, hoop[i], hoop[i + 1], 0.02, 0.26, i % 2 ? P.pink : P.warm, 0.05); float(h, c, x, 2.2, z, 0.17, P.lamp, 0.16); c.as(K.brick, 2).box(2.2, 0.14, 1.1, P.sand, x, 0.07, z + 0.1, 0.03);
  } else if (kind === 1) { // steps down to a boat
    for (let i = 0; i < 3; i++) c.as(K.brick, seed + i).box(2.5 - i * 0.2, 0.2 * (3 - i), 0.62, i % 2 ? P.cream : P.sand, x, 0.1 * (3 - i), z - 0.7 + i * 0.6, 0.03); for (const s of [-1, 1]) { c.as(K.wood, s).beam([x + s * 1.45, 0, z + 0.3], [x + s * 1.5, 1.15, z + 0.3], 0.09, P.timber, 6); float(h, c, x + s * 1.5, 1.32, z + 0.3, 0.14, s > 0 ? P.cyan : P.lamp, 0); }
  } else { // two ends of a low wall, and what grows on them
    for (const s of [-1, 1]) { const q = x + s * 1.65; c.as(K.brick, seed + s).box(1.1, 0.5, 0.4, P.sand, q, 0.25, z, 0.04); c.as(K.plain, s).box(1.2, 0.09, 0.5, P.cream, q, 0.53, z, 0.02); for (let i = 0; i < 9; i++) { const a = h1(i + seed + s * 3), l = 0.16 + 0.42 * h1(i * 2.1 + seed), u = q - 0.45 + i * 0.11; c.as(K.wood, i).beam([u, 0.55, z], [u + (a - 0.5) * 0.3, 0.55 + l, z + 0.08], 0.014, P.moss, 3); c.as(K.lamp, i, 0.8).ball(0.05, i % 3 ? P.pink : P.cyan, u + (a - 0.5) * 0.3, 0.58 + l, z + 0.08, 1.2, true); } }
    c.as(K.wood, seed).pipe([[x - 1.15, 0, z], [x - 1.1, 1.2, z], [x - 0.85, 1.6, z], [x - 0.55, 1.55, z]], 0.04, P.timberDark, 5); float(h, c, x - 0.55, 1.22, z, 0.15, P.lamp, 0.16);
  }
}
/** Needles of salt. They glow rose at night. By day they stand closer and straighter than anything that grows here, white at the root and rose all the way up: the one colour the noon has not taken. */
function spines(h: Half, b: Box) {
  const c = at(h, b.x + b.w / 2), R = rng(Math.floor(b.x * 7)), n = Math.round(b.w * 7);
  if (!h.whole) {
    c.as(K.plain, 3).box(b.w, 0.07, 1.9, P.ink, b.x + b.w / 2, 0.02, -0.05, 0.03); const m = Math.round(b.w * 5.2);
    for (let r = 0; r < 4; r++) for (let i = 0; i < m; i++) { const x = b.x + ((i + (r % 2 ? 0.75 : 0.25)) / m) * b.w, z = -0.85 + r * 0.5, l = (r === 3 ? 0.55 : 0.8) + 0.12 * R(), a = (R() - 0.5) * 0.16; c.as(K.thorn, i + r, 0.9).pipe([[x, -0.03, z], [x + a * 0.3, l * 0.42, z], [x + a, l, z + 0.04]], [0.075, 0.06, 0.003], i % 3 ? C1 : C2, 5); } return;
  }
  for (let i = 0; i < n; i++) { const x = b.x + 0.1 + ((i + R() * 0.7) / n) * (b.w - 0.2), z = -0.9 + R() * 1.7, l = (0.42 + R() * 0.5) * (z > 0.35 ? 0.7 : 1), an = (R() - 0.5) * 0.9, w = 0.055 + R() * 0.05, tip: P3 = [x + Math.sin(an) * l, Math.cos(an) * l, z + (R() - 0.3) * 0.2]; c.as(K.crystal, i, 1.0).pipe([[x, -0.05, z], [lerp(x, tip[0], 0.55), tip[1] * 0.55, lerp(z, tip[2], 0.55)], tip], [w * 0.7, w, 0.003], i % 3 ? C1 : C2, 4); }
  for (let x = b.x + 0.7; x < b.x + b.w; x += 1.3) halo(h, [x, 0.35, 0.3], 2.4, P.pink, 0.28);
}
const C1 = new THREE.Color(0xe0326e), C2 = new THREE.Color(0x9a35c8);
/** The end of the land: cubes heaped up over the years. `face` is the side you can touch. */
function cliff(h: Half, x: number, dir: number, top: number, seed: number) {
  const R = rng(seed), glow = h.whole ? 0.4 : 0.12, P1 = h.whole ? [P.violet, P.indigo, P.sea, P.lilac] : [P.salt, P.saltCool, P.salt, P.salt];
  { const c = at(h, x + dir); let y = 0; for (let i = 0; y < top - 0.02; i++) { const s = Math.min(top - y, 1.7 + R() * 0.7); cube(c, 2.02, P1[i % 4], x + dir * 1.01, y + s / 2, -0.53 - R() * 0.06, seed + i, glow); c.as(K.crystal, seed + i, glow).box(2, s - 0.03, 2.3, P1[(i + 1) % 4], x + dir * 1.0, y + s / 2, -1.45, 0.05); y += s; } edge(h, c, Math.min(x, x + dir * 2), Math.max(x, x + dir * 2), top, 0.62, -2, seed); }
  for (let i = 0; i < 32; i++) { const d = 2 + R() * 17, z = -1.5 - R() * 13, s = 1 + R() * R() * 3.2, hgt = Math.max(0, top * (0.35 + 0.75 * h1(Math.floor(d / 2.4) + seed)) - Math.abs(z + 6) * 0.25) * Math.pow(R(), 0.6); cube(at(h, x + dir * d), s, P1[Math.floor(R() * 4)], x + dir * (d + s * 0.4), Math.max(s * 0.3, hgt), z, seed + i, glow * 0.55, (R() - 0.5) * 0.5); }
  for (let k = 0; k < 5; k++) for (let y = s0(k); y > 0; y -= 2.2) cube(at(h, x + dir * (3 + k * 3)), 2.6, P1[(k + Math.floor(y)) % 4], x + dir * (3 + k * 2.9), y - 1, -4.5 - (k % 2) * 2, seed + k * 9 + y, glow * 0.4, (R() - 0.5) * 0.3);
  function s0(k: number) { return top * (1.05 - k * 0.13) + 1.5 * h1(seed + k); }
  if (h.whole) { const c = at(h, x + dir * 4); for (let i = 0; i < 9; i++) { const wx = x + dir * (0.9 + h1(i + seed) * 9), wy = 1.4 + i * 1.15, z = i % 3 ? -2.6 : -1.9; window(h, c, wx, wy, z, 0.5, 0.66, seed + i, null); } }
}
/** The room with no door: by day a closed box of old boards; by night the same room, set back and lived in. */
function room(h: Half, x0: number, x1: number, top: number) {
  const R = rng(77), z = -2.9, c = at(h, (x0 + x1) / 2), w = x1 - x0, n = Math.round(w / 0.36), P0 = h.whole ? P.sand : P.timberPale;
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (w / n), r = R(), hole = x > 77.6 && x < 79.9, y1 = h.whole ? top : top - (r < 0.3 ? r * 5 : r * 0.4), lo = hole ? (h.whole ? 0 : 0) : 0; if (!h.whole && r > 0.9) continue; if (hole) { c.as(K.wood, i).box(w / n - 0.03, 1.5, 0.08, tint(P0, r, 0.3), x, 0.75, z, 0.012); if (h.whole || r < 0.7) c.box(w / n - 0.03, y1 - 3.7, 0.08, tint(P0, r, 0.3), x, (y1 + 3.7) / 2, z, 0.012); } else c.as(K.wood, i).box(w / n - 0.03, y1 - lo, 0.08, tint(P0, r, 0.3), x, (y1 + lo) / 2, z, 0.012, 0, 0, h.whole ? 0 : (R() - 0.5) * 0.015); }
  if (h.whole) for (let i = 0; i < 34; i++) c.as(K.wood, i + 50).box(w / 34 - 0.02, 1.95, 0.06, tint(P.teal, h1(i), 0.3), x0 + (i + 0.5) * (w / 34), 1.55, z + 0.05, 0.012);
  c.as(K.wood, 3).box(w, 0.32, 0.12, h.whole ? P.cream : P.timber, (x0 + x1) / 2, 0.5, z + 0.07, 0.02); c.box(w, 0.16, 0.14, h.whole ? P.cream : P.timber, (x0 + x1) / 2, 2.6, z + 0.07, 0.02); if (h.whole) c.as(K.wood, 9).box(w + 0.4, 0.3, 1.4, P.timberDark, (x0 + x1) / 2, top + 0.1, z + 0.3, 0.03);
  for (const x of [x0 + 0.3, (x0 + x1) / 2 - 0.5, x1 - 0.3]) c.as(K.wood, x).box(0.24, top, 0.24, h.whole ? P.timberDark : P.timber, x, top / 2, z + 0.16, 0.03);
  if (h.whole) window(h, c, 78.75, 2.6, z + 0.02, 2.1, 1.9, 33, P.rose); else { c.as(K.wood, 4); for (const s of [-1, 1]) c.box(0.12, 2.3, 0.16, P.salt, 78.75 + s * 1.2, 2.6, z + 0.08, 0.02); c.box(2.7, 0.14, 0.2, P.salt, 78.75, 3.72, z + 0.08, 0.02, 0, 0, 0.03); c.box(0.07, 2.1, 0.06, P.salt, 78.6, 2.6, z + 0.05, 0, 0, 0, 0.12); c.box(1.7, 0.07, 0.06, P.salt, 78.4, 2.7, z + 0.05, 0, 0, 0, -0.2); }
  // table, chair, stove, bed, shelf: things people come home to
  const wood = h.whole ? P.timber : P.timberPale, tz = z + 0.75, tl = h.whole ? 0 : 0.09; c.as(K.wood, 6).box(1.7, 0.1, 0.8, wood, 81.3, 1.02, tz, 0.02, 0, 0, tl); for (const s of [-1, 1]) if (h.whole || s < 0) for (const q of [-1, 1]) c.box(0.09, 1, 0.09, wood, 81.3 + s * 0.72, 0.5, tz + q * 0.3); c.box(0.5, 0.07, 0.5, wood, 82.7, 0.62, tz, 0.015); c.box(0.5, 0.8, 0.07, wood, 82.92, 1, tz, 0.015, 0, 1.57); for (const s of [-1, 1]) c.box(0.06, 0.6, 0.06, wood, 82.7 + s * 0.2, 0.3, tz + 0.18);
  c.as(K.wood, 7).box(2.2, 0.08, 0.34, wood, 73.6, 3.4, z + 0.26, 0.015, 0, 0, h.whole ? 0 : -0.13); for (let i = 0; i < 6; i++) if (h.whole || i < 2) c.as(K.plain, i).turn([[0.09, 0], [0.13 + 0.03 * (i % 2), 0.13], [0.07, 0.26 + 0.05 * (i % 3)], [0.09, 0.3 + 0.05 * (i % 3)]], [P.rose, P.cream, P.sea][i % 3], 72.8 + i * 0.33, 3.44, z + 0.26, 8);
  c.as(K.brick, 5).box(1, 1.1, 0.7, h.whole ? P.rose : P.salt, 73, 0.6, z + 0.5, 0.04); if (h.whole) { c.as(K.pane, 8, 2).quad([72.75, 0.4, z + 0.87], [73.25, 0.4, z + 0.87], [73.25, 0.85, z + 0.87], [72.75, 0.85, z + 0.87], P.warm); halo(h, [73, 0.6, z + 1], 2.4, P.lamp, 0.35); } c.as(K.plain, 5).pipe(h.whole ? [[73, 1.1, z + 0.4], [73, 2.9, z + 0.3], [73, 6.8, z + 0.3]] : [[73, 1.1, z + 0.4], [73.05, 2.3, z + 0.3], [73.4, 2.9, z + 0.5]], 0.1, h.whole ? P.plum : P.timber, 7); if (h.whole) h.smoke.push(73, 7.4, z + 0.3, 1.1);
  c.as(K.wood, 8).box(2.3, 0.34, 0.9, wood, 75.7, 0.42, z + 0.6, 0.03); c.box(0.12, 1.15, 0.95, wood, 74.55, 0.6, z + 0.6, 0.02); if (h.whole) { c.as(K.cloth, 8).box(1.7, 0.2, 0.86, P.rose, 75.95, 0.66, z + 0.62, 0.05); c.box(0.5, 0.22, 0.6, P.cream, 74.95, 0.7, z + 0.62, 0.06); }
  c.as(K.wood, 9); for (const [x, y, a] of [[75.9, 3.8, 0], [76.8, 4.1, 0.05]]) { const s = h.whole ? 0 : 0.35; c.box(0.7, 0.9, 0.05, h.whole ? P.cream : P.salt, x, y, z + 0.08, 0.015, 0, 0, a + s); c.as(K.plain, 9).box(0.54, 0.74, 0.03, h.whole ? P.sea : P.ink, x, y, z + 0.11, 0, 0, 0, a + s); c.as(K.wood, 9); }
  if (h.whole) { float(h, c, 81.3, 3.7, z + 0.9, 0.24, P.lamp, 2.6); halo(h, [81.3, 3.6, z + 1], 5, P.lamp, 0.3); } else { c.as(K.wood, 2).beam([81.3, 6.5, z + 0.9], [81.35, 4.5, z + 0.9], 0.014, P.timberDark, 3); c.as(K.lamp, 2, 0.4).ball(0.22, P.saltCool, 81.36, 4.3, z + 0.9); }
}
function slab(h: Half, o: Solid) { // the roof that runs on over the room
  const { x, w } = o, top = o.y + o.h, zf = 0.52, zb = -2.7, c = at(h, x + w / 2); edge(h, c, x, x + w, top, zf, zb, 71, 0.2); c.as(K.wood, 3).box(w, 0.34, 0.2, P.timber, x + w / 2, o.y + 0.17, zf - 0.12, 0.03); c.box(w - 0.02, 0.12, zf - zb - 0.3, P.timberPale, x + w / 2, o.y + 0.36, (zf + zb) / 2);
  for (let i = 0; i <= 9; i++) c.as(K.wood, i).box(0.18, 0.26, zf - zb - 0.2, tint(P.timber, h1(i), 0.4), lerp(x + 0.12, x + w - 0.12, i / 9), o.y + 0.16, (zf + zb) / 2, 0.025); for (let i = 0; i < 14; i++) if (h1(i * 3) > 0.4) c.as(K.plain).turn([[0, -0.2 - 0.5 * h1(i)], [0.02, -0.1], [0.04, 0]], P.salt, x + 0.4 + i * 0.63, o.y + 0.03, zf - 0.1, 4);
}
/** Draws every solid and every thorn of the level. */
export function solids(day: Half, night: Half) {
  let gates = 0;
  level.solids.forEach((o, i) => {
    const top = o.y + o.h, x1 = o.x + o.w, s = i + 1; if (top <= 0.01 || (o.side === 1 && o.x === LOFT.x0)) return;
    if (o.side === undefined) { const left = o.x < 0; for (const h of [day, night]) { if (left) cliff(h, x1, -1, top, 40 + i); else lastStone(h, o.x, top, 40 + i); } return; }
    const mine = o.side ? night : day; if (o.kind === 'leaf') { plank(mine, o, s); return; }
    if (o.y > 1) { slab(mine, o); return; } if (!o.side && o.x >= 200) { island(mine, o.x, x1, top, s, () => edge(mine, at(mine, o.x + o.w / 2), o.x, x1, top, 1, -4.6, s, 0.2)); return; } if (o.side && top > 10 && o.x > 190) { lit(night, o.x, x1, top, 82); belfry(night, o.x, x1, top); return; }
    if (o.side) { lit(night, o.x, x1, top, s); footing(day, o.x, x1, top, s); } else { ruin(day, o.x, x1, top, s); /* over the last pools the bridge and its boats already say that the way is open */ if (top > 8 && gates < 3) open(night, o.x, x1, gates++, s); }
  });
  for (const h of [day, night]) room(h, 71, 83.5, 6.6); for (const t of level.thorns) spines(t.side ? night : day, t);
  loft(night); { const c = at(night, 110); washing(night, c, [109.2, 6.3, -1.7], [113.8, 6.5, -1.7], 4); }
}
