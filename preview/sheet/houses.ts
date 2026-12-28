/** Houses of the town, near and far, and Nana Fathom as she is seen from afar. */
import { PLASTER, GLAZE, TILES, GLASS, PLANK, type Kit } from './kit';
import { C } from '../../src/worlds/town-look';
import { C as N } from '../../src/worlds/fathom-look';

export const stand = (x0: number, x1: number, top: number, deep = 60) => ({ kind: 'ground' as const, x: x0, y: top - deep, w: x1 - x0, h: deep });
/** The slope of a roof as rows of tiles, its ends drawn up like the ends of a boat. */
export function slope(k: Kit, R: number, h: number, ey: number, zr: number, ze: number, up: number, tile: number, n: number, m: number, kind = TILES) {
  const at = (u: number, v: number) => { const e = Math.max(0, Math.abs(u) - 0.55) / 0.45; return [u * (R + 0.25 * v), h + (ey - h) * (1 - Math.pow(1 - v, 1.55)) + up * e * e * (1 - 0.55 * v), zr + (ze - zr) * v]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = -1 + 2 * i / n, u1 = -1 + 2 * (i + 1) / n, v0 = j / m, v1 = (j + 1) / m, q = [at(u0, v1), at(u1, v1), at(u1, v0), at(u0, v0)]; k.quad(ze > zr ? q : q.reverse(), tile, kind, 0, 1, [u0 * R, (1 - v1) * 3]); }
}
export function chimney(k: Kit, x: number, y: number, z: number, h: number, body: number, cap: number) { k.turn(body, [[0.3, -1], [0.24, h], [0.36, h + 0.22], [0.36, h + 0.4], [0.22, h + 0.42]], x, y, z, 8); k.turn(cap, [[0.46, h + 0.6], [0.4, h + 0.72], [0.02, h + 1.05]], x, y, z, 8); for (const s of [-1, 1]) k.box(0x3a1a1c, 0.06, 0.32, 0.06, x + s * 0.24, y + h + 0.36, z); }
/** One house seen from afar: walls to `h`, a roof, a few windows. */
export function farHouse(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, wall: number, roof: number, light: number, r: () => number, lit = 0.6, glow = 2.4, turn = 0) {
  k.push(x, y, z, turn); const W = w / 2, D = d / 2, rise = d * 0.62; k.box(wall, w, h + 6, d, 0, -6, 0, PLASTER); for (const s of [-1, 1]) k.quad(s > 0 ? [[W, h, D], [W, h, -D], [W, h + rise - 0.1, 0], [W, h + rise - 0.1, 0]] : [[-W, h, -D], [-W, h, D], [-W, h + rise - 0.1, 0], [-W, h + rise - 0.1, 0]], wall, PLASTER);
  slope(k, W + 0.35, h + rise, h - 0.1, 0.1, D + 0.4, 0.22, roof, 6, 2); slope(k, W + 0.35, h + rise, h - 0.1, -0.1, -D - 0.4, 0.22, roof, 4, 1); k.box(0xffd9a0, w * 0.6, 0.1, 0.3, 0, h + rise - 0.06, 0);
  const cols = Math.max(1, Math.round(w / 1.6)); for (let q = 0.6; q + 1 < h + 0.2; q += 1.65) for (let i = 0; i < cols; i++) { const on = r() < lit, u = ((i + 0.5) / cols) * w - W, zz = D + 0.03; k.quad([[u - 0.32, q, zz], [u + 0.32, q, zz], [u + 0.32, q + 0.9, zz], [u - 0.32, q + 0.9, zz]], on ? light : 0x18283a, GLASS, on ? glow : 0); }
  if (r() < 0.8) chimney(k, (r() - 0.5) * w * 0.6, h + rise * 0.7, -0.3, 0.8 + r() * 0.9, wall, roof); k.pop();
}
/** A house whose front is gone, so that one sees all its floors at once, like a dolls' house. `y`: its foot. */
export function openHouse(k: Kit, x: number, y: number, w: number, floors: number, fh: number, roof: number, wall: number, inside: number[], sea = 0) {
  k.push(x, y, 0); const W = w / 2, z0 = 0.2, z1 = -3.6, H = floors * fh; k.box(wall, 0.3, H, z0 - z1, -W, 0, (z0 + z1) / 2, PLASTER); k.box(wall, 0.3, H, z0 - z1, W, 0, (z0 + z1) / 2, PLASTER);
  for (let f = 0; f < floors; f++) { const q = f * fh, c = inside[f % inside.length]; k.quad([[-W, q, z1], [W, q, z1], [W, q + fh, z1], [-W, q + fh, z1]], c, PLASTER, 0.16); k.box(0x8a4a3a, w + 0.3, 0.22, z0 - z1 + 0.1, 0, q - 0.11, (z0 + z1) / 2, PLANK); k.quad([[-W + 0.1, q + 0.14, z1 + 0.02], [W - 0.1, q + 0.14, z1 + 0.02], [W - 0.1, q + 0.9, z1 + 0.02], [-W + 0.1, q + 0.9, z1 + 0.02]], 0xffe8c8, PLANK, 0.05); }
  for (let q = 0; q < Math.min(sea, H); q += 0.98) for (const s of [-1, 1]) k.box(roof, 0.36, 0.92, 0.36, s * W, q, z0, GLAZE); const rise = 2.6; slope(k, W + 0.5, H + rise, H - 0.05, -1.6, z0 + 0.75, 0.42, roof, 14, 5); slope(k, W + 0.5, H + rise, H, -1.8, z1 - 0.6, 0.42, roof, 6, 2); for (const s of [-1, 1]) { const q = [[s * W, H, z0], [s * W, H, z1], [s * W, H + rise - 0.2, -1.7], [s * W, H + rise - 0.2, -1.7]]; k.quad(s > 0 ? q : [q[1], q[0], q[3], q[2]], wall, PLASTER); }
  k.box(0xffd9a0, w * 0.64, 0.12, 0.34, 0, H + rise - 0.08, -1.7); k.pop();
}
/** Somebody asleep in a bed: x is its middle, the pillow is on the left. */
export function bed(k: Kit, x: number, y: number, z: number, w: number, quilt: number, wood = 0x8a4a2a, linen = 0xfff4e0) { k.box(wood, w, 0.3, 1.2, x, y + 0.2, z, PLANK); k.box(wood, 0.12, 1.25, 1.25, x - w / 2, y, z, PLANK); k.box(wood, 0.12, 0.85, 1.25, x + w / 2, y, z, PLANK); k.box(linen, w - 0.15, 0.22, 1.16, x, y + 0.5, z); k.ball(linen, 0.34, x - w / 2 + 0.42, y + 0.84, z, 0, 0.05, 0.6); k.skin((u, v) => { const q = -w * 0.22 + u * w * 0.7, b = 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.7 * Math.sin(Math.PI * v); return [x + q, y + 0.72 + b + (v === 0 || v === 1 ? -0.3 : 0), z - 0.66 + v * 1.32]; }, 8, 6, (u, v) => ((Math.floor(u * 6) + Math.floor(v * 4)) & 1 ? quilt : linen), 0, 0, true); }
/** Nana Fathom, looking to the right, her foot at the origin; about 40 long and 30 high. `lit`: how many of her windows. */
export function nana(k: Kit, light = 0) {
  const T = 4.6, N = 150, M = 14, ring = (i: number) => { const t = (i / N) * T, a = t * 6.2832 + 0.6, q = Math.pow(0.6, t), y = 24 * (1 - Math.pow(0.66, t)) - 1, rr = 7.6 * q, R = 7 * q; return Array.from({ length: M }, (_, j) => { const b = (j / M) * 6.2832, u = R + Math.cos(b) * rr; return [Math.sin(a) * u, y + Math.sin(b) * rr * 0.86, Math.cos(a) * u]; }); };
  k.push(0, 0, 0).tilt(0, 0.1); for (let i = 0; i < N; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < M; j++) { const l = (j + 1) % M; k.quad([A[j], B[j], B[l], A[l]], j % 5 === 2 || i % 9 === 0 ? N_.stripe : i % 9 < 5 ? N_.shell : N_.shellDeep); }
    if (i % 4 === 1 && i < 118) { const t = (i / N) * T, a = t * 6.2832 + 0.6, q = Math.pow(0.6, t), y = 24 * (1 - Math.pow(0.66, t)) - 1, R = 14.6 * q + 0.03; if (Math.cos(a) > -0.2) { const on = i % 12 === 1; k.push(Math.sin(a) * R, y - 0.2, Math.cos(a) * R, a); k.box(0xffe8c8, 1.5 * q + 0.4, 2.1 * q + 0.55, 0.24, 0, -0.5, 0); k.box(on ? N_.lamp : 0x0a1830, 1.1 * q + 0.35, 1.7 * q + 0.45, 0.32, 0, -0.4, 0, GLASS, on ? 1.6 : 0); k.pop(); } } }
  k.turn(N_.shell, [[2.6, -3.4], [2.1, -1.2], [1.5, 0.3]], 0, 20.4, 0, 14); k.turn(j => (j % 2 ? N_.tower : N_.stripe), [[1.5, 0], [1.4, 1.1], [1.3, 2.2], [1.2, 3.3], [1.1, 4.4]], 0, 20.4, 0, 14); k.turn(N_.tower, [[1.1, 4.4], [1.8, 4.6], [1.8, 5], [1, 5]], 0, 20.4, 0, 14); k.turn(light ? N_.lamp : 0x18304a, [[0.95, 0], [0.95, 1.7]], 0, 25.4, 0, 10, 0, light); k.turn(N_.roofs[0], [[1.5, 0], [1.2, 0.3], [0, 1.9]], 0, 27.1, 0, 14); k.pop();
  const foot = (i: number) => { const u = i / 26, x = -17 + u * 38, w = 5.5 * Math.pow(Math.max(0, Math.sin(Math.min(1, u * 1.02) * 3.1416)), 0.5) + 0.2, y = -3 + 9 * Math.pow(Math.max(0, u - 0.66) / 0.34, 1.6), t = 2.5 * Math.sin(u * 3.1416 * 0.94 + 0.12) + 0.3; return Array.from({ length: 12 }, (_, j) => { const b = (j / 12) * 6.2832; return [x, y + Math.sin(b) * t, Math.cos(b) * Math.min(w, u > 0.72 ? 3 : 9)]; }); };
  for (let i = 0; i < 26; i++) { const A = foot(i), B = foot(i + 1); for (let j = 0; j < 12; j++) { const l = (j + 1) % 12; k.quad([A[l], B[l], B[j], A[j]], N_.skin); } }
  k.rope(N_.skin, [[12, -3, 0], [16.5, 0, 0], [18, 4.5, 0], [19.5, 5.4, 0]], t => 3 - 0.8 * t, 10, 14); k.ball(N_.skin, 2.5, 19.6, 5.2, 0, 0, 0, 0.94, 14); for (const o of [0, 1]) { const x = 19.5 + o * 1.6, z = o ? -1.4 : 1.4; k.rope(N_.skin, [[x - 0.6, 6, z], [x + 0.3, 9.5, z], [x + 1.4 + o, 12.4, z]], t => 0.7 - 0.36 * t, 8, 8); k.ball(0xfff4e0, 0.85, x + 1.5 + o, 13, z, 0, 0.35, 1.1); k.ball(0x14204a, 0.4, x + 2.1 + o, 13.1, z + 0.35); }
}
const N_ = N;
export { C, N_ as NANA };
