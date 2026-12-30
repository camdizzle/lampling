import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 2. A pond after rain. Drops as big as rooms roll along the reeds, and whoever is inside goes along.
const shoal = (x: number, range: number, over: number, every: number, phase: number) => ({ kind: 'leaper' as const, x, y: -4, range, over, every, phase });
const { solids, ground, leaf, block, crumble } = tallKit();
type Water = LevelData['waters'][number];
const waters: Water[] = [];
/** A drop so wide, its middle at (x, y), that goes by (mx, my) and back. */
const drop = (x: number, y: number, d: number, mx: number, my: number, period: number, phase = 0) => waters.push({ x: x - d / 2, y: y - d / 2, w: d, h: d, mx, my, period, phase });
// 1. The bank. The first drop goes along level, low enough to walk into, over a pad on which nothing can go wrong.
ground(-14, 16, 0, 9); leaf(17, 30, -1.2); drop(19.5, 1.2, 4.6, 8, 0, 7); ground(31, 40, 0, 9);
// 2. Pads that sink a little after he lands, and leapers between them.
leaf(43, 47, 0.4); crumble(50, 53.5, 0.8); leaf(57, 61, 0.4); ground(64.5, 74, 0, 9);
// 3. A drop that rises along a reed, up to the seed heads. Pads under it and under the next one, which comes down again, for whoever drops out.
leaf(75, 83, -1.2); drop(77.5, 1.4, 4.8, 0, 7, 8); leaf(81.5, 86, 7.4); leaf(89, 92, 8.6); leaf(95, 98.5, 6.6); drop(103, 5, 4.6, 8, -4, 7.5, 0.1); leaf(101, 104.5, -1.2); leaf(107, 111, -1.2); ground(112.8, 128, 0, 9);
// 4. Two drops that meet in the middle: out of one and into the other. The pads are for a second try, all the way across.
leaf(129, 134.5, -1.2); leaf(137.5, 142.5, -1.2); leaf(145, 149, -1.2); drop(132, 1.6, 4.6, 7, 1.5, 6.5); drop(147, 1.6, 4.6, -5.5, 1.5, 6.5, 0.04); ground(151, 163, 0, 9);
// 5. Pads again, faster leapers, and the last stretch along the bank.
leaf(166.5, 170, 0.6); leaf(173.3, 176.7, 1.4); leaf(180, 184, 1.4); block(187.5, 191, 0.8, 9, 'stone'); ground(194.5, 228, 0, 9);
export const dew: LevelData = {
  ...none4(), id: 'dew', name: 'The Morning Dew', line: 'Every drop has a whole pond in it.', start: { x: 0, y: 0 }, solids, waters,
  blooms: pts([[5, 0], [35.5, 0], [59, 0.4], [70, 0], [84, 7.4], [119, 0], [156, 0], [182, 1.4], [198.5, 0], [212, 0]]), posts: pts([[66.5, 0], [123.5, 0], [160, 0]]),
  motes: [...arc(17.5, 29, 2.6, 1, 6), ...arc(47.5, 50, 2.4, 0.8, 3), ...arc(54, 56.8, 2.6, 0.8, 3), ...pts([[77.5, 4], [77.5, 6], [77.5, 8]]), ...line(89.5, 91.5, 9.6, 2), ...arc(103, 111, 6, 1, 5), ...arc(134, 146, 4.4, 1, 6), ...arc(170.5, 173, 2.8, 0.8, 3), ...line(202, 209, 1, 4)],
  relics: pts([[90.5, 12.2], [140.2, 6.2], [175, 4.6]]), goal: { x: 219, y: 0 },
  spawns: [
    { kind: 'spoon', x: 48.6, y: -4, range: 0.5, over: 6.2, every: 3.6 }, { kind: 'spoon', x: 55.2, y: -4, range: 0.5, over: 6.2, every: 3.6, phase: 0.5 }, { kind: 'moth', x: 93.6, y: 9.6, range: 0.8 },
    { kind: 'spoon', x: 171.8, y: -4, range: 0.6, over: 7, every: 3, phase: 0.2 }, { kind: 'spoon', x: 178.2, y: -4, range: 0.6, over: 7, every: 3, phase: 0.7 }, { kind: 'snuffer', x: 206.5, y: 0, range: 2.6, big: 2 },
    // Two minnows on their way to the next puddle, and always the same way back.
    shoal(52, 4.6, 7.6, 5, 0), shoal(52, 4.6, 7.6, 5, 0.06), shoal(175, 5, 8.6, 5, 0.3), shoal(175, 5, 8.6, 5, 0.36), shoal(97.2, 3.6, 13.4, 6, 0),
  ],
  signs: [{ x: 11, y: 0, text: 'Jump right into it. Inside you can swim, and at the top you can leap out.' }, { x: 38, y: 0, text: 'Rings on the water. Somebody is about to jump. The silver ones go right across.' }, { x: 72.5, y: 0, text: 'This one climbs. Stay in it.' }, { x: 126, y: 0, text: 'Out of one, into the other.' }],
};
