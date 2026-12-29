import type { LevelData } from '../level';
import { coldKit, draught, none6, pins, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, W. The works where the snow is made, for it does not last by itself. Belts, lights, ghosts, and Old Starch in the wind of the great fans.
const { solids, block, belt, leaf, ice, frost } = coldKit(), brick = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'works');
brick(-14, 14, 0, 10);
// 1. A belt that helps, a belt that does not.
belt(16.4, 30, 0, 4.2); brick(32.6, 36, 0, 10); belt(38.6, 54, 0, -4); brick(56.6, 66, 0.8, 11); brick(16, 57, -5, 5);
// 2. Belts over spikes, and ghosts that are not in a hurry.
brick(66, 104, -4, 6); belt(68.6, 76, 1.6, -3); belt(78.6, 86, 3.2, 3.6); belt(88.6, 96, 1.6, -3.8); belt(97.6, 101, 3.2, 3.6); leaf(97.2, 100, -1.2); leaf(101.6, 104, 0.6); brick(104, 116, 2.6, 13);
// 3. The lights, four in a row, and a slot above them.
belt(116, 150, 2.6, 3, 13); brick(120, 146, 9.6, 1.2); brick(116, 120, 14, 3); frost(121.4, 9.6, 2, 2); brick(150, 158, 2.6, 13);
// 4. Under the press, against the belt. Then his floor: a belt between two rests of ice, and it runs away from him.
belt(158, 172, 2.6, -3.8, 13); leaf(174.6, 178.6, 4.4); brick(181, 188, 6, 17); ice(188, 196, 6, 17); belt(196, 208, 6, -3.4, 17); ice(208, 226, 6, 17); brick(226, 240, 6, 17);
export const works: LevelData = {
  ...none6(), id: 'works', name: 'The Snow Works', line: 'It does not fall by itself, you know.', start: { x: 0, y: 0 }, solids, winds: [draught(150.4, 2.6, 2.8, 12, 12)],
  blooms: pts([[6, 0], [34.3, 0], [59, 0.8], [64, 0.8], [106.6, 2.6], [113.6, 2.6], [142, 9.6], [156, 2.6], [184.6, 6], [229, 6]]), posts: pts([[35.2, 0], [62, 0.8], [109, 2.6], [154.6, 2.6], [186.8, 6]]),
  motes: [...line(9, 12, 1, 2), ...line(18, 28, 1.2, 4), ...line(41, 52, 1.2, 4), ...line(71, 74, 3, 2), ...line(80, 84.6, 4.6, 3), ...line(91, 94, 3, 2), ...line(125, 143, 10.8, 6), ...line(122, 147, 3.8, 6), ...arc(173, 181, 6.4, 1, 4)],
  relics: pts([[46.4, 4.8], [102.6, -2.6], [118, 15.4]]), goal: { x: 234, y: 6 },
  thorns: [pins(16.2, 32.4, -5), pins(36.2, 56.4, -5), pins(66.4, 97, -4)],
  spawns: [
    { kind: 'flail', x: 23.2, y: 3.6, range: 2, every: 4 }, { kind: 'flail', x: 46.4, y: 2.6, range: 1.4, every: -3.6 }, { kind: 'shy', x: 74, y: 7, range: 9 }, { kind: 'shy', x: 84, y: 8, range: 9 }, { kind: 'shy', x: 94, y: 7, range: 9 }, { kind: 'flail', x: 87.3, y: 6.4, range: 1.8, every: 4.4 },
    { kind: 'flail', x: 124, y: 6, range: 1.9, every: 3.4 }, { kind: 'flail', x: 131, y: 6, range: 1.9, every: 3.4, phase: 0.5 }, { kind: 'flail', x: 138, y: 6, range: 1.9, every: 3.4 }, { kind: 'flail', x: 145, y: 6, range: 1.9, every: 3.4, phase: 0.5 }, { kind: 'shy', x: 131, y: 13, range: 11 }, { kind: 'shy', x: 141, y: 13.4, range: 9 },
    { kind: 'press', x: 165, y: 9, range: 1.5, over: 6.4 }, { kind: 'shy', x: 176, y: 9, range: 7 }, { kind: 'flail', x: 176.6, y: 7.6, range: 1.6, every: 3.8 },
    { kind: 'jet', x: 104, y: 1.5, range: 0, way: -1, over: 2.8, every: 3.6 },
  ],
  signs: [{ x: 2.5, y: 0, text: 'All snow is made here, and most of it is counted.' }, { x: 57.8, y: 0.8, text: 'The belts have somewhere to be. The other ones too.' }, { x: 183, y: 6, text: 'Old Starch has found the fans.' }],
  boss: { who: 'starch', x0: 192, x1: 212, y: 6, lamps: [] }, starch: 'flies',
};
