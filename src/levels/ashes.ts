import type { LevelData } from '../level';
import { bed, duskKit, hanging, none8, pts, reed, rocket, spitter, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, 1. A mile of road between dead lamps. Something shoots along it. There is a shelf above it and a cellar below, and one lamp was forgotten.
const { solids, ash, iron, brick, shelf, pipe, hang, duct, leaf, plank } = duskKit();
ash(-14, 30, 0); iron(22, 23.4, 1.6, 1.6);
ash(34, 62, 0); pipe(40, 0, 1.8); pipe(52, 0, 2.4);
// 2. The road and, over it, the shelf where the lamplighter kept his oil.
ash(66, 112, 1); leaf(69, 72.4, 3.8); leaf(74, 77.4, 6.2); shelf(80, 104, 8.2); iron(84, 85.6, 2.8, 1.8); pipe(93, 1, 2); iron(106, 107.4, 2.6, 1.6); plank(114, 1);
// 3. The road, thin here, and the cellar under it.
ash(116, 168, 0, 4); pipe(124, 0, 1.6); pipe(134, 0, 2.4); iron(148, 149.6, 1.8, 1.8); pipe(157, 0, 1.6);
brick(116, 120, -4, 14); brick(120, 160, -11, 7); brick(160, 168, -4, 14); hang(124, -6.4, 2.4); pipe(132, -11, 2); brick(138, 140.4, -8.6, 2.4); hang(149, -6, 2); duct(158.4, -11, 'l');
// 4. The lamp he forgot, and thistles as far as it reaches.
ash(171.6, 209, 0.6); leaf(183, 186.4, 3.4); plank(211.4, 0.6); plank(215, 1.2); ash(217.4, 240, 0.6); iron(224, 225.4, 2.2, 1.6);
export const ashes: LevelData = {
  ...none8(), id: 'ashes', name: 'The Lampless Mile', line: 'A lamp stood here every ten paces. You can still count the posts.', start: { x: 0, y: 0 }, solids, floor: -17, floors: [{ x0: -20, x1: 115.8, y: -6 }, { x0: 168.2, x1: 255, y: -6 }],
  brights: pts([[176, 1.8]]), thorns: [bed(179, 192, 0.6), bed(195.4, 203, 0.6)],
  pipes: [way([124, 1.6, 'u'], [124, -6.4, 'd']), way([158.4, -11, 'l'], [157, 1.6, 'u'])],
  blooms: pts([[5, 0], [18, 0], [36, 0], [56, 0], [68, 1], [81, 1], [97, 1], [118.4, 0], [128, -11], [143.6, -11], [154.6, -11], [138, 0], [153, 0], [173.4, 0.6], [193.6, 0.6], [205, 0.6], [219.4, 0.6]]), posts: pts([[45, 0], [89.4, 1], [120.4, 0], [165, 0], [207.2, 0.6]]),
  motes: [...line(9, 15, 1.2, 3), ...arc(20, 25, 2.4, 1, 3), ...arc(30.4, 33.6, 1.8, 1, 3), ...line(47, 49, 1.2, 2), ...line(75, 76.4, 7.4, 2), ...line(83, 97, 9.4, 5), ...line(99, 103, 2.2, 3), ...line(114, 114, 3, 1), ...line(126, 130, -9.6, 3), ...line(146, 152, -9.8, 3), ...line(142, 146, 1.2, 3), ...line(180, 191, 2, 5), ...line(197, 202, 2, 3), ...line(211.4, 215, 2.6, 2), ...arc(222, 227.4, 3, 1, 3)],
  relics: pts([[101, 9.6], [139.2, -7], [184.7, 6.2]]), goal: { x: 232, y: 0.6 },
  spawns: [
    { kind: 'snuffer', x: 11, y: 0, range: 2.4 }, { kind: 'gun', x: 21.9, y: 0.95, range: 13, way: -1 }, reed(40, 1.8, 1.7, 0.2), { kind: 'hopper', x: 48.4, y: 0, range: 1.6 }, spitter(52, 2.4, 1.7, 0.5), { kind: 'burr', x: 59.4, y: 0, range: 1.6 },
    rocket(83.8, 2, -1, 14), { kind: 'burr', x: 88, y: 8.2, range: 3 }, { kind: 'hopper', x: 95, y: 8.2, range: 2.4 }, reed(93, 3, 1.7, 0.6), { kind: 'snuffer', x: 101, y: 1, range: 2.4 }, { kind: 'gun', x: 105.9, y: 1.95, range: 11, way: -1, phase: 0.4 },
    { kind: 'burr', x: 129, y: 0, range: 2.6 }, spitter(134, 2.4, 1.7, 0.3), { kind: 'hopper', x: 141.6, y: 0, range: 2 }, rocket(147.8, 1.1, -1, 13), { kind: 'snuffer', x: 161.6, y: 0, range: 1.8 },
    reed(132, -9, 1.7, 0.4), { kind: 'burr', x: 146.6, y: -11, range: 1.8 }, hanging(149, -6, 1.9, 0.1),
    { kind: 'burr', x: 187.6, y: 0.6, range: 2.6 }, { kind: 'snuffer', x: 199.6, y: 0.6, range: 2.6 }, rocket(223.8, 1.6, -1, 14), { kind: 'hopper', x: 228, y: 0.6, range: 1.8 },
  ],
  signs: [{ x: 8, y: 0, text: 'What comes down the road was fired at the light. It can be stepped on.' }, { x: 78.6, y: 1, text: 'These turn round after you. They tire sooner than you do.' }, { x: 122, y: 0, text: 'Cellar. He kept the matches there, and one thing more.' }, { x: 174.6, y: 0.6, text: 'He missed one. Take it and run.' }],
};
