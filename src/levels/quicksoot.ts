import type { LevelData } from '../level';
import { duskKit, none8, pts, reed, spitter, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, 2. Hills of soot under a black sun. The ground gives way, the sky comes down, and under the hills it is quiet.
const { solids, ash, brick, soot, pipe, hang, duct, leaf, slope } = duskKit();
// 1. A shallow bed with ground in it; then one without.
ash(-14, 18, 0); ash(18, 26, -1, 8); soot(18, 26, 0, 1); ash(26, 36, 0); soot(36, 43, 0, 2.2);
ash(43, 52, 0); pipe(48.6, 0, 1.6); ash(52, 56.8, 0); ash(56.8, 64, 3.2, 12.2); slope(50.4, 56.8, 0, 3.2); soot(64, 73, 3.2, 2); ash(73, 80, 2);
// 2. The hills under the black sun.
soot(80, 87, 2, 2); ash(87, 93, 3.4, 11); ash(93, 146, 2, 4); pipe(99, 2, 1.6); ash(105, 111, 3.6, 1.6); ash(107, 109.6, 5.2, 1.6); pipe(118, 2, 2.2); ash(124, 130, 3.6, 1.6); pipe(141, 2, 1.6);
soot(146, 154, 2, 1.8); ash(154, 166, 2);
// Under the hills: a hall, and two ways out of it. The nearer one leads back.
brick(93, 95, -2, 16); brick(95, 143, -11, 7); brick(143, 146, -2, 16); hang(99, -5.4, 3.4); pipe(107, -11, 2); soot(112, 118, -9.2, 1.8); brick(118, 121, -9.2, 1.8); leaf(122.4, 125.4, -7); pipe(129, -11, 2.4); hang(134, -5.6, 3.6); duct(141.4, -11, 'l');
// 3. Long beds, with something to stand on here and there.
soot(166, 174, 2, 1.6); ash(174, 177, 2.8, 11); soot(177, 186, 2.8, 1.6); leaf(180, 183, 5.6); ash(186, 200, 1.6); pipe(193, 1.6, 2.2); soot(200, 207, 1.6, 1.6); ash(207, 238, 1.6); ash(216, 219.4, 4.4, 2.8); slope(211.4, 216, 1.6, 4.4); slope(219.4, 224, 4.4, 1.6);
export const quicksoot: LevelData = {
  ...none8(), id: 'quicksoot', name: 'The Soft Soot', line: 'Do not stand still. It takes that for an answer.', start: { x: 0, y: 0 }, solids, floor: -17, floors: [{ x0: -20, x1: 92.8, y: -7 }, { x0: 146.2, x1: 255, y: -7 }],
  scowl: { x0: 74, x1: 152, y: 10.5 },
  pipes: [way([99, 3.6, 'u'], [99, -5.4, 'd']), way([134, -5.6, 'd'], [118, 4.2, 'u'], true), way([141.4, -11, 'l'], [141, 3.6, 'u'])],
  blooms: pts([[5, 0], [15.6, 0], [28, 0], [45, 0], [60, 3.2], [75, 2], [90, 3.4], [103, -11], [119.4, -9.2], [138, -11], [113.4, 2], [133, 2], [157, 2], [175.4, 2.8], [188, 1.6], [209.6, 1.6]]), posts: pts([[31, 0], [77.6, 2], [121.6, 2], [144.4, 2], [161.6, 2], [190, 1.6]]),
  motes: [...line(20, 24, 1.2, 3), ...arc(37, 42, 1.4, 1, 3), ...line(48.6, 48.6, 4.4, 1), ...arc(65.4, 71.6, 4.6, 1, 4), ...arc(81, 86, 3.6, 1, 3), ...line(108.3, 108.3, 6.6, 1), ...line(126, 128.4, 4.8, 2), ...line(101, 104, -9.6, 2), ...arc(112.6, 117.4, -7.8, 0.8, 3), ...line(134, 136, -9.8, 2), ...arc(147, 153, 3.4, 1, 3), ...arc(167, 173, 3.6, 1, 3), ...arc(201, 206, 3, 1, 3), ...arc(212, 223.4, 4, 1.8, 5)],
  relics: pts([[54, 4.4], [123.9, -5.4], [181.5, 8]]), goal: { x: 230, y: 1.6 }, /** on top of the last hill, with somebody at the foot of it */ tumbles: pts([[217.8, 4.4]]),
  spawns: [
    { kind: 'snuffer', x: 11, y: 0, range: 2 }, spitter(48.6, 1.6, 1.7, 0.3), { kind: 'hopper', x: 62, y: 3.2, range: 1.6 }, { kind: 'burr', x: 102.6, y: 2, range: 1.4 }, { kind: 'snuffer', x: 127, y: 3.6, range: 2 }, { kind: 'burr', x: 137, y: 2, range: 1.8 },
    reed(107, -9, 1.6, 0.2), spitter(129, -8.6, 1.6, 0.5), { kind: 'burr', x: 124, y: -11, range: 2.4 }, { kind: 'hopper', x: 163, y: 2, range: 1.8 }, spitter(193, 3.8, 1.7, 0.1), { kind: 'burr', x: 197, y: 1.6, range: 1.8 }, { kind: 'snuffer', x: 225.2, y: 1.6, range: 0.8 },
    { kind: 'puffer', x: 61, y: 8.4, range: 2.6 }, { kind: 'puffer', x: 160, y: 7, range: 4 },
  ],
  signs: [{ x: 13.6, y: 0, text: 'Soft. This bed has a bottom. The others have not. Keep jumping.' }, { x: 73.8, y: 2, text: 'That is not a cloud. When it stops, move.' }, { x: 97, y: 2, text: 'It does not come indoors.' }],
};
