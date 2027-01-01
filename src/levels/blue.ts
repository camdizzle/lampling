import type { LevelData } from '../level';
import { coldKit, draught, none6, pins, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 9. The sea below the ice, blue all the way down. Nearly the whole of it is swimming.
const { solids, snow, ice, frost, leaf } = coldKit(), roof = (x0: number, x1: number, y: number, top = 6) => ice(x0, x1, top, top - y);
snow(-14, 12, 0, 16);
// 1. In, and down.
snow(12, 58, -12, 4); roof(20, 206, 1.4, 10); snow(26, 30, -6, 6); snow(38, 42, -8.4, 3.6); ice(38, 42, 1.4, 6.6);
snow(50, 54, -4.6, 7.4);
// 2. A lane that pulls, with icicles above and below.
snow(58, 92, -9, 7); ice(62, 90, 1.4, 4.4); snow(76, 78, -6.8, 2.2);
// 3. The kettle: a round hall with a way below it.
snow(92, 130, -14, 3); snow(98, 124, -6.4, 2.6); snow(108, 114, -3.6, 2.8); frost(95.4, -14, 2, 5); frost(125, -14, 2, 5);
// 4. Up and over three teeth.
snow(130, 134, -4.4, 12.6); ice(140, 143, 1.4, 7); snow(134, 176, -12, 5); snow(149, 152, -4.8, 7.2); ice(158, 161, 1.4, 7); snow(167, 170, -4.8, 7.2);
// 5. The way out: a chimney of bubbles.
snow(176, 206, -8, 8); leaf(181, 185, -3.8); snow(206, 232, 0, 16);
// An icicle in the last hall, over the pins (at the end of the list, so that no number shifts).
ice(191, 193, 1.4, 4.6);
export const blue: LevelData = {
  ...none6(), id: 'blue', name: 'The Blue Below', line: 'Down here it has never snowed.', start: { x: 0, y: 0 }, solids, floor: -19,
  waters: [{ x: 12, y: -16, w: 194, h: 15.4 }], winds: [{ x: 60, y: -9, w: 30, h: 10, vx: 3.4 }, { ...draught(198, -8, 5, 8, 7), sea: true }],
  blooms: pts([[6, 0], [28, -6], [40, -8.4], [52, -4.6], [81, -9], [111, -3.6], [111, -14], [132, -4.4], [150.5, -4.8], [168.5, -4.8], [183, -3.8], [209, 0]]), posts: pts([[24, -12], [56, -12], [95, -14], [137, -12], [178.6, -8]]),
  motes: [...line(15, 23, -4, 3), ...line(32, 36, -7, 2), ...line(45, 48, -9, 2), ...line(64, 88, -5.4, 7), ...line(100, 122, -1.8, 6), ...line(101, 121, -12.4, 6), ...arc(134, 149, -5, -3, 5), ...arc(152, 167, -5, -3, 5), ...line(188, 196, -4, 3), ...line(200.5, 200.5, -5, 1)],
  relics: pts([[33.6, -11], [116, -12.6], [173, -10.6]]), goal: { x: 219, y: 0 }, thorns: [pins(63, 75, -9), pins(84, 90, -9), pins(144, 148, -12), pins(153.6, 157, -12), pins(102, 106, -14), pins(188, 195, -8)],
  spawns: [{ kind: 'moth', x: 34, y: -4.4, range: 3 }, { kind: 'kitefish', x: 46, y: -6, range: 2.4 }, { kind: 'kitefish', x: 70, y: -5.4, range: 1 }, { kind: 'kitefish', x: 82, y: -5.4, range: 1.2 }, { kind: 'moth', x: 104, y: -2, range: 3 }, { kind: 'moth', x: 118, y: -1, range: 3 }, { kind: 'moth', x: 110, y: -10.8, range: 5 }, { kind: 'kitefish', x: 137, y: -7, range: 2 }, { kind: 'moth', x: 146, y: -6.4, range: 1.6 }, { kind: 'kitefish', x: 155, y: -5, range: 2 }, { kind: 'moth', x: 164, y: -7, range: 2 }, { kind: 'kitefish', x: 101, y: -10.4, range: 1.4 }, { kind: 'kitefish', x: 173, y: -6, range: 1.6 }, { kind: 'moth', x: 190, y: -4.4, range: 3 },
    { kind: 'gamp', x: 47, y: -9, range: 3.4, over: 2.4 }, { kind: 'gamp', x: 160.4, y: -9, range: 3.4, over: 2.4 }, { kind: 'gamp', x: 198, y: -5, range: 4, over: 2.4 }],
  signs: [{ x: 9, y: 0, text: 'Nobody has kept this. It keeps itself.' }, { x: 58.8 - 1, y: -12, text: 'It pulls. Let it, but steer.' }],
};
