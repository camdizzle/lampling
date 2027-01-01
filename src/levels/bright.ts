import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed } from './pipe-kit';
import { line } from './kit';

// World 7, 3. A string of bright lights, each within reach of the last, and thistles between them. Whoever runs, runs through everything; whoever falls behind finds a dry way overhead, leaf by leaf, slower and with company.
const { solids, moss, pipe, leaf, post, duct } = pipeKit();
moss(-14, 74, 0); duct(15.4, 0, 'l'); leaf(33.4, 36.8, 2.6); leaf(48.6, 52, 2.8); pipe(27, 0, 1.6); leaf(40, 43, 5.4);
moss(77.6, 122, 1); leaf(83.4, 86, 2.8); leaf(88.6, 92, 3.8); leaf(107, 110.4, 3.8); leaf(113.4, 115.8, 2.8); post(98, 99.6, 3.4, 2.4);
moss(125.6, 174, 0.4); leaf(131.6, 134, 2.2); leaf(136.6, 140, 3.2); leaf(144, 147, 5.6); leaf(154.6, 158, 3.2); leaf(161.6, 164, 2.6); moss(177.4, 236, 1); duct(211, 1, 'l');
export const bright: LevelData = {
  ...none7(), id: 'bright', name: 'The Long Bright Run', line: 'It burns for seven seconds. After that you are a lantern again.', start: { x: 0, y: 0 }, solids,
  brights: pts([[22.6, 1.2], [61, 1.2], [103.6, 2.2], [149.4, 1.6], [183, 2.2]]),
  thorns: [bed(29.6, 40.6), bed(44.6, 56), bed(64.4, 72.6), bed(80.6, 96.6, 1), bed(105, 118, 1), bed(129.6, 145, 0.4), bed(153, 168, 0.4), bed(187, 199, 1)],
  blooms: pts([[6, 0], [19.6, 0], [42.4, 0], [59, 0], [78.8, 1], [101, 1], [120.4, 1], [127.4, 0.4], [147.4, 0.4], [170.6, 0.4], [181, 1], [203, 1], [215, 1]]), posts: pts([[58, 0], [100.6, 1], [148, 0.4], [180, 1]]),
  motes: [...line(9, 15, 1.2, 3), ...line(31, 39, 1.4, 4), ...line(46, 54, 1.4, 4), ...line(66, 71, 1.4, 3), ...line(82, 94, 2.4, 5), ...line(107, 116, 2.4, 4), ...line(131, 143, 1.8, 5), ...line(155, 166, 1.8, 4), ...line(189, 197, 2.4, 4)],
  relics: pts([[41.5, 6.8], [90.3, 7], [145.5, 7]]), goal: { x: 226, y: 1 },
  spawns: [
    { kind: 'toot', x: 15.4, y: 0, range: 7.4, way: -1 }, reed(27, 1.6, 1.7, 0.3), { kind: 'burr', x: 35, y: 0, range: 3 }, { kind: 'burr', x: 50, y: 0, range: 3 }, { kind: 'darner', x: 60, y: 7, range: 26 }, { kind: 'snuffer', x: 68, y: 0, range: 2.4 }, { kind: 'burr', x: 84, y: 1, range: 2.4 }, { kind: 'burr', x: 92, y: 1, range: 2.4 },
    { kind: 'skater', x: 112, y: 1, range: 4 }, { kind: 'burr', x: 115, y: 1, range: 2 }, { kind: 'moth', x: 123.8, y: 4, range: 1.4 }, { kind: 'burr', x: 134, y: 0.4, range: 3 }, { kind: 'burr', x: 141, y: 0.4, range: 2.6 }, { kind: 'darner', x: 160, y: 7.6, range: 22 }, { kind: 'burr', x: 158, y: 0.4, range: 3 }, { kind: 'skater', x: 165, y: 0.4, range: 2.4 }, { kind: 'burr', x: 193, y: 1, range: 3 }, { kind: 'snuffer', x: 217.6, y: 1, range: 1.8 }, { kind: 'toot', x: 211, y: 1, range: 9, way: -1, every: 2.6 },
  ],
  signs: [{ x: 18.2, y: 0, text: 'Take the bright light and run. Nothing can touch you, not even the thistles.' }, { x: 63, y: 0, text: 'The next one is already waiting. So do not.' }],
};
