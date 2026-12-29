import type { LevelData } from '../level';
import { bed, duskKit, glare, hotfoot, leaper, none8, pts, way } from './dusk-kit';
import { line } from './kit';

// World 8, K. The dark house: the last lamplighter's own. Stone faces look down on whoever comes in, his embers have not quite gone out below, and at the top of the stairs he walks up and down in his nightshirt. Three storeys, and his bed is under all of them.
const { solids, brick, shelf, plank, vane, duct, hang, plug, leaf, tiles, ferry } = duskKit();
brick(-14, 22, 0, 12); brick(-14, -7, 16, 16);
// 1. One face, with room to see how it looks. Then his planks, over the embers.
brick(12.6, 14.6, 7.4, 2.6); plank(25, 0.4); plank(29.2, 1); plank(33.4, 1.8); shelf(36, 38.6, 2.6); leaf(29.4, 32.6, 4.8); brick(41.4, 47, 1, 14); brick(44.6, 46.6, 8.2, 2.6);
// 2. A lift that turns when he jumps. Whoever forgets it goes for a ride.
vane(51, 1.4, 'ruru', [0, 11.6, 0, 6.2]);
// 3. The ironing room, and two ways out of it. One of them is the way in.
brick(66, 104, 8, 21); hang(69.4, 14.4, 5.6); brick(66, 104, 24, 4); brick(93.4, 95.4, 14.6, 2.6); leaf(96, 98.4, 9.8); shelf(99.6, 104, 11.4, 1.3); duct(102.4, 8, 'l'); duct(102.4, 11.4, 'l'); brick(102.4, 104, 20, 6.5); brick(104, 108, 24, 36);
// 4. The long passage, where something warm walks behind him. The wall at its end is only gone for eight seconds.
brick(108, 150, 0, 12); duct(109.6, 0, 'r'); brick(108, 150, 24, 17.4); brick(134.2, 136, 7, 1.7); plug(144, 0, 1.6, 6.6);
// 5. Up the back stairs. There are no stairs.
brick(152.8, 158.4, 1.6, 14); plank(161, 2.6); plank(165.2, 3.8); shelf(168, 174.4, 5); brick(171, 173, 12, 2.6); plank(177, 6.2); plank(181, 7.6); ferry(183.6, 7.6, 3, 0, 2.4, 4); leaf(161.4, 164.4, 7);
// 6. The landing with the window. Then his three floors, one under the other, and the bed.
brick(188, 202, 10, 25); tiles(202, 220, 10); tiles(202, 220, 3); tiles(202, 220, -4); brick(202, 220, -11, 4); brick(220, 232, 24, 14); brick(202, 220, 24, 4); brick(220, 232, 10, 25);
export const darkhouse: LevelData = {
  ...none8(), id: 'darkhouse', name: 'The Dark House', line: 'Somebody in there has been awake for a very long time.', start: { x: 0, y: 0 }, solids, floor: -16, floors: [{ x0: 22, x1: 66, y: -8 }, { x0: 150, x1: 188, y: -8 }],
  pipes: [way([102.4, 8, 'l'], [69.4, 14.4, 'd'], true), way([102.4, 11.4, 'l'], [109.6, 0, 'r'], true)], stops: pts([[118.6, 0]]), thorns: [bed(126.6, 128.8), bed(136.4, 138.8)],
  blooms: pts([[4, 0], [19.6, 0], [43, 1], [70.8, 8], [86, 8], [101, 11.4], [112, 0], [123, 0], [140.6, 0], [155.8, 1.6], [170, 5], [190, 10], [200, 10], [205, -11]]), posts: pts([[42.2, 1], [68, 8], [111, 0], [154.6, 1.6], [191.4, 10]]),
  motes: [...line(8, 11, 1.2, 2), ...line(25, 33.4, 3, 3), ...line(37, 38, 4, 2), ...line(56, 62, 6.4, 3), ...line(74, 82, 9.2, 3), ...line(92, 94, 9.2, 2), ...line(100, 101.6, 12.8, 2), ...line(115, 117, 1.2, 2), ...line(127.7, 127.7, 2.6, 1), ...line(131, 133, 1.2, 2), ...line(147, 149, 1.2, 2), ...line(161, 165.2, 5.4, 2), ...line(177, 181, 9, 2), ...line(194, 198, 11.2, 3)],
  relics: pts([[31, 6], [79.4, 12.6], [162.9, 8.4]]), goal: { x: 216, y: -11 },
  spawns: [
    glare(14.6, 5.9, 1), leaper(27.1, -8, 11), leaper(31.3, -8, 12, 2.4, undefined, 0.5), glare(44.6, 6.7, -1, 0.4), leaper(55, -8, 13), { kind: 'cinder', x: 58, y: 10.6, range: 8 },
    { kind: 'press', x: 76.4, y: 13.4, range: 1.5, over: 5.4 }, { kind: 'press', x: 82.4, y: 13.4, range: 1.5, over: 5.4 }, { kind: 'press', x: 89.4, y: 13.4, range: 1.5, over: 5.4, every: 2.8 }, glare(93.4, 13.4, -1, 0.3),
    hotfoot(121, 0, 9), hotfoot(133, 0, 9), glare(134.2, 5.9, -1, 0.1), leaper(163.1, -8, 14), { kind: 'shy', x: 168.6, y: 8.6, range: 9 }, glare(171, 10.6, -1, 0.2), leaper(179, -8, 17, 2.4, undefined, 0.5), { kind: 'shy', x: 183, y: 11, range: 8 },
  ],
  signs: [{ x: 7, y: 0, text: 'The stone faces look where they always look. Go when they blink.' }, { x: 95, y: 8, text: 'Two ducts. One is the way out. The other one is a joke, and it is old.' }, { x: 115.6, y: 0, text: 'If your heels are warm, turn round. It is shy about it.' }, { x: 193.4, y: 10, text: 'Those seven lights, far away. You did that. Now go and say good night to him.' }, { x: 199, y: 10, text: 'Father Douse. Nothing hurts him. But he jumps where you stood, and his floor is as old as he is.' }],
  boss: { who: 'douse', x0: 202, x1: 220, y: -11, lamps: [] }, douse: { floors: [10, 3, -4] },
};
