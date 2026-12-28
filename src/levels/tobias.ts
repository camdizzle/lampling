import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, K. Tall Tobias, the gardener. He has not dared to put his foot down for a hundred years. From his boot to the end of his nose.
const { solids, ground, leaf, block, hill, ferry, gear, crumble, shutter } = tallKit();
// 1. The lawn, and his boot: laces for a ladder.
ground(-14, 22, 0, 9); block(22, 40, 2.4, 11, 'boot'); leaf(27, 30, 4.8); leaf(31.5, 34.5, 7.2); leaf(27, 30, 9.6); block(33, 54, 12, 2.4, 'sock');
// 2. Up the corduroy: patches, a loose button, the ladybird on his knee.
leaf(56.5, 60, 13.4); ferry(62, 14, 3, 6.5, 2.4, 5.5); leaf(74, 90, 16.4); crumble(92.5, 95.5, 17); leaf(98, 101, 18);
// 3. His waistcoat breathes. Wait for it, and he throws you.
hill(103.5, 116, 17.6, 2.4, 5, 0, 9); hill(119, 131.5, 18.4, 2.4, 5, 0.4, 9); block(134, 144, 19.6, 6, 'cloth');
// 4. The watch in his pocket, its wheels still turning, and his braces.
gear(150.5, 21.4, 3.6, 3, 2.8, -10); leaf(157.5, 172, 23.4); shutter(174.5, 178, 24, 3.8, 0.62, 0); shutter(180.5, 184, 24.8, 3.8, 0.62, 0.7); leaf(186.5, 190, 25.6);
// 5. Through the beard, and out on the moustache, under his nose.
block(192.5, 230, 25.6, 6, 'beard'); block(230, 246, 25.6, 6, 'beard');
export const tobias: LevelData = {
  ...none4(), id: 'tobias', name: 'Tall Tobias', line: 'He is standing on one leg. He has been, for a hundred years.', start: { x: 0, y: 0 }, solids, floors: [{ x0: 55, x1: 102, y: 8 }, { x0: 102, x1: 145, y: 11 }, { x0: 145, x1: 192, y: 15 }],
  blooms: pts([[6, 0], [25, 2.4], [40, 12], [80, 16.4], [109, 17.6], [125.5, 18.4], [138, 19.6], [161, 23.4], [168.5, 23.4], [195, 25.6]]), posts: pts([[48, 12], [86, 16.4], [141, 19.6], [165, 23.4], [197.4, 25.6]]),
  motes: [...pts([[28.5, 6], [33, 8.4], [28.5, 10.8]]), ...line(43, 46, 13.1, 2), ...arc(63, 72, 16.4, 2, 5), ...arc(91, 98, 18.6, 1.2, 4), ...arc(106, 129, 23, 1.6, 7), ...arc(146, 156, 26.4, 1.2, 5), ...arc(173, 186, 26.6, 1.4, 6)],
  relics: pts([[24, 11], [117.4, 25.6], [150.5, 29]]), goal: { x: 240, y: 25.6 },
  spawns: [
    { kind: 'snuffer', x: 14, y: 0, range: 3, big: 2 }, { kind: 'skater', x: 51, y: 12, range: 1.8 }, { kind: 'moth', x: 71, y: 19.8, range: 1.6 }, { kind: 'skater', x: 77.5, y: 16.4, range: 1.6 }, { kind: 'kitefish', x: 101, y: 22, range: 1.4 }, { kind: 'kitefish', x: 132.6, y: 23.4, range: 1.2 }, { kind: 'moth', x: 179.2, y: 28, range: 1.4 },
  ],
  signs: [{ x: 3, y: 0, text: 'That is not a hill. It has laces.' }, { x: 100, y: 18, text: 'He is breathing. Jump when his waistcoat rises.' }, { x: 199.6, y: 25.6, text: 'Tickle him with a clock. Then hide behind a hair, quickly.' }],
  boss: { who: 'sneeze', x0: 201, x1: 230, y: 25.6, lift: 1.9, aside: 6, lamps: [{ x: 209, y: 28 }, { x: 222, y: 29 }, { x: 238, y: 34 }] }, sneeze: { clocks: pts([[219, 26.6], [213, 26.6], [221.5, 26.6]]), hides: [208.5, 225] },
};
