import type { LevelData } from '../level';
import { bed, hanging, none7, pipeKit, pts, reed, spitter, way } from './pipe-kit';
import { line } from './kit';

// World 7, 8. A choir of pipes, tall ones and small ones, and in every one of them somebody who sings at him. Three voices: quick low ones, slow tall ones, and those with a horn, who spit, and only where he has ground under his feet. Over the pits they sing a round: each goes in about a second after the one before.
const { solids, moss, pipe, hang, leaf, post, duct, stone } = pipeKit();
moss(-14, 46, 0); pipe(12, 0, 2); pipe(18.6, 0, 3); pipe(25.2, 0, 4.4); pipe(33, 0, 2); pipe(39.6, 0, 3.2);
pipe(49.6, -9, 11, 2.9); pipe(55.6, -9, 12.4, 2.9); pipe(61.6, -9, 10.4, 2.9);
moss(65, 118, 0.8, 5); pipe(74, 0.8, 2.4); hang(80.6, 6.8, 6); pipe(87, 0.8, 3.2); post(94, 97, 8.8, 8); leaf(89.6, 92.6, 6.6); pipe(103, 0.8, 1.6); hang(109, 6.4, 6.4); 
// Under the wall there is a short room, for whoever does not want to go over it.
stone(65, 73, -4.2, 12); stone(73, 112, -11, 6); stone(112, 118, -4.2, 12); hang(76, -6, 1.8); pipe(84.4, -11, 2); pipe(92, -11, 2.8); hang(98, -6.2, 2); duct(110.4, -11, 'l');
pipe(121.6, -9, 11.4, 2.9); pipe(127.4, -9, 13, 2.9); leaf(130.6, 133.6, 6.2); pipe(137, -9, 13, 2.9); pipe(143, -9, 11, 2.9);
moss(146.6, 184, 1.6); pipe(155, 1.6, 2); pipe(161, 1.6, 3); pipe(167, 1.6, 4.2); pipe(175.4, 1.6, 2.4);
leaf(170, 173, 8.6);
moss(187.6, 238, 1); pipe(197, 1, 3); pipe(203.6, 1, 2);
export const choir: LevelData = {
  ...none7(), id: 'choir', name: 'The Hungry Choir', line: 'Thirty voices, and all of them have their mouths open.', start: { x: 0, y: 0 }, solids, floor: -17,
  floors: [{ x0: 46, x1: 65, y: -9 }, { x0: 118, x1: 146.6, y: -9 }, { x0: 184, x1: 187.6, y: -9 }],
  pipes: [way([74, 3.2, 'u'], [76, -6, 'd']), way([110.4, -11, 'l'], [103, 2.4, 'u'])], thorns: [bed(27, 31), bed(76.4, 78.6, 0.8), bed(163, 165, 1.6)],
  blooms: pts([[5, 0], [15.4, 0], [36.4, 0], [44, 0], [67.4, 0.8], [83.8, 0.8], [88, -11], [106, 0.8], [115.4, 0.8], [132, 6.2], [149.4, 1.6], [180, 1.6], [190.4, 1], [210, 1]]), posts: pts([[67.8, 0.8], [106.4, 0.8], [149.8, 1.6], [191, 1]]),
  motes: [...line(12, 12, 5.2, 1), ...line(18.6, 18.6, 6.4, 1), ...line(25.2, 25.2, 7.8, 1), ...line(33, 33, 5.2, 1), ...line(39.6, 39.6, 6.4, 1), ...line(49.6, 49.6, 5.2, 1), ...line(55.6, 55.6, 6.6, 1), ...line(61.6, 61.6, 4.8, 1), ...line(80, 82, -9.6, 2), ...line(94.6, 96.4, 10, 2), ...line(100, 104, -9.6, 3), ...line(121.6, 121.6, 5.6, 1), ...line(127.4, 127.4, 7.4, 1), ...line(137, 137, 7.4, 1), ...line(143, 143, 5.4, 1), ...line(155, 155, 6.8, 1), ...line(161, 161, 7.8, 1), ...line(193, 194, 2.2, 2), ...line(206, 214, 2.2, 3)],
  relics: pts([[91, 9.4], [96, -8.6], [171.5, 10.8]]), goal: { x: 226, y: 1 },
  spawns: [
    reed(12, 2, 1.7, 0.1), reed(18.6, 3, 1.2, 0.5, 3), spitter(25.2, 4.4, 1.7, 0.2), reed(33, 2, 1.2, 0.7, 3), reed(39.6, 3.2, 2.3, 0.3, 5), reed(49.6, 2, 1.7, 0.6, 5), reed(55.6, 3.4, 1.7, 0.4, 5), reed(61.6, 1.4, 1.7, 0.2, 5), hanging(80.6, 6.8, 2.2, 0.2), spitter(87, 4, 1.7, 0.6),
    reed(84.4, -9, 1.7, 0.2), reed(92, -8.2, 1.7, 0.6), hanging(98, -6.2, 2, 0.1), hanging(109, 6.4, 2.4, 0.5), reed(121.6, 2.4, 1.7, 0.4, 5), reed(127.4, 4, 1.7, 0.2, 5), reed(137, 4, 1.7, 0.6, 5), reed(143, 2, 1.7, 0.4, 5), reed(155, 3.6, 1.2, 0, 3), spitter(161, 4.6, 1.7, 0.4), reed(167, 5.8, 1.2, 0.8, 3), reed(175.4, 4, 2.3, 0.3, 5), spitter(197, 4, 1.7, 0.2), reed(203.6, 3, 1.7, 0.6), { kind: 'seal', x: 183, y: 1.6, range: 0, over: 3.4 },
  ],
  signs: [{ x: 8.6, y: 0, text: 'The ones with a horn spit.' }, { x: 70.4, y: 0.8, text: 'There is always a way under a wall.' }],
};
