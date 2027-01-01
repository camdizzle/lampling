import type { LevelData } from '../level';
import { airyKit, draught, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 1. The drying green on a late afternoon. Clothes-pegs on cords snap at whoever comes near, mostly from below; warm air from the wash-house lifts him over them.
const { solids, ground, leaf, block } = airyKit();
ground(-14, 22, 0, 9); leaf(11, 16, 3.2);
// 1. The first peg, all alone; then two bales to climb.
ground(25, 44, 0, 9); block(44, 50, 2.4, 11, 'bale'); block(50, 57, 4.6, 13, 'bale');
// 2. Shelves over a green with pegs in it.
ground(57, 80, 0, 9); leaf(59, 63.5, 3.4); leaf(66, 71, 4.4); leaf(73.5, 78, 3.4);
// 3. Warm air. The high road is a clothes-line; the low one has somebody on it who throws soap.
ground(84.5, 106, 0, 9); leaf(85.5, 92, 11.5); leaf(94.5, 99, 12.4); leaf(101.5, 108, 11.5);
// 4. Bales again, and a peg behind them.
ground(110, 131, 0, 9); block(114, 118, 2.3, 9, 'bale'); block(118, 123, 4.5, 11, 'bale');
leaf(133.5, 137, 2); leaf(139.5, 143, 3.8); leaf(145.5, 149, 5.4); block(152, 166, 3.2, 12, 'bale');
// 5. Two pegs with a line above them, and the long way to the lamp.
ground(166, 190, 0, 9); leaf(172.5, 183, 3.6); ground(194, 230, 0, 9);
// 6. The last peg sits under the last two lines; whoever has learned to look up walks over it.
leaf(201, 206, 3); leaf(208.5, 214, 4.4);

export const green: LevelData = {
  ...none5(), id: 'green', name: 'The Drying Green', line: 'Somebody has washed the sky.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [40, 0], [53.5, 4.6], [68.5, 4.4], [89, 0], [112, 0], [120.5, 4.5], [147, 5.4], [168.5, 0], [198, 0], [212, 0]]), posts: pts([[42.4, 0], [87, 0], [128.8, 0], [163.5, 3.2]]),
  winds: [draught(80.4, -4, 3.8, 18, 11.5)],
  motes: [...line(8, 10, 1, 2), ...line(12, 15, 4.3, 3), ...arc(45, 56, 5.4, 2, 5), ...line(60, 77, 5.6, 6), ...line(67.4, 69.6, 2.6, 2), ...line(82.3, 82.3, 4, 1), ...line(82.3, 82.3, 8, 1), ...line(87, 107, 13.6, 7), ...line(95, 103, 1, 4), ...pts([[109.4, 9.5], [110.6, 6.5], [111.4, 3.5]]), ...arc(134.5, 148, 6, 2, 6), ...line(174, 182, 4.7, 5), ...line(202, 205, 4.1, 3), ...line(209.5, 213, 5.5, 3)],
  relics: pts([[68.5, 1.2], [105, 13.4], [177.8, 1.2]]), goal: { x: 221, y: 0 },
  spawns: [
    { kind: 'snap', x: 32, y: 0, range: 3 }, { kind: 'snuffer', x: 47, y: 2.4, range: 2 }, { kind: 'snap', x: 64.7, y: 0, range: 3.4 }, { kind: 'snap', x: 72.3, y: 0, range: 3.4 },
    { kind: 'tosser', x: 101, y: 0, range: 0 }, { kind: 'moth', x: 97, y: 14.6, range: 1.6 }, { kind: 'snap', x: 126, y: 0, range: 2 }, { kind: 'tosser', x: 160, y: 3.2, range: 0 },
    { kind: 'snap', x: 173.5, y: 0, range: 3.2 }, { kind: 'snap', x: 183, y: 0, range: 3.2 }, { kind: 'snap', x: 207.2, y: 0, range: 3 }, { kind: 'snuffer', x: 211.5, y: 4.4, range: 1.6 },
    { kind: 'puffer', x: 69, y: 8.2, range: 4.5 }, { kind: 'mole', x: 121, y: 4.5, range: 1.2 }, { kind: 'puffer', x: 178, y: 7.4, range: 5 }, { kind: 'mole', x: 216, y: 0, range: 2 },
  ],
  signs: [{ x: 3, y: 0, text: 'The sky was washed on Monday. Nobody came to take it in.' }, { x: 27, y: 0, text: 'It bites. But it is on a cord. A bump makes it giddy.' }, { x: 58.4, y: 0, text: 'Fluff sticks to you and weighs you down. A dash shakes it off.' }, { x: 78.8, y: 0, text: 'Warm air from the wash-house. Step in and steer.' }],
};
