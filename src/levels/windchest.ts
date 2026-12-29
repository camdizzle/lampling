import type { LevelData } from '../level';
import { bed, hanging, none7, pipeKit, pts, way } from './pipe-kit';
import { line } from './kit';

// World 7, the first stronghold. Where the wind was kept. Hardly anybody is at home, but the walls are only gone while a stop is pulled.
const { solids, brick, brass, plug, tone, pipe, hang, duct, leaf } = pipeKit();
brick(-14, 66, 0, 9); brick(-14, -6, 13, 13); brick(-6, 170, 17, 4.4);
// 1. A stop, a wall. Then a stop between two walls, and one higher up.
plug(20, 0, 4, 12.6); brass(29, 34, 3, 0.8); leaf(26, 28.4, 5.6); brass(29.6, 36, 7.8, 0.8); plug(39, 0, 5, 12.6); plug(33, 0, 1.6, 2.2);
// 2. A long pit. The floor is a chord that somebody has to hold.
brick(66, 68, 0, 9); for (const [a, b, y] of [[70.2, 75.6, 0.6], [77.6, 82.4, 2], [84.6, 89.4, 3.4], [91.6, 96.4, 2]] as const) tone(a, b, y); brick(98.6, 134, 0, 9); hang(104, 9, 3.6);
// 3. Two walls and a pipe. What looks like the end of the way is only the end of the wall.
plug(110, 0, 3, 5); brick(110, 113, 12.6, 7.6); plug(118, 0, 3, 12.6); duct(132.4, 0, 'l'); brick(134, 140, 12.6, 21.6); plug(126, 0, 2, 12.6); pipe(123, 0, 1.6);
// 4. Up to the hall.
brick(140, 206, 3, 12); duct(141.6, 3, 'r'); tone(149, 153, 6); brass(154.4, 160, 8.4, 0.8); brick(162, 166, 12.6, 5.6); brick(170, 206, 17, 1.6); brick(204, 212, 17, 26);
export const windchest: LevelData = {
  ...none7(), id: 'windchest', name: 'The Wind Chest', line: 'It is empty. He took the wind along, and left the door open out of spite.', start: { x: 0, y: 0 }, solids,
  stops: pts([[15, 0], [31, 0], [57, 0], [103.6, 0], [116.8, 0], [123, 1.6], [146, 3]]), pipes: [way([132.4, 0, 'l'], [141.6, 3, 'r'])], thorns: [bed(48.6, 52)],
  blooms: pts([[6, 0], [17.6, 0], [27, 0], [46, 0], [54, 0], [106.6, 0], [115.4, 0], [130, 0], [144, 3], [168.4, 3]]), posts: pts([[45, 0], [100.4, 0], [143, 3], [165, 3]]),
  motes: [...line(9, 12, 1.2, 2), ...line(21, 23, 1.2, 2), ...line(30, 33, 4.2, 2), ...line(31, 35, 9, 3), ...line(40, 43, 1.2, 2), ...line(71, 74, 1.8, 2), ...line(79, 81, 3.2, 2), ...line(86, 88, 4.6, 2), ...line(93, 95, 3.2, 2), ...line(111, 112, 1.2, 2), ...line(119, 120, 1.2, 2), ...line(150, 152, 7.2, 2), ...line(155, 159, 9.6, 3)],
  relics: pts([[35.4, 1.2], [87, 7.4], [159, 9.8]]), goal: { x: 199, y: 3 },
  spawns: [{ kind: 'snuffer', x: 10, y: 0, range: 2 }, { kind: 'skater', x: 60, y: 0, range: 2 }, { kind: 'moth', x: 87, y: 6.6, range: 1.6 }, hanging(104, 9, 2.4, 0.2), { kind: 'shy', x: 157, y: 5, range: 7 }],
  signs: [{ x: 12.4, y: 0, text: 'Step on a stop, and the walls are gone for eight seconds.' }, { x: 53, y: 0, text: 'The same stop holds a floor. While it holds.' }, { x: 171.4, y: 3, text: 'Old Starch, in a borrowed wig. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 175, x1: 194, y: 3, lamps: [] }, starch: 'flies',
};
