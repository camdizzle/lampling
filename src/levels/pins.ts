import type { LevelData } from '../level';
import { airyKit, none5, pins as bed, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 3. The mending meadow, where every pin that was ever dropped has come up. Somebody hops about in a thimble; bumped from below he falls out of it, and then it is his.
const { solids, ground, leaf, block } = airyKit();
ground(-14, 56, 0, 9); leaf(22, 29, 3.1);
// 1. The first bed of pins: over it on the cotton reels, or straight through it in a thimble.
block(33, 35, 1.8, 1.8, 'reel'); leaf(38, 40.5, 3.2); leaf(43.5, 46, 3.2);
// 2. Burrs. Only a thimble may land on them.
ground(59, 82, 0, 9); leaf(65, 70, 3.2); leaf(73, 78, 5.2);
block(85, 90, 1.6, 10, 'bale'); block(93, 98, 3.4, 12, 'bale'); leaf(100.5, 104, 5);
// 3. The upper green, with another thimble, a long bed, and three safe reels in it.
ground(106, 172, 4, 13); leaf(111, 118, 7.1); block(124, 126, 5.8, 1.8, 'reel'); leaf(129.5, 132, 7.4); block(135.5, 137.5, 5.8, 1.8, 'reel'); leaf(141, 143.5, 7.4); block(147, 149, 5.8, 1.8, 'reel');
leaf(156, 160, 7.2); leaf(163, 168, 9.2);
// 4. The last two beds, side by side with the gap between them.
ground(176, 200, 2, 11); leaf(180, 183, 5); leaf(186.5, 189.5, 5.6); ground(204, 238, 0, 9);
export const pins: LevelData = {
  ...none5(), id: 'pins', name: 'The Pin Meadow', line: 'Every pin that was ever dropped came up again.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [19, 0], [53, 0], [75.5, 5.2], [95.5, 3.4], [108.5, 4], [130.7, 7.4], [153, 4], [165.5, 9.2], [196.5, 2], [215, 0]]), posts: pts([[31, 0], [61, 0], [109.8, 4], [154.6, 4], [178, 2]]),
  thorns: [bed(36, 50), bed(119, 123.6, 4), bed(126.4, 135.1, 4), bed(137.9, 146.6, 4), bed(149.4, 151, 4), bed(181, 193, 2)],
  motes: [...line(9, 16, 1, 4), ...line(23, 28, 4.2, 3), ...line(38, 48, 1.4, 6), ...arc(66, 77, 6.6, 1.4, 5), ...arc(86, 103, 6, 1.6, 6), ...line(121, 149, 5.6, 8).filter(m => ![125, 136.5, 148].some(x => Math.abs(m.x - x) < 1.3)), ...line(156.5, 167, 10.6, 4), ...line(182, 192, 3.4, 5), ...line(205, 212, 1, 4)],
  relics: pts([[43, 1], [140.4, 5], [187, 3]]), goal: { x: 227, y: 0 },
  spawns: [
    { kind: 'thimbler', x: 25.5, y: 3.1, range: 1.6 }, { kind: 'burr', x: 63.8, y: 0, range: 0.6 }, { kind: 'burr', x: 71, y: 0, range: 3 }, { kind: 'burr', x: 77.5, y: 0, range: 2.5 }, { kind: 'snap', x: 80, y: 0, range: 2 }, { kind: 'moth', x: 92, y: 5.8, range: 1.6 },
    { kind: 'thimbler', x: 114.5, y: 7.1, range: 1.6 }, { kind: 'burr', x: 161.5, y: 4, range: 2.5 }, { kind: 'hopper', x: 169, y: 4, range: 2 }, { kind: 'burr', x: 211, y: 0, range: 2 },
  ],
  signs: [{ x: 14, y: 0, text: 'He never gets out of that thimble. A bump from below might do it.' }, { x: 33.9, y: 1.8, text: 'In a thimble you may walk on pins, and land on anything.' }, { x: 59.5, y: 0, text: 'Burrs. Nobody lands on those with bare feet. A dash does not mind.' }],
};
