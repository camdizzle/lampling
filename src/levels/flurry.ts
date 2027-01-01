import type { LevelData } from '../level';
import { coldKit, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 2. A snow cloud moves on, slowly, and whoever wants to see where it goes has to keep up. In the middle it climbs.
const { solids, cloud, ice, sheet, leaf, ferry } = coldKit(), up: [number, number][] = [[10, 0], [70, 0], [104, 8], [150, 8], [176, 2], [190, 2]];
cloud(-14, 22, 0, 4);
// 1. Clouds and sheets by turns, and little clouds that cannot keep still.
sheet(24.5, 30, 1.4); cloud(32.5, 39, 0.4); ferry(41.4, 2.4, 4.2, 1.4, 0, 4.6); sheet(48.5, 52.5, 4.4); cloud(55, 66, 1.4, 2.6); ice(69, 77, 1.4, 3);
// 2. The climb.
leaf(79, 84.4, 3.4); leaf(86, 90.4, 5.4); sheet(91.5, 96, 7.6); leaf(97.5, 102, 9.6); sheet(91, 95, 11.6); cloud(105, 118, 10.4, 2.6);
// 3. Up there it is all ice.
ice(121, 130, 10.4, 2); sheet(133, 137, 11.8); sheet(140, 144, 10.4); ice(147, 158, 9.6, 2); sheet(142.5, 146.5, 13);
// 4. And down again.
sheet(160.4, 165, 8); leaf(167.5, 171.5, 6.4); sheet(174, 178.5, 5); cloud(181, 188, 4.4, 2.4); ferry(190, 5, 4.6, 1.8, 0, 4.6); cloud(197.5, 234, 4.4, 4);
export const flurry: LevelData = {
  ...none6(), id: 'flurry', name: 'The Slow Flurry', line: 'It is going somewhere. It is not telling.', start: { x: 0, y: 0 }, solids, floor: -5, sweep: { x0: 10, x1: 214, speed: 2.7, up },
  floors: [{ x0: 97, x1: 122, y: 1 }, { x0: 122, x1: 160, y: 4 }, { x0: 160, x1: 200, y: -1 }],
  blooms: pts([[5, 0], [36, 0.4], [59, 1.4], [74, 1.4], [99.7, 9.6], [109, 10.4], [126, 10.4], [152, 9.6], [185, 4.4], [201, 4.4], [213, 4.4]]), posts: pts([[14, 0], [57, 1.4], [107, 10.4], [150, 9.6], [199.4, 4.4]]),
  motes: [...line(9, 20, 1, 4), ...line(26, 29, 2.6, 3), ...arc(42, 53, 4.6, 1.6, 6), ...line(80, 95, 6.4, 5).map((m, i) => ({ x: m.x, y: 4.6 + i * 1.05 })), ...line(111, 116, 11.6, 3), ...arc(131, 146, 13, 1.4, 6), ...line(162, 177, 8, 5).map((m, i) => ({ x: m.x, y: 9.2 - i * 0.8 })), ...line(204, 210, 5.4, 4)],
  relics: pts([[50.5, 7.4], [93, 13.2], [144.5, 14.8]]), goal: { x: 222, y: 4.4 },
  spawns: [{ kind: 'moth', x: 40.5, y: 3.6, range: 1.8 }, { kind: 'snuffer', x: 63, y: 1.4, range: 2 }, { kind: 'kitefish', x: 85, y: 9.3, range: 1.2 }, { kind: 'seal', x: 114, y: 10.4, range: 0, over: 3.6 }, { kind: 'moth', x: 131.5, y: 14, range: 1.6 }, { kind: 'skater', x: 154, y: 9.6, range: 1.8 }, { kind: 'kitefish', x: 172.7, y: 9.4, range: 1.2 }, { kind: 'snuffer', x: 207, y: 4.4, range: 2.4 }],
  signs: [{ x: 8, y: 0, text: 'The cloud leaves now. It is slow, but it does not wait.' }],
};
