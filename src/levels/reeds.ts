import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed, spitter } from './pipe-kit';
import { line } from './kit';

// World 7, the first bed of reeds: a short way through a wet meadow where something lives in every pipe.
// Nobody with a horn reaches the pit. There the reeds go in one after the other, about a second apart, and stay in a little longer: whoever sets off with the first has the whole way.
const { solids, moss, pipe, leaf, key } = pipeKit();
moss(-14, 40, 0); pipe(12, 0, 1.8); pipe(20, 0, 2.6); pipe(28, 0, 1.8); pipe(34.4, 0, 3);
pipe(43.6, -9, 9.6, 2.9); pipe(49, -9, 11, 2.9); pipe(54.4, -9, 9.6, 2.9);
moss(57.6, 90, 0.6); pipe(66, 0.6, 2); pipe(72.4, 0.6, 3.2); leaf(75.6, 79, 5.4); pipe(82, 0.6, 2.4);
key(93, 0.6); key(97.6, 1.4); moss(100.4, 142, 0.6); pipe(108, 0.6, 2); pipe(114.6, 0.6, 3);
export const reeds: LevelData = {
  ...none7(), id: 'reeds', name: 'The Reed Bed', line: 'A reed is what makes a pipe sing. These would rather eat.', start: { x: 0, y: 0 }, solids,
  thorns: [bed(68.6, 70.6, 0.6)],
  blooms: pts([[5, 0], [24, 0], [37.8, 0], [60, 0.6], [86.6, 0.6], [103, 0.6], [119, 0.6]]), posts: pts([[62, 0.6], [104.6, 0.6]]),
  motes: [...line(15, 17, 1.2, 2), ...line(12, 12, 5, 1), ...line(20, 20, 5.8, 1), ...line(28, 28, 5, 1), ...line(43.6, 43.6, 3.6, 1), ...line(49, 49, 5, 1), ...line(54.4, 54.4, 3.6, 1), ...line(72.4, 72.4, 7, 1), ...line(76.4, 78, 6.6, 2), ...line(93, 97.6, 5, 3), ...line(111, 111.6, 1.8, 2)],
  relics: pts([[31.2, 1.2], [77.3, 9], [97.6, 7.4]]), goal: { x: 130, y: 0.6 },
  spawns: [reed(12, 1.8, 1.7, 0.1), reed(20, 2.6, 1.7, 0.5), spitter(28, 1.8, 1.7, 0.8), reed(34.4, 3, 1.7, 0.2), reed(43.6, 0.6, 1.7, 0.6, 5), reed(49, 2, 1.7, 0.4, 5), reed(54.4, 0.6, 1.7, 0.2, 5), reed(66, 2.6, 1.7, 0.2), spitter(72.4, 3.8, 1.7, 0.5), reed(82, 3, 1.7, 0), { kind: 'seal', x: 88.4, y: 0.6, range: 0, over: 3.2 }, reed(108, 2.6, 1.7, 0.3), spitter(114.6, 3.6, 1.7, 0.7)],
  signs: [{ x: 8.4, y: 0, text: 'Stand close, and it is too shy to come out.' }],
};
