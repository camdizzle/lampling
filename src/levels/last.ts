import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed, spitter } from './pipe-kit';
import { line } from './kit';

// World 7, the second bed of reeds: a pit of thistles from one end to the other, and a few keys that somebody left lying on it. Nobody spits at him while a key has him in the air: the one with the horn stands on firm ground, at the end.
const { solids, moss, key, pipe, leaf } = pipeKit();
moss(-14, 16, 0); pipe(10, 0, 1.8); moss(16, 58, -4, 5); for (const [x, y] of [[19.4, 0.4], [24.8, 1.6], [30.2, 0.4], [41.6, 0.8], [47, 2.2], [52.4, 0.8]]) key(x, y, 3.4); pipe(35.8, -4, 6);
moss(58, 68, 0.6); moss(68, 104, -4, 5); for (const [x, y] of [[71.6, 1], [77, 3], [82.4, 5], [98, 1.4]]) key(x, y, 3.4); leaf(85.6, 89, 7.4); pipe(92.6, -4, 7.6);
moss(104, 144, 0.6); pipe(112, 0.6, 2.6); pipe(118.6, 0.6, 1.8);
export const last: LevelData = {
  ...none7(), id: 'last', name: 'The Last Reeds', line: 'After these there is only the sky, and somebody in it.', start: { x: 0, y: 0 }, solids,
  thorns: [bed(16, 34.6, -4), bed(37, 58, -4), bed(68, 91.4, -4), bed(93.8, 104, -4)],
  blooms: pts([[5, 0], [14, 0], [60, 0.6], [66, 0.6], [106.6, 0.6], [123, 0.6]]), posts: pts([[61, 0.6], [107.4, 0.6]]),
  motes: [...line(19.4, 30.2, 5, 3), ...line(35.8, 35.8, 5.2, 1), ...line(41.6, 52.4, 5.6, 3), ...line(71.6, 71.6, 5.4, 1), ...line(77, 77, 7.4, 1), ...line(86.4, 88.2, 8.6, 2), ...line(98, 98, 5.6, 1), ...line(115, 116, 1.8, 2)],
  relics: pts([[47, 8.4], [82.4, 11.4], [115.4, 6.6]]), goal: { x: 132, y: 0.6 },
  spawns: [reed(10, 1.8, 1.7, 0.2), { kind: 'moth', x: 27.4, y: 7.8, range: 1.2 }, reed(35.8, 2, 1.5, 0.3, 5.2), { kind: 'moth', x: 49.8, y: 5.4, range: 0.8 }, { kind: 'burr', x: 63, y: 0.6, range: 1.4 }, { kind: 'moth', x: 76, y: 10.6, range: 1.4 }, reed(92.6, 3.6, 1.5, 0.1, 5.2), reed(112, 3.2, 1.7, 0), spitter(118.6, 2.4, 1.7, 0.5)],
  signs: [{ x: 12.6, y: 0, text: 'Do not look down. They are looking up.' }],
};
