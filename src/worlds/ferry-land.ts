/** The land of the Late Ferry: the meadow at the bottom of the sea, the banks, the quay where people wait, the sluice. All of it stands still, in one mesh. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { BRASS, Build, CLOTH, GLASS, GRASS, PLANK, SOIL, STONE, mixed, type Glow } from './ferry-kit';
import { dens } from './ferry-dens';
import { bun, flower, green, tuft, type Bun, type Tree } from './ferry-hills';
import { C } from './ferry-look';
import { sleeper, suitcase } from '../ferry-body';

const sm = THREE.MathUtils.smoothstep, X0 = -60, X1 = 300;
/** The dam across the picture, from the sluice back to the ridge. */
export const DAM = { x: 120.5, w: 3, top: 9.2 };
/** How high the meadow lies. Flat where he walks and where she lies down; behind it rolls, and in its hollows the sea stays. */
export function landAt(x: number, z: number) {
  const t = sm(-z, 6.8, 16), far = sm(-z, 70, 190), a = noise(x * 0.036 + 11, z * 0.05 + 4), b = noise(x * 0.11 + 2, z * 0.13 + 8);
  return t * ((a - 0.47) * 9 + (b - 0.5) * 2.2) + far * (9 + 16 * noise(x * 0.014 + 5, 3)) + (1 - t) * sm(-z, 1.2, 3) * 0.12 * (b - 0.5);
}
/** `m`: the meadow, which throws no shadow; `k`: all that does. */
export function land(k: Build, m: Build, glow: Glow[], trees: Tree[]) {
  const r = rng(31), rows = [1.75, 0.6, -0.6, -2, -4, -6.6, -8.5, -10.5, -13, -16, -20, -25, -31, -39, -49, -62, -78, -98, -124, -155, -190], tone = new THREE.Color();
  m.skin((u, v) => { const z = rows[Math.round(v * (rows.length - 1))], x = 120 + (u - 0.5) * (X1 - X0 + Math.max(0, -z) * 2.2); return [x, landAt(x, z), z]; }, 200, rows.length - 1, (x, y, z, o) => { green(x, y, z, o); o.multiplyScalar(0.8 + 0.25 * sm(y, -1.5, 3)); if (z < -90) o.lerp(tone.set(0x1a7a48), 0.6); }, GRASS, 0.03);
  // Its cut edge: grass over plum soil. Only between the banks.
  for (const [a, b] of [[15.6, 56.4], [71.6, 105.4], [113.6, 228.4]]) { const n = Math.round((b - a) * 1.4), drop = (x: number) => 0.34 + 0.5 * noise(x * 0.8, 2) + 0.2 * noise(x * 2.6);
    m.skin((u, v) => { const x = a + u * (b - a), d = drop(x), p = [[1.96, -d], [2.0, -0.2], [1.93, -0.05], [1.7, 0]][Math.round(v * 3)]; return [x, p[1], p[0]]; }, n, 3, green, GRASS, 0.03); m.skin((u, v) => [a + u * (b - a), -7.2 + v * 7, 1.86 - 0.12 * noise(u * (b - a), v * 6)], Math.round(n / 3), 3, (_x, y, _z, o) => o.set(C.soil).multiplyScalar(0.6 + 0.4 * sm(y, -5, 0)), SOIL, 0.04);
    for (let i = 0; i < (b - a) * 20; i++) { const x = a + r() * (b - a), up = r() < 0.5, h = 0.16 + r() * 0.26; m.blade(x, up ? -0.06 : -0.16, 1.95, up ? h : -h * 0.8, 0.045, (r() - 0.5) * 0.25, 0.08, C.grass[Math.floor(r() * 2)], C.grass[2]); }
    for (let i = 0; i < (b - a) * 9; i++) { const x = a + r() * (b - a), z = 1.6 - r() ** 0.8 * 9; tuft(m, x, landAt(x, z), z, 0.24 + r() * 0.42, r); } for (let i = 0; i < (b - a) * 2.6; i++) { const x = a + r() * (b - a), z = 1.5 - r() ** 0.8 * 9; if (Math.abs(z) > 0.45) flower(m, x, landAt(x, z), z, r, 1.15); }
  }
  // Deeper down it goes on: who holds a phone upright sees a long way below him.
  m.skin((u, v) => [X0 + u * (X1 - X0), -26 + v * 19.2, 1.7], 60, 4, (_x, y, _z, o) => o.set(C.soil).multiplyScalar(0.34 + 0.26 * sm(y, -20, -7)), SOIL, 0.03);
  // Farther off, whole beds of flowers.
  for (let i = 0; i < 900; i++) { const bed = Math.floor(r() * 46), x = X0 + (bed * 7.9) % (X1 - X0) + (r() - 0.5) * 9, z = -9 - ((bed * 13.7) % 34) - r() * 4, y = landAt(x, z); if (y < -0.2) continue; const c = [0xffffff, 0xffe070, 0xff8a7a, 0xffc0e0][bed % 4]; m.turn(c, [[0.04, 0.1], [0.16, 0.26], [0.001, 0.32]], x, y, z, 5, 0, 0.18); }

  // ---- the banks: great buns, each with its trees
  const bank = (x0: number, x1: number, top: number, more: Partial<Bun> = {}) => bun(k, { x: (x0 + x1) / 2, w: x1 - x0 + 0.12, z: -4.2, d: 12.2, y0: -7, top, square: 9, foot: 0.985, hump: 1.5, grass: 15, flowers: Math.round((x1 - x0) * 3), nu: 96, seed: x0, ...more });
  const tree = (x: number, y: number, z: number, s: number, c: number) => trees.push({ x, y, z, s, c: C.crowns[c] }), bush = (x: number, y: number, z: number, s: number, c: number) => trees.push({ x, y, z, s, c: C.crowns[c], bush: true });
  bank(-40, 16, 7, { hump: 1.2, nu: 120 }); bun(k, { x: -30, z: -4, w: 32, d: 14, y0: 0, top: 24, square: 7, foot: 0.96, grass: 8, seed: 3 });
  tree(-11.4, 7.6, -4.6, 1.6, 0); tree(12.2, 8, -6.4, 1.3, 1); tree(-6.5, 8, -8, 1.2, 2); bush(-9, 7.2, -2.6, 0.5, 2); bush(14.6, 7.1, -2.8, 0.42, 0);
  bank(56, 72, 9.7); tree(68.6, 10.9, -5, 1.6, 1); tree(58.2, 11, -7, 1.25, 2); tree(63.6, 11, -8, 1.1, 0); bush(70.4, 9.8, -2.7, 0.45, 0); bush(56.9, 9.8, -3, 0.5, 1);
  bank(105, 114, 9.7, { nu: 72 }); tree(106.6, 10.8, -4.6, 1.5, 0); tree(112, 11, -7, 1.2, 1); bush(112.6, 9.7, -2.5, 0.4, 2);
  bank(228, 262, 9.7, { nu: 110 }); bun(k, { x: 268, z: -4, w: 32, d: 14, y0: 0, top: 24, square: 7, foot: 0.96, grass: 8, seed: 9 }); tree(230.6, 11, -5.6, 1.5, 2); tree(243.6, 11, -5, 1.7, 0); tree(249, 11, -7.6, 1.3, 1); bush(239.8, 9.9, -3, 0.5, 1); bush(247.4, 9.8, -2.5, 0.4, 2); bush(228.9, 9.8, -2.7, 0.42, 0);
  // Jars of light, forgotten in the soil, and stones.
  for (const [x, y] of [[3.2, 5.5], [14.2, 5.6], [-3.6, 2.2], [58, 7.6], [69.4, 7.6], [62.4, 2.0], [106.6, 7.6], [112.4, 5.6], [107.2, 1.6], [230, 7.4], [238, 7.6], [246, 7.2], [242.6, 2.6], [232.8, 1.6]]) { k.push(x, y, 1.72, 0, 0.95, 0, 0.2 * Math.sin(x)); k.turn([0xffc860, 0xff9a60, 0x8af0b0][Math.floor(x * 1.3) % 3] ?? 0xffc860, [[0.17, 0], [0.26, 0.06], [0.27, 0.42], [0.18, 0.54], [0.18, 0.62]], 0, 0, 0, 14, GLASS, 0.85); k.turn(0xc8743a, [[0.21, 0.6], [0.21, 0.72], [0.001, 0.73]], 0, 0, 0, 12); k.pop(); glow.push({ x, y: y + 0.3, z: 2, s: 1.1, c: 0xffa040, a: 0.28, live: 0.4 }); }

  // And who lives there: they sleep while the sea goes by.
  dens(m, glow, [{ x: -1.6, y: 4.4, z: 1.98, w: 2.9, h: 2, kind: 'bed' }, { x: 7.6, y: 4.3, z: 1.98, w: 3.2, h: 2.1, kind: 'kettle' }, { x: 3.2, y: 2.6, z: 1.98, w: 2.2, h: 1.6, kind: 'nest' }, { x: 11.6, y: 1.6, z: 1.98, w: 2.4, h: 1.7, kind: 'jars' }, { x: -7.4, y: 4.2, z: 1.98, w: 2.4, h: 1.8, kind: 'nest' },
    { x: 61.4, y: 4.6, z: 1.98, w: 3, h: 2.1, kind: 'jars' }, { x: 66.8, y: 5.2, z: 1.98, w: 3, h: 2.1, kind: 'bed' }, { x: 67.4, y: 1.4, z: 1.98, w: 2.4, h: 1.7, kind: 'nest' }, { x: 58.6, y: 1.2, z: 1.98, w: 2.2, h: 1.6, kind: 'nest' }, { x: 109.6, y: 4.2, z: 1.98, w: 3.1, h: 2.2, kind: 'kettle' }, { x: 111, y: 1, z: 1.98, w: 2.2, h: 1.6, kind: 'nest' },
    { x: 233.4, y: 4.4, z: 1.98, w: 3, h: 2.1, kind: 'bed' }, { x: 241.6, y: 4.9, z: 1.98, w: 3.1, h: 2.1, kind: 'kettle' }, { x: 237.4, y: 2, z: 1.98, w: 2.4, h: 1.7, kind: 'nest' }, { x: 248.2, y: 3.8, z: 1.98, w: 2.8, h: 2, kind: 'jars' }]);

  quay(k, glow); jetty(k, glow); weir(k, glow); sluice(k, glow); stair(k, glow); garden(k, glow);
}
const lampPost = (k: Build, g: Glow[], x: number, y: number, z: number, h = 2.7, c = 0xffc860) => { k.rope(0x3a2442, [[x, y - 0.4, z], [x, y + h * 0.7, z], [x + 0.1, y + h, z], [x + 0.42, y + h + 0.12, z]], 0.06, 10, 6); k.turn(0x3a2442, [[0.16, -0.05], [0.12, 0.12], [0.07, 0.3]], x, y, z, 8); k.beam(0x3a2442, [x + 0.42, y + h + 0.12, z], [x + 0.42, y + h - 0.06, z], 0.02); k.lamp(x + 0.42, y + h - 0.62, z, c, 0.95, 0x3a2442, 1.7); g.push({ x: x + 0.42, y: y + h - 0.4, z: z + 0.1, s: 1.7, c, a: 0.42 }); };
const post = (k: Build, x: number, y0: number, y1: number, z: number, r = 0.13) => { k.turn(0x8a4a52, [[r * 1.1, y0], [r, y1 - 0.1], [r * 1.05, y1], [0.001, y1 + 0.06]], x, 0, z, 9, PLANK); };
/** Planks from x0 to x1, their top at y, with a pale edge. */
const deck = (k: Build, x0: number, x1: number, y: number, z0 = -1.35, z1 = 1.25, th = 0.24) => { k.push((x0 + x1) / 2, y, (z0 + z1) / 2, Math.PI / 2); k.quad([[-(z1 - z0) / 2, 0, (x1 - x0) / 2], [(z1 - z0) / 2, 0, (x1 - x0) / 2], [(z1 - z0) / 2, 0, -(x1 - x0) / 2], [-(z1 - z0) / 2, 0, -(x1 - x0) / 2]], 0xe8a870, PLANK); k.pop(); k.box(0xc87a56, x1 - x0, th, z1 - z0 - 0.02, (x0 + x1) / 2, y - th - 0.005, (z0 + z1) / 2, PLANK); k.box(0xfff0d0, x1 - x0 + 0.06, 0.09, 0.06, (x0 + x1) / 2, y - 0.1, z1); };
/** A quay without a harbour: whoever waits here has fallen asleep over it. */
function quay(k: Build, g: Glow[]) {
  // The hut: a ticket window with its blind half down, a striped awning, a clock that says late.
  k.push(3.4, 7, -3.1); k.box(0xf0705a, 4.2, 2.7, 1.9, 0, 0, 0, PLANK); k.box(0xfff0d0, 4.3, 0.18, 2, 0, 0, 0); for (const x of [-2.05, 2.05]) k.box(0xfff0d0, 0.16, 2.7, 0.12, x, 0, 0.93); k.win(-0.9, 0.95, 0.96, 1.3, 1.05, 0xffcf70, 1.1, 0xfff0d0, 0x9a3a3a); k.box(0xfff0d0, 1.7, 0.1, 0.36, -0.9, 0.82, 1.1); k.cut(0x2a8a7a, [[0.55, 0], [1.55, 0], [1.55, 1.75], [1.05, 2.05], [0.55, 1.75]], 1.0, 0.1, PLANK); k.win(1.05, 1.05, 0.99, 0.42, 0.5, 0xffcf70, 1, 0xfff0d0, -1, 1); k.ball(0xffa224, 0.055, 1.42, 0.85, 1.05, BRASS);
  for (let i = 0; i < 9; i++) { const a = -2.35 + i * 0.522; k.quad([[a, 2.12, 1.75], [a + 0.522, 2.12, 1.75], [a + 0.522, 2.72, 0.9], [a, 2.72, 0.9]], i & 1 ? 0xfff0d0 : C.trim); k.cut(i & 1 ? 0xfff0d0 : C.trim, [[a, 2.13], [a + 0.05, 1.96], [a + 0.26, 1.9], [a + 0.47, 1.96], [a + 0.522, 2.13]], 1.75, 0.02); }
  k.quad([[-2.4, 2.7, 1.05], [2.4, 2.7, 1.05], [2.1, 3.7, 0], [-2.1, 3.7, 0]], 0x2a8a7a, PLANK); k.quad([[2.4, 2.7, 1.05], [2.4, 2.7, -1], [2.1, 3.7, 0], [2.1, 3.7, 0]], 0x2a8a7a); k.quad([[-2.4, 2.7, -1], [-2.4, 2.7, 1.05], [-2.1, 3.7, 0], [-2.1, 3.7, 0]], 0x2a8a7a); k.push(0, 3.6, 0.45, 0, 1, Math.PI / 2); k.turn(0xffa224, [[0.62, 0], [0.64, 0.12], [0.54, 0.16]], 0, 0, 0, 22, BRASS); k.turn(0xfff0c8, [[0.54, 0.1], [0.001, 0.12]], 0, 0, 0, 22, GLASS, 0.8); k.pop(); k.beam(0x6a2430, [0, 3.6, 0.63], [0.04, 3.98, 0.63], 0.035, 0.02); k.beam(0x6a2430, [0, 3.6, 0.63], [0.2, 3.76, 0.63], 0.045, 0.03); k.pop(); g.push({ x: 2.5, y: 8.5, z: -1.8, s: 1.7, c: 0xffa040, a: 0.3 }, { x: 3.4, y: 10.6, z: -2, s: 1.1, c: 0xffc060, a: 0.25 });
  // The bench of those who wait.
  k.push(8, 7, -1.95); k.box(0x9a4a44, 2.7, 0.1, 0.5, 0, 0.36, 0, PLANK); k.box(0x9a4a44, 2.7, 0.42, 0.07, 0, 0.58, -0.26, PLANK); for (const x of [-1.15, 1.15]) k.box(0x3a2442, 0.1, 0.36, 0.42, x, 0, 0); k.push(-0.75, 0.46, 0); sleeper(k, 0x3a8ac0, 0xe8402e); k.pop(); k.push(0.05, 0.46, 0, 0, 0.8); sleeper(k, 0xf0b040, 0x2a8a6a, 1); k.pop(); k.push(1.75, 0, 0.1, -0.2); suitcase(k, 0xd85a4a); k.push(0, 0.55, 0, 0.3, 0.76); suitcase(k, 0x2a8a8a); k.pop(); k.pop(); k.pop();
  lampPost(k, g, -0.4, 7, -2.1); lampPost(k, g, 11.2, 7, -2.3, 2.9);
  // Mooring block: two crates and a coil of rope.
  k.box(0xc87a4a, 2.94, 0.16, 2.3, 11.1, 8.24, 0, PLANK); k.box(0xa85a44, 1.42, 1.24, 2.1, 10.36, 7, 0, PLANK); k.box(0xb8664a, 1.42, 1.24, 2.1, 11.84, 7, 0, PLANK); for (const x of [10.36, 11.84]) for (const s of [-1, 1]) k.beam(0xe8a870, [x - 0.62, 7.62 - s * 0.52, 1.08], [x + 0.62, 7.62 + s * 0.52, 1.08], 0.06, 0.06, 4, PLANK); for (let i = 0; i < 3; i++) k.rope(C.rope, Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * 6.283; return [9.1 + Math.sin(a) * 0.36, 7.08 + i * 0.13, 0.95 + Math.cos(a) * 0.3]; }), 0.07, 20, 6);
}
function jetty(k: Build, g: Glow[]) {
  deck(k, 14, 30, 9.9); for (let x = 14.7; x < 30; x += 3.7) { const y0 = x < 16 ? 6.8 : -0.4; for (const z of [-1.2, 1.05]) post(k, x, y0, z > 0 ? 9.72 : 10.7, z); if (x > 17) { k.beam(0x9a525a, [x - 3.6, 8.9, -1.2], [x - 0.1, 7.2, -1.2], 0.06, 0.06, 5, PLANK); } k.beam(0x9a525a, [x, 9.3, -1.2], [x, 9.3, 1.05], 0.08); }
  for (let x = 14.7; x < 26; x += 3.7) k.rope(C.rope, [[x, 10.6, -1.2], [x + 1.85, 10.25, -1.2], [x + 3.7, 10.6, -1.2]], 0.045, 10, 5); lampPost(k, g, 18.3, 9.9, -1.25, 2.5); lampPost(k, g, 29.3, 9.9, -1.2, 2.6, 0xff9a5a);
  // A ladder of two steps from the crates, a lifebelt, a sign that points at the water.
  k.box(0xb8664a, 1, 0.14, 1.8, 13.5, 9.1, -0.4, PLANK); for (const z of [-1.1, 0.3]) k.beam(0x9a525a, [13.2, 8.3, z], [14.1, 9.8, z], 0.06);
  k.push(25.8, 10.4, -1.05); k.skin((u, v) => { const a = u * 6.2832, b = v * 6.2832, q = 0.32 + 0.1 * Math.cos(b); return [Math.cos(a) * q, Math.sin(a) * q, 0.1 * Math.sin(b)]; }, 20, 6, (x, y, _z, o) => o.set(Math.floor((Math.atan2(y - 10.4, x - 25.8) / 6.2832 + 0.5) * 8) & 1 ? C.trim : 0xfff4e0)); k.pop(); k.push(22.6, 9.9, -1.5, 0, 0.95); sleeper(k, 0xc84a7a, 0xf0c040, -1); k.pop(); k.push(23.6, 9.9, -1.55, 0.2, 0.9); suitcase(k, 0x3a6ab0); k.pop();
}
function weir(k: Build, g: Glow[]) { bun(k, { x: 87, z: -0.6, w: 2.1, d: 4.4, y0: 7.6, top: 9.7, square: 5, foot: 0.8, grass: 26, flowers: 8, seed: 5, nu: 32 }); k.box(0xb8788a, 1.9, 9.2, 3, 87, -0.6, -0.8, STONE, 0, 0.92); k.box(0x9a5a78, 2.5, 1.2, 3.4, 87, -0.4, -0.8, STONE, 0, 0.92); lampPost(k, g, 86.7, 9.7, -1.7, 2.5); }
function sluice(k: Build, g: Glow[]) {
  const S = 0xb0728a, D = 0x7a3a5e, x = DAM.x; // two piers, a lintel with a wheel, and the dam that runs back to the ridge
  k.behind = true; k.box(S, 3, 10.6, 0.7, x, 3.2, 1.2, STONE); k.box(S, 3, 10.6, 3.4, x, 3.2, -0.86, STONE); k.box(S, 3, 3.6, 1.4, x, -0.4, -1.7, STONE); k.box(D, 2.9, 3.3, 0.1, x, 0, -0.96, STONE); k.box(mixed(S, 0xffffff, 0.22), 3.3, 0.42, 4.6, x, 13.4, -0.5, STONE); k.box(mixed(S, 0xffffff, 0.12), 3.24, 0.3, 4.4, x, 9.5, -0.4); k.behind = false;
  k.box(S, 2.6, 10, 60, x, -1.5, -32, STONE); k.box(mixed(S, 0xffffff, 0.18), 3.2, 0.34, 60, x, 8.5, -32); for (let i = 0; i < 9; i++) { const z = -5 - i * 6; k.box(mixed(S, 0xffffff, 0.1), 0.6, 1, 0.6, x + 1.2, 8.8, z, STONE); k.box(mixed(S, 0xffffff, 0.1), 0.6, 1, 0.6, x - 1.2, 8.8, z, STONE); for (const s of [-1.2, 1.2]) { k.lamp(x + s, 9.8, z, 0xffc860, 1.1, 0x3a2442, 1.6); g.push({ x: x + s, y: 10.05, z: z + 0.2, s: 1.6, c: 0xffa040, a: 0.32 }); } }
  // A beam over the gate, and a lamp.
  k.box(0x8a4a52, 3.5, 0.42, 0.5, x, 3.2, 1.45, PLANK); for (const s of [-1, 1]) { k.box(0xffa224, 0.16, 0.5, 0.56, x + s * 1.35, 3.16, 1.45, BRASS); } k.lamp(x, 2.45, 1.3, 0xffc860, 1.2, 0x3a2442, 1.6); k.beam(0x3a2442, [x, 3.3, 1.3], [x, 3.1, 1.3], 0.03); g.push({ x, y: 2.7, z: 1.6, s: 2, c: 0xffa040, a: 0.35 });
  k.push(x, 11.5, 1.6, 0, 1, Math.PI / 2); k.turn(0xe85030, [[1.0, -0.1], [1.08, 0], [1.0, 0.1], [0.9, 0]], 0, 0, 0, 28); k.turn(0xffa224, [[0.24, -0.1], [0.24, 0.16], [0.001, 0.2]], 0, 0, 0, 14, BRASS); k.pop(); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; k.beam(0xe85030, [x - Math.cos(a), 11.5 - Math.sin(a), 1.6], [x + Math.cos(a), 11.5 + Math.sin(a), 1.6], 0.06); } for (const s of [-0.9, 0.9]) { k.win(x + s, 7, 1.56, 0.5, 1.15, 0xffc860, 1, 0xffd0b0, 0x6a2a4a, 1); g.push({ x: x + s, y: 7.6, z: 1.9, s: 1.1, c: 0xffa040, a: 0.24 }); }
  // A gauge: red up to where the sea stands when it is high.
  for (let i = 0; i < 12; i++) k.box(i & 1 ? 0xfff0d0 : C.trim, 0.3, 0.6, 0.06, 118.9, -0.4 + i * 0.6, 1.4);
}
/** The stair to the high flower: three landings round a signal mast. */
function stair(k: Build, g: Glow[]) {
  deck(k, 160, 162.4, 2.3); deck(k, 163, 165.4, 4.6); deck(k, 166, 170, 7); const legs: [number, number][] = [[160.3, 2.2], [162.1, 2.2], [163.3, 4.5], [165.1, 4.5], [166.3, 6.9], [169.7, 6.9]]; for (const [x, y] of legs) for (const z of [-1.2, 0.98]) post(k, x, -0.4, z < 0 ? y + 1.1 : y - 0.16, z); for (const [a, b, y] of [[160.3, 162.1, 2.2], [163.3, 165.1, 4.5], [166.3, 169.7, 6.9]]) { k.beam(0x9a525a, [a, y - 1.8, -1.2], [b, y - 0.3, -1.2], 0.06, 0.06, 5, PLANK); k.rope(C.rope, [[a, y + 1, -1.2], [(a + b) / 2, y + 0.75, -1.2], [b, y + 1, -1.2]], 0.045, 8, 5); } for (let y = 1; y < 6; y += 2) k.beam(0x9a525a, [166.3, y, -1.2], [169.7, y + 1.4, -1.2], 0.055, 0.055, 5, PLANK);
  k.turn((_x, y, _z, o) => o.set(Math.floor(y / 0.9) & 1 ? 0xfff0d0 : C.trim), Array.from({ length: 29 }, (_, i) => [0.17 - i * 0.002, i * 0.45]), 168, -0.4, -1.9, 10); k.turn(0x3a2442, [[0.1, 0], [0.62, 0.06], [0.66, 0.16], [0.1, 0.2]], 168, 10.9, -1.9, 12); k.lamp(168, 11.1, -1.9, 0xffb850, 2, 0xc83a2a, 1.6); g.push({ x: 168, y: 11.6, z: -1.6, s: 3, c: 0xffa040, a: 0.4 }); lampPost(k, g, 164.9, 4.6, -1.15, 2, 0xffc860); lampPost(k, g, 158.6, 0, -1.7, 2.7, 0xffc860);
}
/** Behind the last bank: a table laid for whoever comes home from the ferry. */
function garden(k: Build, g: Glow[]) { k.push(240, 9.9, -2.4); k.box(0x9a525a, 0.16, 0.8, 0.16, 0, 0, 0); k.turn(0xfff0d8, [[1.0, 0.44], [0.98, 0.8], [0.93, 0.86], [0.001, 0.87]], 0, 0, 0, 20, CLOTH); k.turn(0xe85a3a, [[0.16, 0.87], [0.26, 0.98], [0.24, 1.16], [0.08, 1.24]], -0.2, 0, 0.1, 12); k.rope(0xe85a3a, [[0, 1.02, 0.1], [0.15, 1.08, 0.1], [0.2, 1.2, 0.1]], 0.04, 5, 5); for (const [x, z] of [[0.45, 0.3], [-0.55, 0.45]]) k.turn(0xfff8ea, [[0.07, 0.87], [0.12, 0.94], [0.12, 1.03]], x, 0, z, 10); k.lamp(0.35, 0.87, -0.3, 0xffc860, 0.8); g.push({ x: 240.4, y: 11, z: -2.2, s: 1.4, c: 0xffa040, a: 0.35 }); for (const s of [-1.5, 1.5]) { k.turn(0x2a8a7a, [[0.36, 0], [0.4, 0.3], [0.36, 0.55], [0.001, 0.56]], s, 0, 0, 14, CLOTH); } k.push(1.5, 0.56, 0, -0.3); sleeper(k, 0x8a5ac0, 0xf08a30); k.pop(); k.pop(); lampPost(k, g, 233.4, 9.7, -2.2); lampPost(k, g, 251, 9.7, -2.4); }
