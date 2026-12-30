import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, D. The Honey House, a fortress of wax. Honey is slow for everybody. At the end they tell him the way, by dancing.
const { solids, ground, leaf, block, shutter, bramble, crumble } = tallKit();
const WAX = 'wax', waters: LevelData['waters'] = [], honey = (x0: number, x1: number, y0: number, y1: number) => waters.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, thick: true });
ground(-14, 20, 0, 9);
// 1. A trough of honey to wade through, then doors of wax that open and shut.
block(20, 32, -3, 6, WAX); honey(20, 32, -3, -0.4); ground(32, 41, 0, 9); shutter(43.5, 47, 0.8, 4, 0.62, 0); shutter(50, 53.5, 1.6, 4, 0.62, 0.72); ground(56, 66, 0, 9);
// 2. A column of honey, up two storeys.
honey(66, 71, 0, 9.6); block(66, 71, 0, 9, WAX); block(71, 90, 8.6, 18, WAX); block(56, 63, 9.6, 1.2, WAX);
// 3. The gallery: cells over a deep shaft, thorns in the ones nobody has cleaned.
shutter(92.5, 96, 9, 3.6, 0.6, 0); leaf(98.5, 101.5, 9.8); shutter(104, 107.5, 10.4, 3.6, 0.6, 0.5); crumble(110, 113, 10.4); leaf(113.2, 115.4, 12.6); block(115.5, 134, 9.6, 18, WAX); bramble(124, 9.6, 3.4); block(118, 131, 15, 2, WAX);
// 4. Down through honey, past the guards, to the floor where they dance.
honey(134, 139, 0, 9.2); ground(134, 158, 0, 9); block(144, 149, 2.2, 3, WAX);
ground(158, 230, 0, 9);
/** The dance floor, and its cells. */
const DANCE = [173.5, 178.5, 183.5, 188.5]; for (const x of DANCE) leaf(x - 1.25, x + 1.25, 2.2);
export const comb: LevelData = {
  ...none4(), id: 'comb', name: 'The Honey House', line: 'Everybody in here is busy, and nobody is in a hurry.', start: { x: 0, y: 0 }, solids, waters,
  blooms: pts([[6, 0], [36, 0], [60, 0], [76, 8.6], [87, 8.6], [119, 9.6], [141, 0], [155, 0], [200, 0], [211, 0]]), posts: pts([[62.8, 0], [81.5, 8.6], [131, 9.6], [161, 0]]),
  motes: [...line(22, 30, -1.4, 5), ...arc(42.5, 55, 3, 1.4, 6), ...pts([[68.5, 2.5], [68.5, 4.8], [68.5, 7.1]]), ...line(57, 61, 10.7, 3), ...arc(97, 103, 11.4, 1.2, 4), ...line(126.5, 130, 10.7, 3), ...pts([[136.5, 7], [136.5, 4.5], [136.5, 2]]), ...line(203, 208, 1, 4)],
  relics: pts([[26, -2.2], [57.4, 11.2], [128, 16.2]]), goal: { x: 219, y: 0 },
  spawns: [
    { kind: 'moth', x: 48.6, y: 4.6, range: 1.8 }, { kind: 'hotfoot', x: 76.4, y: 8.6, range: 2.8 }, { kind: 'kitefish', x: 102.8, y: 13.2, range: 1.6 }, { kind: 'kitefish', x: 108.8, y: 13.6, range: 1.6 }, { kind: 'snuffer', x: 146.5, y: 2.2, range: 1.4 }, { kind: 'moth', x: 152, y: 2.9, range: 1.4 },
    // Blocks of wax that wait until somebody is on their floor, and tapers that only come while he looks away.
    { kind: 'slab', x: 84.2, y: 8.6, range: 0.9, way: 1, over: 4.4 }, { kind: 'slab', x: 157, y: 0, range: 0.9, way: -1, over: 6 }, { kind: 'slab', x: 116.6, y: 9.6, range: 0.9, way: 1, over: 4 }, { kind: 'hotfoot', x: 58.8, y: 0, range: 2 }, { kind: 'hotfoot', x: 141, y: 0, range: 2.4 },
  ],
  signs: [{ x: 57, y: 0, text: 'A taper on two feet. It only comes while you look away.' }, { x: 73, y: 8.6, text: 'That block of wax is only waiting until he is past it.' }, { x: 16, y: 0, text: 'Honey. You can swim in it, if you are patient.' }, { x: 64, y: 0, text: 'Up through the middle. Stroke by stroke.' }, { x: 163.5, y: 0, text: 'They are telling you something. Watch where they dance, then step on the same cells.' }],
  boss: { who: 'dance', x0: 167, x1: 195, y: 0, lamps: [172, 181, 190].map(x => ({ x, y: 3 })) }, dance: DANCE.map(x => ({ x, y: 2.2 })),
};
