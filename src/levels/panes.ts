import type { LevelData } from '../level';
import { coldKit, frozen, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 3. A town of ice blocks. Some of them have something in them. And some walls end just above the floor.
const { solids, snow, ice, sheet, frost, block, ferry } = coldKit(), wall = (x0: number, x1: number, y: number, top: number) => block(x0, x1, top, top - y - 0.76, 'icewall');
snow(-14, 16, 0);
// 1. A block in the way, then a stack with sparks.
const a = frost(20, 0), b = frost(26, 0), c = frost(26, 2), d = frost(28, 0); ice(16, 40, 0);
// 2. The first low wall: run, and make yourself small.
snow(40, 46, 0); ice(46, 66, 0); wall(56, 59.6, 0, 9);
snow(69, 78, 1); const e = frost(72, 1, 2, 2); ferry(79.6, 2.6, 4, 1.8, 0, 5); sheet(87.5, 92, 4.2);
// 3. The upper street, whose floor is made of blocks.
block(96, 100, 4.2, 1.2, 'snow'); sheet(92.5, 94.5, 1.4); const g = [0, 1, 2, 3, 4, 5].map(i => frost(100 + i * 2, 2.2)); snow(112, 118, 4.2); snow(92, 113, -1.6, 7);
// 4. Two low walls, one behind the other, with something quick between them.
ice(118, 150, 4.2); wall(126, 129.6, 4.2, 14); wall(139, 142.6, 4.2, 14);
// 5. A store of blocks before the lamp.
ferry(151.4, 3, 4, 2.2, 0, 5); snow(159, 166, 1.6); ice(166, 192, 1.6); const h = frost(171, 1.6), i1 = frost(173, 1.6), j = frost(171, 3.6); frost(182, 1.6); frost(184, 1.6, 2, 4); snow(192, 232, 1.6);
// Ways back up that nobody can melt: out of the under street, and to the last Old Flame.
sheet(109.4, 111.4, 1); sheet(187.2, 189.4, 4.4);
export const panes: LevelData = {
  ...none6(), id: 'panes', name: 'The Frozen Panes', line: 'Everything was put on ice. Really everything.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [35, 0], [51, 0], [75.8, 1], [97, 4.2], [115, 4.2], [134.5, 4.2], [147.5, 4.2], [162, 1.6], [196, 1.6], [209, 1.6]]), posts: pts([[43, 0], [70.4, 1], [113.6, 4.2], [164, 1.6]]),
  motes: [...line(9, 15, 1, 3), ...frozen(solids, a, b, c, d, e, g[1], g[3], g[5], h, i1, j), ...line(49, 55, 1, 3), ...line(57, 58.8, 0.4, 2), ...arc(80, 92, 6, 1, 6), ...line(101, 111, 0, 5), ...line(120, 125, 5.3, 3), ...line(131, 137, 5.3, 3), ...line(187, 191, 2.7, 3)],
  relics: pts([[29, 4.4], [106, -0.4], [184.9, 7.6]]), goal: { x: 221, y: 1.6 }, /** before the first street of blocks: lit, it melts its way through */ tumbles: pts([[17.8, 0]]),
  spawns: [{ kind: 'snuffer', x: 32.8, y: 0, range: 2 }, { kind: 'skater', x: 63.6, y: 0, range: 1.6 }, { kind: 'snuffer', x: 105, y: -1.6, range: 4 }, { kind: 'skater', x: 134, y: 4.2, range: 3 }, { kind: 'moth', x: 154.6, y: 5.6, range: 1.6 }, { kind: 'mole', x: 178, y: 1.6, range: 2.4 }, { kind: 'kitefish', x: 168, y: 5.4, range: 1.2 }, { kind: 'mole', x: 203, y: 1.6, range: 3 }],
  signs: [{ x: 13.6, y: 0, text: 'A dash goes through ice like a spoon through soup. So does a lamp you dash into.' }, { x: 47.4, y: 0, text: 'Low wall ahead. Run, then make yourself small and slide.' }, { x: 98.4, y: 4.2, text: 'There is another street under this one. Nobody shovels it.' }],
};
