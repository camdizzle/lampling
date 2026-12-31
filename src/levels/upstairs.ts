/** The Sea Upstairs, stop 4 of World 3: dry land, and the sea on the wrong side of the air. Aunt Wakeful lies up there and throws a pillow at every noise: be noisy where you need one (sim-aunt.ts). docs/world3/plan.md 7.5.
 * Every wall is higher than he jumps and lower than he jumps from a pillow. The pillars that come down to three of the flowers are for gifts, never the way on. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** What lies between two heights of the ridge goes so deep that nobody sees its end. */
const ridge = (x0: number, x1: number, top: number) => ground(x0, x1, top, top + 16);

ridge(-22, -14, 16);
// 1. Up on to the ridge. Something soft comes down a long way ahead.
ridge(-14, 6, 0); ridge(6, 11, 1.2); ridge(11, 19, 2.4); ridge(19, 25, 1.2);
// 2. The first wall, and a pillow on this side of it.
ridge(25, 39, 0); ridge(39, 45, 4); ridge(45, 50, 2.6);
// 3. A tarn, its twin above it, and the first pillar.
ridge(50, 68, 1.2);
// 4. A wall and no pillow. On it a table of three stones, one pillow higher.
ridge(68, 77, 0); ridge(77, 88, 1.2); ridge(88, 100, 5.4); leaf(93.4, 96.8, 9.4);
// 5. Cairns, and the second pillar.
ridge(100, 117, 3.6);
// 6. The stair of three shelves.
ridge(117, 128, 1.2); ridge(128, 138, 5.6); ridge(138, 148, 10); ridge(148, 160, 14.4);
// 7. Down again in leaps. Under the edge of the longest one, a ledge.
ridge(164.5, 170, 11.4); leaf(170, 172.6, 8.2); ridge(177, 182.4, 7.6); ridge(186.6, 198, 1.2); ridge(198, 204, 5.8);
// 8. Where she comes down.
ridge(204, 246, 2.4); ridge(246, 254, 18);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const one = (kind: Spawn['kind'], x: number, y: number, range: number): Spawn => ({ kind, x, y, range });
/** A piece of the sea overhead: from, to, and how high its underside hangs. */
const sea = (x0: number, x1: number, y: number, h = 7, back = -80) => ({ x: x0, y, w: x1 - x0, h, back });
/** For whoever draws, sounds or tests it: the flowers with a pillar, the last one, the heap, the stone table. */
export const UP = { first: 2, second: 4, last: 7, heap: { x: 220, y: 2.4 }, table: 93.4 };
/** The pieces that hang there by themselves. The pillars come after them. */
export const SEAS = [sea(-18, 12, 11), sea(18, 41, 11), sea(48, 68, 11), sea(75, 95, 12.4), sea(99, 115, 11), sea(121, 137, 15.4), sea(143, 163, 24), sea(169, 187, 17.6), sea(205, 231, 11), sea(236, 256, 11)];

export const upstairs: LevelData = {
  ...none3(), id: 'upstairs', name: 'The Sea Upstairs', line: 'Somebody up there is still up.',
  start: { x: 1, y: 0 }, solids, goal: { x: 237, y: 2.4 },
  blooms: pts([[8, 1.2], [42.6, 4], [58, 1.2], [98, 5.4], [107, 3.6], [150.4, 14.4], [201.4, 5.8], [213.5, 2.4]]),
  posts: pts([[52, 1.2], [104, 3.6], [156, 14.4], [206, 2.4]]),
  waters: [...SEAS, { x: 55, y: 1.2, w: 6, h: 9.9, wake: 2 }, { x: 106, y: 3.6, w: 6, h: 7.5, wake: 4 }, { x: 217, y: 2.4, w: 6, h: 8.7, wake: 7 }],
  calm: true, fade: 9, aunt: { x0: 14, x1: 205 }, pillows: { pins: [106, 194, 7], lie: pts([[32, 0]]), asks: 9, at: { x: 21.6, y: 1.2 }, bed: { ...UP.heap, flower: 7 } },
  frames: [{ x0: -30, x1: 260, y0: -1.4, y1: 34, high: 14.4 }], floors: [{ x0: 160, x1: 187, y: -3 }],
  relics: pts([[64.6, 13.2], [95.1, 10.3], [171.5, 9.2]]),
  motes: [
    ...pts([[6.6, 2.6], [9.6, 3]]), ...line(12.4, 17.2, 3.8, 3), ...line(20.6, 23.2, 4.2, 2), ...pts([[32, 2.8], [34.4, 4.6], [36.8, 5.8], [39.4, 6]]), ...line(46, 49, 4, 2),
    ...pts([[58, 4.6], [58, 7], [58, 9.4]]), ...arc(52.4, 60.4, 12.6, 1.2, 4), ...arc(69.4, 76, 1.8, 1.6, 4), ...pts([[86.6, 6.2], [88.4, 7.2]]), ...line(90.4, 92.6, 7.6, 2),
    ...pts([[109, 6.4], [109, 8.8]]), ...arc(102, 112.6, 12.8, 1.4, 5), ...pts([[127, 6.6], [128.6, 7.4], [137, 11], [138.6, 11.8], [147, 15.4], [148.6, 16.2]]), ...arc(160.4, 164.4, 16, 1.2, 3), ...arc(171, 176.6, 13, 1, 3), ...arc(182.8, 186.2, 8.6, 1, 3), ...pts([[196.8, 6.6], [198.4, 7.4]]), ...line(207.6, 211.6, 3.8, 3), ...line(226, 233, 3.8, 3),
  ],
  // Nobody where he comes down from a leap, and never two cups together: she throws, he lands, and a cup that hops then is one thing too many.
  spawns: [
    one('bolster', 28, 0, 1.7), one('bolster', 80.6, 1.2, 2), one('cup', 96, 5.4, 1.1), one('bolster', 122.4, 1.2, 2.2), one('bolster', 143.4, 10, 1.5),
    // From the cairns on she drops pincushions as well (`pins`), so nobody else walks there but these two.
  ],
  signs: [
    { x: 2.5, y: 0, text: 'Do not look for the sky. It is behind the sea.' }, { x: 14, y: 2.4, text: '"Who is that?"' }, { x: 30, y: 0, text: 'Pillows slide, if you are in a hurry.' }, { x: 83.4, y: 1.2, text: 'She throws at noises. You may need one.' }, { x: 101.6, y: 3.6, text: 'She is out of pillows. Mind the pincushions.' },
  ],
};
