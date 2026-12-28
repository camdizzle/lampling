/** Planting: what stands on each stretch of the reef, near, middle and far. Things beside the path stay low; tall ones keep behind it. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { level, type Solid } from '../level';
import type { Kind, Stock } from './reef-coral';
import { farAntler } from './reef-giants';
import { C, HUE, Reef, TAU, lerp, seat } from './reef-kit';
import { BEYOND, faceAt, pinnacle, styleOf } from './reef-land';

type Hue = THREE.Color;
/** [kind, least and most height, root colour, tip colour] */
type Plant = [kind: Kind, lo: number, hi: number, root: Hue, tip: Hue];
const { rose, pink, magenta, violet, blue, cyan, mint, pearl } = HUE, sandy = C(0xe8c9b8);
const BEACH: Plant[] = [['stag', 1.0, 2.1, magenta, rose], ['stag', 1.0, 2.0, blue, cyan], ['boulder', 1.1, 2.2, violet, mint], ['ruffle', 1.0, 1.7, rose, pink], ['coil', 0.7, 1.5, pearl, pink], ['whips', 1.5, 2.8, violet, magenta], ['pipes', 1.1, 2.0, cyan, mint]];
const BONES: Plant[] = [['anemone', 0.7, 1.5, rose, pink], ['pipes', 1.1, 2.4, blue, cyan], ['whips', 1.8, 3.6, cyan, mint], ['boulder', 0.8, 1.7, blue, cyan], ['anemone', 0.6, 1.2, violet, magenta], ['urchin', 0.7, 1.1, sandy, pearl]];
const WOOD: Plant[] = [['lace', 3, 5.2, violet, magenta], ['lace', 2.4, 4.6, rose, pink], ['pipes', 1.6, 3.4, violet, rose], ['table', 1.6, 2.8, blue, cyan], ['lily', 2.6, 4.4, pearl, pink], ['bush', 0.8, 1.4, magenta, rose]];
const ISLE: Plant[] = [['stag', 1.0, 2.2, violet, blue], ['stag', 0.9, 1.8, magenta, rose], ['table', 1.1, 1.9, violet, cyan], ['lace', 1.8, 3.0, rose, pink], ['anemone', 0.7, 1.1, cyan, mint], ['pipes', 1.0, 1.9, blue, cyan], ['whips', 1.8, 3.2, violet, magenta], ['ruffle', 0.9, 1.5, magenta, pink], ['lily', 2.0, 3.2, pearl, cyan], ['bush', 0.7, 1.2, blue, mint]];
const CROWN: Plant[] = [['lily', 1.6, 2.8, violet, pink], ['anemone', 0.5, 0.95, cyan, mint], ['ruffle', 0.7, 1.2, blue, cyan], ['bush', 0.6, 1.1, magenta, pink], ['whips', 1.2, 2.2, blue, cyan]];
const FOOT: Plant[] = [['table', 1.5, 2.6, violet, cyan], ['lace', 2.2, 3.8, rose, pink], ['pipes', 1.1, 2.2, blue, cyan], ['stag', 1.2, 2.3, magenta, rose], ['boulder', 0.8, 1.5, blue, mint], ['lily', 1.8, 3.0, violet, pink], ['ruffle', 0.7, 1.2, blue, cyan], ['anemone', 0.6, 1.0, cyan, mint], ['whips', 1.6, 2.8, blue, cyan]];
const FARSET: Plant[] = [['stag', 4, 9, violet, rose], ['lace', 6, 11, blue, cyan], ['table', 5, 9, magenta, pink], ['pipes', 4, 8, blue, mint], ['lily', 6, 11, violet, cyan], ['coil', 4, 7, pearl, pink], ['boulder', 3, 6, violet, cyan]];

/** Clear of flowers, posts, the bell and the foot of every shoal, so nothing the player looks for is hidden. */
function busy(x: number, y: number, r: number) {
  for (const l of [level.blooms, level.posts, [level.goal]]) for (const p of l) if (Math.abs(p.x - x) < r && Math.abs(p.y - y) < 3) return true;
  return level.winds.some(w => x > w.x - 0.4 && x < w.x + w.w + 0.4 && y > w.y - 2 && y < w.y + w.h);
}
/** On an islet a flower stands against the empty sky, for it is what the player has to find. */
const bare = (x: number, y: number) => level.blooms.some(p => Math.abs(p.x - x) < 1.45 && Math.abs(p.y - y) < 1);
export function dress(r: Reef, S: Stock, W: Stock) {
  const q = rng(2024), pick = (l: Plant[]) => l[Math.floor(q() * l.length)], turn = (k: Kind) => (k === 'lace' ? (q() - 0.5) * 0.7 : k === 'coil' ? (q() - 0.5) * 1.1 : q() * TAU);
  const plant = (p: Plant, x: number, y: number, z: number, s: number, flat = 1) => { const [k, , , a, b] = p, /** the back rows stand in haze */ set = (z < -4.3 ? W : S)[k], coil = k === 'coil'; r.at(x, z).add(set[Math.floor(q() * set.length)], seat(x, y + (coil ? s * 0.3 : 0), z, flat === 1 ? s : [s, s * flat, s], turn(k), coil ? q() * TAU : (q() - 0.5) * 0.16, (q() - 0.5) * 0.12), a, b, k === 'lily' ? 0.9 : 1, k === 'whips' || k === 'lily' || k === 'anemone' ? s : 1); };
  const tall = (o: Solid, list: Plant[], every: number, z0: number, z1: number) => { for (let x = o.x + 0.7; x < o.x + o.w - 0.5; x += every * (0.6 + 0.8 * q())) { const p = pick(list), top = o.y + o.h, z = lerp(z0, z1, q()), s = lerp(p[1], p[2], q()); if (z > (o.w < 9 ? -1.95 : -3.2) && busy(x, top, o.w < 9 ? 0.75 : 1.0) || p[2] > 1.2 && styleOf(o) === 'islet' && bare(x, top)) continue; plant(p, x, top + 0.1, z, s); } };
  const low = (o: Solid, list: [Kind, number, Hue, Hue][], every: number) => { for (let x = o.x + 0.5; x < o.x + o.w - 0.4; x += every * (0.4 + 1.2 * q())) { const [k, s, a, b] = list[Math.floor(q() * list.length)], back = q() < 0.7, top = o.y + o.h; if (busy(x, top, 0.8)) continue; plant([k, s, s, a, b], x, top - 0.02, back ? -1.25 - q() * 0.7 : 0.98, s * (back ? 1 : 0.45) * (0.7 + 0.6 * q())); } };
  for (const o of level.solids) {
    if (o.kind !== 'ground') continue; const st = styleOf(o), top = o.y + o.h, x = o.x + o.w / 2; if (o.w < 2.5) continue;
    if (st === 'sand' && x < 30) { tall(o, BEACH, 1.9, -2.3, -4.4); tall(o, BEACH, 2.6, -5, -7.5); low(o, [['star', 0.5, sandy, pink], ['bush', 0.6, rose, pink], ['urchin', 0.55, pearl, mint], ['anemone', 0.42, violet, cyan]], 2.4); }
    else if (st === 'sand' && x < 80) { tall(o, BONES, 2.1, -2.4, -4.6); tall(o, BONES, 2.6, -5.4, -7.6); low(o, [['star', 0.5, sandy, cyan], ['anemone', 0.4, rose, pink], ['urchin', 0.5, pearl, blue]], 2.2); }
    else if (st === 'sand') { low(o, [['star', 0.45, sandy, pink], ['urchin', 0.6, pearl, mint], ['anemone', 0.45, magenta, pink]], 1.6); for (const [dx, s] of [[1.1, 0.9], [6.6, 0.8], [9.6, 1.0]]) plant(['anemone', 1, 1, cyan, mint], o.x + dx, top, -2.1, s); }
    else if (st === 'chalk') { tall(o, WOOD, 2.7, -2.7, -5.2); tall(o, WOOD, 4.4, -5.6, -7); low(o, [['bush', 0.7, violet, magenta], ['star', 0.5, sandy, pink], ['anemone', 0.45, cyan, mint], ['ruffle', 0.6, rose, pink]], 1.7); }
    else if (st === 'islet') { tall(o, ISLE, 0.72, -1.7, -3.1); tall(o, ISLE, 1.3, -2.2, -3.2); low(o, [['bush', 0.7, magenta, pink], ['anemone', 0.45, cyan, mint], ['ruffle', 0.55, blue, cyan], ['star', 0.4, rose, pink]], 0.95); }
    else if (st === 'whorl') { tall(o, [['anemone', 0.6, 1.1, magenta, pink], ['whips', 1.4, 2.4, cyan, mint], ['urchin', 0.6, 1.0, pearl, cyan], ['lily', 1.6, 2.6, violet, pink]], 1.1, -1.9, -4.2); low(o, [['urchin', 0.45, pearl, mint], ['anemone', 0.4, magenta, pink]], 1.5); }
    else if (st === 'table') { tall(o, [['bush', 0.7, 1.2, violet, magenta], ['lily', 1.4, 2.4, pearl, pink], ['anemone', 0.5, 0.8, rose, pink]], 1.0, -1.4, -2.2); }
    else if (st === 'antler') { if (o.h > 5) { tall(o, FOOT, 1.85, -2.1, -3.9); } else tall(o, CROWN, o.w > 10 ? 1.3 : 1.05, -1.9, -3); low(o, [['anemone', 0.4, cyan, mint], ['bush', 0.55, rose, pink], ['ruffle', 0.5, blue, cyan]], 1.5); }
    // Growth on the cut faces, spilling over the lip.
    if (st === 'chalk' || st === 'whorl' || st === 'antler' && o.h > 5) for (let i = 0; i < o.w * 0.7; i++) { const fx = o.x + 0.6 + q() * (o.w - 1.2), fy = top - 1.1 - q() * q() * 8, k = q(), z = faceAt(o, st, fx, fy), s = 0.35 + q() * 0.5; r.at(fx).add(k < 0.12 ? S.anemone[1] : k < 0.75 ? S.bush[0] : S.ruffle[1], seat(fx, fy, z - 0.05, s, 0, (q() - 0.5) * 0.8, 1.25 - q() * 0.5), k < 0.12 ? rose : k < 0.75 ? violet : blue, k < 0.12 ? pink : k < 0.75 ? magenta : cyan, 1, s); }
  }
  // The seaward slope of the sand: half-buried things below the line of play.
  for (let x = -11; x < 104; x += 0.9 + q() * 1.5) { const o = level.solids.find(g => g.kind === 'ground' && g.y + g.h === 0 && x > g.x + 0.5 && x < g.x + g.w - 0.5); if (!o) continue; const d = 1 + q() * 2.0, z = 1.25 + 1.12 * d, k = q(), y = -d; if (k < 0.24) plant(['coil', 1, 1, pearl, pink], x, y - 0.12, z, 0.7 + q() * q() * 1.9); else if (k < 0.4) r.at(x).add(S.star[0], seat(x, y + 0.03, z, 0.6 + q() * 0.4, q() * 6, 0, 0.75), rose, pink); else if (k < 0.52) r.at(x).add(S.screw[0], seat(x, y - 0.1, z, 1.2 + q() * 1.3, q(), 0.9 + q(), 0.5), pearl, pink); else if (k < 0.8) plant(['bush', 1, 1, q() < 0.5 ? magenta : blue, q() < 0.5 ? rose : cyan], x, y - 0.05, z, 0.45 + 0.35 * d * q()); else plant(['anemone', 1, 1, violet, magenta], x, y, z, 0.4 + q() * 0.35); }
  for (const o of BEYOND) { tall(o, BEACH, 2.2, -2.2, -4.6); tall(o, BEACH, 3, -5, -7); if (o.h < 10) low(o, [['star', 0.5, sandy, pink], ['urchin', 0.6, pearl, mint], ['bush', 0.6, rose, pink]], 2.2); }
  for (const [x, z, s, lean] of [[-29, -5.2, 7, 0.3], [-7.4, -5.6, 5.5, 0.35], [11.5, -9.5, 8.5, -0.3], [44.5, -13, 9, 0.3], [64, -11, 8, -0.4]] as const) r.at(x).add(S.coil[x > 40 ? 1 : 0], seat(x, s * 0.36 + (x > 60 ? 0 : -0.6), z, s, lean, -0.5 - lean), C(0xf1e3df), pink, 1.1);
  r.at(18).add(S.screw[0], seat(17.6, -0.9, -6.4, 8.2, 0.4, -0.42), C(0xefe0e0), violet, 1.2);
}
/** The distance: forests on the plain, chalk arches and other old bones; past the edge, pinnacle behind pinnacle, each with its own garden. */
export function distance(r: Reef, S: Stock) {
  const q = rng(909), pick = () => FARSET[Math.floor(q() * FARSET.length)], put = (x: number, y: number, z: number, k: number) => { const p = pick(), s = lerp(p[1], p[2], q()) * k, set = S[p[0]]; r.at(x).add(set[Math.floor(q() * set.length)], seat(x, y, z, s, p[0] === 'lace' || p[0] === 'coil' ? (q() - 0.5) * 0.8 : q() * TAU, (q() - 0.5) * 0.12), p[3], p[4], 0.9, 0.4); };
  for (let x = -34; x < 104; x += 2.6 + q() * 2.0) { const z = -10.5 - q() * 9; put(x, -1.3, z, 0.55 + 0.25 * q()); if (q() < 0.6) put(x + q() * 3, -0.6, -23 - q() * 22, 1.0 + q() * 0.6); if (q() < 0.3) put(x * 1.15, 0.2, -50 - q() * 26, 1.9 + q()); }
  // Arches of chalk that the waves cut.
  for (const [x, z, s, y] of [[-20, -44, 13, 0], [9, -58, 17, 0], [36, -40, 11, 0], [70, -52, 16, 0], [92, -46, 15, 1]] as const) {
    const h = r.at(x); h.sheet(44, 14, (u, v, p) => { const a = lerp(-0.12, 1.1, u) * Math.PI, w = s * (0.2 + 0.1 * Math.abs(Math.cos(a)) + 0.05 * Math.sin(a * 5 + x)), b = v * TAU, k = w * (1 + 0.3 * (noise(u * 7 + x, Math.sin(b) * 1.4, Math.cos(b) * 1.4) - 0.5)); p.set(x - Math.cos(a) * (s * 0.62 + Math.cos(b) * k), y - 2 + Math.sin(a) * (s * 0.72 + Math.cos(b) * k), z + Math.sin(b) * k * 0.9); }, (_u, _v, p, d) => { d.c.copy(C(0xf0dccd)).lerp(C(0xb08fa8), 0.5 * noise(p.x * 0.2, p.y * 0.6)); d.grain = 3; }, true);
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; put(x + (u - 0.5) * s * 1.1, y - 2 + s * (0.72 + 0.24) * Math.sqrt(Math.max(0.05, 1 - Math.pow((u - 0.5) * 1.35, 2))), z, 0.4); }
  }
  // Off the edge.
  let i = 0; for (const [x, top, z, w] of [[122, 6.5, -26, 1.5], [139.5, 20.5, -34, 1.9], [153, 15, -24, 1.4], [163.5, 24, -42, 2.6], [112, 25, -46, 2.8], [130, 27.5, -60, 3.4], [172, 18, -27, 1.7], [184, 31, -52, 3.4], [203, 27, -38, 2.6], [217, 35, -30, 2.4], [150, 32, -74, 4.4], [196, 42, -72, 4.6], [226, 24, -50, 3.2]] as const) {
    pinnacle(r.at(x), x, top, z, w, 3.7 * ++i, top - 34 - w * 2, 16); const n = Math.round(2 + w * 0.7); for (let k = 0; k < n; k++) { const a = q() * TAU, d = w * 0.62 * Math.sqrt(q()); put(x + Math.sin(a) * d, top + 0.05, z + Math.cos(a) * d * 0.8, 0.24 + 0.085 * w); }
    if (z < -28 && i % 3 === 2) farAntler(r, x, top - 0.4, z, w * 3.4, i * 7);
  }
}
/** A few big soft shapes close to the camera, always under the line of play. */
export function foreground(r: Reef, S: Stock) {
  const q = rng(61); for (const x of [-9, 1.5, 13.5, 26, 36.5, 47.5, 55.5]) { const l = q() < 0.5, k = 1.2 + q() * 0.5; r.at(x).add(l ? S.stag[0] : S.whips[1], seat(x, -3.9, 5.2, k * (l ? 1.6 : 1.5), q() * 6, (q() - 0.5) * 0.4), l ? magenta : blue, l ? rose : cyan, 1, k); }
}
