import type { LevelData } from '../level';
import { bed, duskKit, none8, pts } from './dusk-kit';
import { arc, line } from './kit';

// World 8, the first hand: two broken bridges, one above the other, over a bed of embers. Hoppers have the lower one, tossers the upper one.
const { solids, ash, hand, hull, leaf } = duskKit();
/** Four fingers behind him, the palm he stands in, the thumb he climbs over. */
hand(-15, -13, 7, 15); hand(-12.9, -10.9, 9, 17); hand(-10.8, -8.8, 8.2, 16.2); hand(-8.7, -6.7, 5.6, 13.6); hand(-15, 12, 0, 8); hand(12, 14.2, 1.4, 9.4);
ash(14.2, 80, -5, 4);
// 1. Each of them once: a hopper below, then a tosser above.
hull(17, 23.4, 0, 0.7); hull(26.4, 33, 0, 0.7); leaf(28.6, 34.6, 3.2); hull(36.4, 41, 0, 0.7); leaf(37.6, 41.4, 3.2);
hand(44, 52, 1, 10);
// 2. Both at once, and more holes than bridge.
hull(55, 60.4, 1, 0.7); leaf(57.4, 62.4, 4.2); hull(63.6, 68.6, 1, 0.7); leaf(65.6, 70.6, 4.2); hull(71.8, 76.2, 1, 0.7); leaf(73.8, 76.8, 4.2);
/** The other hand: over two of its fingers, with something to take on the higher one, and down to the lamp. */
hand(79.6, 108, 0.6, 9.6); hand(86.4, 88.6, 3.2, 2.6); hand(88.7, 90.9, 5.8, 5.2); hand(98.4, 100.6, 9.4, 8.8); hand(100.7, 108, 11, 10.4);
export const grasp: LevelData = {
  ...none8(), id: 'grasp', name: 'The First Hand', line: 'It only wants to hold something warm.', start: { x: 0, y: 0 }, solids,
  thorns: [bed(14.2, 44, -5), bed(52, 79.6, -5)],
  blooms: pts([[5, 0], [18.6, 0], [31.6, 0], [46, 1], [58.4, 1], [73.2, 1], [82.6, 0.6]]), posts: pts([[47.6, 1]]),
  motes: [...line(8, 10.4, 1.2, 2), ...arc(23.4, 26.4, 1.6, 1, 3), ...line(30, 33.4, 4.4, 3), ...arc(41, 44, 2.2, 1, 3), ...line(58.6, 61.4, 5.4, 3), ...arc(62.4, 65.6, 5.6, 1, 3), ...line(66.8, 69.6, 5.4, 3), ...arc(76.4, 80, 3.2, 1, 3), ...line(92, 93.4, 5, 2)],
  relics: pts([[36.1, 6.2], [72.2, 7.2], [89.8, 8.2]]), goal: { x: 95, y: 0.6 },
  spawns: [{ kind: 'hopper', x: 30, y: 0, range: 2.4 }, { kind: 'tosser', x: 40, y: 3.2, range: 0 }, { kind: 'hopper', x: 58, y: 1, range: 2 }, { kind: 'tosser', x: 69.4, y: 4.2, range: 0, every: 2.8 }, { kind: 'hopper', x: 66.4, y: 1, range: 1.8 }, { kind: 'tosser', x: 87.4, y: 3.2, range: 0, every: 3 }],
  signs: [{ x: 9.4, y: 0, text: 'The road was here a moment ago. Now it is a hand.' }, { x: 50.2, y: 1, text: 'Above they throw. Below they hop. In between there are holes.' }],
};
