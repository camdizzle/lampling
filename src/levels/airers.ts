import type { LevelData } from '../level';
import { airyKit, draught, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 4. The first of the clouds. Airers turn between them: an arm lies flat for a while, then it spins, and whoever is still on it goes up.
const { solids, leaf, cloud, whirl, pans } = airyKit();
cloud(-14, 17, 0, 4);
// 1. One arm, with a wisp under it for whoever is still learning, then two that take turns.
leaf(18.4, 22.6, -1.8); whirl(20.5, 0.4, 4, 3.6, 0, 13); cloud(24, 36, 0.4, 3); whirl(39.4, 1, 3.6, 3.6, 0, 13); whirl(45, 1.6, 3.6, 3.6, 0.5, 13); cloud(48.6, 62, 1.6, 3);
// 2. Thrown up: the road goes on up there.
whirl(65.5, 2, 4, 3.4, 0.2, 20.5); leaf(68.5, 73, 9); leaf(76, 80, 9.8); whirl(83.4, 10, 3.6, 3.4, 0.6, 13); cloud(87, 104, 9, 3.4);
// 3. Below lies the low road, for who missed it.
cloud(69, 82, 0, 3);
// 4. Three arms in a row, with a cloud high above the middle one and a wisp below it.
whirl(107.2, 9.4, 4.2, 4.2, 0, 13, 0.68); whirl(113.4, 9.8, 4.2, 4.2, 0.33, 21, 0.68); whirl(119.4, 9.4, 4.2, 4.2, 0.66, 13, 0.68); leaf(110.6, 116.2, 7.4); leaf(115.6, 121, 17); cloud(123, 140, 8.4, 3.4);
// 5. Down again by arms, over two baskets on one line, to where the Darner sits.
whirl(143.6, 7.4, 3.6, 3.4, 0, 12); whirl(149.4, 6, 3.6, 3.4, 0.5, 12); cloud(153, 166, 5, 3); pans([167.6, 171.4, 5], [173.6, 177.4, 5], 1.4); cloud(178.6, 192, 5, 3); cloud(195.5, 232, 4, 4);
export const airers: LevelData = {
  ...none5(), id: 'airers', name: 'The Airers', line: 'The first clouds are still a little damp.', start: { x: 0, y: 0 }, solids, winds: [draught(83.4, -5, 3.4, 19, 12)],
  blooms: pts([[6, 0], [30, 0.4], [55, 1.6], [71, 9], [96, 9], [118.4, 17], [131.5, 8.4], [159.5, 5], [185.5, 5], [206, 4]]), posts: pts([[33.6, 0.4], [59.6, 1.6], [90, 9], [126, 8.4], [163.6, 5], [189, 5]]),
  motes: [...line(9, 15, 1, 3), ...arc(18, 23.4, 2.6, 1, 3), ...arc(37.5, 47, 3.6, 1, 4), ...line(65.5, 65.5, 6, 1), ...line(65.5, 65.5, 8.4, 1), ...line(71, 80, 1.1, 4), ...line(77, 80, 11, 2), ...arc(106, 121, 11.6, 1, 6), ...arc(142, 151, 9, 0.6, 4), ...arc(168, 177, 7, 1.2, 4), ...line(209, 216, 5, 4)],
  relics: pts([[81, 1.2], [120, 18.4], [102.6, 13]]), goal: { x: 222, y: 4 },
  spawns: [
    { kind: 'snuffer', x: 27.4, y: 0.4, range: 1.8 }, { kind: 'kitefish', x: 42.2, y: 5.6, range: 1.2 }, { kind: 'moth', x: 76, y: 3.4, range: 2 }, { kind: 'skater', x: 100, y: 9, range: 2.6 }, { kind: 'moth', x: 110.4, y: 15.4, range: 1.4 },
    { kind: 'snuffer', x: 135.5, y: 8.4, range: 2.6 }, { kind: 'kitefish', x: 172.2, y: 9.8, range: 1.2 }, { kind: 'darner', x: 207, y: 10.2, range: 9 },
  ],
  signs: [{ x: 13.4, y: 0, text: 'It lies still, it creaks, it spins. Be off it by then. Or do not.' }, { x: 61, y: 1.6, text: 'This one throws high. Wait for it.' }, { x: 164.9, y: 5, text: 'Two baskets, one line. Yours goes down, the other one comes up.' }, { x: 198.4, y: 4, text: 'She darns up there, and she drops things.' }],
};
