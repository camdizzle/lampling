import type { LevelData } from '../level';
import { coldKit, draught, frozen, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 1. The first ice of the year, and it has not gone since. Seals keep their balls in the air; whoever finds the warm chimney gets up behind the snow.
const { solids, snow, ice, sheet, frost } = coldKit();
snow(-14, 13, 0); ice(13, 33, 0);
// 1. The first seal, and a step down.
snow(33, 38, 1.6); ice(38, 58, 0); sheet(47, 52, 2.8);
// 2. Two ponds, one higher than the other.
ice(61.5, 80, 1.2); snow(80, 84, 3); ice(84, 101, 1.2);
// 3. The chimney; what is up there sees nobody from below.
const f0 = frost(102, 1.2, 2, 2.4); snow(101, 106, 1.2); sheet(110.2, 124, 14.2); snow(124, 128, 15.6, 2.4);
snow(109.8, 116, 0); ice(116, 138, 0); sheet(141, 145, 1.8); sheet(148, 152, 3.4); sheet(155, 159, 1.8);
// 4. The long pond, with everybody on it.
snow(162, 168, 0); ice(168, 179.5, 0); snow(179.5, 184.5, 0.8); /* somewhere to stand still between the two */ ice(184.5, 196, 0); snow(196, 232, 0);
export const rink: LevelData = {
  ...none6(), id: 'rink', name: 'The First Ice', line: 'It is still Tuesday here. It has been for years.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [28, 0], [55.5, 0], [73, 1.2], [97.5, 1.2], [112.5, 0], [134, 0], [150, 3.4], [165, 0], [199, 0], [211, 0]]), posts: pts([[35.5, 1.6], [82, 3], [114.2, 0], [163.6, 0]]),
  winds: [draught(106.3, -4, 3.2, 21, 11.5)],
  motes: [...line(9, 13, 1, 3), ...line(17, 26, 1, 5), ...line(47.6, 51.4, 3.9, 4), ...arc(58, 61.5, 2.4, 1, 3), ...line(66, 76, 2.4, 5), ...frozen(solids, f0), ...line(107.9, 107.9, 6, 1), ...line(107.9, 107.9, 10, 1), ...line(112, 122, 15.3, 6), ...line(118, 131, 1, 5), ...arc(143, 157, 4.8, 1.4, 5), ...line(171, 178, 1, 3), ...line(180.5, 183.5, 1.8, 2), ...line(186, 193, 1, 3), ...line(214, 219, 1, 4)],
  relics: pts([[49.5, 6.6], [126.3, 17], [182, 4.4]]), goal: { x: 221, y: 0 },
  spawns: [
    { kind: 'seal', x: 25, y: 0, range: 0, over: 3.6, every: 3 }, { kind: 'snuffer', x: 45, y: 0, range: 3.4 }, { kind: 'seal', x: 68, y: 1.2, range: 1, over: 3.8 }, { kind: 'skater', x: 92, y: 1.2, range: 4 }, { kind: 'moth', x: 117, y: 17, range: 2.4 },
    { kind: 'skater', x: 126, y: 0, range: 5 }, { kind: 'kitefish', x: 146.5, y: 5.4, range: 1.4 }, { kind: 'seal', x: 175, y: 0, range: 1.4, over: 3.8 }, { kind: 'seal', x: 187, y: 0, range: 1.4, over: 3.8, phase: 0.5 }, { kind: 'snuffer', x: 206, y: 0, range: 3 },
  ],
  signs: [{ x: 3, y: 0, text: 'Somebody loved the first snow so much that they kept it.' }, { x: 14.4, y: 0, text: 'Ice. It takes a while to get going, and longer to stop.' }, { x: 99.4, y: 1.2, text: 'There is a spark in the ice. You are warm enough: dash.' }],
};
