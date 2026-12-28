/** The Town That Slept Through: everything he does not come to. Behind the houses of his way the land falls, street below street, to a harbour that lies dry; so the sea comes to him up a lane of lamps, and puts them out one after the other. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { COBBLE, GRASS, LAMP, PLANK, Kit, Stretches } from './town-kit';
import { DARK, farHouse, house } from './town-kit-houses';
import { GLASS, boat, cypress, glassFloat, nanaAfar, tree, type Glow } from './town-kit-things';
import { C } from './town-look';

const up = THREE.MathUtils.smoothstep, hill = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
/** Two lanes run down to the harbour: the middle of each, and how wide it is. The second is the canal. */
const lane = (z: number) => 19.4 + (-z - 5) * 0.16, canal = (z: number) => 78.5 + (-z - 5) * 0.06, half = (z: number) => 3.6 + (-z - 5) * 0.05;
const inLane = (x: number, z: number, more = 0) => Math.abs(x - lane(z)) < half(z) + more || Math.abs(x - canal(z)) < half(z) + 1 + more;
export function landY(x: number, z: number) {
  const d = -z - 5, fall = -1.15 * Math.min(1, Math.max(0, (d + 0.4) / 4.6)) - 8.3 * up(d, 3, 66) - 5 * up(d, 70, 130), rise = 27 * hill(x, -36, 27) * up(d, 8, 62) + 15 * hill(x, 98, 22) * up(d, 14, 66) + 24 * hill(x, 222, 34) * up(d, 6, 60) + 7 * hill(x, 52, 13) * up(d, 20, 60), low = Math.min(1, Math.max(0, (Math.min(Math.abs(x - lane(z)), Math.abs(x - canal(z))) - half(z)) / 9));
  return Math.max(fall, fall + rise * low) + (noise(x * 0.09, z * 0.09) - 0.5) * 1.2 * up(d, 4, 20) * low;
}
export function buildFar(group: THREE.Group, afloat: Kit, glow: Glow[]) {
  const r = rng(1213), st = new Stretches(60), near = new Stretches(36);
  // The ground.
  const nx = 78, nz = 27, X = (i: number) => -110 + i * 5, Z = (j: number) => (j < 2 ? -4.6 - j * 4.6 : -4.0 - j * 5.2 * (1 + j * 0.012)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X(i), z = Z(j), q = (a: number, b: number) => [X(a), landY(X(a), Z(b)), Z(b)], y = landY(x + 2.5, z - 2.5), street = inLane(x + 2.5, z - 2.5, 1) || -z < 13, harbour = -z > 62 && y < -6; (j < 1 && x > -25 && x < 212 ? near : st).at(x).quad([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], harbour ? 0xb86a72 : street ? 0xb86a80 : y > 1 ? 0x2a7a48 : 0x5a7a58, street ? COBBLE : GRASS); }
  // The lanes, each with its lamps.
  for (const mid of [lane, canal]) { const isC = mid === canal; for (let z = -5; z > -66; z -= 3) { const a = mid(z), b = mid(z - 3), w = half(z), v = half(z - 3), dy = 0.12; near.at(a).quad([[a - w, landY(a - w, z) + dy, z], [a + w, landY(a + w, z) + dy, z], [b + v, landY(b + v, z - 3) + dy, z - 3], [b - v, landY(b - v, z - 3) + dy, z - 3]], isC ? 0x8a4060 : 0xd08a98, COBBLE); }
    for (let z = -9, i = 0; z > -64; z -= 7.5, i++) for (const s of i % 2 ? [-1, 1] : [1, -1]) { if (isC && s < 0) continue; const x = mid(z) + s * (half(z) - 0.5), y = landY(x, z), k = near.at(x), h = 2.9; k.beam(0x1a4a4a, [x, y, z], [x, y + h, z], 0.08, 0.05, 5); k.turn(C.lamp, [[0.12, 0], [0.24, 0.12], [0.22, 0.4], [0.1, 0.55]], x, y + h, z, 7, LAMP, 2.4); k.turn(DARK, [[0.3, 0.5], [0.05, 0.8]], x, y + h, z, 7); glow.push({ x, y: y + h + 0.25, z: z + 0.2, s: 1.7, c: 0xff9a3a, a: 0.42, drowns: true }); } }
  // Houses. Those next to him have doors, jetties and flowers; behind them there are only windows and roofs.
  const pick = (a: number[]) => a[Math.floor(r() * a.length)], spots: [x: number, z: number, w: number, h: number, n: number][] = [[13.4, -8.5, 4.6, 6.4, 1], [12.4, -15, 4.6, 10.4, 2], [27.4, -9.6, 4.6, 9.8, 3], [28.6, -15.5, 4.4, 7, 5], [71, -9, 4.6, 9.8, 4], [87, -8.6, 4.4, 6.4, 6], [104.6, -9.4, 3.8, 6.4, 7], [109.6, -10, 4, 10, 8], [122.4, -11, 4.4, 9.8, 9], [133, -10.6, 4.6, 7.2, 10], [8, -9, 4.2, 5.4, 11], [3.2, -10, 4, 4.4, 12], [-2, -9.4, 4.6, 5.6, 13], [-7.4, -10, 4.2, 9.6, 14], [-12.8, -9.6, 4.4, 6.6, 15]];
  for (const [x, z, w, h, n] of spots) house(near.at(x), { x, y: landY(x, z), z, w, h: h - landY(x, z) * 0.7, d: 3.6, rise: 2.4, tile: C.roofs[n % 6], wall: C.walls[(n * 3) % 5], sea: 6.2 - landY(x, z), seed: n, lit: 0.78, sign: n % 3 ? undefined : n % 6, dormer: n % 2 === 0 });
  for (let j = 0; j < 13; j++) { const z0 = -16 - j * 5.2; for (let x = -92 - j * 3; x < 262; x += 4.7) { const X = x + (j % 2) * 2.3 + (r() - 0.5) * 1.5, z = z0 - r() * 1.6, y = landY(X, z), high = y - -9.4 * up(-z - 5, 0, 66); if (inLane(X, z, 1.7) || r() < 0.1 || (z < -58 && high < 3) || (j < 2 && spots.some(q => Math.abs(q[0] - X) < 4 && Math.abs(q[1] - z) < 4))) continue; if (X > 28 && X < 206 && j > 7 && high < 2.5 && r() < 0.5) continue;
    const s = X < lane(z) ? 1 : -1, side = Math.abs(X - lane(z)) < half(z) + 5, h = 3 + r() * 2.8 + (high < 2 ? 1.8 : 0), W = 2.9 + r() * 1.3; farHouse(st.at(X), X, y, z, W, h, 2.9 + r(), pick(C.walls), j < 4 ? pick(C.roofs) : pick([...C.farRoofs, ...C.roofs]), C.lamp, r, 0.82, 1.7, side ? s * 0.7 : (r() - 0.5) * 0.3); if (r() < 0.16) cypress(st.at(X), X + 2.4, y, z + 1.4, 5 + r() * 3, r() < 0.8 ? 0x1a6a4a : 0xe09a2a); else if (r() < 0.08) tree(st.at(X), X + 2.4, y, z + 1.6, 1.3, pick([0x2f8a4a, 0x4aa04a, 0xe08a3a])); } }
  // The harbour, dry: boats on their sides, balls of glass as large as a man, a small light at the end of each pier.
  for (let i = 0; i < 26; i++) { const z = -44 - r() * 46, x = i < 9 ? lane(z) + (r() - 0.5) * 16 : -20 + r() * 220; if (z > -62 && !inLane(x, z, -1.2)) continue; boat(afloat, x, landY(x, z), z, pick(C.roofs), r() * 6, 1.5 + r() * 0.8, true); }
  for (let i = 0; i < 90; i++) { const z = -6 - 74 * r() ** 0.8, a = r() < 0.5 ? (r() < 0.6 ? lane(z) + (r() - 0.5) * 2 * half(z) * 0.8 : canal(z) + (r() - 0.5) * half(z)) : -30 + r() * 236; if (z > -60 && !inLane(a, z, -0.6)) continue; glassFloat(afloat, a, landY(a, z), z, 0.35 + r() * 0.5 + (z < -60 ? 0.5 : 0), GLASS[i % 6]); }
  for (const x of [22, 34, 70, 96]) { const k = st.at(x), z = -70; k.box(C.wood, 1.8, 0.3, 26, x, -5.6, z - 8, PLANK); for (let i = 0; i < 5; i++) k.beam(C.wood, [x + 0.7, -12, z + 3 - i * 5], [x + 0.7, -5.4, z + 3 - i * 5], 0.16, 0.16, 5); k.beam(DARK, [x, -5.4, z - 20], [x, -2.8, z - 20], 0.1); k.ball(C.lamp, 0.42, x, -2.5, z - 20, LAMP, 2.4, 1.2, 8); }
  near.build(group, false, true); st.build(group, false, false);
  // Hills in the haze.
  const far = new Kit(); for (let i = 0; i < 24; i++) { const x = -260 + i * 26 + r() * 14, w = 15 + r() * 17, h = 7 + r() * 11; far.turn(i % 3 ? 0x1c7a5a : 0x2f8a4a, [[w * 1.3, -16], [w, 0], [w * 0.7, h * 0.55], [w * 0.35, h * 0.9], [0.01, h]], x, 0, -165 - r() * 60, 14, GRASS); } const hills = far.build(false, false); group.add(hills);
  // Nana Fathom, very far, asleep. She stays at his right for the whole way, and only comes a little nearer.
  const k = new Kit(); nanaAfar(k, 0); const nana = k.build(false, false); nana.matrixAutoUpdate = true; nana.scale.setScalar(1.15); nana.frustumCulled = false; group.add(nana);
  return { nana };
}
