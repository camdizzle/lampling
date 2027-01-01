import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 2. Down the laundry chute, and then a choice: up along the shelves, or on down to the water.
const { solids, leaf, block, wall } = airyKit(), waters: LevelData['waters'] = [];
const brick = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'brick');
brick(-14, 4, 28, 40);
// 1. The chute. A drum catches him: right and up is a shelf, straight past it is the cellar.
brick(4, 32, 0, 12); leaf(5.4, 8.6, 7.6); brick(11, 44, 14, 2.2); brick(11, 60, 24, 4);
// 2. The rinsing trough.
brick(32, 46, -6, 6); waters.push({ x: 32, y: -6, w: 14, h: 5.4 }); brick(46, 74, 0, 12); wall(57, 0, 3.6); brick(55, 66, 7, 3.4);
// 3. Pipes to climb over.
brick(78, 83, 2.4, 14); brick(87, 92, 4.4, 16); leaf(95, 99, 6); brick(102, 124, 7.6, 20); leaf(108, 112, 10.8); leaf(115, 119, 12.6);
// 4. The second chute ends in the rinse water.
brick(124, 132, -9, 6); waters.push({ x: 124, y: -9, w: 8, h: 5.4 }); brick(132, 156, -3, 12); brick(132, 150, 6, 3); wall(147, -3, 6);
leaf(159, 162.5, -2); leaf(165, 168.5, -0.6); brick(171, 186, 0.6, 14);
// 5. Down the overflow, step by step, to the lamp by the drain, with a last trough to splash through.
brick(186, 194, -1.6, 12); brick(194, 202, -3.8, 10); brick(202, 209, -6, 8); brick(209, 214, -9, 5); waters.push({ x: 209, y: -9, w: 5, h: 2.6 }); brick(214, 216.5, -7, 7); brick(216.5, 236, -6, 8);
export const chute: LevelData = {
  ...none5(), id: 'chute', name: 'The Laundry Chute', line: 'It only goes one way.', start: { x: -4, y: 28 }, solids, waters, floor: -16,
  blooms: pts([[0, 28], [18, 0], [50, 0], [70, 0], [89.5, 4.4], [104.5, 7.6], [122, 7.6], [138, -3], [174, 0.6], [198, -3.8], [219, -6]]), posts: pts([[27, 0], [68, 0], [106.5, 7.6], [135, -3], [182, 0.6]]),
  drums: pts([[7, 7.6]]),
  motes: [...line(7, 7, 24, 1), ...line(7, 7, 20, 1), ...line(7, 7, 16, 1), ...line(14, 41, 15.2, 8), ...pts([[47, 13.8], [50, 12.4], [53, 10.6]]), ...line(58.6, 60.6, 1, 2), ...line(34.5, 43.5, -3.4, 4), ...arc(79, 98, 6.4, 1.6, 7), ...line(109, 118, 14, 4), ...line(128, 128, 3, 1), ...line(128, 128, -1, 1), ...line(148.8, 151, -2, 2), ...arc(157, 170, 0.6, 1.6, 5), ...line(204, 206, -5, 2), ...line(210, 213, -7.7, 3)],
  relics: pts([[40.5, 15.4], [60.5, 8.3], [129.6, -7.4]]), goal: { x: 225, y: -6 },
  spawns: [
    { kind: 'tosser', x: 30.5, y: 14, range: 0 }, { kind: 'snuffer', x: 23, y: 0, range: 3 }, { kind: 'snuffer', x: 63, y: 0, range: 2.6 }, { kind: 'kitefish', x: 85, y: 6, range: 1.6 }, { kind: 'tosser', x: 116, y: 7.6, range: 0 },
    { kind: 'skater', x: 142, y: -3, range: 3 }, { kind: 'moth', x: 163.8, y: 2.6, range: 1.6 }, { kind: 'tosser', x: 191, y: -1.6, range: 0 }, { kind: 'snuffer', x: 206, y: -6, range: 2 },
    { kind: 'mole', x: 51, y: 0, range: 1.6 }, { kind: 'mole', x: 198.6, y: -3.8, range: 2 },
  ],
  signs: [{ x: -1.6, y: 28, text: 'Everything that is dirty goes down here. In you go.' }, { x: 13.5, y: 0, text: 'The drum throws you up. There is a shelf on the right.' }, { x: 53, y: 0, text: 'That is only old soap. Dash.' }],
};
