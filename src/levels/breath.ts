import type { LevelData } from '../level';
import { coldKit, draught, none6, pins, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, C. The house where everybody holds his breath: slabs that shoot across the hall, ghosts that stop as soon as somebody looks, and Old Starch once more.
const { solids, block, ice, sheet, frost, leaf } = coldKit(), brick = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'brick');
brick(-14, 16, 0, 10);
// 1. Three slabs in a hall of ice, with places to stand above them.
ice(16, 66, 0, 10); sheet(24, 28, 2.9); sheet(38, 42, 2.9); sheet(52, 56, 2.9); brick(16, 66, 12, 4);
// 2. The ghost gallery over the icicles.
brick(66, 72, 1.8, 12); brick(72, 98, -3, 7); leaf(80.2, 82.8, -0.2); leaf(74.4, 78.4, 2.6); leaf(81.4, 85.4, 3.8); leaf(88.4, 92.4, 2.6); brick(95, 104, 1.8, 12); brick(66, 104, 14, 3);
// 3. Four slabs, two floors.
ice(104, 146, 1.8, 12); brick(110, 116, 4.6, 0.8); brick(120, 126, 4.6, 0.8); brick(130, 136, 4.6, 0.8); brick(104, 134.4, 15, 3); brick(137.8, 146, 15, 3); sheet(130, 134.4, 17.4); brick(120, 130, 16.6, 1.6);
// 4. The stair, and his door.
brick(146, 150, 3.8, 14); frost(150, 3.8, 2, 3); brick(150, 166, 3.8, 14); leaf(168.4, 172.4, 5.4); brick(175, 180, 7, 17); ice(180, 216, 7, 17); brick(216, 232, 7, 17);
export const breath: LevelData = {
  ...none6(), id: 'breath', name: 'The House of Held Breath', line: 'Do not turn round. Or rather, do.', start: { x: 0, y: 0 }, solids, winds: [draught(134.5, 4.6, 3.2, 15.8, 12)],
  blooms: pts([[6, 0], [31, 0], [59.5, 0], [69, 1.8], [83.4, 3.8], [101, 1.8], [113, 4.6], [133, 4.6], [143.6, 1.8], [160, 3.8], [177.5, 7], [220, 7]]), posts: pts([[13.4, 0], [63, 0], [98.6, 1.8], [148, 3.8], [178.8, 7]]),
  motes: [...line(9, 12, 1, 2), ...line(24.8, 27.2, 4, 2), ...line(38.8, 41.2, 4, 2), ...line(52.8, 55.2, 4, 2), ...arc(74, 93, 5.4, 1, 7), ...line(111, 135, 5.8, 6), ...line(136.1, 136.1, 12, 1), ...line(121, 129, 17.7, 4), ...line(154, 164, 5, 4)],
  relics: pts([[47, 4.6], [85, -1.6], [122, 18.4]]), goal: { x: 226, y: 7 }, thorns: [pins(73, 80, -3), pins(87, 94, -3)],
  spawns: [
    { kind: 'slab', x: 35, y: 0, range: 1.1, over: 14, way: -1 }, { kind: 'slab', x: 49, y: 0, range: 1.1, over: 10, way: -1 }, { kind: 'slab', x: 63.8 - 1, y: 0, range: 0.9, over: 10, way: -1 }, { kind: 'flail', x: 33, y: 5.6, range: 2, every: 4 },
    { kind: 'shy', x: 80, y: 8, range: 11 }, { kind: 'flail', x: 86.9, y: 6.6, range: 1.9, every: -4.2 }, { kind: 'slab', x: 112.4, y: 1.8, range: 1.1, over: 7, way: -1 }, { kind: 'slab', x: 123, y: 1.8, range: 1.1, over: 8, way: -1 }, { kind: 'slab', x: 144.6, y: 4.6, range: 1, over: 14, way: -1, every: 4.2 }, { kind: 'slab', x: 139, y: 1.8, range: 1.1, over: 13, way: -1 },
    { kind: 'flail', x: 118, y: 8, range: 1.9, every: 4 }, { kind: 'shy', x: 126, y: 11, range: 10 }, { kind: 'flail', x: 170.4, y: 8.6, range: 2, every: 4.4 },
    // A light round the relic; a second ghost behind his back; a light in the last gap; a slab in the hall before the stair.
    { kind: 'flail', x: 47, y: 5.8, range: 1.9, every: -4.4 }, { kind: 'shy', x: 91, y: 8.4, range: 5.5 }, { kind: 'flail', x: 128, y: 6.8, range: 1.7, every: -4 }, { kind: 'slab', x: 164.4, y: 3.8, range: 1.1, over: 8, way: -1 },
    // Old Starch has a slab of his own here. It goes by the clock and stops half way: the left half of the ice is always free of it.
    { kind: 'slab', x: 204.6, y: 7, range: 1.1, over: 9, way: -1, every: 7 },
  ],
  signs: [{ x: 2.5, y: 0, text: 'What lies flat on the ice may be off at any moment.' }, { x: 67.6, y: 1.8, text: 'They are shy. As long as you look at them they would never.' }],
  boss: { who: 'starch', x0: 184, x1: 203, y: 7, lamps: [] }, starch: 'walks',
};
