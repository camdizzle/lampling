import type { LevelData } from '../level';
import { bed, duskKit, hotfoot, glare, none8, pts, way } from './dusk-kit';
import { line } from './kit';

// World 8, F. Father Douse's town house. Four rooms, and each of them is there twice: once with embers in the grate (from y 20), once in the dark under it (from y 0), with the same doors and the same shelves. In one of the two something is wrong, and not always in the same one.
const { solids, brick, iron, shelf, belt, plug, pipe, duct } = duskKit(), UP = 20;
/** The walls between the rooms go through both halves. */
for (const [a, b] of [[-14, -6], [30, 36], [70, 76], [110, 116], [148, 154]] as const) brick(a, b, 38, 47); brick(200, 212, 38, 47); brick(154, 200, 38, 26);
/** A floor from a to b with a trough from c to d in it. In the harmless half there is a lid of iron on that. */
const floor = (a: number, b: number, y: number, c: number, d: number, lid = false) => { brick(a, c, y, 9); brick(d, b, y, 9); brick(c, d, y - 1.8, 7.2); if (lid) iron(c, d, y, 1.8); };
for (const y of [0, UP]) {
  if (y) for (const [a, b] of [[-6, 30], [36, 70], [76, 110], [116, 148]] as const) brick(a, b, 38, 7);
  // A. One trough, and a shelf by the last door.
  floor(-6, 30, y, 8, 18, y > 0); shelf(20.4, 24.4, y + 3); duct(-4.4, y, 'r'); duct(28.4, y, 'l');
  // B. A long trough. The stove pipe goes through the floor.
  floor(36, 70, y, 50, 64, y > 0); pipe(43, y, 1.6); shelf(55.6, 58.4, y + 2.8); duct(37.6, y, 'r'); duct(68.4, y, 'l');
  // C. Two shelves over a trough, and two stove pipes. Here it is the bright half that is wrong.
  floor(76, 110, y, 85, 99, !y); pipe(82.4, y, 1.6); pipe(102, y, 1.6); shelf(86.6, 89, y + 2.4); shelf(90.6, 95, y + 4.8); duct(77.6, y, 'r'); duct(108.4, y, 'l');
}
// D. Half of each is wrong.
floor(116, 148, 0, 125, 131); floor(116, 148, UP, 136, 143.6);
for (const y of [0, UP]) { pipe(122.4, y, 1.6); pipe(133.4, y, 1.6); duct(117.6, y, 'r'); duct(146.4, y, 'l'); }
belt(9.4, 16.6, 0, 2.4); belt(51.4, 55.4, 0, 3); belt(58.4, 62.6, 0, -3); belt(86.4, 90.4, UP, -3); belt(93, 97.6, UP, 3); belt(126.2, 129.8, 0, -3.2); belt(137.4, 142.2, UP, -2.6);
plug(104.6, UP, 1.2, 11);
// His hall.
brick(154, 200, 0, 9); duct(155.6, 0, 'r');
export const halves: LevelData = {
  ...none8(), id: 'halves', name: 'The House with Two Halves', line: 'Every room is there twice. One of them is wrong.', start: { x: 0, y: UP }, solids,
  // Straight on; up and down the stove pipes; and the doors that only lead back.
  pipes: [way([28.4, UP, 'l'], [-4.4, 0, 'r']), way([28.4, 0, 'l'], [37.6, 0, 'r']), way([43, 1.6, 'u'], [43, UP + 1.6, 'u']), way([68.4, 0, 'l'], [37.6, UP, 'r']), way([68.4, UP, 'l'], [77.6, UP, 'r']), way([82.4, UP + 1.6, 'u'], [82.4, 1.6, 'u']), way([102, 1.6, 'u'], [102, UP + 1.6, 'u']), way([108.4, 0, 'l'], [77.6, 0, 'r']), way([108.4, UP, 'l'], [117.6, 0, 'r']), way([122.4, 1.6, 'u'], [122.4, UP + 1.6, 'u']), way([133.4, UP + 1.6, 'u'], [133.4, 1.6, 'u']), way([146.4, UP, 'l'], [117.6, UP, 'r']), way([146.4, 0, 'l'], [155.6, 0, 'r'])],
  stops: pts([[98.6, 0]]), thorns: [bed(8, 18, -1.8), bed(50, 64, -1.8), bed(85, 99, UP - 1.8), bed(125, 131, -1.8), bed(136, 143.6, UP - 1.8)],
  blooms: pts([[5, UP], [21, UP], [3, 0], [21, 0], [40.4, 0], [47, UP], [62, UP], [66, 0], [79.8, UP], [86, 0], [106.8, UP], [119.8, 0], [126, UP], [138, 0], [158.6, 0], [186, 0]]),
  posts: pts([[1, 0], [39.4, 0], [79, UP], [119.2, 0], [159.4, 0]]),
  motes: [...line(10, 16, UP + 1.2, 3), ...line(21.4, 23.4, UP + 4.2, 2), ...line(10.6, 15.6, 1.4, 3), ...line(21.4, 23.4, 4.2, 2), ...line(52, 61, UP + 1.2, 4), ...line(53, 54.6, 1.4, 2), ...line(57, 57, 4.2, 1), ...line(88, 96, 1.2, 4), ...line(87.8, 87.8, UP + 3.8, 1), ...line(102, 102, 4, 1), ...line(127, 130, UP + 1.2, 2), ...line(136.6, 143, 1.2, 3), ...line(127, 129, 1.6, 2)],
  relics: pts([[60.6, 1.3], [92.8, UP + 6.1], [140, UP + 1.6]]), goal: { x: 194, y: 0 },
  spawns: [
    { kind: 'press', x: 22.4, y: 9, range: 1.4, over: 6 }, hotfoot(46.6, 0, 2.4), { kind: 'press', x: 60.6, y: 7, range: 1.5, over: 7 }, { kind: 'press', x: 92.8, y: UP + 9.6, range: 1.6, over: 4.8 },
    { kind: 'press', x: 128, y: 6.6, range: 1.4, over: 6.6 }, glare(145, UP + 7, -1, 0.2),
    { kind: 'roly', x: 25.2, y: 0, range: 1.3 }, { kind: 'roly', x: 141, y: 0, range: 1.8 },
  ],
  signs: [{ x: 3, y: UP, text: 'Two halves, the same rooms. He could never decide which one to sleep in.' }, { x: 41, y: 0, text: 'If a room is wrong, try the other one. The stove pipes go through the floor.' }, { x: 100, y: UP, text: 'Shut up here. The stop is where it always is, only not in this half.' }, { x: 160.4, y: 0, text: 'Old Starch keeps house here. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 163, x1: 182, y: 0, lamps: [] }, starch: 'walks',
};
