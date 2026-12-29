import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed } from './pipe-kit';
import { arc, line } from './kit';

// World 7, 7. A mile of thistles under a low roof, and four bright lights. The first half of every stretch needs one; whoever is left in the dark half way hops on over the leaves, ducked under the roof.
const { solids, moss, post, pipe, leaf, brick } = pipeKit();
moss(-14, 58, 0); post(18, 52, 9, 4.6); leaf(37.8, 40, 1.9); leaf(43, 45.2, 2.1); leaf(48, 50, 1.8);
moss(61.4, 97, 0.8); pipe(79, 0.8, 1.6); post(66, 92, 10, 4.9); leaf(83, 85, 2.7); leaf(87.8, 89.8, 2.6);
moss(100.4, 143, 0); leaf(118, 121.4, 2.8); post(106, 116, 9, 4.6); post(123, 138, 9, 4.6); leaf(124.2, 126.2, 2.2); leaf(129.2, 131.2, 2); leaf(133.8, 135.6, 1.9); brick(116, 123, 9, 2.4);
moss(146.4, 183, 0.8); leaf(162, 165, 3.6); leaf(168.4, 170.6, 2.8); leaf(173.4, 175.6, 2.7); moss(186.4, 236, 0); pipe(196, 0, 2);
export const thistles: LevelData = {
  ...none7(), id: 'thistles', name: 'The Thistle Mile', line: 'They were planted so that nobody would walk to the keys.', start: { x: 0, y: 0 }, solids,
  brights: pts([[13.6, 1.2], [55, 1.2], [95, 2], [140.6, 1.2]]),
  thorns: [bed(17.4, 33), bed(35.4, 51.4), bed(64, 77.6, 0.8), bed(80.4, 91.6, 0.8), bed(104, 117), bed(122, 137), bed(149, 161, 0.8), bed(166, 180, 0.8)],
  blooms: pts([[5, 0], [11, 0], [34.2, 0], [53.2, 0], [62.6, 0.8], [93.2, 0.8], [102, 0], [119.6, 2.8], [138.8, 0], [147.6, 0.8], [181.6, 0.8], [189, 0], [205, 0]]), posts: pts([[53.6, 0], [93.6, 0.8], [139.2, 0], [187.6, 0]]),
  motes: [...line(19, 31, 1.6, 5), ...line(37, 46, 1.6, 4), { x: 49, y: 2.6 }, ...arc(57, 62.4, 1.8, 1.4, 3), ...line(66, 76, 2.4, 4), ...line(82, 90, 2.4, 3), ...line(106, 115, 1.6, 4), ...line(124, 131.3, 2.8, 3), { x: 135, y: 2.6 }, ...line(151, 159, 2.4, 3), ...line(168, 178, 2.4, 4)],
  relics: pts([[34.2, 3.4], [79, 5], [163.5, 6.2]]), goal: { x: 224, y: 0 },
  spawns: [{ kind: 'burr', x: 24, y: 0, range: 3 }, { kind: 'burr', x: 42, y: 0, range: 3 }, { kind: 'burr', x: 47, y: 0, range: 2 }, reed(79, 2.4, 1.2, 0.2), { kind: 'skater', x: 86, y: 0.8, range: 3 }, { kind: 'burr', x: 110, y: 0, range: 3 }, { kind: 'burr', x: 128, y: 0, range: 3 }, { kind: 'skater', x: 133, y: 0, range: 2 }, { kind: 'moth', x: 157, y: 4.4, range: 2 }, { kind: 'burr', x: 172, y: 0.8, range: 3 }, { kind: 'skater', x: 176, y: 0.8, range: 2.4 }, reed(196, 2, 1.7, 0.3), { kind: 'snuffer', x: 212, y: 0, range: 3 }],
  signs: [{ x: 9.4, y: 0, text: 'Four lights, one mile. A light burns seven seconds, and comes back if you wait.' }, { x: 34.2, y: 0, text: 'Gone dark? Then hop. The leaves have no thistles.' }],
};
