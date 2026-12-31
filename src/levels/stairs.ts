/** The Sea on the Stairs, stop 9 of World 3. Out on foot, home by sea: the bell hangs over the landing he starts on, too high, and the one flower that brings the sea stands at the far end. docs/world3/plan.md 7.11.
 * There is only one tide flower, so the sea comes once and nobody can send it away. What he meets on the way home (`crown`, treetops) is asleep until then: before the flower nothing up there can be stood on. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Solid, Spawn, Wind } from '../level';

const { solids, leaf } = kit();
/** The sea at the start and at the end; the landing; the jetty with the bell; the terraces, each `STEP` higher than the one before it. */
export const H = { asleep: -0.3, sea: 9.7, landing: 5.5, jetty: 11, step: 1.2, /** a treetop one can get on to from the water, and one that nobody can */ low: 10.9, tall: 12.8, /** the one with the lantern */ nest: 10.5, pane: 0.35 };
const { landing: L, jetty: J, low, tall } = H, TIDE = 0;
const block = (x0: number, x1: number, y0: number, y1: number, more: Partial<Solid> = {}) => solids.push({ kind: 'ground', x: x0, y: y0, w: x1 - x0, h: y1 - y0, ...more }) - 1;
/** How deep everything goes. */
const DEEP = -14;

// The wall at the left, the landing, and its steps down to the lowest terrace.
block(-12, -7, DEEP, 26); block(-7, 8, DEEP, L); block(8, 10, DEEP, 3.6); block(10, 12, DEEP, 1.8);
/** The jetty: planks one can come up through from the water, and the stone the bell stands on. */
export const JETTY = [block(2.4, 4.6, J - 0.5, J), leaf(-1, 2.4, J) - 1, leaf(4.6, 11.5, J) - 1];
// The terraces. Under the first of them runs a culvert (`PIPE`), with a well at each end; its floor and its ceiling are what is left of the hill.
/** From the first well to the last: the pipe, the cistern, the lower pipe. x0, x1, floor, ceiling. */
export const PIPE = { well: [53, 56], last: [14, 16.5], high: [40, 56, -1.3, 1.5], room: [28, 40, -4.2, 0.9], under: [14, 28, -4.2, -1.4] } as const;
const { well: W, last: E, high: A, room: B, under: C } = PIPE;
block(12, E[0], DEEP, 0); block(E[1], 21, C[3], 0); block(21, 28, C[3], 1.2); block(28, 40, B[3], 2.4); block(40, 47, A[3], 3.6); block(47, W[0], A[3], 4.8);
block(E[0], B[1], DEEP, B[2]); block(B[1], W[1], DEEP, A[2]);
block(W[1], 78, DEEP, 4.8); block(78, 88, DEEP, 8.4); block(88, 116, DEEP, 9.6); block(97.8, 102.2, 9.6, 9.8); block(98.9, 101.1, 9.8, 10); block(107, 116, 9.6, 26);
/** The lids of the two wells: the sea lifts them off. */
const lid = (w: readonly [number, number], top: number) => solids.push({ kind: 'float', x: w[0], y: top - 0.4, w: w[1] - w[0], h: 0.4, my: 99 }) - 1;
export const LIDS = [lid(W, 4.8), lid(E, 0)];
// Two flights of stairs that cross in the middle, on a slab where the second post stands.
/** x0, x1, top. */
export const FLIGHTS: [number, number, number][] = [[57.5, 62, 8.4], [58.5, 62, 6], [70, 73.5, 6], [70, 78, 8.4]];
FLIGHTS.forEach(([a, b, y]) => leaf(a, b, y)); export const SLAB = block(62, 70, 6.7, 7.2);
/** Treetops, from the flower to the bell. They are shut until the sea wakes them, and open one after the other towards home; the one with the lantern has no time to lose. x0, x1, underside, top. */
export const CROWNS: [number, number, number, number][] = [[83.5, 86.5, 9.9, low], [77, 80.5, 9.9, tall], [71, 74, 9.9, low], [63.5, 67, 9, tall], [57.5, 60.5, 9.9, low], [48.5, 52, 8.2, tall], [41.5, 46, 7.8, H.nest], [34, 37.5, 7.8, tall], [27.5, 30.5, 9.4, low], [20.5, 24, 8, tall]];
export const CROWN0 = solids.length;
CROWNS.forEach(([a, b, y0, y1], i) => block(a, b, y0, y1, { wake: TIDE, ...(y1 === H.nest ? {} : { after: 0.9 + i * 0.28 }) }));

const at = (x: number, y: number): Pt => ({ x, y }), pane = (x0: number, x1: number, y: number) => ({ x: x0, y, w: x1 - x0, h: H.pane });
/** The seas that lay down on the way. */
const waters = [pane(17, 20.6, 0), pane(21.5, 27.6, 1.2), pane(28.5, 39.6, 2.4), pane(40.4, 46.6, 3.6), pane(56.6, 77.5, 4.8), pane(78.5, 87.6, 8.4)];
const winds: Wind[] = [], stream = (x0: number, x1: number, y0: number, y1: number, vx: number, vy: number) => winds.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, sea: true, ...(vx ? { vx } : {}), ...(vy ? { vy } : {}) });
// Down the well, along the pipe (it lies still where the post is), through the cistern, along the lower pipe, and up like a cork.
stream(W[0], W[1], A[2] + 1.4, 8.6, 0, -7); stream(48, W[1], A[2], A[3], -4.5, 0); stream(A[0], 45.2, A[2], A[3], -4.5, 0); stream(B[0], B[1], B[2], B[2] + 2.4, -3.6, 0); stream(E[0] + 1.2, C[1], C[2], C[3], -4.5, 0); stream(E[0], E[1], C[2], H.sea + 0.6, 0, 13);

const one = (kind: Spawn['kind'], x: number, y: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y, range, ...more });
/** Somebody who goes about on his own terrace, and has gone home once the sea is awake. With `drops` he comes down the stairs too, but never to where a post stands. */
const comes = (kind: 'cup' | 'bolster', x: number, y: number, roams: true | 'drops' = 'drops') => one(kind, x, y, 2, { roams, wake: TIDE }), P = H.pane;

/** The first two spoons, and one on the way home: longer under water between two leaps, so that whoever sees the ring late still gets past. */
const SLOW = 4.8;

export const stairs: LevelData = {
  ...none3(), id: 'stairs', name: 'The Sea on the Stairs', line: 'It got this far and lay down.',
  start: at(1, L), solids, waters, winds, calm: true, tide: { start: H.asleep }, goal: at(3.5, J),
  // Home by sea; the bell in the first picture; the man of straw with his hat on.
  frames: [{ x0: -12, x1: 107, y0: -5.2, y1: 16.6, high: 13.2, from: TIDE }, { x0: -12, x1: 13, y0: 2.4, y1: 15.4 }, { x0: 33, x1: 45.5, y0: 0.2, y1: 12.2 }],
  // The one that brings the sea, then those that bring a morning.
  blooms: [{ x: 100, y: 10, tide: true }, at(6, L), at(25, 1.2), at(39, 2.4), at(51.4, 4.8), at(67.6, 7.2), at(80, 8.4), at(43, A[2])],
  posts: [at(36, 2.4), at(63.8, 7.2), at(94, 9.6), { x: 46.6, y: A[2], keeps: TIDE }, { x: 43.4, y: H.nest, keeps: TIDE }],
  relics: [at(66, 5.7), at(29.2, -0.1), at(39, 11.4)],
  motes: [
    ...line(-3, 0, 6.7, 2), ...arc(8.6, 12.4, 6, 0.8, 3), ...line(17.6, 20, 1.4, 2), ...arc(21.6, 24, 3.4, 0.8, 2), ...arc(26.6, 29.4, 4.6, 0.8, 3), ...line(31.4, 34, 3.6, 2), ...line(41.4, 45.4, 4.8, 3), ...arc(46, 48.6, 6.6, 0.6, 2),
    ...arc(52.4, 56.6, 7, 0.8, 3), ...line(58.6, 61, 9.6, 2), ...line(71.4, 76.4, 9.6, 3), ...line(72, 76, 6.9, 2), ...arc(86.4, 89.6, 11.4, 0.6, 3),
    ...line(78, 79.6, 14, 2), ...line(64.4, 66, 14, 2), ...line(49.4, 51.2, 14, 2), ...line(35, 36.6, 14, 2), ...line(21.4, 23.2, 14, 2), ...arc(17.6, 19.6, 13.4, 0.3, 2),
    ...[8, 6, 3].map(y => at(54.5, y)), ...line(49, 52, 0, 2), ...line(30, 35, -3, 3), ...line(18, 25, -2.8, 4), ...[-1, 2, 5, 8].map(y => at(15.2, y)),
  ],
  spawns: [
    one('spoon', 18.8, P, 0.9, { phase: 0, every: SLOW }), one('spoon', 24.4, 1.2 + P, 0.9, { phase: 0.3, every: SLOW }), one('spoon', 33.4, 2.4 + P, 0.9, { phase: 0.55, every: SLOW }), one('cup', 31.2, 2.4, 1.2, { wake: TIDE }),
    comes('bolster', 45.6, 3.6, true), one('alarm', 50, 4.8, 1.8, { wake: TIDE }),
    // The first keeps to the far end of the flight: whoever comes up through it lands beside him, not under him.
    one('cup', 58.9, 8.4, 0.7, { wake: TIDE }), one('cup', 74, 8.4, 1.8, { wake: TIDE }), comes('cup', 74.6, 4.8), comes('bolster', 77, 8.4, true), /* a cuckoo clock that throws out its alarms */ one('alarm', 87, 11, 7.6, { every: 6, way: -1, wake: TIDE }), one('brolly', 84, 10.6, 0.9, { wake: TIDE }),
    one('spoon', 69, H.sea, 1.2, { phase: 0.2 }), one('spoon', 32.2, H.sea, 1.1, { phase: 0.6, every: SLOW }), one('sleeve', 33, B[3], 4, { down: true }),
  ],
  signs: [{ x: 2.6, y: L, text: 'You will want the sea for that one.' }, { x: 29.4, y: 2.4, text: 'It got this far and lay down.' }, { x: 41.4, y: 3.6, text: 'Land on an alarm and it rings. Then run.' }, { x: 96.6, y: 9.6, text: 'Go on. Ask it up.' }],
};
