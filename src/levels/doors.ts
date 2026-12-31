/** The House with Too Many Front Doors: three halls with front doors in their walls, one above the other, and between them the rooms where somebody is home. The light under a door says what lies behind it (`lightOf`), and a door opens when the sea is on its step (sim-tide.ts).
 * Behind a door with rose light is the outside: he plops into the sea, sees the house from there, and comes back in through the cellar, up a trapdoor into the same hall. docs/world3/plan.md 7.4. */
import { arc, kit, line } from './kit';
import { doorsArena } from './doors-arena';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** Every wall is so thick, every front door so high, and the house goes up out of sight. */
export const WALL = 0.8, DOOR = 2.6, ROOF = 30, CELLAR = -6;
/** Solid from x0 to x1 between two heights. */
const block = (x0: number, x1: number, y0: number, y1: number) => { ground(x0, x1, y1, y1 - y0); };
/** A front door in the wall whose left side is at x. */
const sill = (x: number, y: number, o: { dry?: true; mark?: number; leads?: 'on' | 'sea' | 'cupboard' }) => solids.push({ kind: 'sill', x, y, w: WALL, h: DOOR, ...o }) - 1;
/** A wall from `low` up out of sight, with openings in it: [foot, head]. */
const wall = (x: number, low: number, holes: [number, number][]) => { let y = low; for (const [a, b] of holes) { if (a > y) block(x, x + WALL, y, a); y = b; } block(x, x + WALL, y, ROOF); };
const at = (y: number): [number, number] => [y, y + DOOR];
/** A trapdoor in the floor of a hall: from below he comes up through it, from above it is floor. */
const trap = (x0: number, x1: number) => leaf(x0, x1, 0);

// The landing stage, the porch, and the small door that everybody else uses: it is always open, however the sea lies.
block(-13, -12, -8, ROOF); block(-12, -7, -8, -6); block(-7, 14, -8, 0);
wall(14, 0, [at(0)]); export const PORCH = sill(14, 0, { mark: 99 });

// Hall 1, two doors. The one on the street is ajar, and tells of the sea. The one upstairs tells of honey.
export const HALL1 = { x0: 14.8, x1: 36, trap: 21 };
block(14, HALL1.trap, -1.2, 0); trap(HALL1.trap, HALL1.trap + 3); block(HALL1.trap + 3, 38.4, -1.2, 0);
leaf(24.6, 28.2, 2.5); leaf(28.6, 32.4, 5); block(32.4, 36, 4.4, 5);
wall(36, 0, [at(0), at(5)]); export const STREET1 = sill(36, 0, { dry: true, leads: 'sea' }), UP1 = sill(36, 5, {});
// Under it the cellar, and beyond the street door the outside.
block(14, 45, CELLAR - 2, CELLAR); block(17, 18, CELLAR, -1.2); block(43.6, 72, CELLAR, 4); block(36.8, 72, 4, 5);
// The corridor upstairs, and the hat room, with a chute in its ceiling.
block(36.8, 57.2, 9.6, ROOF); block(57.2, 61, 8.5, 9); block(64, 72, 8.5, 9);

// Hall 2, four doors. The arch he comes in by, and over it a door on to the roof.
export const HALL2 = { x0: 72, x1: 96, trap: 85.6 };
wall(71.2, 5, [[5, 8.5], at(10)]); block(69.4, 71.2, 9, 10); export const ROOF2 = sill(71.2, 10, { leads: 'sea' });
block(71.2, HALL2.trap, -1.2, 0); trap(HALL2.trap, HALL2.trap + 3); block(HALL2.trap + 3, 100.4, -1.2, 0);
block(72, 75.6, 4.4, 5); block(72, 75.6, 9.4, 10); leaf(77, 80, 2.5); leaf(77.2, 80.2, 7.5);
leaf(80.8, 88, 5); leaf(87.4, 90.6, 7.5); block(92.4, 96, 4.4, 5); block(92, 96, 9.4, 10);
wall(96, 0, [at(0), at(5), at(10)]);
export const CUPBOARD2 = sill(96, 0, { dry: true, leads: 'cupboard' }), JETTY2 = sill(96, 5, { leads: 'sea' }), UP2 = sill(96, 10, {});
// The cupboard, over it a jetty, and the outside again.
block(96.8, 99.8, 3.2, 4.4); block(96.8, 100.4, 4.4, 5); block(99.8, 100.4, 0, 4.4);
block(72, 108, CELLAR - 2, CELLAR); block(75, 76, CELLAR, -1.2); block(106, 107.6, CELLAR, 8.8); block(96.8, 107.6, 8.8, 10);
// Upstairs: a passage, a dining room that is under the sea, and the room with the window.
block(107.6, 130, CELLAR, 6.6); block(107.6, 109, 6.6, 8.3); block(116.4, 130, 6.6, 10); solids.push({ kind: 'float', x: 110.6, y: 6.6, w: 3.4, h: 0.5, my: 9 });
block(96.8, 129.2, 14.6, ROOF); wall(129.2, 10, [[10, 13.6]]);

// Hall 3: one house front with one door in two leaves, upstairs and on the street. Behind both lies the same room.
export const HALL3 = { x0: 130, x1: 151 };
block(130, 200, -3, 0); block(130, 134.6, 9.4, 10); block(138.5, 142.5, 0, 0.5); export const RAFT = solids.push({ kind: 'float', x: 138, y: 0, w: 5, h: 0.5, my: 99 }) - 1;
leaf(143.8, 146.2, 2.5); block(146.4, 151, 4.4, 5); export const SHADE = { x: 142.2, y: 12.5 }; leaf(SHADE.x - 1.3, SHADE.x + 1.3, SHADE.y);
wall(151, 0, [at(0), at(5)]); export const STREET3 = sill(151, 0, { dry: true }), UP3 = sill(151, 5, {});
leaf(151.8, 156.4, 5); leaf(157.6, 160.4, 2.5); block(151.8, 165, 9.6, ROOF); wall(165, 0, [at(0)]); export const ON3 = sill(165, 0, { dry: true });
// The workshop, and the corridor to the best door of all.
export const END = 212; block(165.8, END, 10, ROOF); block(200, END, 4.8, 10); block(200, END, -3, 0);
block(175, 178.6, 0, 1.3); leaf(180.2, 184, 2.9); block(191.4, 195, 0, 1.4);
/** Mr. Wend's room begins at x 212 (levels/doors-arena.ts). Until it is built there is a floor and the bell. */
const ARENA: ReturnType<typeof doorsArena> & Partial<Pick<LevelData, 'goal' | 'signs' | 'motes' | 'boss'> & { frame: NonNullable<LevelData['frames']>[number] }> = doorsArena(214);
solids.push(...ARENA.solids); if (!ARENA.solids.length) { block(END, 240, -3, 0); block(236, 237, 0, ROOF); }

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const walker = (kind: Spawn['kind'], x: number, y: number, range: number): Spawn => ({ kind, x, y, range });
/** The flowers that call the sea, by their numbers in `blooms`, and where each lets it lie. */
export const CALLS = { hall1: 0, low2: 1, high2: 2, step3: 3, floor3: 4, raft3: 5 };
export const doors: LevelData = {
  ...none3(), id: 'doors', name: 'The House with Too Many Front Doors', line: 'The light under a door tells the truth.',
  start: { x: 1, y: 0 }, solids, tide: { start: -0.3 },
  frames: [{ x0: 13, x1: 44, y0: -8, y1: 13, high: 14 }, { x0: 70, x1: 107, y0: -8, y1: 13, high: 14 }, { x0: 129, x1: 165, y0: -1, y1: 14.6, high: 14 }, ...(ARENA.frame ? [ARENA.frame] : [])],
  blooms: [
    { x: 34.3, y: 5, tide: true }, { x: 93.4, y: 0, tide: true }, { x: 93.6, y: 10, tide: true }, { x: 148.8, y: 5, tide: true }, { x: 161.6, y: 0, tide: true }, { x: 139.4, y: 0.5, tide: true, boat: 9.7, rides: RAFT },
    ...pts([[7, 0], [30, CELLAR], [51, 5], [67, 5], [103, 10], [124, 10], [187, 0], [203, 0]]),
  ],
  posts: [{ x: 60, y: 5, keeps: CALLS.hall1 }, { x: 118.4, y: 10, keeps: CALLS.high2 }, { x: 168, y: 0, keeps: CALLS.floor3 }, { x: 210, y: 0 }],
  motes: [
    ...line(9.4, 11.8, 1, 3), ...pts([[26.4, 3.6], [30.4, 6.2]]), ...arc(39.4, 42.4, -1.6, -1.6, 3), ...line(35, 26, -3.6, 4), ...pts([[22.5, -2.4]]),
    ...arc(43.4, 48.4, 6.3, 1.4, 4), ...line(54.6, 57.4, 6, 2), ...pts([[62.5, 6.4], [62.5, 7.8]]), ...pts([[66.4, 10.4], [64.6, 10.4]]),
    ...pts([[78.4, 6.4]]), ...line(82, 87, 6.1, 3), ...pts([[89, 8.7], [78.7, 8.7]]), ...pts([[102.4, 3], [102.6, 0], [101.6, -3]]), ...line(97, 90, -3.6, 3),
    ...line(98.6, 101, 11, 2), ...pts([[112.3, 8.6], [112.3, 11.6]]), ...line(127, 128.4, 11, 2),
    ...arc(135.6, 138.6, 11, 1.2, 3), ...pts([[144.8, 8], [146.4, 6.4]]), ...line(153, 155.6, 6, 2), ...pts([[159, 3.8]]),
    ...pts([[171.4, 1.2], [176.8, 2.6]]), ...line(181, 183.4, 4, 3), ...arc(189, 196.6, 1.8, 1.3, 4), ...line(208, 209, 1, 2), ...(ARENA.motes ?? []),
  ],
  relics: pts([[42.9, -3.3], [98.4, 1.2], [SHADE.x, SHADE.y + 1]]),
  boss: ARENA.boss ?? { who: 'wend', x0: 214, x1: 233, y: 0, lamps: [] }, wend: ARENA.wend, goal: ARENA.goal ?? { x: 232, y: 0 },
  spawns: [
    // The third stays off the end of the landing over the trapdoor: whoever comes up there after a wrong door cannot see it.
    walker('bolster', 46, 5, 2), walker('roly', 54, 5, 1.6), walker('bolster', 83.6, 5, 1.2), walker('roly', 91, 0, 1.6),
    // Not so high that they come up through the landings over them.
    { kind: 'spoon', x: 78.4, y: 4.7, range: 0.7, over: 1.9, phase: 0.1 }, { kind: 'spoon', x: 90.2, y: 4.7, range: 0.7, over: 1.9, phase: 0.6 },
    walker('cup', 133.6, 0, 2), walker('cup', 147.4, 0, 1.8), { kind: 'brolly', x: 136.6, y: 6.4, range: 1.4 }, walker('roly', 154.4, 0, 1.4), walker('roly', 206, 0, 1.6),
  ],
  signs: [
    { x: 4, y: 0, text: 'Every house here has two front doors. This one got carried away.' }, { x: 17.6, y: 0, text: 'Light like honey: somebody is home.' }, { x: 31.4, y: 0, text: 'Light like the sea: guess.' },
    { x: 49.6, y: 5, text: 'The valet falls to pieces. Then he pulls himself together.' }, { x: 30, y: 5, text: 'A front door opens when the sea is on its step.' }, { x: 105.4, y: 10, text: 'Dinner is laid. Do come in, it is only wet.' }, { x: 132, y: 10, text: 'Somebody is home. Under the sea, just now.' },
    { x: 172, y: 0, text: 'Doors that are still looking for a house.' }, { x: 201.6, y: 0, text: 'He has checked this one. Twice.' }, ...(ARENA.signs ?? []),
  ],
};
