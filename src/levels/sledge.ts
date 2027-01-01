import type { LevelData } from '../level';
import { coldKit, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, K. The great sledge, as long as a street, and it is moving. Kettles that puff, cannons full of snow, and the boy in front who does not want to come in.
const { solids, block, sheet, ferry, leaf, snow, nut } = coldKit(), deck = (x0: number, x1: number, top: number, h = 3) => block(x0, x1, top, h, 'sled');
snow(-14, 9, 0); deck(11.5, 30, 0.8);
// 1. The first runners: kettles below, a cannon behind.
deck(32.6, 38, 2.4); deck(40.6, 47, 0.8); leaf(49.4, 53, 2.6); deck(55.4, 66, 1.4); deck(60, 63, 3.4, 2);
// 2. A board on ropes, and a nut on a screw: it goes on a turn whenever he lands on it.
ferry(68, 1.6, 4, 0, 2.4, 4.4); deck(74.6, 80, 3.6); nut(81.4, 3.4, 8); deck(92.4, 104, 2.6); deck(96, 100, 5.4, 0.8);
// Below both boards a shelf each, to land on and jump up again.
leaf(69, 73, 0.2); leaf(86.8, 90.4, 1);
// 3. The kettles' own deck.
sheet(106.4, 110, 4.4); deck(112.4, 118, 5.4); nut(118.6, 6.2, 5.6); deck(126.8, 142, 5.4); deck(131, 134, 7.2, 1.8); leaf(136, 140, 9.6);
// 4. The last screw.
nut(142.8, 5.2, 5.6); deck(150.8, 156, 5.2); deck(158.6, 163, 3.4); deck(165.4, 176, 2.6); deck(176, 232, 2.6, 4);
export const sledge: LevelData = {
  ...none6(), id: 'sledge', name: 'The Great Sledge', line: 'Supper is getting cold. Everything is.', start: { x: 0, y: 0 }, solids, floor: -5, sweep: { x0: 6, x1: 182, speed: 2.6 },
  blooms: pts([[5, 0], [24, 0.8], [43.4, 0.8], [64.6, 1.4], [77.2, 3.6], [102, 2.6], [115, 5.4], [128.6, 5.4], [153.4, 5.2], [170, 2.6], [179, 2.6], [222, 2.6]]), posts: pts([[14, 0.8], [57, 1.4], [94.4, 2.6], [127.8, 5.4], [167, 2.6], [183.4, 2.6]]),
  motes: [...line(16, 22, 1.8, 3), ...arc(33, 46, 4.6, 0.6, 5), ...line(50, 52, 3.8, 2), ...line(70, 70, 6, 1), ...arc(83, 92, 6, 1, 4), ...line(97, 99, 6.6, 2), ...arc(107, 124, 8, 1.4, 6), ...line(137, 139, 10.8, 2), ...line(146.4, 146.4, 9.4, 1), ...arc(157, 165, 6.6, 0.6, 3), ...line(172, 176, 3.7, 2)],
  relics: pts([[61.5, 6.6], [98, 8.2], [132.5, 11.6]]), goal: { x: 227, y: 2.6 },
  spawns: [
    { kind: 'gun', x: 31.4, y: 1.6, range: 14, way: -1, every: 3 }, { kind: 'jet', x: 54.2, y: 5.6, range: 0, down: true, over: 5, every: 3 }, { kind: 'gun', x: 73.6, y: 4.6, range: 7, way: -1, every: 3.2 }, { kind: 'jet', x: 80.4, y: 4.4, range: 0, way: 1, over: 1.6, every: 3.2 },
    { kind: 'snuffer', x: 99, y: 2.6, range: 2 }, { kind: 'jet', x: 105.2, y: 9, range: 0, down: true, over: 6, every: 3, phase: 0.3 }, { kind: 'gun', x: 125.8, y: 6.3, range: 10, way: -1, every: 3 }, { kind: 'mole', x: 138.4, y: 5.4, range: 2 }, { kind: 'jet', x: 157.3, y: 9.4, range: 0, down: true, over: 6, every: 2.8 }, { kind: 'gun', x: 176.4, y: 3.5, range: 8, way: -1, every: 3 },
  ],
  signs: [{ x: 7, y: 0, text: 'He has the whole winter on board. Get on.' }, { x: 76.4, y: 3.6, text: 'Jump on the nut. Every landing screws it a turn further.' }, { x: 185.4, y: 2.6, text: 'Pip Rime. His supper has been ready since Tuesday. Three landings on his hat.' }],
  boss: { who: 'pip', x0: 190, x1: 210, y: 2.6, lamps: [] }, pip: true,
};
