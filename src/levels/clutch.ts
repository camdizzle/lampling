import type { LevelData } from '../level';
import { bed, duskKit, leaper, none8, pts } from './dusk-kit';
import { line } from './kit';

// World 8, the third hand: one long bridge of planks with holes in it, and leapers that come up through the holes and go over it, crossing.
const { solids, ash, hand, hull } = duskKit();
const bridge = (top: number, ...holes: number[]) => { for (let i = 0; i + 1 < holes.length; i += 2) hull(holes[i], holes[i + 1], top, 0.6); };
hand(-15, -13, 8, 16); hand(-12.9, -10.9, 9, 17); hand(-10.8, -8.8, 7.4, 15.4); hand(-8.7, -6.7, 5, 13); hand(-15, 14, 0, 8);
ash(14, 84, -5, 4);
// 1. The bridge begins at his feet; the first hole is only there to look into.
bridge(0, 14, 21, 23.6, 30, 32.6, 37, 39.8, 44);
hand(44, 51, 0, 8);
// 2. The same with four holes. At every second one two leap at the same moment, one from each side, and cross above it.
bridge(0, 51, 55.6, 58.4, 63, 66, 69.8, 73, 76.4, 79.4, 83);
hand(83, 104, 0, 9); hand(94, 96.2, 6.4, 6.4); hand(96.3, 98.5, 8.6, 8.6); hand(98.6, 104, 10, 10);
export const clutch: LevelData = {
  ...none8(), id: 'clutch', name: 'The Third Hand', line: 'It does not know how to let go. Show it.', start: { x: 0, y: 0 }, solids,
  thorns: [bed(14, 44, -5), bed(51, 83, -5)],
  blooms: pts([[5, 0], [18, 0], [28.6, 0], [42, 0], [53.4, 0], [68, 0], [85.6, 0]]), posts: pts([[46.4, 0]]),
  motes: [...line(8, 10.4, 1.2, 2), ...line(22.3, 22.3, 2.8, 1), ...line(25.6, 28, 1.2, 3), ...line(31.3, 31.3, 2.8, 1), ...line(38.4, 38.4, 2.8, 1), ...line(57, 57, 2.8, 1), ...line(60, 61.6, 1.2, 2), ...line(64.5, 64.5, 2.8, 1), ...line(71.4, 71.4, 2.8, 1), ...line(77.9, 77.9, 2.8, 1), ...line(87, 88.6, 1.2, 2)],
  relics: pts([[31.3, 4], [64.5, 4], [77.9, 4]]), goal: { x: 90.6, y: 0 },
  spawns: [leaper(22.3, -5, 8, 1.6, 3), leaper(31.3, -5, 8.6, 2.4, 3, 0.5), leaper(38.4, -5, 8.6, 2.4, 3), leaper(57, -5, 8.6, 2.4, 3.2), leaper(64.5, -5, 8.6, 2.4, 3.2, 0.5), leaper(64.5, -5, 8.6, 2.4, 3.2, 1.5), leaper(71.4, -5, 8.6, 2.4, 3.2), leaper(77.9, -5, 8.6, 2.4, 3.2, 0.5), leaper(77.9, -5, 8.6, 2.4, 3.2, 1.5)],
  signs: [{ x: 11, y: 0, text: 'Something is jumping for the joy of it. Let it go by.' }, { x: 49, y: 0, text: 'One comes from here, the next one from there. Walk in between.' }],
};
