import type { LevelData } from '../level';
import { none7, pipeKit, pts, way } from './pipe-kit';
import { line } from './kit';

// World 7, 4. One enormous pipe, full of water, and the current takes the whole line along.
const { solids, moss, stone, pipe, hang, duct } = pipeKit(), up = (x: number, top: number) => pipe(x, -7, top + 7, 2.4), down = (x: number, y: number) => hang(x, y, 10 - y, 2.4);
moss(-14, 12, 0, 12); stone(12, 188, -7, 6); stone(18, 188, 13, 3);
up(28, -3); down(28, 3); up(37, 0.6); down(45, -0.6); up(53, -2.4); down(53, 3.4);
stone(62, 72, -3.4, 3.6); stone(62, 72, 10, 5.4); up(80, 1.6); down(80, 7.4); down(88, 0); up(96, -1.4); down(96, 4.4);
stone(105, 109, -1, 6); stone(113, 117, 10, 7.4); stone(121, 125, -2, 5); down(131, 1); up(131, -3.8); up(139.4, 2); down(147, -1); up(154, -3); down(154, 3);
stone(162, 172, -2.6, 4.4); stone(162, 172, 10, 6.6);
duct(186.4, -7, 'l'); moss(188, 240, 0, 13); pipe(194, 0, 1.6); pipe(206, 0, 2.4);
export const deep: LevelData = {
  ...none7(), id: 'deep', name: 'The Flooded Pipe', line: 'It is the lowest note there is. You can only feel it.', start: { x: 0, y: 0 }, solids, floor: -14,
  waters: [{ x: 12, y: -7, w: 176, h: 16.4 }], sweep: { x0: 6, x1: 186, speed: 2.5, up: [[0, -4], [16, -7], [190, -7]] },
  pipes: [way([186.4, -7, 'l'], [194, 1.6, 'u'], true)],
  blooms: pts([[6, 0], [22, -7], [41, -7], [67, -3.4], [88, -7], [107, -1], [123, -2], [143, -7], [167, -2.6], [177, -7], [199, 0], [211, 0]]), posts: pts([[58, -7], [91.4, -7], [111, -7], [135, -7], [158, -7], [178.6, -7], [197.4, 0]]),
  motes: [...line(18, 24, 1, 3), ...line(28, 28, 0, 1), ...line(35, 39, 3, 3), ...line(43, 47, -3, 3), ...line(53, 53, 0.6, 1), ...line(64, 70, 0.4, 3), ...line(80, 80, 4.6, 1), ...line(86, 90, -2.6, 3), ...line(96, 96, 1.6, 1), ...line(105, 109, 1.6, 3), ...line(113, 117, 0, 3), ...line(131, 131, -1.4, 1), ...line(137, 141, 4.4, 3), ...line(145, 149, -4, 3), ...line(164, 170, 0.4, 3), ...line(180, 184, -5.6, 3)],
  relics: pts([[42, 6.6], [92, 7.6], [135.4, 7.4]]), goal: { x: 224, y: 0 },
  spawns: [
    { kind: 'moth', x: 33, y: -4, range: 1.6 }, { kind: 'kitefish', x: 41.4, y: 2.4, range: 2.4 }, { kind: 'moth', x: 49, y: 2, range: 1.4 }, { kind: 'kitefish', x: 58, y: 0, range: 3 }, { kind: 'moth', x: 75.6, y: -1, range: 1.6 }, { kind: 'kitefish', x: 84, y: -3.4, range: 2 }, { kind: 'kitefish', x: 91.8, y: 3, range: 2 }, { kind: 'moth', x: 101, y: 5, range: 2 },
    { kind: 'moth', x: 111, y: 4.6, range: 1.4, big: 2 }, { kind: 'kitefish', x: 119, y: 1, range: 2.6 }, { kind: 'moth', x: 127.4, y: -4.4, range: 1.2 }, { kind: 'kitefish', x: 135, y: 0, range: 3 }, { kind: 'moth', x: 143.4, y: 2, range: 1.4 }, { kind: 'moth', x: 150.4, y: -3.6, range: 1.2, big: 2 }, { kind: 'kitefish', x: 158, y: 0, range: 2.6 }, { kind: 'moth', x: 175, y: 1, range: 1.8 }, { kind: 'snuffer', x: 202, y: 0, range: 1.6 },
    { kind: 'lotus', x: 33, y: -7, range: 0 }, { kind: 'lotus', x: 101.4, y: -7, range: 0 },
    { kind: 'gamp', x: 127.6, y: -2, range: 2, over: 2.6 },
  ],
  signs: [{ x: 8.6, y: 0, text: 'The current plays by itself. Keep up with it.' }],
};
