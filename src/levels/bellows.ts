import type { LevelData } from '../level';
import { none7, pipeKit, pts, way } from './pipe-kit';
import { arc, line } from './kit';

// World 7, K. The bellows ship: two storeys of leather and brass that breathe in and never out again. Stokers in the hatches, flames from the vents, guns that shoot whatever a workshop has lying about; and at the end a pipe down into the wind room.
const { solids, block, moss, leaf, vane, pipe, hang, brass, nut } = pipeKit(), deck = (x0: number, x1: number, top: number, h = 3) => block(x0, x1, top, h, 'ship');
moss(-14, 9, 0); deck(11.5, 28, 0.8); deck(20, 23, 2.8, 2);
// 1. Low down, over the first vents.
leaf(30.4, 33.6, 2.8); deck(36, 48, 1.6); deck(40, 43, 3.4, 1.8); vane(51.2, 2, 'ruru', [0, 11, 0, 4]); nut(54.8, 1.6, 8); deck(66, 78, 4);
// 2. Between the bellows, along a screw: the nut goes on a turn with every landing.
nut(78.8, 4, 4.2); deck(86.6, 98, 5); deck(90, 94, 7.2, 2.2); leaf(100.4, 104, 7.2); deck(106.4, 118, 5.4); hang(112, 9, 6);
// 3. The chain of boards and the last hatch.
vane(121.4, 5.8, 'rrdr', [0, 12, -2.4, 0]); leaf(123.8, 127, 1.8); leaf(130.6, 133.8, 2.4); deck(137.4, 142, 4); nut(142.8, 4, 7); leaf(147.6, 151, 1.4); deck(153.6, 180, 3.4); deck(160, 163, 5.4, 2);
// 4. The way down, and the wind room.
pipe(176, 3.4, 1.8); deck(180, 184, 14, 14); block(184, 236, 0, 5, 'ship'); block(184, 236, 16, 3, 'ship'); hang(188, 9, 4); brass(232, 240, 16, 20);
export const bellows: LevelData = {
  ...none7(), id: 'bellows', name: 'The Bellows Ship', line: 'All the wind of the island is on board. Listen: nothing.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 6, x1: 180, speed: 2.6 },
  pipes: [way([176, 5.2, 'u'], [188, 9, 'd'], true)],
  blooms: pts([[5, 0], [14.4, 0.8], [26, 0.8], [46, 1.6], [68, 4], [88.4, 5], [108, 5.4], [139.8, 4], [156, 3.4], [172, 3.4], [191.4, 0], [226, 0]]), posts: pts([[15.4, 0.8], [37.2, 1.6], [69, 4], [87.8, 5], [109, 5.4], [138.6, 4], [157, 3.4], [192.6, 0]]),
  motes: [...line(17, 18.6, 2, 2), ...line(31, 33, 4, 2), ...line(38, 39, 2.8, 2), ...line(55, 61, 5.6, 3), ...line(72, 76, 5.2, 3), ...line(82, 82, 8.4, 1), ...line(96, 97, 6.2, 2), ...line(101.4, 103, 8.4, 2), ...line(115, 117, 6.6, 2), ...line(125, 131, 7.6, 3), ...arc(145, 152, 7, 0.6, 3), ...line(166, 170, 4.6, 3)],
  relics: pts([[41.5, 6.2], [92, 10], [161.5, 8.2]]), goal: { x: 230, y: 0 },
  spawns: [
    { kind: 'tosser', x: 21.5, y: 2.8, range: 0 }, { kind: 'jet', x: 34.6, y: 7, range: 0, down: true, over: 5, every: 3 }, { kind: 'gun', x: 47.8, y: 3, range: 13, way: -1, every: 3 }, { kind: 'moth', x: 58, y: 7, range: 1.6 }, { kind: 'gun', x: 65.6, y: 5, range: 12, way: -1, every: 4 }, { kind: 'tosser', x: 76, y: 4, range: 0 },
    { kind: 'jet', x: 85.4, y: 10.4, range: 0, down: true, over: 6, every: 3.8, phase: 0.3 }, { kind: 'tosser', x: 97, y: 5, range: 0 }, { kind: 'jet', x: 105.2, y: 11, range: 0, down: true, over: 6, every: 3.8, phase: 0.6 }, { kind: 'snuffer', x: 114.6, y: 5.4, range: 2 }, { kind: 'gun', x: 136.8, y: 5, range: 13, way: -1, every: 4 }, { kind: 'jet', x: 152.4, y: 9, range: 0, down: true, over: 6, every: 3.8 }, { kind: 'tosser', x: 167.6, y: 3.4, range: 0 },
  ],
  signs: [{ x: 7, y: 0, text: 'He is taking the wind for a walk. Fetch it back.' }, { x: 75, y: 4, text: 'Jump on the nut. Every landing screws it a turn further.' }, { x: 173.4, y: 3.4, text: 'Down here. Wipe your feet.' }, { x: 194.6, y: 0, text: 'Maestro Bombard. He has never played a wrong note, because he never plays. Three landings on his wig.' }],
  boss: { who: 'bombard', x0: 199, x1: 219, y: 0, lamps: [] }, bombard: { mouths: [203, 209, 215] },
};
