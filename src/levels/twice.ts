import type { LevelData } from '../level';
import { none7, pipeKit, pts, reed, spitter, way, hanging } from './pipe-kit';
import { arc, line } from './kit';

// World 7, 2. The same way twice: above the grass, and below it. Walls of pipes stand across the upper road; whoever is stopped by one goes under it.
const { solids, moss, post, pipe, hang, duct, leaf, stone } = pipeKit();
moss(-14, 57, 0, 4); pipe(12, 0, 1.8); pipe(25, 0, 1.6); post(30, 34, 8, 8); pipe(39, 0, 1.6); pipe(46.6, 0, 2.6);
// Below, 1: flooded.
stone(-14, 14, -4, 14); stone(14, 50, -11, 7); stone(50, 57, -4, 14); hang(18, -5.6, 1.6); stone(27, 29.6, -7.4, 3.6); hang(35.6, -8, 4); duct(48.4, -11, 'l');
// Above, 2.
leaf(59, 62.4, 1.8); moss(64.4, 113, 0, 4); pipe(70, 0, 1.8); pipe(79, 0, 1.6); post(84, 88, 8, 8); pipe(94, 0, 1.6); pipe(103, 0, 3);
// Below, 2: dry, and somebody lives there. The little room on the left has a pipe of its own.
stone(64.4, 65, -4, 14); stone(65, 74.6, -11, 7); duct(66.6, -11, 'r'); stone(74.6, 76.4, -4, 14); stone(76.4, 109, -11, 7); stone(109, 113, -4, 14); hang(79, -6.4, 2.4); pipe(85.6, -11, 2); pipe(92, -11, 2.8); hang(97.4, -6, 2); pipe(100.6, -11, 1.6); duct(107.4, -11, 'l');
// Above, 3.
leaf(114.6, 117.6, 1.6); moss(119.4, 182, 0, 4); pipe(134, 0, 1.6); post(140, 144, 8, 8); pipe(150, 0, 1.6); pipe(163, 0, 2.2); pipe(170, 0, 3);
// Below, 3: flooded again, and longer.
stone(119.4, 124, -4, 14); stone(124, 176, -11, 7); stone(176, 182, -4, 14); hang(130, -5.6, 1.6); stone(138, 140, -7.6, 3.4); hang(146, -7.4, 3.4); stone(152, 154, -7.2, 3.8); hang(161, -8, 4); duct(174.4, -11, 'l');
// Home.
leaf(184, 187, 2); moss(189, 234, 0, 9); pipe(199, 0, 2);
export const twice: LevelData = {
  ...none7(), id: 'twice', name: 'Above and Below', line: 'Once over the grass, once under it. It is the same way, only wetter.', start: { x: 0, y: 0 }, solids, floor: -17,
  waters: [{ x: 14, y: -11, w: 36, h: 6.2 }, { x: 124, y: -11, w: 52, h: 6.2 }],
  pipes: [way([25, 1.6, 'u'], [18, -5.6, 'd']), way([48.4, -11, 'l'], [39, 1.6, 'u']), way([70, 1.8, 'u'], [66.6, -11, 'r']), way([79, 1.6, 'u'], [79, -6.4, 'd']), way([107.4, -11, 'l'], [94, 1.6, 'u']), way([134, 1.6, 'u'], [130, -5.6, 'd']), way([174.4, -11, 'l'], [150, 1.6, 'u'])],
  blooms: pts([[6, 0], [21, -11], [44, -11], [42.6, 0], [75, 0], [82.6, -11], [104.6, -11], [98, 0], [128, 0], [142, -11], [170, -11], [154, 0], [193, 0], [208, 0]]), posts: pts([[43.6, 0], [65.6, 0], [81.2, -11], [97, 0], [122, 0], [126.4, -11], [156, 0], [173.4, 0], [190.6, 0]]),
  motes: [...arc(9, 15, 2.2, 1.6, 4), ...line(20, 24, -8, 3), ...arc(26, 31, -6.4, 0.6, 3), ...line(38, 42, -8.4, 3), ...line(46.6, 46.6, 4, 1), ...line(60, 61.6, 3, 2), ...line(69, 73, -9.8, 3), ...line(85.6, 85.6, -7.4, 1), ...line(95, 98, -9.8, 2), ...line(103, 103, 4.4, 1), ...line(115.4, 117, 2.8, 2), ...line(133, 136, -9, 2), ...line(147, 150, -9.6, 2), ...line(156, 159, -6, 2), ...line(164, 168, -8.6, 3), ...line(163, 163, 3.8, 1), ...line(185, 186.4, 3.2, 2), ...line(203, 213, 1.2, 4)],
  relics: pts([[31.6, -10], [71.4, -7.6], [157.4, -10]]), goal: { x: 222, y: 0 },
  spawns: [{ kind: 'snuffer', x: 17.6, y: 0, range: 2.6 }, reed(12, 1.8, 1.7, 0.2), { kind: 'moth', x: 33, y: -9, range: 2 }, { kind: 'kitefish', x: 41, y: -8, range: 1.6 }, reed(46.6, 2.6, 1.7, 0.1), { kind: 'burr', x: 52.6, y: 0, range: 2 }, reed(85.6, -9, 1.6, 0.3), reed(92, -8.2, 1.6, 0.6), hanging(97.4, -6, 1.5, 0.1), spitter(103, 3, 1.7, 0.4), { kind: 'skater', x: 126, y: 0, range: 3 }, { kind: 'kitefish', x: 143, y: -8, range: 1.8 }, { kind: 'moth', x: 149.4, y: -9, range: 1.4 }, { kind: 'kitefish', x: 165, y: -8, range: 2 }, spitter(163, 2.2, 1.7, 0.2), reed(170, 3, 1.7, 0.6), { kind: 'burr', x: 178.4, y: 0, range: 1.8 }, spitter(199, 2, 1.7, 0.4), { kind: 'snuffer', x: 214, y: 0, range: 3 }],
  signs: [{ x: 21.6, y: 0, text: 'The road is closed above. It is open below.' }, { x: 66.4, y: 0, text: 'Two mouths. One of them is only curious.' }],
};
