/** The Late Ferry, stop 3 of World 3. Lead her, and she is your bridge: she steers for the only light she can see, and with him on deck for the end where he stands (sim-ferry.ts). docs/world3/plan.md 7.3.
 * Two basins, one ferry in each. In the first the sea stays; the second goes dry when he touches the low flower, and she lies down in the grass beside the hills that were floating. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** The sea, high and low; a quay just above it; the banks at her deck, too high for anybody who swims. */
const HIGH = 6.7, LOW = -1.1, QUAY = 7, BANK = 9.7;
/** A loose hill, 2.2 thick: it lies in the meadow until the sea lifts it. */
const loose = (x: number, w: number) => solids.push({ kind: 'float', x, y: 0, w, h: 2.2, my: 99 }) - 1;
const steamer = (x: number, x0: number, x1: number, top: number) => solids.push({ kind: 'adrift', x, y: 0.2, w: 22, h: 5, draught: 2, x0, x1, top, bow: true }) - 1;

// 1. A quay without a harbour. Two crates, then a jetty that runs out over her channel: she comes in under him.
ground(-20, -14, 22, 30); ground(-14, 16, QUAY, 14); leaf(9.6, 12.6, 8.4); leaf(14, 30, 9.9);
ground(16, 56, 0, 6); const FIRST = steamer(34, 16, 56, 4.4);
// 2. The far bank. Then the loose hills, and a weir that only a hill reaches.
ground(56, 72, BANK, 16); ground(72, 105, 0, 6); loose(73.6, 4.6); loose(82, 4); ground(86, 88, BANK, 9.7); loose(92.2, 4.6); loose(100.4, 4.4);
// 3. The great sluice. The low flower lies at its foot in a boat, and the gate at the street opens when the sea has gone.
ground(105, 114, BANK, 16); ground(114, 119, 0, 6); const BOAT = solids.push({ kind: 'float', x: 114.4, y: 0, w: 4.2, h: 0.5, my: 99 }) - 1;
ground(119, 228, 0, 6); solids.push({ kind: 'ground', x: 119, y: 3.2, w: 3, h: 10.6 }); const GATE = solids.push({ kind: 'sill', x: 119.9, y: 0, w: 1.2, h: 3.2, mark: 0 }) - 1;
// 4. The meadow, with her in it. A stair up to the high flower.
loose(124.6, 4.6); const SECOND = steamer(132, 132, 228, 5.6); leaf(160, 162.4, 2.3); leaf(163, 165.4, 4.6); leaf(166, 170, QUAY);
// 5. The second strait: two hills, and then only her. While it is dry he can walk on over its bed to the far bank: the last flower and a flame stand there, and whoever comes later has to dive for them. A buoy at the far bank, for whoever swam there: from it he gets aboard.
loose(174.4, 4.8); loose(183.4, 4.8); solids.push({ kind: 'float', x: 221.4, y: 0, w: 2.6, h: 1, my: 99 });
ground(228, 252, BANK, 16); ground(252, 258, 24, 30);
// The same buoy in the first strait. Last in the list, so that no other number moves.
solids.push({ kind: 'float', x: 49.4, y: 0, w: 2.6, h: 1, my: 99 });

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const one = (kind: Spawn['kind'], x: number, y: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y, range, ...more });

/** For whoever draws, sounds or tests it. */
export const FERRY_AT = { first: FIRST, second: SECOND, gate: GATE, boat: BOAT, low: 0, high: 1, HIGH, LOW, BANK };
export const ferry: LevelData = {
  ...none3(), id: 'ferry', name: 'The Late Ferry', line: 'Somebody has moved the harbour.',
  start: { x: 1, y: QUAY }, solids, tide: { start: HIGH }, goal: { x: 236, y: BANK },
  // The two that call the sea, then those that bring a morning.
  blooms: [{ x: 116.5, y: 7.05, tide: true, boat: LOW, rides: BOAT }, { x: 168.4, y: QUAY, tide: true }, ...pts([[5, QUAY], [59.5, BANK], [87, BANK], [129.4, 0], [155.4, 0], [230.4, BANK], [222.6, 0]])],
  posts: [{ x: 63, y: BANK }, { x: 109, y: BANK }, { x: 158, y: 0, keeps: 0 }],
  motes: [
    ...line(7, 10.4, 9.2, 3), ...line(17, 28, 11.2, 6), ...line(33, 51, 11, 7), ...arc(66, 72.6, 11, 1.4, 4), ...arc(78.8, 81.6, 8.6, 0.8, 2), ...arc(89, 91.6, 10.6, 0.6, 2), ...arc(97.6, 100, 8.8, 0.8, 2),
    ...arc(110.6, 114.6, 11.4, 0.6, 3), ...pts([[116.5, 4.4], [116.5, 2.6]]), ...line(137, 149, 6.6, 5), ...pts([[161.2, 3.5], [164.2, 5.8]]), ...arc(171, 174, 8.4, 0.7, 2), ...arc(180, 183, 8.8, 0.8, 2), ...line(196, 220, 11.2, 7), ...line(206, 218, 1.2, 4),
  ],
  relics: pts([[40, 13.5], [176.8, 4.1], [226, 1.3]]),
  frames: [{ x0: 6, x1: 60, y0: 4.7, y1: 17 }, { x0: 113, x1: 171, y0: -1.2, y1: 11.2, from: 0 }, { x0: 171, x1: 232, y0: 4.7, y1: 17, from: 1 }, { x0: 171, x1: 232, y0: -1.2, y1: 11.2, from: 0 }],
  spawns: [
    one('spoon', 80, HIGH, 1, { phase: 0 }), 
    // A bag that has never been full follows him from the weir to the far bank, and comes up where he stands too long.
    one('bag', 96.4, HIGH, 7.6),
    one('cup', 137.6, 0, 1.6), one('cup', 139.4, 0, 1.6), one('bolster', 143.4, 0, 1.6), one('cup', 148.6, 0, 1.2), one('cup', 152.2, 0, 1.2),
    one('brolly', 200, 11.6, 1), one('spoon', 207, HIGH, 1.2, { over: 5.6, phase: 0.3 }), one('brolly', 213.6, 11.6, 1),
  ],
  signs: [{ x: 3, y: QUAY, text: 'She is late. She thinks you are the harbour.' }, { x: 71, y: BANK, text: 'Lost: one carpet bag. Do not stand still over it.' }, { x: 66, y: BANK, text: 'She follows the light. Mind where you carry it.' }],
};
