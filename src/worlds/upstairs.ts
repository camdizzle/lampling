/** The Sea Upstairs: one long bare ridge of slate and heather in the dead of night, and over it, on the wrong side of the air, the sea. Boats lie on it keel up and mast down, and whoever sleeps in them has not noticed.
 * All the light comes from above. No house stands here, and nothing below the ridge but mist. docs/world3/sheet.md, place 4. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import type { Frame, Scenery } from '../contracts';
import { createFloats } from '../floats';
import { level } from '../level';
import { nightAir, skyOf } from '../sea';
import { createSleepers } from '../sleepers';
import { Build, PLANK, glows, mixed, type Glow, type P3 } from './ferry-kit';
import { dens, type Den } from './ferry-dens';
import { BELLS, LINEN, SAIL, SLATE, TURF, ceil, dew, heath, mist, ridgeStuff, topAt, vault } from './upstairs-kit';
import { SEAS } from '../levels/upstairs';
import { C, LIGHT, SEA } from './upstairs-look';

/** Rooms in the slate: middle, how deep under the path their floor lies, how wide and high. */
const DENS: [number, number, number, number, Den['kind']][] = [[-6.4, 2.7, 2.8, 1.9, 'bed'], [3.4, 2.85, 3, 2, 'kettle'], [14.6, 3.15, 2.6, 1.8, 'nest'], [28.6, 2.75, 2.8, 1.9, 'jars'], [47.4, 3.25, 2.6, 1.8, 'bed'], [55.2, 2.85, 3, 2, 'nest'], [64.4, 3.05, 2.6, 1.8, 'kettle'], [82.4, 2.95, 2.8, 1.9, 'nest'], [93, 3.15, 3, 2, 'bed'], [103.6, 2.85, 2.6, 1.8, 'jars'], [113, 3.15, 3, 2, 'kettle'], [123, 2.85, 2.8, 1.9, 'bed'], [133, 3.15, 2.6, 1.8, 'nest'], [143, 2.95, 2.8, 1.9, 'jars'], [153.6, 3.05, 3, 2, 'bed'], [179.6, 2.95, 2.4, 1.7, 'nest'], [191.4, 2.85, 3, 2, 'kettle'], [200.8, 3.25, 2.6, 1.8, 'bed'], [209.4, 2.85, 2.8, 1.9, 'nest'], [226, 3.05, 3, 2, 'jars'], [236, 2.85, 3, 2, 'bed']];
/** A boat, made the right way up and then hung from the sea by its keel. `s`: how large. */
function boat(b: Build, x: number, y: number, z: number, s: number, hull: number, sail: number, turn: number, lit: Glow[] | null, far = false) {
  b.push(x, y, z, turn, [s, -s, s], 0, 0.05 * Math.sin(x * 1.7)); const L = 2.7, wide = (u: number) => 1.05 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.6), rim = (u: number) => 0.5 + 0.42 * u * u, nu = far ? 8 : 16, nv = far ? 4 : 8;
  // Its planks run lengthwise; under the water line it is white.
  const shell = (u: number, v: number, g = 1): P3 => { const a = u * 2 - 1, e = v * 2 - 1, k = Math.sign(e) * Math.pow(Math.abs(e), 0.8), d = 0.75 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 3.5)), 0.7); return [a * L * (1 + 0.06 * Math.abs(e)) * g, -d + (rim(a) + d) * Math.pow(Math.abs(e), 2.2), k * wide(a) * g]; };
  b.skin((u, v) => shell(u, v), nu, nv, (_x, Y, _z, o) => { const h = Math.abs(Y - y) / s; o.set(Y > y - 0.03 * s ? 0xf4e8dc : hull).multiplyScalar(h > 0.36 && Y < y ? 0.82 : 1); }, PLANK, 0.05);
  if (!far) { b.skin((u, v) => shell(u, 1 - v, 0.93), 12, 6, mixed(C.plank, 0x6a4a50, 0.35), PLANK); for (const e of [1, -1]) b.rope(0xf8e8d0, Array.from({ length: 9 }, (_, i) => { const a = i / 4 - 1; return [a * L * 1.06, rim(a) + 0.02, e * wide(a)]; }), 0.06, 14, 5, 0, 0.08); for (const q of [-0.9, 0.7]) b.box(C.plank, 0.35, 0.07, 1.7, q, 0.32, 0, PLANK); b.box(hull, 3.4, 0.3, 0.1, 0, -1.02, 0, PLANK); }
  b.sway = 0; const T = 5.1, tip = (h: number) => 0.02 + 0.045 * Math.max(0, h); const top = (h: number, X = 0.1): P3 => [X, h, 0]; b.beam(C.plank, top(-0.2), top(T), 0.1, 0.055, far ? 4 : 7, PLANK); b.beam(C.plank, [0.1, 0.95, 0], [2.6, 1.3, 0.35], 0.055, 0.045, 5, PLANK);
  // The sail: striped, full of a wind that nobody down here feels.
  b.skin((u, v) => { const h = 1.1 + v * 3.6, w = 2.35 * (1 - v) + 0.05; return [0.2 + u * w, h + 0.32 * u * (1 - v), 0.12 + (0.35 + 0.5 * Math.sin(u * 3)) * (1 - v) * Math.sin(Math.min(1, v * 1.4 + 0.25) * 3)]; }, far ? 5 : 9, far ? 7 : 12, sail, SAIL, 0.13);
  if (!far) { b.skin((u, v) => { const h = 1.0 + v * 3.3; return [-0.05 - u * (1 - v) * 1.9, h, 0.1 + 0.4 * Math.sin(u * 3) * (1 - v)]; }, 6, 6, 0xe8e0ff, 0, 0.12); b.cut(sail, [[0.1, T - 0.02], [1.1, T - 0.2], [0.1, T - 0.42]], 0.02, 0); for (const e of [1, -1]) b.beam(0xd8c0a8, [0.1, T - 0.3, 0], [-2.3, 0.7, e * 0.4], 0.018, 0.018, 3); }
  void tip; b.pop();
  if (lit) { const Y = y - (T + 0.62) * s; b.lamp(x + 0.1 * s, Y, z, C.hut, 1.15 * s, 0x5a3040, 2.1); lit.push({ x: x + 0.1 * s, y: Y + 0.25, z: z + 0.3, s: 1.75 * s, c: C.hut, a: far ? 0.3 : 0.44, live: 0.2 }); if (!far) lit.push({ x: x + 0.1 * s, y: y - 0.3, z, s: 3 * s, c: 0xff9a40, a: 0.12 }); }
}

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), sky = vault(), r = rng(77), stone = ridgeStuff(), wood = ridgeStuff({ roughness: 0.6 }), lamps: Glow[] = [], x0 = -22, x1 = 254; group.add(skyOf(SEA), sky.mesh);
  const g = level.solids.filter(o => o.kind === 'ground').sort((a, b) => a.x - b.x), b = new Build(), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];

  // The ridge. Its face: slates that stand on edge like books, in three rows, each deeper in the dark.
  const face = (h: number, deep: number) => mixed(h > 0.5 ? mixed(C.slateLight, 0x7a94c0, r() * 0.5) : mixed(0x35507c, C.slateLight, r() * 0.7), 0x070c22, Math.min(0.94, deep));
  for (const o of g) {
    const top = o.y + o.h, a = o.x, z = o.x + o.w, wallL = topAt(a - 0.3) < top - 1, wallR = topAt(z + 0.3) < top - 1;
    for (let x = a; x < z - 0.02;) { const w = Math.min(z - x, 0.45 + r() * 0.95), q = z - x - w < 0.4 ? z - x : w, lip = r() < 0.35 ? 0.05 + r() * 0.3 : 0, h = 1.3 + r() * 1.8, d = 1.62 + r() * 0.36; b.box(face(r(), 0), q - 0.03, h - lip, 1.1, x + q / 2, top - h, d - 0.55, SLATE, 0, 1); x += q; }
    for (let x = a - 0.1; x < z;) { const w = 0.9 + r() * 1.5, h = 2 + r() * 2.4; b.push(x + w / 2, top - 1.1 - r() * 0.7, 0, 0, 1, 0, 0.05 * (r() - 0.5)); b.box(face(0.2 + r() * 0.5, 0.3), Math.min(w, z - x + 0.1), h, 1.6, 0, -h, 0.62 + r() * 0.3, SLATE); b.pop(); x += w * 0.92; }
    for (let k = 0; k < 4; k++) for (let x = a - 0.2; x < z;) { const w = 1.6 + r() * 2.4, h = 3.6 + r() * 2; b.push(x + w / 2, top - 3 - k * 3.4 - r(), 0, 0, 1, 0, 0.08 * (r() - 0.5)); b.box(face(r() * 0.4, 0.56 + k * 0.12), Math.min(w, z - x + 0.3), h, 1.8, 0, -h, 0.3 + r() * 0.5 - k * 0.2, SLATE); b.pop(); x += w * 0.9; }
    // Where it breaks off, the slates look to the side.
    for (const [on, X, s] of [[wallL, a, 1], [wallR, z, -1]] as const) if (on) { const low = Math.max(topAt(X - s * 0.3), top - 14); for (let Z = 1.7; Z > -4.6;) { const w = 0.6 + r() * 0.9; for (let y = top - (r() < 0.4 ? r() * 0.3 : 0), n = 0; y > low - 0.4; n++) { const h = 1.5 + r() * 2.2, out = 0.03 + r() * 0.1; b.box(face(r(), n * 0.14), out + 0.3, h, w - 0.03, X + s * (0.15 - out / 2 + 0.03), Math.max(low - 0.5, y - h), Z - w / 2, SLATE); y -= h * 0.96; } Z -= w; } }
    // What he walks on: worn slate in the middle, turf at both sides.
    b.skin((u, v) => { const X = a + u * o.w, Z = 1.55 - v * 5.2, back = THREE.MathUtils.smoothstep(-Z, 1.4, 3.4); return [X, top - 0.012 + back * (0.1 + 0.5 * noise(X * 0.7, 5)) - (v < 0.01 ? 0.04 : 0), Z]; }, Math.max(2, Math.round(o.w * 1.2)), 6, (X, _Y, Z, c) => { const path = Math.exp(-((Z + 0.1) ** 2) / 1.3); c.set(mixed(0x2c4a74, 0x5a74a4, path)).multiplyScalar(0.8 + 0.35 * noise(X * 0.8, Z)); }, TURF);
  }
  // Heather land behind the path, which falls away into nothing.
  b.skin((u, v) => { const X = x0 + u * (x1 - x0), h = heath(X), n = noise(X * 0.28, 4) - 0.3, Z = [-3.1, -4.4, -6.2, -8.4, -10.5][Math.round(v * 4)], Y = [0.25, 0.7 + n * 1.3, 0.75 + n * 2, -1.6 + n, -9][Math.round(v * 4)]; return [X, h + Y + 0.35 * noise(X * 0.9, v * 9), Z]; }, 330, 4, (X, Y, Z, c) => { const n = noise(X * 0.35, Z * 0.4); c.set(mixed(mixed(0x24406a, 0x4a3478, n), 0x060a1c, THREE.MathUtils.smoothstep(heath(X) - Y, 0.4, 5))); }, TURF);

  // Standing slates, and cairns, which somebody has piled up to find the way home.
  const slab = (x: number, z: number, h: number, lean: number) => { const y = Z(x, z); b.push(x, y - 0.3, z, (r() - 0.5) * 0.7, 1, 0, lean); b.box(mixed(C.slateLight, 0x8aa4d0, r() * 0.6), 0.7 + h * 0.16, h, 0.3 + r() * 0.2, 0, 0, 0, SLATE, 0, 0.72); b.pop(); }, Z = (x: number, z: number) => (z > -3 ? topAt(x) : heath(x) + 0.3);
  const cairn = (x: number, z: number, s: number, light = false) => { let y = Z(x, z) - 0.08; for (let j = 0; j < 7; j++) { const w = (0.95 - j * 0.115) * s, h = (0.3 + r() * 0.12) * s; b.ball(mixed(C.cairn, j % 2 ? 0x4a6490 : 0x8a9cc4, r() * 0.6), w * 0.72, x + (r() - 0.5) * 0.18 * s, y + h * 0.5, z + (r() - 0.5) * 0.1, SLATE, 0, (h / w) * 0.86, 10, 0.25); y += h * 0.92; } if (light) { b.lamp(x, y - 0.02, z, C.hut, 1.2, 0x5a3040, 2.1); lamps.push({ x, y: y + 0.3, z: z + 0.3, s: 2.6, c: C.hut, a: 0.6, live: 0.3 }); } };
  for (const [x, z, h, l] of [[-9, -2.8, 3.4, 0.1], [-6.6, -3.6, 2.2, -0.12], [15.6, -4, 2.8, 0.14], [23.4, -3.4, 1.9, -0.16], [36.4, -4.4, 3.8, 0.08], [48.6, -3.4, 2.6, 0.16], [66.4, -4, 3.2, -0.1], [68.8, -4.6, 2, 0.2], [84.6, -4.4, 3, 0.1], [116, -4, 3.1, -0.14], [125, -4.2, 2.6, 0.12], [134.6, -3.8, 3, -0.1], [146, -4, 2.4, 0.14], [158.6, -4, 2.8, 0.1], [169, -3.6, 2.2, -0.1], [195, -4, 3.4, 0.1], [208.6, -4.2, 2.6, -0.12], [227, -3.8, 3, 0.12], [241, -3.4, 3.6, 0.08]]) slab(x, z, h, l);
  for (const [x, z, s, l] of [[4.4, -3.6, 1.1, 0], [17.4, -3.2, 0.8, 0], [46.4, -3.6, 1.1, 1], [79.6, -3.8, 1, 0], [101.8, -3.2, 1.5, 1], [113.4, -3.4, 1.15, 0], [115.4, -4.4, 0.8, 0], [120.4, -3.8, 1.1, 0], [140.6, -3.6, 1, 1], [152.6, -3.4, 1.2, 0], [180.4, -3.5, 1.1, 1], [190.4, -3.6, 1, 0], [231, -3.4, 1.4, 1], [243, -3, 1.1, 0]]) cairn(x, z, s, !!l);
  // The table: two slates on edge, and a flat one laid across. He can stand on it.
  for (const o of level.solids) if (o.kind === 'leaf') { const top = o.y + o.h, f = topAt(o.x + o.w / 2), m = o.x + o.w / 2; b.push(m, top - 0.42, -0.2, 0, 1, 0, 0); b.box(0x8aa2d0, o.w + 0.1, 0.42, 2.9, 0, 0, 0, SLATE, 0.03, 0.97); b.box(0x4a6490, o.w - 0.4, 0.3, 2.4, 0.1, -0.28, 0, SLATE); b.pop(); if (f > top - 6 && f < top - 1) for (const [X, l] of [[o.x + 0.55, -0.05], [o.x + o.w - 0.6, 0.06]]) { b.push(X, f - 0.1, -1.25, 0, 1, 0, l); b.box(mixed(C.slateLight, 0x7a94c0, r()), 0.55, top - f - 0.4, 1.1, 0, 0, 0, SLATE, 0, 0.85); b.pop(); } else for (const q of [-0.7, 0.1, 0.9]) b.box(0x35507c, 0.5, 1.2 + r(), 0.8, m + q, top - 2 - r() * 0.4, -0.5, SLATE); }
  // Below the path, in the slate, somebody small has dug in, and sleeps. Nobody down here has heard a thing.
  dens(b, lamps, DENS.map(([x, d, w, h, kind], i) => ({ x, y: topAt(x) - d, z: 2.01, w, h, kind, side: i & 1 ? 1 : -1 })));
  // And between the slates lie snails of stone, older than the night.
  for (let x = -9; x < 244; x += 7 + r() * 6) { const y = topAt(x), R = 0.55 + r() * 0.75, Y = y - 4.6 - r() * 4.6, q = r() * 6; if (y < -9 || topAt(x - 1.4) < y - 1 || topAt(x + 1.4) < y - 1) continue; b.rope((_X, _Y, _Z, c) => c.set(mixed(0x5a78b8, 0x9ab0e0, r() * 0.5)), Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = q + u * 15, d = R * (1 - 0.94 * Math.pow(u, 0.8)); return [x + Math.cos(a) * d, Y + Math.sin(a) * d, 1.9 + 0.12 * u]; }), t => R * 0.2 * (1 - 0.8 * t) + 0.02, 54, 6, SLATE, 0.05); }
  group.add(b.pieces(stone, 28));

  // Grass, bent by the same wind that fills the sails; heather; cottongrass, soft as what falls from above.
  const t = new Build(), tuft = (x: number, y: number, z: number, s: number) => { const n = 7 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const h = (0.45 + r() * 0.6) * s; t.blade(x + (r() - 0.5) * 0.55 * s, y - 0.05, z + (r() - 0.5) * 0.3, h, 0.035 + 0.02 * r(), (0.25 + r() * 0.65) * h * 1.2, 0.1 * (r() - 0.5), mixed(0x33507c, C.grass, r()), mixed(C.grass, 0xc8d8f4, r()), (r() - 0.5) * 0.8); } };
  const cotton = (x: number, y: number, z: number, s: number) => { for (let i = 0; i < 3; i++) { const X = x + (r() - 0.5) * 0.7, h = (0.55 + r() * 0.5) * s, dx = 0.12 + r() * 0.2; t.blade(X, y - 0.05, z, h, 0.03, dx, 0, 0x5a78a0, 0x9ab0d0); t.sway = 0.05 + h * 0.1; t.ball(0xf4f0ff, 0.1 * s, X + dx, y + h, z, 0, 0.16, 1.25, 7, 0.5); t.sway = 0; } };
  const free = (x: number) => level.solids.some(o => o.kind === 'ground' && x > o.x + 0.25 && x < o.x + o.w - 0.25 && Math.abs(topAt(x) - o.y - o.h) < 0.01);
  for (let x = -13.6; x < 246; x += 0.24 + r() * 0.36) { if (!free(x)) continue; const y = topAt(x), k = noise(x * 0.21, 8); if (r() < 0.3 + k * 0.7) tuft(x, y, -1.7 - r() * 1.5, 0.8 + r() * 0.9); if (r() < k * 0.5) tuft(x, y - 0.03, 1.25 + r() * 0.35, 0.4 + r() * 0.35); if (r() < 0.55) tuft(x, heath(x) + 0.5 + r() * 0.4, -3.6 - r() * 2.4, 1 + r() * 1.1); if (r() < (noise(x * 0.13, 2) > 0.55 ? 0.5 : 0.06)) cotton(x, r() < 0.5 ? y : heath(x) + 0.5, r() < 0.5 ? -1.8 : -3.8 - r(), 0.9 + r() * 0.5); }
  group.add(t.pieces(stone, 26, false));
  const sprig = new Build(); for (let i = 0; i < 9; i++) { const A = i * 2.4, R = 0.1 + 0.36 * Math.sqrt(i / 9), h = 0.62 - R * 0.55 + r() * 0.16, X = Math.cos(A) * R, Q = Math.sin(A) * R * 0.8, dx = Math.cos(A) * 0.18 + 0.1, dz = Math.sin(A) * 0.14; sprig.sway = 0.03; sprig.skin((u, v) => { const k = [0.02, 0.095, 0.08, 0.004][Math.round(v * 3)] * 1.25, B = u * Math.PI * 2; return [X + dx * v + Math.sin(B) * k, h * (0.18 + 0.82 * v), Q + dz * v + Math.cos(B) * k]; }, 3, 3, (_a, Y, _b, c) => { c.setScalar(0.42 + 0.75 * THREE.MathUtils.smoothstep(Y, 0.1, 0.6)); }, BELLS, 0.05, true); }
  sprig.sway = 0; const bush = sprig.geometry(), spots: [number, number, number, number, number][] = [];
  for (let x = -13.8; x < 246; x += 0.2 + r() * 0.3) { const k = noise(x * 0.17, 21), Y = topAt(x); if (Y < -9) continue; if (r() < 0.25 + k) spots.push([x, heath(x) + 0.45 + 0.3 * noise(x * 0.9, 3), -3.3 - r() * 2.8, 0.9 + r() * 0.9, r()]); if (free(x) && r() < k * 0.75) spots.push([x, Y - 0.05, -1.75 - r() * 1.1, 0.65 + r() * 0.6, r()]); if (free(x) && k > 0.55 && r() < 0.35) spots.push([x, Y - 0.12, 1.3 + r() * 0.25, 0.4 + r() * 0.25, r()]); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Yx = new THREE.Vector3(0, 1, 0), K = new THREE.Color(), rows = new Map<number, typeof spots>(); for (const s of spots) { const k = Math.floor(s[0] / 27); if (!rows.has(k)) rows.set(k, []); rows.get(k)!.push(s); }
  for (const l of rows.values()) { const m = new THREE.InstancedMesh(bush, stone, l.length); l.forEach(([x, y, z, s, c], i) => { m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Yx, c * 40), S.set(s, s * (0.8 + c * 0.3), s))); m.setColorAt(i, K.set(C.heather[Math.floor(c * 2.99)]).multiplyScalar(1.1)); }); m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); }

  // The boats. Those close by hang still over the path; behind them a whole harbour, down to a point of light.
  const w = new Build(), far = new Build(), hulls = [C.keel, 0x1fa898, 0xf0b040, 0xa858d8, 0x2a6ae8, 0xf07ab0], farLamps: Glow[] = [];
  for (const [x, z, s, c, a] of [[-8, -5.2, 1.05, 1, 0.2], [7.6, -4.4, 1.1, 0, -0.15], [24.4, -6.4, 1.05, 3, 0.18], [36.6, -4.6, 1.1, 2, 0.25], [51.6, -3.2, 1.05, 1, 0.12], [64.6, -1.9, 1, 0, -0.1], [80, -5, 1.15, 3, 0.2], [91, -7, 1, 4, -0.2], [102.6, -3.6, 1.05, 2, 0.15], [111.8, -2.2, 0.95, 5, -0.12], [131.6, -5.4, 1.1, 0, 0.2], [148.6, -4.8, 1.1, 1, -0.2], [159.6, -5.4, 1, 3, 0.15], [174, -4.6, 1.05, 2, 0.16], [183.4, -6, 1, 0, -0.15], [209, -4.6, 1.05, 0, 0.2], [227.6, -4.6, 1.1, 3, -0.15], [240.6, -5, 1, 1, 0.2]] as const) boat(w, x, ceil(x) - 0.16, z, s, hulls[c], hulls[(c + 2) % 6], a, lamps);
  for (let i = 0; i < 48; i++) { const x = -60 + ((i * 0.6180339) % 1) * 370, z = -13 - Math.pow((i * 0.7548776) % 1, 1.5) * 120, s = 1.05 + r() * 0.4; boat(far, x, 0, z, s, mixed(hulls[i % 6], 0x2038c8, Math.min(0.55, -z / 160)), pick(hulls), 0.6 * (r() - 0.5), farLamps, true); }
  // Three great ones, with lamps strung from mast to mast.
  for (const [X, Z, q, c1, c2] of [[26, -74, 2.9, 0x5a4ac8, 0x8a8ae0], [134, -80, 3.1, 0x3a5ad0, 0x9a80d8], [214, -72, 2.8, 0x4a50c8, 0x80a0e0]] as const) { far.push(X, 0, Z, 0.12, [q, -q, q]); far.skin((u, v) => { const a = u * 2 - 1, e = v * 2 - 1, k = Math.sign(e) * Math.pow(Math.abs(e), 0.8); return [a * 6.4 * (1 + 0.05 * Math.abs(e)), -0.9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 4)), 0.7) + (1 + 0.8 * a * a * a * a + 0.9) * Math.pow(Math.abs(e), 2.4), k * 1.5 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 3)), 0.6)]; }, 18, 6, mixed(c1, 0x2038c8, 0.3), PLANK, 0.1);
    for (const [m, h] of [[-3.8, 6.4], [0, 7.6], [3.7, 6]] as const) { far.beam(C.plank, [m, 0, 0], [m, h, 0], 0.12, 0.07, 5); for (const [y0, wide, tall] of [[1.7, 2.9, 1.9], [3.9, 2.2, 1.5]] as const) far.skin((u, v) => [m + (u - 0.5) * wide * (1 - 0.18 * v), y0 + v * tall, 0.2 + 0.4 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI)], 5, 5, m ? c2 : c1, LINEN, 0.06); farLamps.push({ x: X + m * q, y: -h * q - 0.5, z: Z, s: 5, c: C.hut, a: 0.3, live: 0.2 }); far.ball(C.hut, 0.24, m, h + 0.1, 0, 2, 2, 1, 8); }
    const line = (u: number) => [-6 + 12 * u, 1.9 + 4.9 * Math.pow(Math.sin(u * Math.PI), 0.6) + 0.2 * Math.cos(u * 25), 0.8]; far.rope(0x8090d0, Array.from({ length: 25 }, (_, i) => line(i / 24)), 0.025, 40, 3); for (let i = 0; i <= 24; i++) { const [x, y] = line(i / 24); far.ball([0xffd070, 0xff9a8a, 0x9af0e0][i % 3], 0.085, x, y, 0.8, 2, 1.8, 1, 6); } for (let i = 0; i < 9; i++) far.ball(0xffd080, 0.12, -4.4 + i * 1.1, 1.0, 1.42, 2, 1.7, 1, 7); far.pop(); }
  const near = w.pieces(wood, 48, false), fleet = new THREE.Group(); fleet.add(far.pieces(wood, 1000, false), glows(farLamps)); group.add(near, fleet, glows(lamps));
  // Glass floats, and people who sleep up there and lie, as they think, quite straight.
  const balls = createFloats(26, true); for (let i = 0; i < 46; i++) { const x = -20 + i * 6 + r() * 3, z = -2.6 - r() * 9; balls.put({ x, z, r: 0.28 + r() * 0.3, still: ceil(x) - 0.02 }); } group.add(balls.group);
  const over = new THREE.Group(), beds = createSleepers(); over.scale.y = -1; over.add(beds.group); group.add(over); for (const [i, [x, z]] of [[30.4, -7.6], [0.6, -7.4], [57.6, -8], [85.6, -6.6], [126, -7], [154, -7], [178.6, -7], [218.4, -8.4], [215, -5.6]].entries()) beds.put({ who: 40 + i * 3, x, y: -ceil(x) - 0.42, z, size: 1.25, face: i & 1 ? 1 : -1, light: () => 0 });
  // Mist, far down.
  group.add(mist(Array.from({ length: 40 }, (_, i): [number, number, number, number, number, number] => { const z = -12 - (i % 4) * 13; return [-30 + i * 7.6, -5.5 - (i % 3) * 1.6 + (i % 4) * 1.2, z, 17 + r() * 14, 4 + r() * 2.5, 0.5 - (i % 4) * 0.06]; }), 0x0c1440, 0x4458b8), dew(420, 0xa8c8ff));
  // The pieces of sea are sheets of their own, three to each: those out of the picture need not be drawn.
  const spare = () => { panes = group.parent?.getObjectByName('sea')?.children ?? []; for (const o of panes) o.frustumCulled = true; }; let panes: THREE.Object3D[] = [];
  let eye = ceil(level.start.x), spared = 0;
  return {
    group, horizon: air.color, sea: SEA, look: LIGHT,
    update(f: Frame, camera: THREE.PerspectiveCamera) { air.update(f.dawn); if (spared < 3) { spared++; spare(); } SEAS.forEach((w, i) => { const o = panes[i * 3]; if (!o) return; /* swimming up there he is seen clearly: the front of the piece he is in draws back behind him */ const z = f.hx > w.x - 1 && f.hx < w.x + w.w + 1 && f.hy > w.y - 0.4 ? -1.3 : 2.1; o.position.z += (z - o.position.z) * (1 - Math.exp(-6 * f.dt)); }); const to = Math.max(ceil(camera.position.x), camera.position.y + 4.4); eye = Math.abs(to - eye) > 9 ? to : eye + (to - eye) * (1 - Math.exp(-1.6 * f.dt)); sky.eye.value = eye; fleet.position.y = eye - 0.1; beds.update(f); balls.update(f); },
    setQuality() {},
  };
}
