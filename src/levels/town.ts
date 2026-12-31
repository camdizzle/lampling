/** The Town That Slept Through: the sea comes once, and then every house on the way is a wall in it. In at the door, out at the chimney. docs/world3/plan.md 7.1, with heights of its own: `H`. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn, Wind } from '../level';

/** The street, the upstairs steps and jetties, the sea, the roofs one walks on (3.0 above it: a chimney gets him there and nothing else), what stops a jump from a jetty on to a roof, a storey's floor, and how high a door is. */
export const H = { street: 0, step: 6.5, sea: 6.2, roof: 9.2, wall: 10.4, first: 3.1, door: 2.8 };
const { solids, leaf } = kit(), { street: S, step: J, sea: W, roof: R, wall: P, first: F, door: D } = H;
/** Something solid between two heights. */
const block = (x0: number, x1: number, y0: number, y1: number) => solids.push({ kind: 'ground', x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
const winds: Wind[] = [], draught = (x0: number, x1: number, y0: number, y1: number, vx: number, vy: number, wake?: number) => winds.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, ...(vx ? { vx } : {}), ...(vy ? { vy } : {}), sea: true, ...(wake === undefined ? {} : { wake }) });
/** A chimney is this wide, and works a little over the surface. */
const SHAFT = 2.4, UP = 13, TOP = W + 0.6, /** what flows along the hall goes on to the middle of the shaft, or he would hang under the edge of the ceiling */ HALF = 1.2;

// The garden, on arches over a cellar with boats. The gate stands over the flower, too high to be jumped over.
block(-20, -14, -30, 24); block(-14, 14, -30, S); block(-14, 14, J - 0.9, J); block(9.3, 11.7, J + 2.45, P);
// The street, with the canal under its little bridge.
block(14, 74, -30, S); block(74, 83, -30, S - 3); block(75.6, 81.4, S - 0.5, S); block(83, 180, -30, S);
// 1. The first house: hall, chimney, and next to it the bakery with the roof garden.
block(28, 37.2, D, R); block(28, 28.7, R, P); block(37.2 + SHAFT, 55, S, R); draught(27, 37.2 + HALF, S, D, 6, 0, 2); draught(37.2, 37.2 + SHAFT, S, TOP, 0, UP, 2);
// 2. The house that breathes in: over its roof there is no way, so down through the bedroom, the nursery and the hall.
const B0 = 55, B1 = 70; block(B0 + SHAFT, B1, R, R + 5); block(B1 - 0.7, B1, D, R); block(B0, 65.6, W - 0.2, J); block(58.6, B1 - 0.7, D, F); block(B0 - 0.01, B0, S, W);
draught(65.6, B1 - 0.7, F, TOP, 0, -6); draught(58.6, 65.6, F, W - 0.2, -4, 0); draught(B0, 58.6, 0.6, W - 0.2, 0, -6); draught(56, B1 + 1.5, S, D, 4.5, 0);
// The first jetty.
leaf(72.6, 77, J); block(77, 80, J - 0.7, J); leaf(80, 84.4, J);
// 3. The row. Under its first two houses an arcade; over that, a hall with a stove whose chimney passes a loft; then an alley, and the third house.
const A0 = 87, A1 = 96.6; block(A0, 103, D, F); block(A0, A1, F + D, R); block(A1 + SHAFT, 103, F, R); block(A0, A0 + 0.7, R, R + 3.3); block(A0 + 0.7, A1 - 1.2, R + 2.8, R + 3.3); draught(A0 - 1, A1 + HALF, F, F + D, 6, 0, 5); draught(A1, A1 + SHAFT, F, TOP, 0, UP, 5);
const C0 = 111, C1 = 117.6; block(C0, C1, D, R); block(C0, C0 + 0.7, R, P); block(C1 + SHAFT, 122.4, S, R); draught(C0 - 1, C1 + HALF, S, D, 6, 0, 7); draught(C1, C1 + SHAFT, S, TOP, 0, UP, 7);
// The jetty under the bell tower.
leaf(123.4, 125, J); block(125, 128, J - 0.7, J); leaf(128, 131, J);
// 4. The long house: a dormitory, a hearth half way that is never out and pulls from both sides, a stove at the end.
const L0 = 134.4, HE = 149, L1 = 169.6; block(L0, HE, D, R); block(L0, L0 + 0.7, R, P); block(HE + SHAFT, L1, D, R); block(L1 + SHAFT, 180, S, R);
draught(L0 - 1, HE + 0.4, S, D, 2.5, 0); draught(HE, HE + SHAFT, 1.7, TOP, 0, 15); draught(HE + SHAFT, 162, S, D, -3.4, 0); draught(163.5, L1 + HALF, S, D, 6, 0, 8); draught(L1, L1 + SHAFT, S, TOP, 0, UP, 8);
// Dry steps down to the bell.
block(180, 182, -30, 8.3); block(182, 184, -30, 7.4); block(184, 200, -30, J); block(200, 206, -30, 24);

const at = (x: number, y: number): Pt => ({ x, y }), brolly = (x: number, y: number, range: number): Spawn => ({ kind: 'brolly', x, y, range }), /** the black one, that comes after whoever swims (sim-sea-folk.ts) */ gamp = (x: number, y: number, range: number, over: number): Spawn => ({ kind: 'gamp', x, y, range, over });
export const town: LevelData = {
  ...none3(), id: 'town', name: 'The Town That Slept Through', line: 'It has been waiting to be asked.',
  start: at(1, J), solids, winds, tide: { start: -7.5, steps: [-5, -0.5, 3.1] },
  frames: [{ x0: -20, x1: 42.5, y0: -0.8, y1: 13.4 }, { x0: 53, x1: 73, y0: -0.8, y1: 13.4 }, { x0: 84.5, x1: 121.4, y0: -0.8, y1: 13.4 }, { x0: 130.5, x1: 171, y0: -0.8, y1: 13.4 }],
  blooms: [{ x: 10.5, y: J, tide: true }, at(21, S), at(31.6, S), at(48, R), at(60.6, J), at(90, F), at(101.2, R), at(113.4, S), at(166, S)],
  posts: [{ x: 44, y: R, keeps: 0 }, { x: 78.5, y: J, keeps: 0 }, { x: 126.5, y: J, keeps: 0 }, { x: 174.5, y: R, keeps: 0 }],
  relics: [at(78.5, S - 1.9), at(90.6, R + 1.3), at(150.2, R + 3.4)],
  motes: [
    ...line(3, 7.5, J + 1.2, 4), ...arc(14.6, 19.6, 4.2, 2.6, 5), at(-8.6, 1.3), at(-6.6, 1.3), at(-4.6, 1.3), ...line(23.4, 26.6, 1.1, 3), ...line(33.6, 36, 1.2, 3), ...[2.6, 4.4, 6.2, 8].map(y => at(38.4, y)), ...arc(40.4, 43, R + 1.2, 1, 3), ...line(50.4, 53.6, R + 1.2, 3),
    at(56.2, 8.4), at(67.4, 5.4), at(64.6, 4.4), at(61.4, 4.4), at(57, 3), ...line(61, 67, 1.1, 3), ...line(82.6, 85.4, J + 1.2, 2),
    ...line(92.4, 95, F + 1.2, 2), ...[5.6, 7.6].map(y => at(97.8, y)), ...line(89.4, 100.4, 1.2, 4), ...arc(104, 109.6, 4.4, -2.4, 4), ...line(114.8, 116.6, 1.2, 2), ...[2.8, 5, 7.2].map(y => at(118.8, y)),
    ...line(138.4, 147, 1, 4), ...line(153.6, 163, 1, 4), ...[2.8, 5, 7.2].map(y => at(170.8, y)), ...line(153.6, 167.6, R + 1.2, 4), ...line(186.6, 189, J + 1.2, 2),
  ],
  goal: at(194, J),
  // In the house that breathes in there is nobody: whoever is pushed cannot stop, and on a narrow screen he would not see them in time. The first umbrella hangs in still water, before the first door.
  spawns: [brolly(24.8, 4.1, 0.85), gamp(96, 1.2, 4, 1.4), { kind: 'spoon', x: 107, y: W, range: 1.4, every: 3.4, over: 3.4 }, gamp(143, 1.2, 4.6, 1.4), brolly(157.6, R + 1.3, 0.7), { kind: 'bolster', x: 162.6, y: R, range: 1.6 }],
  signs: [
    { x: 4.4, y: J, text: 'Touch it. It has been waiting to be asked.' },
    { x: 26.6, y: S, text: 'Light the stove. The house will do the rest.' },
    { x: 53.4, y: R, text: 'This one breathes in.' },
    { x: 85.6, y: J, text: 'The black one goes for swimmers. Upstairs there is a stove.' },
    { x: 133, y: S, text: 'Seven beds and one hearth. Keep low, or go up.' },
    { x: 191, y: J, text: 'Nobody has noticed. Ring it gently.' },
  ],
};
