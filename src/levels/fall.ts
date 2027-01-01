import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground, leaf } = kit();
/** A column of `n` leaves, `gap` apart, falling for ever round x: the highest place of one at `top`, `v` units a second. `phase` counts in gaps. */
const column = (x: number, top: number, n: number, w: number, v: number, phase = 0, gap = 3.5) => { for (let i = 0; i < n; i++) solids.push({ kind: 'drift', x: x - w / 2, y: top - 0.3, w, h: 0.3, my: n * gap, period: (n * gap) / v, phase: (((phase + i) / n) % 1 + 1) % 1 }); };
/** Several side by side, each half a step out with the one before. */
const row = (xs: number[], top: number, n: number, w: number, v: number, phase = 0) => xs.forEach((x, i) => column(x, top, n, w, v, phase + i / 2));

// 1. The crook: a deep bed of leaves to fall into, one column, then two. The leaves are also the way out of the bed.
ground(-16, -14, 33, 13); ground(-14, 11, 24, 6); ground(11, 19.4, 20.6, 2.6); ground(19.4, 24.6, 24, 6); ground(24.6, 38, 21.6, 3.6); ground(38, 48, 25.5, 7.5);
column(15.2, 29.5, 3, 3.4, 1.6, 0.2); column(28.9, 30.5, 3, 3.2, 1.8, 0.4); column(33.9, 34.5, 4, 3.2, 1.8, 0.9);
leaf(27.5, 30.3, 32.6);
// 2. Open sky: four columns, and a hollow under the fork beyond them.
row([51.4, 56.4, 61.4, 66.4], 32.5, 5, 3, 2); ground(69.6, 80, 26, 1.4); ground(70.6, 77, 20, 1.2);
// 3. The climb: smaller leaves, one creature, and a fork three units higher. The last column falls slowly: it is the ladder.
row([83, 87.8], 32.5, 5, 2.5, 2, 0.3); row([93.6, 98.4], 36, 6, 2.5, 2, 0.3); column(102.6, 36, 6, 3.2, 1.3, 0.3); ground(105, 114, 28.5, 1.8);
// 4. The long one, from up there down to the rim, on leaves that fall a little faster: three columns with a moth between them, a broad slow leaf to breathe on, a quick column, and a long leap past a kitefish to the last. That one falls slower: whoever lands low on it can still climb to the rim.
column(117.2, 36, 6, 2.5, 2.2, 0.6); column(122.2, 36, 6, 2.8, 2.2, 1.1); column(127.2, 32.5, 5, 2.6, 2.2, 0.6); column(132.4, 32, 4, 4.4, 1.2, 0.3, 4.2); column(139, 32.5, 5, 2.5, 2.4, 0.4); column(145.5, 32.5, 5, 2.6, 2, 0.9);
// 5. Down the hollow trunk on one great leaf, and out over the forest floor. The upper branch reaches further out than the thorny one, so that nobody who steps off it drops onto thorns.
ground(150.2, 154.6, 25, 25); ground(166, 168.8, 40, 35.6); ground(154.6, 194, 0, 6); ground(194, 196, 12, 18);
solids.push({ kind: 'drift', x: 155.6, y: 24.4, w: 4, h: 0.3, mx: 5.4, my: 24.5, period: 12.6, sways: 2.5 });
ground(161.6, 166, 23.5, 0.8); ground(154.6, 156.2, 19.6, 1); ground(162.2, 166, 13.8, 0.8); ground(154.6, 156.2, 9.6, 1);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const fall: LevelData = {
  id: 'fall', name: 'The Falling Wood', line: "The tree is letting go. Don't stand on ceremony. Don't stand at all.", own: true, dashFromStart: true,
  start: { x: 0, y: 24 }, floor: -8, floors: [{ x0: 48, x1: 150.2, y: 13.8 }], solids,
  blooms: pts([[5, 24], [22, 24], [41, 25.5], [73.4, 26], [109, 28.5], [152, 25], [163.8, 13.8], [173, 0], [181, 0]]), posts: pts([[44, 25.5], [71.4, 26], [107, 28.5]]),
  motes: [
    ...pts([[15.2, 25], [15.2, 26.6]]), ...arc(17.6, 21, 25.4, 0.9, 2), ...arc(25.6, 37, 26.4, 1.8, 6), ...pts([[28.9, 29.4], [28.9, 31]]),
    ...arc(48.6, 54, 26.8, 1, 3), ...arc(56.4, 61.4, 26.4, 1.6, 3), ...arc(63.6, 69, 26.6, 1, 3), ...pts([[66.4, 23], [66.4, 21.4], [71.6, 20.8]]),
    ...arc(80.6, 85, 26.8, 1.2, 3), ...arc(88.4, 93, 26.8, 1.4, 3), ...arc(94.6, 97.4, 26.2, 2.4, 3), ...pts([[102.6, 25], [102.6, 26.8], [102.6, 28.6]]), ...arc(103.8, 105.8, 29.8, 0.6, 2),
    ...arc(114.6, 119.6, 29.4, 1.2, 3), ...arc(122.8, 126.6, 27, 1.4, 3), ...line(131.2, 133.6, 26, 3), ...arc(140.4, 144, 25.8, 2, 3), ...arc(146.8, 150, 26, 1.2, 3),
    ...pts([[157.8, 25.6], [163.6, 24.3], [159.6, 17.8], [157.9, 16.2], [160.4, 15.8], [162, 15.6], [160.3, 10.4], [160.2, 8.6], [158.6, 6.8], [158.4, 4.8], [161.4, 2.6]]), ...line(171, 179, 0.8, 5),
  ],
  relics: pts([[28.9, 33.4], [75.6, 20.8], [165.2, 14.6]]), drums: [], thorns: [{ x: 154.6, y: 19.6, w: 1.6, h: 0.55 }, { x: 154.6, y: 9.6, w: 1.6, h: 0.55 }, { x: 161.75, y: 12.3, w: 0.5, h: 1 }], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 187, y: 0 },
  /** The wind takes the leaves along, and does not wait. */ sweep: { x0: 47, x1: 150, speed: 2.3, slow: [[84, 2], [100, 2.3]], loose: true, up: [[47, 21.5], [84, 22], [98, 24], [128, 21]] },
  spawns: [{ kind: 'moth', x: 31.4, y: 29.4, range: 0.5 }, { kind: 'moth', x: 96, y: 27.4, range: 0.5 }, { kind: 'moth', x: 124.7, y: 26.4, range: 0.5 }, { kind: 'kitefish', x: 144.4, y: 25.8, range: 2 }] as Spawn[],
  signs: [
    { x: 8.4, y: 24, text: 'Everything here is falling. Hop on, and keep hopping.' },
    { x: 44.6, y: 25.5, text: 'Too low? Jump straight up. There is always another leaf above.' },
    { x: 40.4, y: 25.5, text: 'The wind is taking them all along. Go with it.' },
    { x: 152.6, y: 25, text: 'The last great leaf waits for you. Step on, and hold your nerve.' },
  ],
};
