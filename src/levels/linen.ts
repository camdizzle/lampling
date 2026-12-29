import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 7. A keep of folded linen on the clouds. Some of the towels are not folded, they are waiting.
const { solids, leaf, cloud, block, wall } = airyKit();
const stack = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'linen');
cloud(-14, 22, 0, 4);
// 1. The gate: steps of sheets, the first towel, a soft wall.
stack(22, 27, 2.2, 5); stack(27, 40, 4.4, 7.2); wall(36, 4.4, 3.4); stack(34, 44, 11, 3.2); stack(40, 60, 2.2, 5);
// 2. The lower hall, with the attic above it.
stack(60, 88, 2.2, 5); leaf(47, 50.5, 4.8); leaf(52, 55.5, 7.4); leaf(45.5, 49.5, 9.2); stack(57, 84, 10, 2.6); stack(66, 84, 16, 2); wall(69, 10, 4);
// 3. Out on the clouds, under fire.
cloud(92, 104, 1.6, 3); block(107.5, 110, 3, 1.6, 'linen'); cloud(113, 125, 1.6, 3); leaf(128, 131.5, 3.4); leaf(134.5, 138, 5.2); cloud(141, 156, 5.2, 3);
// 4. The inner keep, and the drop from it.
stack(156, 162, 7.6, 7); stack(162, 184, 9.8, 9); wall(172, 9.8, 3.6); stack(168, 184, 17, 3.6); cloud(187.5, 196, 6, 3); cloud(199.5, 238, 3, 4);
export const linen: LevelData = {
  ...none5(), id: 'linen', name: 'The Linen Keep', line: 'Some towels are folded. Some are only waiting.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [30, 4.4], [57.4, 2.2], [80.5, 10], [85.6, 2.2], [98, 1.6], [119, 1.6], [147, 5.2], [165, 9.8], [181.5, 9.8], [205, 3], [215, 3]]), posts: pts([[24.6, 2.2], [59.4, 2.2], [95, 1.6], [143, 5.2], [189.4, 6]]),
  motes: [...line(9, 16, 1, 4), ...line(28, 34, 5.5, 3), ...line(37.6, 39.2, 5.5, 2), ...line(50, 54, 9, 3), ...pts([[47.5, 10.6], [45.2, 12.4]]), ...line(60, 80, 11.4, 6), ...line(63, 82, 3.4, 6), ...arc(93, 124, 4, 1.6, 8), ...arc(128, 140, 7.2, 0.8, 4), ...line(164, 180, 11, 4), ...arc(185, 200, 8.6, 1.6, 5), ...line(207, 213, 4, 3)],
  relics: pts([[42.6, 12.2], [82.5, 11.2], [136.2, 9]]), goal: { x: 228, y: 3 },
  spawns: [
    { kind: 'hopper', x: 16, y: 0, range: 3 }, { kind: 'hopper', x: 45, y: 2.2, range: 3 }, { kind: 'hopper', x: 67, y: 2.2, range: 4 }, { kind: 'hopper', x: 76, y: 2.2, range: 4 }, { kind: 'hopper', x: 76, y: 10, range: 3 }, { kind: 'snuffer', x: 63.5, y: 10, range: 3 },
    { kind: 'gun', x: 125.6, y: 2.6, range: 22, way: -1, every: 3.6 }, { kind: 'snuffer', x: 101, y: 1.6, range: 2 }, { kind: 'darner', x: 128, y: 11.4, range: 9 }, { kind: 'hopper', x: 152, y: 5.2, range: 2.4 }, { kind: 'hopper', x: 168, y: 9.8, range: 2.6 },
    { kind: 'hopper', x: 178, y: 9.8, range: 3 }, { kind: 'gun', x: 222.6, y: 4, range: 21, way: -1, every: 3.6 }, { kind: 'darner', x: 207, y: 9.6, range: 7 },
  ],
  signs: [{ x: 12, y: 0, text: 'If a towel looks at you, it is not a towel.' }, { x: 102.4, y: 1.6, text: 'Cotton reels. They fly straight, and you can land on them.' }],
};
