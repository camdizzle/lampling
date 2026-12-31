import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground, leaf } = kit();
/** A stone of heap g, 0.6 thick: where it lies, and where it hangs when the heap has remembered. */
const stone = (g: number, c: number, top: number, sky: [c: number, top: number], w = 2.6) => solids.push({ kind: 'star', x: c - w / 2, y: top - 0.6, w, h: 0.6, group: g, mx: sky[0] - c, my: sky[1] - top });
/** The three levels of the land: the ledge the spoon leads up to, the middle plain, the low plain under the cliff; and the cliff. */
const LEDGE = 6.5, MID = 3, CLIFF = 7;
ground(-14, -12, 14, 24);
// 1. A flower with nothing in its sky; then the spoon, over a dip and up a ledge.
ground(-12, 20.2, 0, 14); ground(20.2, 36, -1.6, 12.4);
stone(0, 22.4, 0.2, [22.8, 0.7]); stone(0, 25.8, 0.6, [26.2, 2.6]); stone(0, 29.2, 0.5, [29.6, 4.5]); stone(0, 32.6, 0.1, [33, 6.3]);
// 2. The ledge: the prickly one, with room to look. Then a crack with one stone of the boat in it.
ground(36, 70, LEDGE, 20.5); ground(74.4, 136, MID, 17);
const DECK = MID + 4.2; // the boat, stern to bow, and the one up its mast
stone(1, 72.3, 4.6, [75.6, DECK + 0.9], 2.8); stone(1, 78.6, 4.6, [78.4, DECK], 2.8); stone(1, 82, 6.3, [81.2, DECK], 2.8); stone(1, 85.4, 4.6, [84, DECK], 2.8); stone(1, 88.8, 4.6, [86.8, DECK + 1.1], 2.8); stone(1, 82, 8, [81.2, DECK + 2.3], 2.4);
// 3. The crowd, a crack, and one that is only a stone.
ground(140.2, 152, MID, 17); leaf(142.4, 145, MID + 1.5);
// 4. The snail: nine stones like a hill, two of them under it. The back is 26 long: tail, up the shell, over the roof, down the neck, horns.
ground(152, 196, 0, 14); ground(196, 199.6, 1.8, 15.8); ground(199.6, 203.2, 3.6, 17.6); ground(203.2, 209, 5.3, 19.3);
const BACK = [6, 6.6, 7.7, 8.7, 9.3, 8.6, 7.4, 6.5, 7.3], at = (n: number): [number, number] => [159 + n * 2.9, BACK[n]];
([[156, 1.6], [159.4, 3.3], [162.8, 1.6], [162.8, 5], [166.2, 6.6], [169.6, 5], [169.6, 1.6], [173, 3.3], [176.4, 1.6]] as const).forEach(([c, top], n) => stone(2, c, top, at(n), 2.9));
// 5. The cliff.
ground(209, 238, CLIFF, 21); ground(238, 240, 22, 36);

const r = (kind: Spawn['kind'], x: number, y: number, sharp?: true): Spawn => ({ kind, x, y, range: 0, roams: true, ...(sharp && { sharp }) });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const stones: LevelData = {
  id: 'stones', name: 'The Forgetful Stones', line: 'No sky to be in. So they came down, and forgot.', world: 2, dashFromStart: true, pool: 8,
  start: { x: 0, y: 0 }, floor: -8, solids, heaps: [{ stay: 0 }, { stay: 12, dx: 24, secs: 7 }, { stay: 12.4, dx: 24, secs: 7 }],
  blooms: pts([[8, 0], [56, LEDGE], [111, MID], [147, MID], [216, CLIFF]]), posts: pts([[39.5, LEDGE], [104, MID], [149.6, MID]]),
  motes: [
    ...line(11, 17, 0.9, 4), ...pts([[22.8, 2.2], [26.2, 4.1], [29.6, 6], [33, 7.8]]), ...line(42, 46, LEDGE + 0.9, 3), ...arc(69.4, 76, LEDGE + 1.2, 1, 4),
    // Along the boat's course, over its deck, and one that only the crow's nest reaches.
    ...line(88.5, 108.5, DECK + 1.1, 9), ...pts([[103.6, DECK + 4.6], [105.8, DECK + 4.6]]),
    ...arc(114.6, 131, MID + 2, 2.2, 8), ...arc(135.4, 140.9, MID + 1.4, 1.4, 4),
    // The snail's sky.
    ...pts([[159, 7.4], [161.9, 8], [164.8, 9.1], [167.7, 10.2], [170.6, 10.8], [173.5, 10.1], [176.4, 8.9], [179.3, 8]]),
    ...Array.from({ length: 22 }, (_, i) => ({ x: 183 + i * 1.16, y: 9 + 1.7 * Math.sin(i * 0.62) })),
    ...line(219, 226, CLIFF + 0.9, 4),
  ],
  // At the boat's bow when it has arrived; under the snail; on its chimney when it has arrived.
  relics: pts([[112.8, DECK + 3.4], [187, 5.3], [194.6, 12.1]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 230, y: CLIFF }, /** in front of five in a row */ tumbles: [{ x: 113.6, y: MID }],
  spawns: [r('peep', 50, LEDGE), r('peep', 52.4, LEDGE), /* paces outside the pool, so that its point is up */ { kind: 'squint', x: 66, y: LEDGE, range: 0.8, sharp: true }, r('squint', 95, MID), r('squint', 98.4, MID),
    r('squint', 117.6, MID), r('squint', 121, MID), r('squint', 124.4, MID), r('peep', 127.3, MID), r('peep', 129.7, MID), { kind: 'drifter', x: 143.7, y: MID + 6, range: 2 },
    r('squint', 187, 0, true), r('peep', 190, 0), r('squint', 193, 0, true),
    // Sunbeams, the first one half in the flower's night; and a stone that has remembered something else.
    { kind: 'ray', x: 16, y: 0, range: 2 }, { kind: 'ray', x: 109, y: MID, range: 1.2 }, { kind: 'hopper', x: 45, y: LEDGE, range: 2 }],
  signs: [
    { x: 3, y: 0, text: 'Every stone here has been something.' },
    { x: 18.6, y: 0, text: 'Touch them all. They are trying to remember.' },
    { x: 54, y: LEDGE, text: 'That one holds its point up. Dash.' },
    { x: 143.7, y: MID, text: 'This one was always a stone. It likes it.' },
    { x: 153.6, y: 0, text: 'Nine of them. It must have been something slow, and large.' },
  ],
};
