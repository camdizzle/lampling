import type { LevelData } from '../level';
import { arc } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, K. Tall Tobias, the gardener. He has not dared to put his foot down for a hundred years. From his boot to the end of his nose.
const { solids, ground, leaf, block, hill, gear, crumble, shutter } = tallKit();
/** What a beetle has on its back. */
const load = (x0: number, x1: number, top: number, skin: string, h = 1.4) => block(x0, x1, top, h, skin);
// 1. The lawn. Every morning the beetles carry his tools up to him, one behind the other, and they wait for nobody.
ground(-14, 14, 0, 9);
export const LOADS: number[] = [load(16.4, 27.4, 0.8, 'crate'), load(30.2, 34.2, 2.6, 'pot'), load(36.6, 47.2, 4.2, 'wood'), load(50, 53, 6.6, 'stone'), load(55.4, 64.6, 8.8, 'crate'), load(66.6, 69.6, 11.4, 'pot'), load(70.8, 73.2, 14, 'wood')];
// On top of what they carry there is more.
block(20.4, 22.6, 3, 2.2, 'pot'); block(42, 44, 6.4, 2.2, 'crate'); leaf(57, 60.2, 11.6);
// 2. His knee, where they turn round.
leaf(74, 90, 16.4); crumble(92.5, 95.5, 17); leaf(98, 101, 18);
// 3. His waistcoat breathes. Wait for it, and he throws you.
hill(103.5, 116, 17.6, 2.4, 5, 0, 9); hill(119, 131.5, 18.4, 2.4, 5, 0.4, 9); block(134, 144, 19.6, 6, 'cloth');
// 4. The watch in his pocket, its wheels still turning, and his braces.
gear(150.5, 21.4, 3.6, 3, 2.8, -10); leaf(157.5, 172, 23.4); shutter(174.5, 178, 24, 3.8, 0.62, 0); shutter(180.5, 184, 24.8, 3.8, 0.62, 0.7); leaf(186.5, 190, 25.6);
// 5. Through the beard, and out on the moustache, under his nose.
block(192.5, 230, 25.6, 6, 'beard'); block(230, 246, 25.6, 6, 'beard');
export const tobias: LevelData = {
  ...none4(), id: 'tobias', name: 'Tall Tobias', line: 'He is standing on one leg. He has been, for a hundred years.', start: { x: 0, y: 0 }, solids, sweep: { x0: 5, x1: 92, speed: 2.5, up: [[5, 0], [10, 0], [32, 3], [42, 5.2], [50, 7.4], [58, 10], [62, 12.4], [70, 14.4], [92, 14.4]] },
  floors: [{ x0: 28, x1: 48, y: -2 }, { x0: 48, x1: 64, y: 2 }, { x0: 64, x1: 102, y: 7 }, { x0: 102, x1: 145, y: 11 }, { x0: 145, x1: 192, y: 15 }],
  blooms: pts([[6, 0], [39.6, 4.2], [58.6, 8.8], [80, 16.4], [109, 17.6], [125.5, 18.4], [138, 19.6], [161, 23.4], [168.5, 23.4], [195, 25.6]]), posts: pts([[10.4, 0], [37.4, 4.2], [86, 16.4], [141, 19.6], [165, 23.4], [197.4, 25.6]]),
  motes: [...arc(18, 24.6, 2.2, 2.2, 4), ...arc(27.8, 30, 3, 0.6, 2), ...arc(47.4, 50, 6.6, 0.8, 3), ...arc(53.2, 55.6, 9, 0.8, 2), ...arc(64.8, 73.4, 13, 3.6, 5), ...arc(91, 98, 18.6, 1.2, 4), ...arc(106, 129, 23, 1.6, 7), ...arc(146, 156, 26.4, 1.2, 5), ...arc(173, 186, 26.6, 1.4, 6)],
  relics: pts([[58.6, 14.6], [117.4, 25.6], [150.5, 29]]), goal: { x: 240, y: 25.6 },
  spawns: [
    { kind: 'gun', x: 26.6, y: 1.9, range: 9, way: -1, every: 3 }, { kind: 'tosser', x: 46.2, y: 4.2, range: 0, every: 2.8 }, { kind: 'rocket', x: 63.6, y: 10.1, range: 12, way: -1, every: 4 }, { kind: 'skater', x: 77.5, y: 16.4, range: 1.6 }, { kind: 'kitefish', x: 101, y: 22, range: 1.4 }, { kind: 'kitefish', x: 132.6, y: 23.4, range: 1.2 }, { kind: 'moth', x: 179.2, y: 28, range: 1.4 }, { kind: 'gun', x: 41.8, y: 5.4, range: 6, way: -1, every: 3.4, phase: 0.5, over: 0.35 }, { kind: 'snuffer', x: 32.6, y: 2.6, range: 0.8 },
  ],
  signs: [{ x: 3, y: 0, text: 'That is not a hill. It has laces.' }, { x: 8.4, y: 0, text: 'The beetles carry his tools up to him. They set out now, and they wait for nobody.' }, { x: 100, y: 18, text: 'He is breathing. Jump when his waistcoat rises.' }, { x: 199.6, y: 25.6, text: 'Tickle him with a clock. Then hide behind a hair, quickly.' }],
  boss: { who: 'sneeze', x0: 201, x1: 230, y: 25.6, lift: 1.9, aside: 6, lamps: [{ x: 209, y: 28 }, { x: 222, y: 29 }, { x: 238, y: 34 }] }, sneeze: { clocks: pts([[219, 26.6], [213, 26.6], [221.5, 26.6]]), hides: [208.5, 225] },
};
