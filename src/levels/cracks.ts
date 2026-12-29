import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed, way } from './pipe-kit';
import { arc, line } from './kit';

// World 7, 9. The keys themselves, white and wide, and the crack between them. The way goes over them and under them and over them again; under some of them lies what fell in.
const { solids, moss, stone, pipe, hang, duct, key, leaf, post, brass } = pipeKit();
// 1. The first octave.
moss(-14, 20, 0, 4); for (const [i, x] of [23, 27.6, 32.2].entries()) key(x, i % 2 ? 1.4 : 0.6); moss(35.4, 64, 1, 5); pipe(44, 1, 1.6); pipe(52, 1, 1.6); post(58, 62, 10, 9);
// 2. Under it. The left pipe leads to the cellar where the relic fell, the right one on.
stone(18, 35.4, -13.4, 6); stone(35.4, 39, -4, 14); stone(12, 18, -4, 16); key(24, -12.6); brass(18, 21, -8.2, 0.8); duct(33.8, -13.4, 'l'); stone(39, 78, -13, 6); hang(28.6, -6, 2); hang(52, -6.4, 2.4); pipe(58, -13, 2.4); key(64, -12.2); brass(67, 72, -7.6, 0.8); stone(78, 82, -4, 16); duct(76.4, -7.6, 'l'); brass(74, 78, -7.6, 0.8);
// 3. The second octave, over a deep crack.
moss(64, 74, 1, 5); moss(74, 92, 1, 5); pipe(70, 1, 1.6); for (const [x, y] of [[95.4, 1.8], [100.2, 3], [105, 4.2], [109.8, 3]]) key(x, y); moss(113, 160, 1, 5); pipe(122, 1, 1.6); post(130, 134, 11, 10); pipe(142, 1, 1.6);
// 4. Under the wall: thistles, and keys above them.
stone(114, 118, -4, 16); stone(118, 154, -13, 6); stone(154, 158, -4, 16); hang(122, -6.4, 2.4); key(127.4, -11.6); key(133, -11.4); key(138.6, -12.2); pipe(146, -13, 1.6); duct(152.4, -13, 'l');
// 5. Up the last scale.
key(163.4, 1.8); key(168, 4.2); key(172.6, 6.6); leaf(175.4, 178.6, 9.6); moss(181, 208, 7, 13); pipe(196, 7, 2);
// 6. The last two notes, and the lamp.
key(211.4, 7.8); key(216, 9); moss(219.4, 240, 7, 13);
export const cracks: LevelData = {
  ...none7(), id: 'cracks', name: 'The White Keys', line: 'You are too light to play them. They play you.', start: { x: 0, y: 0 }, solids, floor: -19,
  floors: [{ x0: 82, x1: 114, y: -10 }, { x0: 158, x1: 181, y: -10 }, { x0: 208, x1: 219.4, y: -10 }, { x0: -20, x1: 12, y: -10 }],
  pipes: [way([44, 2.6, 'u'], [28.6, -6, 'd']), way([52, 2.6, 'u'], [52, -6.4, 'd']), way([33.8, -13.4, 'l'], [44, 2.6, 'u'], true), way([76.4, -7.6, 'l'], [70, 2.6, 'u']), way([122, 2.6, 'u'], [122, -6.4, 'd']), way([152.4, -13, 'l'], [142, 2.6, 'u'])], thorns: [bed(125, 141.4, -13)],
  blooms: pts([[5, 0], [17.4, 0], [38, 1], [48, 1], [48.4, -13], [70, -7.6], [73.6, 1], [90, 1], [116, 1], [120.4, -13], [149, -13], [147, 1], [177, 9.6], [186, 7], [204, 7]]), posts: pts([[39, 1], [49.8, -13], [75, 1], [117, 1], [150.4, 1], [187, 7]]),
  motes: [...arc(20.4, 34.8, 5, 1.4, 5), ...line(41, 47, -11.6, 3), ...line(58, 58, -9.4, 1), ...line(64, 64, -7, 1), ...line(67.6, 68.6, -6.4, 2), ...arc(95.4, 109.8, 6.6, 1.6, 4), ...line(127.4, 138.6, -8, 3), ...line(163.4, 172.6, 8.6, 3), ...line(156, 158, 2.2, 2), ...line(190, 193, 8.2, 2), ...arc(210.6, 216.8, 11.4, 1.4, 4), ...line(84, 88, 2.2, 3)],
  relics: pts([[19.4, -7], [102.6, 9.4], [133, -5.6]]), goal: { x: 228, y: 7 },
  spawns: [{ kind: 'snuffer', x: 11, y: 0, range: 2.4 }, { kind: 'moth', x: 48, y: 5, range: 1.6 }, { kind: 'burr', x: 46.4, y: -13, range: 2 }, reed(58, -10.6, 1.7, 0.2), { kind: 'skater', x: 83, y: 1, range: 3 }, { kind: 'hopper', x: 127, y: 1, range: 1 }, reed(146, -11.4, 1.7, 0.5), { kind: 'burr', x: 155, y: 1, range: 2.4 }, reed(196, 9, 1.7, 0.1), { kind: 'tosser', x: 201, y: 7, range: 0 }],
  signs: [{ x: 18.6, y: 0, text: 'Hold the jump when you land on a key.' }, { x: 41.4, y: 1, text: 'Left: what fell in. Right: the way on.' }, { x: 119.6, y: -13, text: 'Thistles below. Hold the jump on every key.' }],
};
