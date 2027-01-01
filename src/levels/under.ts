import type { LevelData } from '../level';
import { coldKit, none6, pins, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 6. Below the pond: caves, half of them full of water that never froze.
const { solids, snow, ice, sheet, frost, leaf } = coldKit(), roof = (x0: number, x1: number, y: number, top = 12) => ice(x0, x1, top, top - y);
snow(-14, 15, 0);
// 1. In through the hole.
snow(15, 34, -8, 4); snow(34, 40, -1, 11); roof(20, 60, 5); ice(40, 56, -1, 11);
// 2. The long pool, with a dry way over it.
snow(56, 92, -8, 4); sheet(60, 64, 0.4); sheet(67, 71, 1.6); sheet(74, 78, 0.4); sheet(81, 85, 1.6); snow(88, 104, -1, 11); roof(60, 108, 6); snow(70, 76, -4.6, 1.2);
// 3. A dry cave with somebody in it.
ice(104, 122, -1, 11); snow(112, 114, 1, 2); roof(108, 126, 5); frost(119, -1, 2, 6);
// 4. The deep one: under the wall and up on the other side.
snow(122, 164, -10, 4); block2(); snow(164, 172, 0, 14); leaf(150, 154, 1.2); leaf(157, 161, 1.8);
function block2() { ice(134, 140, 12, 16.4); roof(126, 134, 4.4); roof(140, 146, 5); snow(144, 148, -5, 5); }
// 5. Out.
snow(172, 180, 1.6, 16); ice(180, 196, 1.6, 16); snow(196, 232, 1.6, 16);
export const under: LevelData = {
  ...none6(), id: 'under', name: 'Under the Ice', line: 'The fish did not notice.', start: { x: 0, y: 0 }, solids, floor: -13,
  waters: [{ x: 15, y: -8, w: 19, h: 6.6 }, { x: 56, y: -8, w: 32, h: 6.2 }, { x: 122, y: -10, w: 42, h: 8.4 }],
  blooms: pts([[6, 0], [29, -8], [37, -1], [52, -1], [73, -4.6], [92, -1], [101, -1], [116.5, -1], [128, -10], [146, -5], [168, 0], [183, 1.6], [208, 1.6]]), posts: pts([[36, -1], [54, -1], [90, -1], [117.8, -1], [166.4, 0]]),
  motes: [...line(17, 31, -4.6, 5), ...line(42, 50, 0.2, 4), ...line(62, 83, 3.4, 4), ...line(60, 68, -6, 3), ...line(80, 86, -6, 3), ...line(94, 100, 0.2, 3), ...line(130, 142, -7.8, 5), ...arc(151, 160, 3.4, 1, 4), ...line(186, 193, 2.7, 3), ...line(198, 206, 2.8, 3)],
  relics: pts([[73, -7], [125, -4], [161.6, -8.4]]), goal: { x: 220, y: 1.6 },
  thorns: [pins(62, 69, -8), pins(149, 156, -10)],
  spawns: [{ kind: 'moth', x: 24, y: -5.4, range: 3 }, { kind: 'snuffer', x: 47, y: -1, range: 3.4 }, { kind: 'moth', x: 66, y: -4.4, range: 3 }, { kind: 'kitefish', x: 80.5, y: -4.8, range: 1.4 }, { kind: 'seal', x: 97, y: -1, range: 0, over: 3.4 }, { kind: 'mole', x: 110, y: -1, range: 1 }, { kind: 'moth', x: 131, y: -5.6, range: 2.4 }, { kind: 'kitefish', x: 141.8, y: -6, range: 1.4 }, { kind: 'moth', x: 153, y: -5.4, range: 3 }, { kind: 'skater', x: 189, y: 1.6, range: 4 }, { kind: 'snuffer', x: 203, y: 1.6, range: 2.4 }, { kind: 'seal', x: 213.6, y: 1.6, range: 0, over: 3.4 }, { kind: 'bowler', x: 193.4, y: 1.6, range: 0, every: 3.2 }],
  signs: [{ x: 11, y: 0, text: 'Somebody cut a hole for fishing, and forgot what for.' }, { x: 87.4 + 3, y: -1, text: 'Above it is dry. Below there are things.' }],
};
