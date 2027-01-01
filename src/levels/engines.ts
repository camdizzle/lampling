import type { LevelData } from '../level';
import { duskKit, hotfoot, none8, pts, rocket, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, T. Five iron engines go by in a row over the ash: the little one in front, the straddler with its caps, the one that is all chimneys, the gun car, and the last, which has a hatch. The picture goes along with them. Between them there is ground.
const { solids, ash, iron, leaf, ferry, pipe, hang } = duskKit(), gun = (x: number, y: number, dir: 1 | -1, range: number, every = 3.2, phase = 0) => ({ kind: 'gun' as const, x, y, way: dir, range, every, phase }), cap = (x: number) => ({ kind: 'press' as const, x, y: 6.3, range: 1.8, over: 6.2 });
ash(-14, 74, 0);
// 1. The little one: a step, a deck, a cab.
iron(24, 27, 1.4, 1.4); iron(27, 37, 2.8, 2.8); iron(33, 36, 5, 2.2);
// 2. The straddler. Its belly is overhead, and three snuffing caps come down out of it. Or up the ladder and over its back.
leaf(43.6, 46.6, 3); leaf(46.4, 49.2, 6); iron(50.4, 71, 9, 2.7);
// 3. The one that is all chimneys, with nothing between them.
ash(77.4, 82.4, 0); iron(79.4, 82.4, 2.2, 2.2); iron(85.4, 88, 4.4, 14); iron(91.4, 94, 6.4, 16); iron(97.4, 100.2, 7.6, 17); iron(103.6, 106.2, 5.2, 15);
// 4. The gun car: two trenches, and somebody at each end of both.
ash(108.6, 144, 0); iron(115, 118.6, 1.8, 1.8); iron(118.6, 121, 3.8, 3.8); iron(121, 136, 1.8, 1.8); iron(127.2, 129.4, 3.8, 2); leaf(130.2, 133, 6.2); iron(136, 139, 4, 4);
// 5. Two pistons, and the last engine with its hatch.
ferry(146, 1.4, 4, 0, 2.4, 4.4); ferry(152.4, 2.8, 4, 0, 2.4, 4.4, 0.5); iron(158.8, 182, 3.4, 12); iron(164.4, 167.4, 5.4, 2);
pipe(178, 3.4, 1.8); iron(182, 186, 15, 15); iron(186, 238, 0, 5); iron(186, 238, 16, 3); hang(190, 9, 4); iron(234, 242, 16, 20);
export const engines: LevelData = {
  ...none8(), id: 'engines', name: 'The Snuffing Engines', line: 'They roll by night, and wherever they have been it is night.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 6, x1: 182, speed: 2.2 },
  pipes: [way([178, 5.2, 'u'], [190, 9, 'd'], true)],
  blooms: pts([[5, 0], [18, 0], [30, 2.8], [41.4, 0], [56, 0], [72.6, 0], [92.7, 6.4], [111, 0], [125, 1.8], [141.6, 0], [161, 3.4], [174, 3.4], [193.4, 0], [228, 0]]), posts: pts([[14, 0], [40, 0], [73, 0], [112.4, 0], [142.6, 0], [162.4, 3.4], [194.6, 0]]),
  motes: [...line(20.4, 22.4, 3, 2), ...line(28, 32, 4, 2), ...line(45, 45, 4.2, 1), ...line(47.8, 47.8, 7.2, 1), ...line(53, 57, 10.2, 3), ...line(66, 70, 10.2, 3), ...arc(82, 105, 8, 1.8, 6), ...line(122.6, 125, 3.2, 2), ...line(134, 135, 3.2, 2), ...line(148, 148, 6.4, 1), ...line(154.4, 154.4, 7.8, 1), ...line(169, 173, 4.6, 3)],
  relics: pts([[34.5, 7.6], [61.6, 11.6], [131.6, 8.6]]), goal: { x: 232, y: 0 },
  spawns: [
    gun(23.7, 0.8, -1, 9), { kind: 'tosser', x: 35, y: 5, range: 0 }, cap(53.4), cap(60), cap(66.6), hotfoot(63.4, 0, 5), gun(50.1, 7.6, -1, 5, 3.4), rocket(70.4, 9.8, -1, 12, 4),
    { kind: 'steam', x: 89.7, y: -6, range: 0, over: 13, every: 3.4 }, { kind: 'steam', x: 101.9, y: -6, range: 0, over: 14, every: 3.4, phase: 0.5 },
    gun(118.3, 2.7, -1, 9), gun(121.3, 2.7, 1, 5.4, 3.2, 0.1), gun(126.9, 2.7, -1, 5.4, 3.2, 0.6), gun(129.7, 2.7, 1, 5.8, 3.2, 0.1), gun(135.7, 2.7, -1, 5.8, 3.2, 0.6), { kind: 'tosser', x: 137.8, y: 4, range: 0 },
    rocket(164.1, 4.4, -1, 14, 4), { kind: 'tosser', x: 166, y: 5.4, range: 0 }, { kind: 'mole', x: 171.4, y: 3.4, range: 2 },
    // Squibs out of the little doors of the first engine and the last.
    { kind: 'alarm', x: 32.9, y: 3.3, range: 5, way: -1, every: 5, phase: 0.5 }, { kind: 'alarm', x: 167.5, y: 4, range: 5, way: 1, every: 5, phase: 0.5 },
  ],
  signs: [{ x: 8, y: 0, text: 'They do not stop for anybody. You can walk between them, if you walk.' }, { x: 43, y: 0, text: 'The caps come down when somebody small is under them.' }, { x: 175.4, y: 3.4, text: 'Hatch. Staff only. There is no staff.' }, { x: 196.6, y: 0, text: 'Old Starch. He was told there would be no more ironing. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 201, x1: 221, y: 0, lamps: [] }, starch: 'walks',
};
