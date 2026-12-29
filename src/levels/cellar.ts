import type { LevelData } from '../level';
import { coldKit, none6, pins, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, D. The ice cellar, where the summer was stored once. A lift, lights on arms, and Old Starch, whom somebody left out in the frost.
const { solids, block, ice, leaf, sheet, ferry, frost } = coldKit(), brick = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'brick');
brick(-14, 22, 0, 10); ice(22, 40, 0, 10);
// 1. The lift, and what turns beside it.
brick(40, 44, 0, 10); ferry(45, 0.4, 4, 0, 9.4, 7); brick(50, 52, 6, 16); brick(52, 66, 9.8, 20); brick(36, 44, 9.8, 1.4); brick(30, 36, 11.6, 3.2);
// 2. Icicles underfoot, sheets above them.
brick(66, 98, 6, 16); sheet(68.4, 72.4, 9.2); sheet(75.4, 79.4, 10.4); sheet(82.4, 86.4, 9.2); sheet(89.4, 93.4, 10.4); brick(98, 116, 9.8, 20);
// 3. Down the well, past the flames; there is ice in the wall.
leaf(118.5, 122.5, 7.6); leaf(125, 129, 5.2); leaf(118.5, 122.5, 2.8); brick(116.4, 118, 9.8, 5); brick(130, 134, 12, 11); brick(116, 142, 0, 10); frost(130, 0, 2, 1); frost(132, 0, 2, 1);
brick(142, 168, 0, 10); brick(142, 144.6, 2, 2);
// 4. His door.
brick(168, 174, 2.2, 12); ice(174, 214, 2.2, 12); brick(214, 232, 2.2, 12);
export const cellar: LevelData = {
  ...none6(), id: 'cellar', name: 'The Ice Cellar', line: 'Keep cold. Do not keep things from the cold.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [36.5, 0], [42, 9.8], [56, 9.8], [63.5, 9.8], [102, 9.8], [113, 9.8], [127, 5.2], [139, 0], [164, 0], [171, 2.2], [218, 2.2]]), posts: pts([[42, 0], [54, 9.8], [100, 9.8], [140.6, 0], [172.4, 2.2]]),
  motes: [...line(9, 20, 1, 4), ...line(24, 34, 1, 4), ...line(47, 47, 4, 1), ...line(47, 47, 7, 1), ...arc(68, 94, 12, 0.8, 9), ...line(105, 111, 11, 3), ...line(120, 127, 4, 3), ...line(149, 161, 1, 5)],
  relics: pts([[33, 13.2], [84.4, 7], [132, 0.6]]), goal: { x: 225, y: 2.2 },
  thorns: [pins(67, 82, 6), pins(87, 97.4, 6)],
  spawns: [
    { kind: 'flail', x: 27, y: 1.8, range: 2.2, every: 3.5 }, { kind: 'snuffer', x: 15, y: 0, range: 3.4 }, { kind: 'flail', x: 47, y: 13.4, range: 2.2, every: 3.8 }, { kind: 'steam', x: 73.9, y: 5, range: 0, over: 8, every: 2.7 }, { kind: 'steam', x: 80.9, y: 5, range: 0, over: 8, every: 2.7, phase: 0.33 }, { kind: 'steam', x: 88, y: 5, range: 0, over: 8, every: 2.7, phase: 0.66 },
    { kind: 'flail', x: 107, y: 11.2, range: 2.5, every: -3.5 }, { kind: 'steam', x: 124, y: 13, range: 0, down: true, over: 12, every: 2.7 }, { kind: 'press', x: 149, y: 6.4, range: 1.4, over: 6.4 }, { kind: 'flail', x: 157, y: 2, range: 2.2, every: 3.4 }, { kind: 'snuffer', x: 163.6, y: 0, range: 2.4 },
    // Over the bout: a slow light. Low hops go under it anywhere, tall ones only when it is up.
    { kind: 'flail', x: 187.5, y: 8.8, range: 2.6, every: 5 },
  ],
  signs: [{ x: 2.5, y: 0, text: 'The summer was kept here, in straw. Now it is the other way round.' }, { x: 173.4, y: 2.2, text: 'It is Old Starch. They forgot him on the line, and it froze.' }],
  boss: { who: 'starch', x0: 178, x1: 197, y: 2.2, lamps: [] }, starch: 'walks',
};
