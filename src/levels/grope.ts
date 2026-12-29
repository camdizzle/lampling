import type { LevelData, Spawn } from '../level';
import { bed, duskKit, none8, pts } from './dusk-kit';
import { line } from './kit';

// World 8, the second hand: cinders leap out of the embers between fingertips and planks that fall.
const { solids, ash, hand, plank } = duskKit();
/** Out of the embers, `over` high; every one of them keeps the same three seconds, so that the way has a beat. */
const spark = (x: number, over: number, phase = 0): Spawn => ({ kind: 'steam', x, y: -5, range: 0, over, every: 3, phase });
hand(-15, -13, 6, 14); hand(-12.9, -10.9, 8, 16); hand(-10.8, -8.8, 9, 17); hand(-8.7, -6.7, 7, 15); hand(-15, 14, 0, 8);
ash(14, 84, -5, 4);
// 1. Fingertips, one cinder in each gap. Then the first planks, with nothing leaping at them.
hand(17.6, 20.8, 0, 8); hand(24.2, 27.2, 0.8, 8.8); hand(30.6, 33.6, 0, 8); plank(37, 0.6, 2.4); plank(41, 1.4, 2.4);
hand(44.4, 52.4, 1.4, 9.4);
// 2. Planks and cinders together.
plank(55.8, 2, 2.4); hand(59.2, 61.8, 2.8, 10.8); plank(65.2, 3.4, 2.4); plank(69.2, 4, 2.4); hand(72.4, 75, 3.2, 11.2); plank(78.4, 2.2, 2.4);
hand(81.6, 104, 0.8, 9.8); hand(94, 96.2, 6, 5.2); hand(96.3, 98.5, 8, 7.2); hand(98.6, 104, 9.6, 8.8);
export const grope: LevelData = {
  ...none8(), id: 'grope', name: 'The Second Hand', line: 'It feels about. It has found you.', start: { x: 0, y: 0 }, solids,
  thorns: [bed(14, 44.4, -5), bed(52.4, 81.6, -5)],
  blooms: pts([[5, 0], [19.2, 0], [32.1, 0], [46, 1.4], [60.5, 2.8], [73.7, 3.2], [84.4, 0.8]]), posts: pts([[47.8, 1.4]]),
  motes: [...line(8, 10.4, 1.2, 2), ...line(15.8, 15.8, 2.4, 1), ...line(22.5, 22.5, 3, 1), ...line(28.9, 28.9, 3, 1), ...line(37, 41, 3.2, 2), ...line(55.8, 55.8, 4.4, 1), ...line(65.2, 69.2, 5.8, 2), ...line(78.4, 78.4, 4.4, 1), ...line(86.4, 88.4, 2, 2)],
  relics: pts([[25.7, 4.4], [39, 5], [69.2, 7.6]]), goal: { x: 90.6, y: 0.8 },
  spawns: [spark(15.8, 8.4), spark(22.5, 8.8, 0.33), spark(28.9, 8.8, 0.66), spark(57.6, 10, 0), spark(63.4, 11.2, 0.4), spark(67.2, 11.6, 0.8), spark(76.6, 11, 0.3)],
  signs: [{ x: 10.6, y: 0, text: 'The embers spit. Count to three, and go after the third.' }, { x: 50.2, y: 1.4, text: 'A plank holds for as long as it takes to be surprised.' }],
};
