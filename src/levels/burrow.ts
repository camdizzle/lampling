import type { LevelData } from '../level';
import { coldKit, draught, frozen, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 5. A burrow under the snow. The moles throw it at whoever comes in. At the end there is no way on, unless one looks up.
const { solids, snow, ice, sheet, frost, leaf } = coldKit(), roof = (x0: number, x1: number, y: number, top = 14) => snow(x0, x1, top, top - y);
snow(-14, 12, 0); snow(12, 30, -2, 9); roof(16, 44, 5.4);
// 1. The first mole.
ice(30, 44, -2, 9); snow(47, 62, -3.4, 8); roof(44, 72, 4);
// 2. A block over a hole, and thorns behind the ice.
const a = frost(54, -3.4), b = frost(56, -3.4); leaf(64.4, 68.4, -2.4); snow(70.6, 92, -4.4, 6); roof(72, 100, 3.4); const c = frost(78, -4.4, 2, 3); frost(84, -4.4, 2, 2);
// 3. Two moles on two floors.
snow(95, 118, -4.4, 6); sheet(99, 106, -1.2); sheet(108.6, 115, -1.2); roof(100, 126, 4.4);
// 4. The chamber: nothing goes on here, behind the ice. Warm air comes up from below.
snow(121, 146, -4.4, 6); roof(126, 136.4, 3); snow(146, 152, 14, 26); frost(133, -4.4, 2, 7.4); roof(141, 146, 3);
// 5. On top of the snow, all the way to the lamp; and back over the burrow for whoever is curious.
sheet(130, 135, 17); ice(152, 172, 14, 26); snow(174.6, 180, 12.4, 24); sheet(182.4, 187, 11); snow(189.6, 232, 9.6, 21);
export const burrow: LevelData = {
  ...none6(), id: 'burrow', name: 'The Snow Burrow', line: 'Mind your head. And theirs.', start: { x: 0, y: 0 }, solids, winds: [draught(136.4, -4.4, 4.6, 21.5, 12)],
  blooms: pts([[6, 0], [24, -2], [41, -2], [51, -3.4], [74, -4.4], [90, -4.4], [112, -1.2], [116, -4.4], [131, -4.4], [156, 14], [177, 12.4], [193, 9.6], [207, 9.6]]), posts: pts([[20, -2], [49, -3.4], [88, -4.4], [124, -4.4], [154, 14], [191, 9.6]]),
  motes: [...line(14, 20, -0.8, 3), ...line(33, 39, -0.8, 3), ...frozen(solids, a, b, c), ...line(101, 105, 0, 3), ...line(97, 114, -3.4, 5), ...[-2.6, 0, 2.6, 5.2, 7.8, 10.4, 13].map(y => ({ x: 138.7, y })), ...line(159, 169, 15, 5), ...arc(172, 190, 14.4, 1, 6), ...line(210, 215, 10.8, 3)],
  relics: pts([[66.4, 0.4], [103, 2], [132.5, 18.6]]), goal: { x: 219, y: 9.6 },
  thorns: [{ x: 84.2, y: -4.4, w: 1.6, h: 1.2 }],
  spawns: [{ kind: 'mole', x: 35, y: -2, range: 3 }, { kind: 'snuffer', x: 60, y: -3.4, range: 1.4 }, { kind: 'mole', x: 81.6, y: -4.4, range: 0.9 }, { kind: 'mole', x: 104, y: -4.4, range: 3 }, { kind: 'snuffer', x: 102, y: -1.2, range: 2 }, { kind: 'moth', x: 128, y: -1, range: 1.8 }, { kind: 'skater', x: 163, y: 14, range: 5 }, { kind: 'mole', x: 201, y: 9.6, range: 2.6 }, { kind: 'snuffer', x: 212, y: 9.6, range: 1.8 }],
  signs: [{ x: 9.4, y: 0, text: 'Moles live here. They are tidy: whatever comes in, they throw out.' }, { x: 82.6, y: -4.4, text: 'Look into the ice before you melt it.' }, { x: 143.4, y: -4.4, text: 'No way through. But the air is warm, and it all goes up.' }],
};
