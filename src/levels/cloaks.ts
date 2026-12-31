/** The Cloakroom at the Bottom: down a stair under the sea, and there hang all the coats that were ever left. Their sleeves reach after his light, tremble when they can reach no further, and want to be held (sim-cuff.ts). docs/world3/plan.md 7.10.
 * A child's sleeve in good light shows it first, and its door opens. The next door belongs to a grown-up's, which cannot get at him while he walks. After that there is always a way past them, out of their reach, but for those who hold a door.
 * In the tall hall he may send the sea away and walk through under coats that are only coats. At its end the door opens to the sea alone, and the flower that calls it back stands before it. */
import { kit, line, arc } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** Where the coats' floor lies, how high the sea is, the ceiling of the ordinary halls, and how thick a wall is. */
export const FLOOR = -9.5, SEA = 2, CEIL = -0.5, WALL = 0.8, ROOF = 13;
/** Solid from x0 to x1 between two heights. */
const block = (x0: number, x1: number, y0: number, y1: number) => { ground(x0, x1, y1, y1 - y0); };
/** A wall from below the floor to the roof, with one opening in it: foot and head. */
const wall = (x: number, foot: number, head: number) => { if (foot > FLOOR) block(x, x + WALL, FLOOR, foot); block(x, x + WALL, head, ROOF); };
/** A door that a hand holds shut: sleeve number `held` in `spawns`. */
const held = (x: number, foot: number, high: number, by: number) => solids.push({ kind: 'hatch', x, y: foot, w: WALL, h: high, held: by }) - 1;

// One floor under everything, and a wall at each end.
export const END = 222;
block(-9, -6, FLOOR - 4, ROOF); block(12, END, FLOOR - 4, FLOOR); block(END, END + 3, FLOOR - 4, ROOF);

// The counter, with a bell and a card, and beside it the stair down.
export const COUNTER = 3, WELL = { x0: 12, x1: 24 };
block(-6, 12, FLOOR - 4, COUNTER); leaf(13.4, 17, 0.5); leaf(18.6, 22.6, -2); leaf(13, 17, -4.5); leaf(18.6, 22.6, -7);

// The children's pegs. A child's sleeve, a small light, a door.
export const LOBBY = { x0: 24, x1: 41, top: -4 };
block(24, 41, LOBBY.top, ROOF); wall(41, FLOOR, -6.7); export const DOOR1 = held(41, FLOOR, 2.8, 0);

// The first of the grown-ups hangs from the ceiling, and he walks beneath it. Its door is the next.
export const FIRST = { x0: 41.8, x1: 57, top: -3 };
block(41.8, 57, FIRST.top, ROOF); wall(57, FLOOR, -6.7); export const DOOR2 = held(57, FLOOR, 2.8, 1);

// Then one that stands on the floor; the way past it leads over it. The door out is high up.
export const SECOND = { x0: 57.8, x1: 72, top: CEIL };
block(57.8, 72, CEIL, ROOF); wall(72, -4.6, -1.7); leaf(67.6, 70, -7); leaf(69.8, 72, -4.6);

// The tall hall: over the first, under the second. Or walk.
export const HALL = { x0: 72.8, x1: 102, top: 2.6, high: 8 };
leaf(72.8, 76, -4.6); leaf(78.2, 80.4, -7); block(72.8, 91.4, HALL.top, ROOF); block(91.4, 102, HALL.high, ROOF);
leaf(92, 94.6, -7.1); leaf(95.4, 98, -4.7); leaf(92, 94.6, -2.3); leaf(95.2, 97.4, 0.1); block(98.2, 102, 1.7, 2.3);
block(102, 102 + WALL, FLOOR, 2.3); block(102, 102 + WALL, 4.9, ROOF); export const SEADOOR = solids.push({ kind: 'sill', x: 102, y: 2.3, w: WALL, h: 2.6 }) - 1;

// The balcony over all of them, and the shelves for hats above it.
export const BALCONY = { x0: 102.8, x1: 111, y: 2.3 };
block(102.8, 111, FLOOR, 2.3); leaf(103.6, 105.8, 4.8); leaf(107, 110.4, 7.2);

// The great hall: from above, from below, from above.
export const GREAT = { x0: 111, x1: 146, open: 118 };
block(118, 146, CEIL, ROOF); wall(146, FLOOR, -6.4);

// Two on two high shelves, face to face, and between them a flame. The door out is high up again.
export const PAIR = { x0: 146.8, x1: 172, shelf: -6.5 };
block(146.8, 172, CEIL, ROOF); leaf(151.6, 155, PAIR.shelf); leaf(161.4, 164.8, PAIR.shelf); wall(172, -5, -2); leaf(166.6, 169, -7.4); leaf(169, 172, -5);

// The small one, and its door. No flower may stand within 7 of a hand that holds a door: it would be warm, and need nobody.
export const SMALL = { x0: 172.8, x1: 185, y: -5 };
block(172.8, 185, FLOOR, -5); block(172.8, 185, CEIL, ROOF); block(185, 185.8, FLOOR, -5); block(185, 185.8, -2.3, ROOF); export const DOOR3 = held(185, -5, 2.7, 9);

/** Old Buttonby's room: 26 wide, 11 high. His hands go by its lower left corner (sim-buttonby.ts). Behind it the wardrobe with the bell; it opens when he has sat down. */
export const HIS = { x0: 185.8, x1: 211.8, top: 1.5 };
leaf(185.8, 188, -5); block(185.8, 211.8, HIS.top, ROOF); block(211.8, 212.6, -6.6, ROOF); export const DOOR4 = held(211.8, FLOOR, 2.9, 12); block(212.6, END, -3, ROOF);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const sleeve = (x: number, y: number, range: number, down?: true): Spawn => ({ kind: 'sleeve', x, y, range, ...(down ? { down } : {}) });
/** A nightshirt nobody is in: it comes after him while he looks away (`shy` in sim-cold.ts). */
const shirt = (x: number, y: number, range: number): Spawn => ({ kind: 'shy', x, y, range });
/** The two flowers that call the sea, by their numbers in `blooms`. */
export const CALLS = { low: 0, high: 1 };
export const cloaks: LevelData = {
  ...none3(), id: 'cloaks', name: 'The Cloakroom at the Bottom', line: 'They are only cold.', floor: -40,
  start: { x: 1, y: COUNTER }, solids, tide: { start: SEA },
  frames: [{ x0: 11, x1: 25, y0: -10.4, y1: 6, high: 12.4 }, { x0: 72, x1: 103, y0: -10.4, y1: 6.4, high: 13.6 }, { x0: 57, x1: 72, y0: -10.4, y1: 0.8, high: 11.2 }, { x0: 103, x1: 117, y0: -10.4, y1: 8.6, high: 13 }, { x0: 117, x1: 172, y0: -10.4, y1: 0.8, high: 11.2 }, { x0: 185, x1: 213, y0: -10.5, y1: 2.4 }],
  blooms: [{ x: 74.6, y: FLOOR, tide: true, boat: FLOOR - 0.4 }, { x: 100, y: 2.3, tide: true }, ...pts([[6.6, COUNTER], [30, FLOOR], [61, FLOOR], [108.4, 2.3], [134.6, FLOOR], [165.9, FLOOR], [175.4, -5]])],
  posts: [{ x: 43.8, y: FLOOR, keeps: -1 }, { x: 104.6, y: 2.3, keeps: CALLS.high }, { x: 148.4, y: FLOOR }, { x: 173.6, y: -5 }],
  motes: [
    ...line(8.6, 11, 4.2, 3), ...pts([[15.2, 1.6], [20.6, -0.9], [15, -3.4], [20.6, -5.9]]), ...line(32, 35, -7.8, 3), ...pts([[51, -6.6], [51, -5.4]]), ...arc(60, 70, -5.4, 3, 6), ...line(73.8, 75.8, -3.4, 2),
    ...arc(78.4, 87, -2.8, 2.4, 5), ...arc(87.8, 95, -4.6, -2.4, 4), ...pts([[96.8, -3.6], [96.4, 1.2]]), ...pts([[104.7, 6], [108.6, 9.8]]), ...pts([[112.6, 0.4], [114, -2.4], [115.8, -5], [118.4, -7.2], [121.4, -8.2], [124.4, -7.6]]), ...arc(125.6, 135.4, -6.6, 3.6, 5), ...line(138, 142, -8.4, 3),
    ...arc(151, 157, -5.2, 3, 3), ...line(166.4, 170.6, -3.4, 3), ...line(180, 181, -3.4, 1), ...line(213.8, 215.2, -8, 2),
  ],
  relics: pts([[59.4, -2], [109.4, 8.4], [158.2, -5]]),
  goal: { x: 217, y: FLOOR }, boss: { who: 'buttonby', x0: HIS.x0, x1: HIS.x1, y: FLOOR, lamps: [] }, hands: { x: HIS.x0 + 1, y: FLOOR },
  spawns: [
    sleeve(38.6, FLOOR, 2), sleeve(51, FIRST.top, 5.5, true), sleeve(65, FLOOR, 5), sleeve(82.6, FLOOR, 6), shirt(88, -3, 9),
    sleeve(121.4, CEIL, 5.5, true), shirt(130.4, -5, 9), sleeve(139, CEIL, 5.5, true), sleeve(153.4, PAIR.shelf, 4.5), sleeve(182.6, -5, 2), sleeve(163, PAIR.shelf, 4.5),
    { kind: 'brolly', x: 70.4, y: -8, range: 0.9 },
    // Nobody ever sees this one. It is the hand with which Old Buttonby opens his wardrobe: sim-buttonby.ts shakes it for him.
    sleeve(216, -90, 2), { kind: 'brolly', x: 144.2, y: -3.4, range: 1.4 },
  ],
  signs: [
    { x: 2.4, y: COUNTER, text: 'Back soon.' }, { x: 33.6, y: FLOOR, text: 'Somebody is holding out a hand.' }, { x: 45.6, y: FLOOR, text: 'They reach as far as they can. Then they tremble. Then it is your turn.' },
    { x: 60, y: FLOOR, text: 'They are only cold.' }, { x: 74.4, y: -4.6, text: 'Without the sea they are only coats. The nightshirt is shy. Look at it.' }, { x: 178.6, y: -5, text: 'Somebody is humming in there.' }, { x: 214, y: FLOOR, text: 'He had eight hands, and nobody had ever held one.' },
  ],
};
