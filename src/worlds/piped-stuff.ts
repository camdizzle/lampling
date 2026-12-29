/** World 7: the solid things, by their `skin` in the level data: plum-coloured ground with crimson turf, pipes that stand, hang and come out of walls, brass, the carved case of the organ, whole ranks of pipes, wet stone and the bellows ship. What bears him is always flat on top. */
import * as THREE from 'three';
import { lathe, noise, rng } from '../art';
import { h1, smoothstep, type ColFn, type Mesher } from '../scenery-kit';
import { level, type Solid } from '../level';
import { bank, box, lump, mixc, pebble, sheet, stalk, woodCol, type Bags, type Theme } from './tall-kit';
import { metalOf, platesOf } from './airy-stuff';

const Q = new THREE.Color();
/** The rim of a mouth that lets him in: gold, with a red band under it. No other pipe has that. */
const GOLD: [number, number, number] = [0xc87a18, 0xffd858, 0xfff6c0];
/** Can he go in, at the open end of this pipe? */
const lets = (o: Solid) => !!level.pipes?.some(p => (p.one ? [p.a] : [p.a, p.b]).some(([x, y, d]) => (d === 'u' ? o.skin === 'pipe' && Math.abs(o.x + o.w / 2 - x) < 0.6 && Math.abs(o.y + o.h - y) < 0.1 : d === 'd' ? o.skin === 'hang' && Math.abs(o.x + o.w / 2 - x) < 0.6 && Math.abs(o.y - y) < 0.1 : o.skin === `duct${d}` && Math.abs((d === 'l' ? o.x : o.x + o.w) - x) < 0.1 && Math.abs(o.y - y) < 0.1)));
export const BRASS = 0xe8b04a, COPPER = 0xd07a4a, VERD = 0x4fa89a, WINE = 0x8a2440, CREAM = 0xf6ead2, INK = 0x2a1c38;
/** What pipes are made of: dark and light side, rim. */
export const METALS: [number, number, number][] = [[0x8a4a34, 0xe8a070, 0xf6c890], [0x8a6220, 0xf2c860, 0xffe49a], [0x2f7470, 0x86d0b8, 0xc4ecd4], [0x6a6a8a, 0xc8ccde, 0xf2f2fa]];
export const LAND: Theme = { blade: [[0x8a1e3c, 0xf0607a], [0x9a2a34, 0xf88a68], [0x74204e, 0xe06a9c]], moss: [0x8c2440, 0xe2566a], pebble: [0xc8a0a8, 0x9a7890, 0xe0c8b8], stem: 0x9a4a5a, vein: 0xffc0a8, soil: [0x5c3460, 0x82507a, 0x4a2c56, 0x98667e], petal: [0xffe2a0, 0xfff2e0, 0xf8a070, 0x9ae0d0], heart: 0xe8903a };
/** The colour round a pipe: bright where the evening falls on it, dark at the back, with stains where rain ran down. */
const around = (cx: number, cz: number, [a, b, c]: [number, number, number], seed: number): ColFn => (x, y, z, q) => { const t = Math.atan2(z - cz, x - cx), l = 0.5 + 0.5 * Math.cos(t - 2.0); mixc(q, a, b, 0.12 + 0.88 * l * l); if (l > 0.93) q.lerp(Q.set(c), (l - 0.93) * 9); const s = noise(t * 2.6 + seed, y * 0.35, seed); if (s > 0.55) q.lerp(Q.set(a === 0x2f7470 ? 0x8a5a3a : VERD), (s - 0.55) * 1.1); q.multiplyScalar(0.9 + 0.2 * noise(x * 6, y * 6, z * 6)); };
const alongX = ([a, b, c]: [number, number, number], cy: number, seed: number): ColFn => (x, y, z, q) => { const l = 0.5 + 0.5 * Math.cos(Math.atan2(y - cy, z) - 0.9); mixc(q, a, b, 0.1 + 0.9 * l * l); if (l > 0.94) q.lerp(Q.set(c), (l - 0.94) * 9); const s = noise(x * 0.6, l * 4, seed); if (s > 0.6) q.lerp(Q.set(VERD), (s - 0.6) * 1.2); };
/** One pipe from y0 to y1, open at the top. `lip`: with the mouth that an organ pipe has, low down in front. */
export function pipeAt(m: Mesher, x: number, z: number, y0: number, y1: number, R: number, seed: number, k = Math.floor(h1(seed * 3.7) * 4), lip = true, rim = true, seg = 26, /** he can go in here */ way = false) {
  const M = METALS[k % 4], c = around(x, z, M, seed), RIM: [number, number, number] = way ? GOLD : [M[0], M[2], 0xffffff]; m.add(new THREE.CylinderGeometry(R * 0.985, R * 0.985, y1 - y0, seg, Math.max(1, Math.round((y1 - y0) / (seg > 20 ? 1.6 : 3.2))), true).translate(x, (y0 + y1) / 2, z), c);
  if (rim) { m.add(lathe([[R * 0.72, -0.5], [R * 0.76, -0.02], [R * 0.86, 0], [R, -0.04], [R * 1.05, -0.12], [R * 1.05, -0.4], [R * 0.985, -0.5]], seg).translate(x, y1, z), around(x, z, RIM, way ? 0 : seed)); if (way) for (const Y of [0.72, 0.98]) m.add(new THREE.CylinderGeometry(R * 1.04, R * 1.04, 0.13, seg, 1, true).translate(x, y1 - Y, z), around(x, z, Y < 0.9 ? [0x7a1230, 0xe03a50, 0xff9a90] : GOLD, 0)); m.add(new THREE.CircleGeometry(R * 0.74, seg).rotateX(-Math.PI / 2).translate(x, y1 - 0.36, z), way ? 0x6a3410 : 0x160c1c); }
  for (let y = y1 - 2.2 - h1(seed) * 1.2; y > y0 + 0.6; y -= 3.4) m.add(new THREE.CylinderGeometry(R * 1.03, R * 1.03, 0.2, seg, 1, true).translate(x, y, z), around(x, z, [M[0], M[2], 0xffffff], seed));
  if (lip && y1 - y0 > 2.4) { const y = y0 + (y1 - y0) * 0.34, w = R * 0.62, zf = z + R * 0.99; m.add(new THREE.BoxGeometry(w * 1.5, 0.24, 0.06).translate(x, y, zf - 0.04), 0x180c1e); sheet(m, seg > 20 ? 5 : 3, seg > 20 ? 6 : 4, (u, v) => { const a = (v - 0.5) * 1.25 * (1 - u * 0.96); return [x + Math.sin(a) * R * 1.01, y + 0.12 + u * R * 1.25, z + Math.cos(a) * R * 1.01 - 0.14 * (1 - u)]; }, (u, _v, q) => mixc(q, M[0], M[2], 0.3 + 0.6 * u)); for (const d of [-1, 1]) box(m, x + d * w * 0.84 - 0.05, x + d * w * 0.84 + 0.05, y - 0.26, y + 0.4, zf - 0.22, zf + 0.06, M[2]); }
}
/** A pipe that hangs from the ceiling. */
function hanging(m: Mesher, o: Solid, seed: number, way: boolean) { const x = o.x + o.w / 2, R = o.w / 2, z = -0.2, M = METALS[Math.floor(h1(seed * 3.7) * 4)], c = around(x, z, M, seed); m.add(new THREE.CylinderGeometry(R * 0.985, R * 0.985, o.h, 26, 3, true).translate(x, o.y + o.h / 2, z), c); m.add(lathe([[R * 0.985, 0.5], [R * 1.05, 0.4], [R * 1.05, 0.12], [R, 0.04], [R * 0.86, 0], [R * 0.76, 0.02], [R * 0.72, 0.5]], 26).translate(x, o.y, z), around(x, z, way ? GOLD : [M[0], M[2], 0xffffff], way ? 0 : seed)); if (way) m.add(new THREE.CylinderGeometry(R * 1.04, R * 1.04, 0.13, 26, 1, true).translate(x, o.y + 0.72, z), around(x, z, [0x7a1230, 0xe03a50, 0xff9a90], 0)); m.add(new THREE.CircleGeometry(R * 0.74, 24).rotateX(Math.PI / 2).translate(x, o.y + 0.34, z), way ? 0x6a3410 : 0x160c1c); m.add(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.3, 26).translate(x, o.y + o.h - 0.15, z), around(x, z, [M[0], M[2], 0xffffff], seed)); }
/** A pipe out of a wall. */
function duct(m: Mesher, o: Solid, seed: number, left: boolean, way: boolean) {
  const cy = o.y + o.h / 2, R = o.h / 2, M = METALS[Math.floor(h1(seed * 3.7) * 4)], c = alongX(M, cy, seed), at = left ? o.x : o.x + o.w, d = left ? 1 : -1; m.add(new THREE.CylinderGeometry(R * 0.985, R * 0.985, o.w + 0.8, 28, 2, true).rotateZ(Math.PI / 2).translate(o.x + o.w / 2 + d * 0.4, cy, 0), c);
  const ring = lathe([[R * 0.72, -0.5], [R * 0.76, -0.02], [R * 0.86, 0], [R, -0.04], [R * 1.06, -0.12], [R * 1.06, -0.4], [R * 0.985, -0.5]], 28).rotateZ(left ? Math.PI / 2 : -Math.PI / 2).translate(at, cy, 0); m.add(ring, alongX(way ? GOLD : [M[0], M[2], 0xffffff], cy, seed)); if (way) m.add(new THREE.CylinderGeometry(R * 1.04, R * 1.04, 0.13, 28, 1, true).rotateZ(Math.PI / 2).translate(at + d * 0.72, cy, 0), alongX([0x7a1230, 0xe03a50, 0xff9a90], cy, 0)); m.add(new THREE.CircleGeometry(R * 0.75, 26).rotateY(left ? -Math.PI / 2 : Math.PI / 2).translate(at + d * 0.34, cy, 0), way ? 0x6a3410 : 0x160c1c);
  m.add(new THREE.CylinderGeometry(R * 1.16, R * 1.16, 0.3, 28).rotateZ(Math.PI / 2).translate(left ? o.x + o.w - 0.1 : o.x + 0.1, cy, 0), alongX([M[0], M[2], 0xffffff], cy, seed));
}
/** A rank: pipes side by side, too high to climb. All end at the same height, for that is what he may walk on. */
function rank(m: Mesher, o: Solid, seed: number) {
  const n = Math.max(1, Math.round(o.w / 1.5)), w = o.w / n, h = Math.min(o.h, 16), top = o.y + o.h; box(m, o.x + 0.05, o.x + o.w - 0.05, top - h, top - 0.3, -3.4, 0.1, 0x2c1a30); box(m, o.x + 0.02, o.x + o.w - 0.02, top - 0.3, top - 0.05, -3.4, 0.5, metalOf(0x6a4030, 0xb8805a));
  for (let i = 0; i < n; i++) pipeAt(m, o.x + (i + 0.5) * w, 0.42 + 0.12 * Math.sin(i * 1.7), top - h, top, w * 0.49, seed + i * 1.37, (i + Math.floor(seed)) % 4, true, true, 16);
  for (const y of [top - 1.6, top - 5.4, top - 9.6]) if (y > top - h + 0.6) box(m, o.x, o.x + o.w, y - 0.16, y + 0.16, 1.1, 1.42, woodCol(0x5a2a30, 0xa85a48));
}
/** The case of the organ: dark carved wood, panels, gilding. */
export function caseOf(m: Mesher, o: Solid, seed: number, roof: boolean, /** so far behind the lane */ back = 0) {
  const top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, y0 = Math.max(o.y, top - 50), W = woodCol(0x3e1c30, 0x7c3a44), G = metalOf(0x9a6a24, 0xffd880); m.add(new THREE.BoxGeometry(o.w - 0.04, top - y0 - 0.3, 5.2, Math.max(1, Math.round(o.w / 2.5)), Math.max(1, Math.round((top - y0) / 2.5)), 1).translate((x0 + x1) / 2, (y0 + top - 0.3) / 2, -1.1 - back), (x, y, z, q) => { W(x, y, z, q); q.multiplyScalar(0.75 + 0.3 * noise(x * 0.4, y * 0.4, z)); });
  lump(m, { ...o, y: top - 0.42, h: 0.42 }, (c, _n, q) => { woodCol(0x6a3038, 0xb4685a)(c.x, c.y, c.z, q); }, { round: 0.12, roll: 0.1, zF: 1.74 - back, zB: -3.95 - back, step: 1 });
  const nx = Math.max(1, Math.round(o.w / 3.6)), w = o.w / nx; for (let j = 0, y = top - 0.8; y > y0 + 0.9; y -= 3.2, j++) { const h = Math.min(2.7, y - y0 - 0.2); if (h < 0.7) break; for (let i = 0; i < nx; i++) { const a = x0 + i * w + 0.3, b = x0 + (i + 1) * w - 0.3; box(m, a, b, y - h, y, 1.44 - back, 1.56 - back, woodCol(0x54263a, 0x93484c)); for (const [p, q, r, s] of [[a, b, y - 0.12, y], [a, b, y - h, y - h + 0.12], [a, a + 0.12, y - h, y], [b - 0.12, b, y - h, y]] as const) box(m, p, q, r, s, 1.5 - back, 1.66 - back, G); if (h > 1.8 && b - a > 1.6 && h1(i * 3 + j * 7 + seed) > 0.45) { const X = (a + b) / 2, Y = y - h / 2, R = Math.min(h, b - a) * 0.26; m.add(new THREE.TorusGeometry(R, 0.07, 4, 16).translate(X, Y, 1.62 - back), G); for (let k = 0; k < 4; k++) m.add(new THREE.SphereGeometry(R * 0.36, 7, 4, 0, Math.PI).scale(1, 1, 0.4).translate(X + Math.cos(k * 1.571 + 0.785) * R * 0.5, Y + Math.sin(k * 1.571 + 0.785) * R * 0.5, 1.6 - back), G); } } }
  if (roof) for (let i = 0; i < nx; i++) { const X = x0 + (i + 0.5) * w; m.add(lathe([[0, -0.75], [0.16, -0.6], [0.1, -0.42], [0.3, -0.2], [0.34, 0]], 12).translate(X, o.y, 1 - back), G); }
}
function stoneOf(m: Mesher, o: Solid, seed: number) {
  const top = o.y + o.h; lump(m, o, (c, n, q, d) => { const l = d * 0.7 + noise(c.x * 0.3, 2) * 1.2, i = Math.floor(l); mixc(q, h1(i + seed) > 0.5 ? 0x5a4a72 : 0x4a4068, 0x8a7496, noise(c.x * 1.2, c.y * 1.6, c.z)); if (n.y > 0.6) q.lerp(Q.set(0x4f9088), 0.45 * smoothstep(noise(c.x * 0.8, 3, c.z), 0.3, 0.7)); q.multiplyScalar(1 - 0.45 * smoothstep(d, 1, 8)); if (Math.abs(l - i) < 0.06) q.multiplyScalar(0.72); }, { round: 0.8, rough: 0.42, roll: 0.26, zF: 1.66, zB: -4.4, step: 0.6 });
  const r = rng(Math.floor(seed * 37) + 5); for (let i = 0; i < o.w * 0.3; i++) pebble(m, o.x + 0.6 + r() * Math.max(0.1, o.w - 1.2), top - 0.6 - r() * Math.min(4, Math.max(0.1, o.h - 1)), 1.5, 0.12 + r() * 0.26, [0x8a7aa0, 0x6fa89c, 0xb08a9a][i % 3], r() * 99);
}
/** The bellows ship: planks, brass, and leather that is folded like an accordion. */
function shipOf(m: Mesher, o: Solid, seed: number) {
  const top = o.y + o.h, h = Math.min(o.h, 12); lump(m, { ...o, y: top - h, h }, (c, n, q, d) => { woodCol(0x5a2430, 0xb45a48)(c.x, c.y, c.z, q); if (n.y > 0.6) { woodCol(0x8a5a44, 0xdca878)(c.x, c.z, c.y, q); if (Math.abs(((c.x * 0.8 + 90) % 1) - 0.5) > 0.46) q.multiplyScalar(0.55); } if (d > 0.5) { const f = Math.abs((((d - 0.5) * 0.9 + 9) % 1) - 0.5) * 2; q.multiplyScalar(0.55 + 0.6 * f); } }, { round: 0.3, roll: 0.14, zF: 1.6, zB: -3.8, step: 0.6 });
  box(m, o.x - 0.02, o.x + o.w + 0.02, top - 0.46, top - 0.2, 1.42, 1.76, metalOf(0x9a6a24, 0xffd880)); for (let x = o.x + 0.4; x < o.x + o.w - 0.2; x += 1.1) m.add(new THREE.SphereGeometry(0.08, 6, 4).translate(x, top - 0.33, 1.78), 0xfff0c0); void seed;
}
export function solid(b: Bags, o: Solid, seed: number, joinL: boolean, joinR: boolean) {
  // A floor as long as a level is built in lengths, so that only what is in the picture is drawn. They reach into each other a little, for their ends are round.
  if ((o.skin === 'case' || o.skin === 'stone' || o.skin === 'brass' || o.skin === 'ship') && o.w > 40) { const n = Math.round(o.w / 25), w = o.w / n, lap = o.skin === 'case' ? 0.15 : 0.9; for (let i = 0; i < n; i++) { const a = i ? lap : 0, c = i < n - 1 ? lap : 0; solid(b, { ...o, x: o.x + i * w - a, w: w + a + c }, seed + i, joinL, joinR); } return; }
  const x = o.x + o.w / 2, top = o.y + o.h, m = b.firm.at(x), roof = o.y > -3 && o.h > 1.8;
  switch (o.skin) {
    case undefined: bank(b, o, LAND, seed, joinL, joinR); break;
    case 'pipe': pipeAt(m, x, -0.2, Math.max(o.y, top - 15), top, o.w / 2, seed, undefined, true, true, 26, lets(o)); break;
    case 'hang': hanging(m, o, seed, lets(o)); break;
    case 'ductl': duct(m, o, seed, true, lets(o)); break;
    case 'ductr': duct(m, o, seed, false, lets(o)); break;
    case 'brass': platesOf(m, o, seed, 0x7a4a30, 0xd89a5a, 0xf0c060, 0xfff0c0); break;
    case 'case': caseOf(m, o, seed, roof); break;
    case 'rank': rank(m, o, seed); break;
    case 'stone': stoneOf(m, o, seed); break;
    case 'ship': shipOf(m, o, seed); break;
    default: bank(b, o, LAND, seed, joinL, joinR);
  }
}
/** A thin floor: a plank of brass with a row of small pipes under it. */
export function thinFloor(b: Bags, o: Solid, seed: number) {
  const m = b.firm.at(o.x + o.w / 2), top = o.y + o.h; lump(m, { ...o, y: top - 0.24, h: 0.24 }, (c, n, q) => { metalOf(0x9a5a30, 0xf0c060)(c.x, c.y, c.z, q); if (n.y > 0.6) q.lerp(Q.set(0xffe8b0), 0.25); }, { round: 0.3, roll: 0.08, zF: 1.4, zB: -2.6, step: 0.9 });
  const n = Math.max(2, Math.round(o.w / 0.44)), w = o.w / n; for (let i = 0; i < n; i++) { const X = o.x + (i + 0.5) * w, u = (i + 0.5) / n - 0.5, l = 0.5 + 1.1 * (1 - 4 * u * u) + 0.12 * h1(i + seed), M = METALS[(Math.floor(seed) + i) % 4]; m.add(new THREE.CylinderGeometry(w * 0.42, w * 0.42, l, 7, 1, true).translate(X, top - 0.22 - l / 2, 0.7), around(X, 0.7, M, i)); m.add(new THREE.ConeGeometry(w * 0.42, 0.22, 7, 1, true).rotateX(Math.PI).translate(X, top - 0.33 - l, 0.7), M[0]); }
}

// ------------------------------------------------------------------ what stands about
/** A trumpet flower: a stalk with a brass bell. */
export function trumpet(b: Bags, x: number, y: number, z: number, h: number, face: number, seed: number) {
  const m = b.firm.at(x), M = METALS[Math.floor(h1(seed) * 3)], l = 0.5 + 0.4 * h1(seed * 3), a = face > 0 ? 1 : -1; stalk(m, [[x, y - 0.2, z], [x - a * 0.3, y + h * 0.5, z], [x - a * 0.1, y + h * 0.9, z], [x + a * 0.5, y + h, z + 0.1]], 0.07, 0.09, metalOf(M[0], M[1]), 10, 7);
  m.add(lathe([[0.08, 0], [0.12, l * 0.5], [0.24, l * 0.8], [0.52, l], [0.56, l + 0.02], [0.22, l * 0.78], [0.06, 0.2]], 18).rotateZ(-a * 1.25).translate(x + a * 0.46, y + h, z + 0.1), metalOf(M[0], M[2]));
}
/** Pipes far away, a whole rank of them, in the haze. */
export function farRank(m: Mesher, x: number, y: number, z: number, n: number, w: number, h: number, seed: number) { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, l = h * (0.55 + 0.45 * Math.cos(u * 5.4 + seed)) * (0.9 + 0.2 * h1(i + seed)), X = x + u * n * w, M = METALS[Math.floor(h1(i * 1.9 + seed) * 4)]; m.add(new THREE.CylinderGeometry(w * 0.47, w * 0.47, l, 7, 1, true, -Math.PI / 2, Math.PI).translate(X, y + l / 2, z), around(X, z, M, i + seed)); m.add(new THREE.CircleGeometry(w * 0.42, 8).rotateX(-1.57).translate(X, y + l, z), 0x2a1630); m.add(new THREE.BoxGeometry(w * 0.5, 0.22, 0.05).translate(X, y + l * 0.3, z + w * 0.47), 0x1c0e22); } box(m, x - n * w / 2 - 0.3, x + n * w / 2 + 0.3, y - 1, y + 0.7, z - w, z + w * 0.7, woodCol(0x4a2034, 0x8a4048)); }
/** A sheet of music that the wind has left lying, or that hangs in the air. */
export function page(b: Bags, x: number, y: number, z: number, s: number, seed: number) { const a = h1(seed) * 6.28, t = (h1(seed * 3) - 0.5) * 0.8; sheet(b.thin.at(x), 8, 6, (u, v) => { const X = (v - 0.5) * s * 0.8, Y = (u - 0.5) * s * 1.1; return [x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t) + 0.1 * s * Math.sin(v * 5 + a), z + 0.16 * s * Math.sin(u * 4 + a)]; }, (u, v, q) => { q.set(CREAM); const l = (u * 14) % 7; if (l > 1 && l < 6 && Math.abs(l % 1 - 0.5) < 0.2 && v > 0.08 && v < 0.92) q.set(0x8a7a7a); if (h1(Math.floor(u * 14) * 7 + Math.floor(v * 9) + seed) > 0.8) q.set(INK); }, u => 0.12 * u); }
/** A house of somebody who lives between the pipes: the bell of a horn upside down, a door, light. */
export function hornHouse(b: Bags, x: number, y: number, z: number, s: number, seed: number) { const m = b.firm.at(x), M = METALS[Math.floor(h1(seed) * 3)]; m.add(new THREE.CylinderGeometry(1.5 * s, 1.65 * s, 2.2 * s, 16).translate(x, y + 1.1 * s, z), (X, Y, Z, q) => mixc(q, 0xe8d0b0, 0xb98a80, noise(X, Y * 2, Z))); m.add(lathe([[2.4 * s, 0], [1.7 * s, 0.4 * s], [0.9 * s, 1.3 * s], [0.42 * s, 2.6 * s], [0.3 * s, 4 * s], [0.44 * s, 4.1 * s], [0.44 * s, 4.3 * s], [0, 4.3 * s]], 18).translate(x, y + 2.1 * s, z), around(x, z, M, seed)); b.glow.at(x).add(new THREE.CircleGeometry(0.34 * s, 18).translate(x + 0.7 * s, y + 1.4 * s, z + 1.5 * s), 0xffc868); m.add(new THREE.TorusGeometry(0.36 * s, 0.07, 6, 20).translate(x + 0.7 * s, y + 1.4 * s, z + 1.5 * s), WINE); m.add(new THREE.BoxGeometry(0.8 * s, 1.4 * s, 0.1).translate(x - 0.4 * s, y + 0.7 * s, z + 1.64 * s), WINE); b.glows.add(x + 0.7 * s, y + 1.4 * s, z + 1.8 * s, 2.6 * s, 0xffa848, 0.5); }
