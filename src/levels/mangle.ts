import type { LevelData } from '../level';
import { airyKit, draught, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, K. The mangle house: iron plates that come down, lights on turning arms, and Old Starch at the end of it.
const { solids, leaf, block, wall } = airyKit();
const brick = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'brick');
brick(-14, 24, 0, 10);
// 1. A scald in a gap, then a light on an arm.
brick(29, 60, 0, 10); brick(38, 41, 2.2, 2.2); brick(50, 53, 2.2, 2.2);
// 2. Three plates in a corridor.
brick(60, 92, 1.6, 12); brick(60, 92, 12.5, 4);
// 3. The hall with the draught: whoever knows it goes up through the soft wall.
brick(96, 122, 0, 10); wall(99.5, 9.5, 3.4); brick(100.5, 121, 9.5, 2); brick(96, 99.5, 16.6, 1); brick(99.5, 121, 16.6, 3.7);
// 4. Lights over a pit, one shelf at a time.
leaf(125, 129, 1.6); leaf(132.5, 136.5, 3.2); leaf(140, 144, 4.8); brick(147, 170, 4.8, 15);
// 5. Two plates on the stairs, and his door.
brick(170, 176, 7, 17); brick(176, 184, 9.2, 19); brick(184, 232, 9.2, 19); brick(172, 184, 19.5, 4);
export const mangle: LevelData = {
  ...none5(), id: 'mangle', name: 'The Mangle House', line: 'In here everything becomes flat in the end.', start: { x: 0, y: 0 }, solids, floors: [{ x0: 121.8, x1: 147.2, y: -4 }], winds: [draught(92.6, -6, 3.2, 20, 12)],
  blooms: pts([[6, 0], [33, 0], [57, 0], [62, 1.6], [90, 1.6], [106, 0], [119.5, 0], [150, 4.8], [167.5, 4.8], [182.3, 9.2], [219, 9.2]]), posts: pts([[31, 0], [58.6, 0], [103.5, 0], [117.2, 0], [152, 4.8], [188.5, 9.2]]),
  motes: [...line(9, 21, 1, 5), ...arc(24.6, 28.6, 2.8, 1, 3), ...line(64, 88, 2.8, 7), ...line(94.2, 94.2, 5, 1), ...line(94.2, 94.2, 8.5, 1), ...line(103, 119, 10.6, 7), ...arc(124, 146, 4.6, 2.4, 8), ...line(155, 165, 6, 4)],
  relics: pts([[51.5, 3.6], [117.6, 10.8], [174, 13.2]]), goal: { x: 225, y: 9.2 },
  spawns: [
    { kind: 'steam', x: 26.5, y: -5, range: 0, over: 8.4, every: 2.8 }, { kind: 'flail', x: 45.5, y: 2.4, range: 2.6, every: 4.2 }, { kind: 'snuffer', x: 16, y: 0, range: 4 },
    { kind: 'press', x: 68, y: 7.8, range: 1.5, over: 6.2 }, { kind: 'press', x: 76, y: 7.8, range: 1.5, over: 6.2 }, { kind: 'press', x: 84, y: 7.8, range: 1.5, over: 6.2 },
    { kind: 'flail', x: 112.5, y: 2.6, range: 2.3, every: -4 }, { kind: 'moth', x: 112, y: 12, range: 3 }, { kind: 'flail', x: 130.75, y: 2.4, range: 1.4, every: 3.8 }, { kind: 'flail', x: 138.25, y: 4, range: 1.4, every: -3.8 },
    { kind: 'snuffer', x: 159, y: 4.8, range: 3 }, { kind: 'press', x: 173, y: 14, range: 1.4, over: 7 }, { kind: 'press', x: 179.4, y: 15.4, range: 1.4, over: 6.2 },
    { kind: 'shy', x: 111, y: 6.4, range: 7 }, { kind: 'shy', x: 160, y: 9, range: 8 },
  ],
  signs: [{ x: 2.5, y: 0, text: 'Keep off. Hot. Heavy. Both.' }, { x: 60.9, y: 1.6, text: 'It waits until somebody is below. So be quick, or be a tease.' }, { x: 190.4, y: 9.2, text: 'Old Starch cannot sit down. Three landings on his collar might help.' }],
  boss: { who: 'starch', x0: 194, x1: 213, y: 9.2, lamps: [] }, starch: 'walks',
};
