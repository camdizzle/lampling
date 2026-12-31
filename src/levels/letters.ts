/** Dear Night, stop 6 of World 3. Step on it, and it is posted: a letter that hangs in the air lights up, climbs with him for a while, and flies on without him (sim-letter.ts). docs/world3/plan.md 7.7.
 * It begins over a shallow pool, where a fall only makes him wet. Then the rock ends, and the sea is a floor of cloud far below. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground } = kit();
/** A letter: the middle of its upper edge, and how wide. */
const letter = (x: number, top: number, w = 2.6, more: { period?: number; top?: number; mx?: number; my?: number; phase?: number } = {}) => solids.push({ kind: 'letter', x: x - w / 2, y: top - 0.3, w, h: 0.3, ...more }) - 1;
/** Letters that the wind carries by, one behind the other, from (x, y) by (mx, my). */
const stream = (x: number, y: number, mx: number, my: number, n: number, first = 0) => Array.from({ length: n }, (_, k) => letter(x, y, 2.6, { mx, my, phase: (first + k / n) % 1 }));
const POOL = { x: 12, y: -3, w: 26.6, h: 2.4 }, BARREL = { x: 100.4, y: 8, w: 1.5, h: 1.25 };

// 1. The pier with the basket. The first letter lies at its end like one more step, and lifts whoever walks on to it.
ground(-20, -14, 22, 40); ground(-14, 12, 1, 6); ground(12, 38.6, -3, 5); ground(12, 13.1, 0.2, 3.2); // a stone to climb out by
const ROW = [letter(13.35, 1), letter(17.9, 1.3), letter(22.5, 1.5), letter(27.1, 1.2), letter(31.4, 1.7), letter(35.4, 2.2)];
// 2. The first look back. Too high for somebody in the water: only a letter brings him up here.
ground(38.6, 48.4, 3.6, 12);
// 3. Out over the drop, with one rock half way.
letter(51.7, 3.9); letter(56.6, 4.3); letter(61.4, 4.9); ground(64.4, 69, 5.2, 2.6); letter(73, 5.6); letter(77.8, 6.2);
// 4. A niche, and one more under it: a letter lies beside it for the way back up.
ground(81.2, 90, 6.8, 1.3); ground(82.6, 90, 2.3, 9); ground(88.8, 90, 5.5, 3.2); const BACK = letter(79.4, 2.5, 2.2);
// 5. The wind carries letters by: first one stream, then two that cross.
const ONE = stream(94.4, -5, 0, 26, 7); ground(98.8, 105.8, 8, 2.8); ground(BARREL.x, BARREL.x + BARREL.w, BARREL.y + BARREL.h, BARREL.h);
const TWO = stream(107, -5, 7.5, 26, 7, 0.04), THREE = stream(120.4, -5, -8.5, 26, 7, 0.11);
// 6. The foot of the needle, and up along it.
ground(119.4, 127, 8.6, 14); letter(130.2, 11.4, 2.3); letter(134.5, 14.3, 2.3); letter(130.6, 17.2, 2.3); ground(134, 138.2, 18.4, 1.6); letter(141.4, 21.2, 2.3); ground(144.6, 152.6, 22.6, 2);
// 7. Three large ones, each written by a whole street.
const GREAT = [letter(156, 22.8, 4, { period: 2.6, top: 3 }), letter(163, 27.4, 4, { period: 2.6, top: 3 }), letter(170, 32, 4, { period: 2.6, top: 3 })];
// 8. The top.
ground(174.4, 180, 36.4, 4); ground(184, 197, 36.8, 8); ground(197, 203, 60, 32);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const one = (kind: Spawn['kind'], x: number, y: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y, range, ...more });

/** For whoever draws, sounds or tests it. */
export const LETTERS_AT = { pool: POOL, barrel: BARREL, row: ROW, back: BACK, one: ONE, two: TWO, three: THREE, great: GREAT, sea: -14,
  /** Where paper birds sit until he comes. */ birds: [[4.9, 1, 0.5], [44.9, 3.6, -0.7], [45.5, 3.6, 0.7], [67.8, 5.2, -0.8], [87, 6.8, 0.8], [101.6, 8, -1.2], [125.4, 8.6, 0.7], [137.3, 18.4, -0.9], [147.4, 22.6, 0.8], [178.6, 36.4, -0.8], [189.8, 36.8, -1.4], [193, 36.8, 0.6]] as [number, number, number][] };
export const letters: LevelData = {
  ...none3(), id: 'letters', name: 'Dear Night', line: 'Everybody wrote. Nobody posted.',
  start: { x: 1, y: 1 }, solids, tide: { start: -14 }, waters: [POOL, { x: BARREL.x + 0.1, y: BARREL.y, w: BARREL.w - 0.2, h: BARREL.h }], floor: -11, sweep: { x0: 48, x1: 112, speed: 2.6, loose: true, up: [[48, -1.4], [62, 0], [82, 0.4], [101, 3]] }, goal: { x: 191, y: 36.8 },
  floors: [{ x0: 118, x1: 141, y: 0 }, { x0: 141, x1: 156, y: 8 }, { x0: 156, x1: 210, y: 13 }],
  blooms: pts([[5.6, 1], [24.8, -3], [45.6, 3.6], [66.8, 5.2], [86, 6.8], [104.2, 8], [136, 18.4], [150, 22.6]]),
  posts: pts([[41, 3.6], [83, 6.8], [121, 8.6], [146.4, 22.6]]),
  motes: [
    ...line(13.35, 13.35, 3.4, 1), ...pts([[13.35, 4.8], [13.35, 6.2]]), ...arc(19.2, 21.2, 3.6, 0.6, 2), ...arc(28.4, 30.2, 3.6, 0.6, 2), ...pts([[35.4, 4.4], [35.4, 5.8]]),
    ...arc(53.2, 55.2, 6.4, 0.5, 2), ...arc(58, 60, 7, 0.5, 2), ...line(74.8, 76.2, 8.2, 2), ...pts([[79.4, 4.6]]),
    ...pts([[94.4, 8], [94.4, 9.8], [94.4, 11.6], [111.6, 9.4], [111.9, 11.2], [115.2, 9.8], [114.8, 11.6]]),
    ...pts([[130.2, 13.6], [134.5, 16.4], [130.6, 19.4], [141.4, 23.2]]), ...pts([[156, 26], [156, 27.6], [163, 30.6], [163, 32.2], [170, 35], [170, 36.6]]), ...arc(181, 183, 39, 0.6, 2),
  ],
  relics: pts([[22.5, 7.2], [86, 3.7], [159.2, 33]]),
  frames: [{ x0: -30, x1: 48.4, y0: -2.9, y1: 10.6 }, { x0: 48.4, x1: 210, y0: -6, y1: 50, high: 12.8 }],
  spawns: [
    // The number of an umbrella is its colour: blue, teal, pink, and one red on the needle.
    one('spoon', BARREL.x + BARREL.w / 2, BARREL.y + BARREL.h, 0.35, { over: 3 }), one('brolly', 61.4, 10.6, 1.1, { phase: 0 }), one('swing', 182, 42.6, 0, { cord: 3.7, swing: 0.62, every: 3.2 }),
    one('brolly', 71, 9, 1.7, { phase: 0.5 }), one('brolly', 113.4, 15.8, 1.2, { phase: 0.2 }), one('brolly', 139.3, 17.6, 3.2, { phase: 0.4 }), one('brolly', 166.5, 34.8, 1, { phase: 0.7 }),
  ],
  signs: [{ x: 8.4, y: 1, text: 'It will not hold you long. It has somewhere to go.' }, { x: 42.4, y: 3.6, text: 'Dear Night, please come back. We have kept your side of the bed.' }, { x: 46.8, y: 3.6, text: 'Last collection. The wind does not wait.' }, { x: 187, y: 36.8, text: 'Dear all. I was only late. Thank you for the post.' }],
};
