/** The gorge itself: two walls of jade in broad flat steps, with slits that lead back into the night, the rims, the arch, and the valley floor. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { Build, ROCK, STONE, type Glow } from './ferry-kit';
import { dens, type Den } from './ferry-dens';
import { C } from './gorge-look';

const sm = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, A = new THREE.Color(C.rock[0]), B = new THREE.Color(C.rock[1]), L = new THREE.Color(C.rock[2]), D = new THREE.Color(C.rockDark), MOSS = new THREE.Color(0x3ce08a);
/** The slits: their middle and half their width. In the first she lies. */
export const SLITS = [{ x: 14.5, w: 5.4 }, { x: 47, w: 4.6 }, { x: 92, w: 5.4 }] as const;
export const WALL = -13;
/** Where a height lies in its step, 0 at the foot of it to 1 at its flat top; steps are 3 to 4 high and run a little uneven. */
const stepOf = (x: number, y: number, z = 0) => { const q = (y + 2.4 * noise(x * 0.045 + 3, z * 0.05, 2) + 0.5 * noise(x * 0.35, z * 0.3)) / 3.5; return [Math.floor(q), q - Math.floor(q)] as const; };
/** How far a wall bulges out of itself at this place. */
export const out = (x: number, y: number, z = 0) => { const [n, f] = stepOf(x, y, z), deep = 0.7 + 1.5 * noise(n * 3.7 + 1, Math.floor(x * 0.11 + z * 0.1 + n * 0.37) * 2.1); return deep * (0.25 + 0.75 * sm(f, 0, 0.72)) * (1 - sm(f, 0.9, 1)) + 1.6 * (noise(x * 0.13, y * 0.035, z * 0.13) - 0.5); };
/** Jade, darker below each step and pale where moss lies on it. */
export const jade = (x: number, y: number, z: number, o: THREE.Color) => { const [n, f] = stepOf(x, y, z > -12 ? 0 : z), q = noise(n * 5.1, x * 0.07, z * 0.07); o.copy(A).lerp(B, sm(q, 0.35, 0.65)).lerp(L, 0.35 * sm(q, 0.68, 0.9)); o.lerp(D, 0.62 * (1 - sm(f, 0.02, 0.4))); o.lerp(MOSS, 0.75 * sm(f, 0.84, 0.92) * (0.5 + 0.7 * noise(x * 0.5, y * 0.2, z * 0.5))); };
const Y0 = -2, Y1 = 46;
export function rock(k: Build, g: Glow[]) {
  const ends = [-46, ...SLITS.flatMap(s => [s.x - s.w, s.x + s.w]), 164], edge = (i: number, y: number) => ends[i] + (i % 2 ? -1 : 1) * (i === 0 || i === ends.length - 1 ? 0 : 1.7 * (noise(i * 7 + 2, y * 0.09) - 0.4) - 0.045 * Math.max(0, y - 16));
  for (let i = 0; i < ends.length; i += 2) { // a wall between two slits, its edges rounded
    const w = ends[i + 1] - ends[i], nu = Math.round(w / 1.15), nv = 64; k.skin((u, v) => { const y = Y0 + v * (Y1 - Y0), a = edge(i, y), b = edge(i + 1, y), x = lerp(a, b, u), e = Math.min(i ? x - a : 9, i + 1 < ends.length - 1 ? b - x : 9); return [x, y, WALL + out(x, y) - 2.6 * (1 - sm(e, 0, 2.6)) ** 2]; }, nu, nv, jade, ROCK, 0.05);
  }
  SLITS.forEach((s, i) => { for (const side of [-1, 1]) { const at = i * 2 + (side < 0 ? 1 : 2); // the two walls of a slit, back into the haze
    // It begins exactly where the wall in front ends, or one sees through the seam.
    k.skin((u, v) => { const y = Y0 + v * (Y1 - Y0), t = side < 0 ? u : 1 - u, e = edge(at, y), z0 = WALL + out(e, y) - 2.6, z = z0 - t * t * 66, soft = sm(t, 0, 0.3), x = e + side * (t * 7.5 + 2.4 * soft * (noise(z * 0.07, i * 5 + side, y * 0.05) - 0.5)) - side * out(z * 1.3 + 40, y, z) * 0.9 * soft; return [x, y, z]; }, 19, 64, (x, y, z, o) => { jade(z * 1.3 + 40, y, z, o); void x; }, ROCK, 0.05); }
    // Far behind stand needles of rock.
    for (let j = 0; j < 5; j++) { const r = rng(i * 9 + j), x = s.x + (r() - 0.5) * 34, h = 26 + r() * 26, q = 2.6 + r() * 2.4; k.turn((_x, y, _z, o) => { const f = (y * 0.22 + j * 0.3) % 1; o.copy(B).lerp(L, 0.5 * sm(f, 0.7, 0.9)); }, Array.from({ length: 12 }, (_, m) => { const f = m / 11; return [q * (1.25 - 0.75 * f) * (0.86 + 0.28 * noise(m * 1.7, j)), -2 + f * h]; }).concat([[0.001, h - 1]]), x, 0, -88 - j * 13, 11, ROCK, 0.05); } });
  // The valley floor: cobbles in front, rubble at the walls.
  k.skin((u, v) => { const x = -4 + u * 122, z = 2 - v * 17; return [x, 0.1 * noise(x * 0.4, z * 0.5) * v + sm(-z, 10, 15) * 2.2 * noise(x * 0.2, 4), z]; }, 100, 8, (x, _y, z, o) => { o.set(0x6a5a9a).lerp(B, sm(-z, 7, 13)); o.multiplyScalar(0.8 + 0.4 * noise(x * 1.3, z * 1.3)); }, STONE, 0.05); for (const s of SLITS) k.quad([[s.x - 12, -0.1, -14], [s.x + 12, -0.1, -14], [s.x + 14, -0.1, -80], [s.x - 14, -0.1, -80]], C.rockDark, ROCK);
  // Under the street, for whoever holds a phone upright.
  k.skin((u, v) => [-46 + u * 210, -24 + v * 24.05, 1.9 + 0.1 * noise(u * 40, v * 9)], 70, 9, (x, y, _z, o) => { o.set(0x4a3a7a).lerp(D, 0.3 + 0.4 * noise(x * 0.2, y * 0.3)); o.multiplyScalar(0.6 + 0.4 * sm(y, -16, 0)); }, ROCK, 0.05);
  // The rims: in section, so that one sees how deep it goes; and the harbour wall.
  const block = (x0: number, x1: number, top: number, y0: number, left: boolean, right: boolean, back = -13, face = 1.55) => { const H = top - y0, nv = Math.round(H / 0.6), f = (x: number, y: number) => 0.55 * out(x + 9, y) - 0.5; // front
    const xl = (y: number) => x0 + (left ? 0.25 - 0.32 * out(y * 3, y) + 0.1 : 0), xr = (y: number) => x1 - (right ? 0.25 - 0.32 * out(y * 3 + 7, y) + 0.1 : 0); k.skin((u, v) => { const y = y0 + v * (H - 0.12), a = xl(y), b = xr(y), x = lerp(a, b, u), e = Math.min(left ? x - a : 9, right ? b - x : 9); return [x, y, Math.min(face + 0.43, face + f(x, y) - 0.5 * (1 - sm(e, 0, 0.7)))]; }, Math.max(3, Math.round((x1 - x0) / 0.9)), nv, jade, ROCK, 0.05);
    for (const [on, xf, s] of [[left, xl, -1], [right, xr, 1]] as const) if (on) k.skin((u, v) => { const y = y0 + v * (H - 0.12), near = face - 0.45, z = s > 0 ? near - u * (near - back) : back + u * (near - back); return [xf(y) + s * 0.35 * (out(z * 1.4, y, 0) - 0.6) * sm(near - z, 0, 2), y, z]; }, 16, nv, jade, ROCK, 0.05);
    k.quad([[x0 - 0.05, top - 0.02, face + 0.15], [x1 + 0.05, top - 0.02, face + 0.15], [x1 + 0.05, top - 0.02, back - 2], [x0 - 0.05, top - 0.02, back - 2]], (x, _y, z, o) => { o.copy(L).lerp(MOSS, 0.35 * noise(x * 0.4, z * 0.4)); }, STONE); };
  block(-46, 0, 24, -3, false, true); block(114, 164, 24, -3, true, false); 
  // The arch: a thin slab in front, for him; behind it, high above her, the rest of the wall; and a pillar at her back.
  block(70, 74, 29.8, 9.5, true, true, -1.1); block(70, 74, 29.75, 15.6, true, true, -14.5, -0.6); block(69.6, 74.4, 15.7, -2, true, true, -14.5, -6.5);
  for (const [y, a, b] of [[9.5, 1.7, -1.1], [15.6, -1.1, -14.5]]) k.quad([[70, y, b], [74, y, b], [74, y, a], [70, y, a]], C.rockDark, ROCK);
  block(-46, -26, 40, 23, false, true); block(146, 164, 40, 23, true, false);
  // Edge stones along the rims, with a chain.
  for (const [a, b] of [[-26, 0], [114, 146]]) for (let x = a; x < b - 0.2; x += 1.45) k.box(x * 7 % 2 > 1 ? 0x9ae8c4 : 0x7ad8b0, 1.36, 0.24, 1.3, x + 0.7, 23.79, 1.12, STONE);
  // Behind the front of the rims there are rooms, one over the other, down to where the light ends.
  const room = (x: number, y: number, w: number, kind: Den['kind']): Den => ({ x, y, z: 2.0, w, h: w * 0.62 + 0.3, kind, rock: true });
  dens(k, g, [room(-20.4, 20.2, 3, 'bed'), room(-15.6, 19.9, 2.6, 'jars'), room(-10.6, 20.3, 3.2, 'kettle'), room(-5.6, 19.8, 2.8, 'bed'), room(-18, 16, 2.6, 'nest'), room(-12.8, 15.6, 3, 'jars'), room(-7.4, 15.9, 2.8, 'nest'), room(-10, 11.8, 3, 'bed'), room(-5, 11.6, 2.6, 'kettle'), room(-7.6, 7.6, 2.8, 'jars'), room(-4.8, 3.4, 2.8, 'bed'), room(-10.8, 4, 2.6, 'nest'),
    room(117.6, 20, 3, 'kettle'), room(122.6, 20.3, 2.8, 'nest'), room(127.8, 19.9, 3.2, 'bed'), room(133, 20.2, 2.8, 'jars'), room(138.2, 20, 3, 'kettle'), room(120, 15.8, 2.8, 'bed'), room(125.4, 15.6, 3, 'jars'), room(117.4, 11.6, 2.6, 'nest'), room(120.8, 8, 3, 'kettle'), room(116.8, 6.2, 2.6, 'jars'), room(118.4, 2, 2.8, 'bed')]);
  // Moss lamps down the walls: they shine in the water too.
  const r = rng(44); for (let i = 0; i < 130; i++) { const front = i % 3 === 0, x = front ? (r() < 0.5 ? -0.2 - r() * 9 : 114.2 + r() * 8) : r() * 114, y = 1 + r() * (front ? 21 : 27), slit = SLITS.some(s => Math.abs(x - s.x) < s.w + 1.6); if (!front && slit) continue; const z = front ? 1.75 : WALL + out(x, y) + 0.15, s = 0.12 + r() * 0.17; for (let j = 0; j < 3; j++) k.ball(C.moss, s * (1 - j * 0.24), x + (r() - 0.5) * 0.5, y + (r() - 0.5) * 0.4, z, 0, 0.8, 0.75, 6); g.push({ x, y, z: z + 0.25, s: 1 + s * 2.4, c: C.moss, a: 0.2, live: 0.5 }); }
}
