import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, M. The Weather House. It rains, then it does not, then it rains. Leaves open in the sun, basins fill in the rain.
/** One round of the weather: the sun, then the rain. */
export const ROUND = 7, SUN: [number, number, number] = [ROUND, 0.52, 0], RAIN: [number, number, number] = [ROUND, 0.52, 0.5];
const { solids, ground, leaf, block, bramble } = tallKit();
const waters: LevelData['waters'] = [], open = (x0: number, x1: number, top: number, rain = false) => solids.push({ kind: 'shutter', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3, period: ROUND, on: 0.52, phase: rain ? 0.5 : 0, skin: rain ? 'puddle' : 'leaf' });
const basin = (x0: number, x1: number, y0: number, y1: number) => waters.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, rain: RAIN });
ground(-14, 16, 0, 9);
// 1. Leaves that open in the sun, over a gutter.
open(18.5, 22.5, 0.6); open(25, 29, 1); ground(31.5, 44, 0, 9);
// 2. A rain barrel: wait for it to fill, and swim up.
block(44, 45, 5.6, 14, 'wood'); basin(45, 51, -1, 6); block(45, 51, -1, 8, 'wood'); block(51, 72, 5.6, 14, 'wood'); leaf(39.5, 42, 2.4); leaf(36, 38.5, 4.4); leaf(40, 43, 6.4);
// 3. By turns: a leaf in the sun, a leaf turned up in the rain.
open(74.5, 78, 6); leaf(80.5, 83, 6.6); open(85.5, 89, 7, true); leaf(91.5, 94, 7.6); open(96.5, 100, 7.6); block(102.5, 122, 6.8, 16, 'wood'); bramble(112, 6.8, 3.4); leaf(103, 105.6, 9.5); block(107, 119, 12.4, 2.2, 'wood');
// 4. Two barrels, one behind the other.
basin(122, 128, 0, 11.6); block(122, 128, 0, 8, 'wood'); block(128, 134, 11, 20, 'wood'); basin(134, 140, 4, 15.4); block(134, 140, 4, 12, 'wood'); block(140, 156, 14.8, 24, 'wood');
// 5. Down the drainpipe to the little house itself.
leaf(158.5, 162, 11.6); open(164.5, 168, 8.6); leaf(170.5, 174, 5.4); leaf(176.5, 179, 2.4); ground(174, 246, 0, 9);
// Flower pots, and what grows in them is hungry.
const POTS: [number, number][] = [[66.6, 6.9], [151, 16.1], [180.6, 1.3]]; for (const [x, top] of POTS) block(x - 0.65, x + 0.65, top, 1.3, 'pot');
export const weather: LevelData = {
  ...none4(), id: 'weather', name: 'The Weather House', line: 'She is out when he is in. They have never met.', start: { x: 0, y: 0 }, solids, waters, floors: [{ x0: 73, x1: 102, y: 0 }],
  blooms: pts([[5, 0], [35, 0], [55, 5.6], [68.5, 5.6], [105, 6.8], [118.5, 6.8], [131, 11], [144, 14.8], [153, 14.8], [183, 0], [221, 0], [231, 0]]), posts: pts([[42, 0], [64.5, 5.6], [115.5, 6.8], [149, 14.8], [185.5, 0]]),
  motes: [...arc(17, 30.5, 2.6, 1.6, 7), ...pts([[48, 1], [48, 3], [48, 5]]), ...arc(75, 99, 9, 1.6, 9), ...line(108.5, 117, 13.5, 4), ...pts([[125, 4], [125, 7], [125, 10]]), ...pts([[137, 8], [137, 11], [137, 14]]), ...arc(157, 178, 9, 2.4, 6), ...line(223, 229, 1, 4)],
  relics: pts([[37.2, 5.6], [109, 13.6], [87.2, 10.8]]), goal: { x: 238, y: 0 },
  spawns: [
    { kind: 'snuffer', x: 60, y: 5.6, range: 2.4, big: 2 }, { kind: 'moth', x: 82, y: 10.4, range: 1.2 }, { kind: 'kitefish', x: 95, y: 11.4, range: 1.4 }, { kind: 'snuffer', x: 116, y: 12.4, range: 1.6 }, { kind: 'roly', x: 109, y: 6.8, range: 1.4 }, { kind: 'kitefish', x: 163, y: 13.8, range: 1.2 },
    { kind: 'roly', x: 38.4, y: 0, range: 1.8 }, { kind: 'roly', x: 146.6, y: 14.8, range: 1.2 }, { kind: 'roly', x: 189, y: 0, range: 1.4 }, ...POTS.map(([x, y], i) => ({ kind: 'reed' as const, x, y, range: 0, phase: i * 0.3 })),
  ],
  signs: [{ x: 33, y: 0, text: 'He has lead in his foot. He lies down when you land on him, but he gets up again.' }, { x: 12.5, y: 0, text: 'These leaves only open in the sun.' }, { x: 42.8, y: 6.4, text: 'It fills when it rains. Wait, and swim up.' }, { x: 189, y: 0, text: 'The left pad lets her out, the right pad lets him out. A pot wants rain first, and then sun.' }],
  boss: { who: 'weather', x0: 192, x1: 215, y: 0, lamps: [200, 203.5, 207].map(x => ({ x, y: 4 })) }, weather: { rain: { x: 195, y: 0 }, sun: { x: 212, y: 0 }, pots: pts([[200, 0], [203.5, 0], [207, 0]]) },
};
