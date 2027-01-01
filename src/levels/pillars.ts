import type { LevelData } from '../level';
import { coldKit, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 4. Frozen fountains with arms that turn. A falling star has not finished falling and would like company.
const { solids, snow, ice, sheet, whirl, block, thin } = coldKit(), pillar = (x0: number, x1: number, top: number) => block(x0, x1, top, top + 12, 'pillar');
snow(-14, 18, 0);
// 1. One arm, then two.
whirl(21.6, 1.2, 4.2, 4.2); ice(25, 34, 0.6, 3); whirl(37.4, 2, 4.2, 4); whirl(43, 3.6, 4.2, 4, 0.5); pillar(46.4, 50.4, 4.4); pillar(53.6, 57, 5.6);
snow(60, 72, 4.4, 14);
// 2. Pillars, each a little further away, and he is behind you now.
pillar(75, 78, 5.4); whirl(81.6, 5.6, 4.2, 4.4); pillar(85, 88, 6.4); sheet(91, 95, 7.6); whirl(98.6, 7.8, 4.2, 4, 0.3, 21); sheet(103.6, 109, 12.8); pillar(102.4, 106, 7); snow(110, 122, 6, 16);
// 3. Arms one above the other.
whirl(125.4, 7, 4.2, 4.2); whirl(130.6, 9, 4.2, 4.2, 0.5); whirl(136, 11, 4.2, 4.2); pillar(139.6, 144, 12); thin(148.4, 10, 3.8); thin(154.8, 8, 3.8); ice(159.6, 171, 6.6, 16);
// 4. The last fountain.
whirl(174.4, 6.8, 4.2, 4); whirl(180, 6.8, 4.2, 4, 0.5); whirl(185.6, 6.8, 4.2, 4); snow(189, 230, 5, 14);
// Under the climb and the two hardest arms: a ledge each, to land on and wait for the next one.
sheet(128.8, 132.4, 5.6); sheet(96.8, 100.4, 4.6); sheet(178.2, 181.8, 3.6);
export const pillars: LevelData = {
  ...none6(), id: 'pillars', name: 'The Whirligigs', line: 'The fair is still on. Nobody told the arms.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [31, 0.6], [48.4, 4.4], [66, 4.4], [86.5, 6.4], [104.2, 7], [116.5, 6], [142, 12], [167, 6.6], [193, 5], [207, 5]]), posts: pts([[27, 0.6], [62.4, 4.4], [112.4, 6], [162, 6.6], [191, 5]]),
  motes: [...line(9, 16, 1, 3), ...line(36, 44, 5, 4), ...line(55.3, 55.3, 7, 1), ...arc(75, 95, 9.4, 1.4, 7), ...line(104, 108, 14, 3), ...line(124, 137, 12, 5).map((m, i) => ({ x: m.x, y: 8.6 + i * 1.1 })), ...line(147, 156, 11.6, 4), ...line(173, 187, 8.4, 5), ...line(196, 204, 6, 4)],
  relics: pts([[40.2, 8.2], [106.5, 15.4], [176.8, 11.2]]), goal: { x: 217, y: 5 },
  spawns: [{ kind: 'moth', x: 40, y: 6.4, range: 1.2 }, { kind: 'skater', x: 69, y: 4.4, range: 1.8 }, { kind: 'cinder', x: 87, y: 10, range: 22 }, { kind: 'snuffer', x: 119, y: 6, range: 1.8 }, { kind: 'kitefish', x: 151.8, y: 12, range: 1.4 }, { kind: 'cinder', x: 169, y: 12, range: 19 }, { kind: 'mole', x: 201, y: 5, range: 2.4 }],
  signs: [{ x: 15.6, y: 0, text: 'The arm lies still, it creaks, it turns. Stand on it while it lies still.' }, { x: 64, y: 4.4, text: 'A star that has not finished falling. It spits a little.' }],
};
