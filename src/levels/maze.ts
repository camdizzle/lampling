import type { LevelData } from '../level';
import { hanging, none7, pipeKit, pts, reed, way } from './pipe-kit';
import { line } from './kit';

// World 7, 5. Five halls under the organ, with more mouths than ways. A wrong one costs a short walk at most, and nearly always pays; none of them keeps him. Some footholds are only there for whoever bumps his head.
const { solids, brick, stone, pipe, hang, duct, leaf, brass, unseen, key } = pipeKit();
stone(-14, 206, 0, 9); brick(-14, -6, 16, 16); // The roof is in pieces, one over each hall, so that only those in sight are drawn.
for (const [x0, x1] of [[-6, 34], [34, 74], [74, 118], [118, 162], [162, 206]]) brick(x0, x1, 20, 7);
// 1. One mouth is low and easy, the other high.
pipe(14, 0, 1.6); unseen(21.4, 2.1); pipe(27, 0, 6); brick(34, 40, 13, 13); duct(32.4, 0, 'l');
// 2. Two floors.
hang(44, 9.6, 3.4); brass(54.6, 62.6, 5.2, 0.8); leaf(49.6, 52.8, 2.6); hang(58.4, 8.6, 4.4); duct(72.4, 0, 'l'); pipe(66, 0, 2); brick(74, 80, 13, 13); brass(68, 74, 7.6, 0.8);
hang(71, 9.6, 3.4); hang(115, 9.2, 3.8);
// 3. Three pipes in a row, and one of them hums.
pipe(84, 0, 1.6); pipe(94, 0, 2.2); pipe(102, 0, 2.2); pipe(110, 0, 2.2); brick(118, 124, 13, 13); brass(112, 118, 6.6, 0.8);
// 4. A high hall: keys below, footholds in the air.
pipe(128, 0, 1.6); key(133.4, 0.45); unseen(139, 2.9); brass(141.6, 147, 6.6, 0.8); unseen(150, 8.7); hang(155.4, 11, 2); brass(152.4, 158.4, 7.4, 0.8); duct(160.4, 0, 'l'); brick(162, 168, 13, 13);
// 5. The last hall, and out.
duct(169.6, 0, 'r'); pipe(178, 0, 2); pipe(185.6, 0, 3); hang(191, 6.4, 6.6); duct(204.4, 0, 'l', 1.6);
brick(206, 214, 20, 29); solids.push({ kind: 'ground', x: 214, y: -9, w: 40, h: 9 }); duct(215.6, 0, 'r');
export const maze: LevelData = {
  ...none7(), id: 'maze', name: 'The Wrong Stops', line: 'Every mouth is right. Only not for you, and not now.', start: { x: 0, y: 0 }, solids,
  pipes: [way([14, 1.6, 'u'], [32.4, 0, 'l']), way([27, 6, 'u'], [44, 9.6, 'd']), way([72.4, 0, 'l'], [44, 9.6, 'd'], true), way([58.4, 8.6, 'd'], [84, 1.6, 'u']), way([94, 2.2, 'u'], [71, 9.6, 'd'], true), way([102, 2.2, 'u'], [128, 1.6, 'u']), way([110, 2.2, 'u'], [115, 9.2, 'd'], true), way([160.4, 0, 'l'], [128, 1.6, 'u'], true), way([155.4, 11, 'd'], [169.6, 0, 'r']), way([204.4, 0, 'l'], [215.6, 0, 'r'])],
  blooms: pts([[5, 0], [18.4, 0], [47, 0], [56, 5.2], [69.6, 0], [88, 0], [106, 0], [131, 0], [144, 6.6], [155, 0], [174, 0], [200, 0], [219, 0]]), posts: pts([[46, 0], [87, 0], [130, 0], [172, 0]]),
  motes: [...line(8, 11, 1.2, 2), ...line(21.4, 21.4, 1.2, 1), ...line(21.4, 21.4, 4.6, 1), ...line(24, 24, 5.8, 1), ...line(27, 27, 8, 1), ...line(29.2, 31.6, 1.2, 4), ...line(29.8, 31, 2.6, 2), ...line(50.4, 52, 3.8, 2), ...line(56, 60.6, 6.4, 3), ...line(61, 63.6, 1.2, 2), ...line(102, 102, 4, 1), ...line(100.8, 103.2, 5.2, 3), ...line(91, 91, 1.2, 1), ...line(139, 139, 1.9, 1), ...line(139, 139, 5.2, 1), ...line(143, 146, 7.8, 3), ...line(150, 150, 7.9, 1), ...line(150, 150, 11.2, 1), ...line(153.6, 157.4, 8.6, 3), ...line(181, 182.4, 1.2, 2), ...line(194, 198, 1.2, 3), ...line(222, 226, 1.2, 3)],
  relics: pts([[71, 8.6], [115, 7.7], [157, 1.2]]), goal: { x: 234, y: 0 },
  spawns: [{ kind: 'snuffer', x: 9, y: 0, range: 2 }, { kind: 'snuffer', x: 52, y: 0, range: 2.6 }, { kind: 'burr', x: 60, y: 0, range: 2.6 }, reed(66, 2, 1.7, 0.2), { kind: 'moth', x: 90, y: 5, range: 1.8 }, { kind: 'hopper', x: 98, y: 0, range: 1 }, { kind: 'burr', x: 144, y: 0, range: 4 }, { kind: 'moth', x: 149.4, y: 4, range: 1.6 }, reed(178, 2, 1.7, 0.1), reed(185.6, 3, 1.7, 0.4), hanging(191, 6.4, 2, 0.7), { kind: 'snuffer', x: 200, y: 0, range: 2 }],
  signs: [{ x: 17.6, y: 0, text: 'The motes know something that nobody sees.' }, { x: 89.6, y: 0, text: 'Three pipes. Only one of them hums.' }, { x: 126.4, y: 0, text: 'A key throws you. Hold the jump, and it throws you high.' }],
};
