import { arc, kit, line } from './kit';
import { ARENA, ARENA_SIGNS, arena } from './folds-arena';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** Doors are this high: nobody who jumps from the floor knocks his head. */
const DOOR = 4.6;
/** A folded night over x, `drop` above the floor it falls to. Its roll is a step 1 high. Returns its number, for its door. */
const night = (x: number, floor: number, drop: number, stays?: true) => solids.push({ kind: 'bolt', x: x - 1.2, y: floor + drop, w: 2.4, h: 1, my: drop, ...(stays && { stays }) }) - 1;
/** A white wall with an opening in it, up out of sight. */
const wall = (x: number, floor = 0, top = 15) => { ground(x - 0.3, x + 0.3, top, top - floor - DOOR); };
/** The same with a door in it, which night number `bolt` lifts. */
const door = (x: number, bolt: number, floor = 0) => { wall(x, floor); solids.push({ kind: 'hatch', x: x - 0.2, y: floor, w: 0.4, h: DOOR, bolt }); };
/** From a night to its door. */
const PACE = 5.5;

/** Which night hangs over which place, in the order of the level: the drawing and the ears both ask here. */
export const HANGS = ['lanterns', 'fireflies', 'snow', 'harbour', 'falling', 'city', 'moon', 'fireworks', 'train', 'harbour', 'storm', 'aurora', 'milky', 'snow', 'lanterns', 'falling', 'moon', 'fireflies'] as const;

ground(-16, 147, 0, 9); ground(-5, -4, 15, 15);
// 1. The hall. The first night stops on its rack at 1.3, above his head: it cannot hurt, and he cannot pass before he has seen what it does.
door(9 + PACE, night(9, 1.3, 5.2));
// 2. One alone, all the way down. Then one with its door, and somebody behind it.
night(21, 0, 7); door(31.5 + PACE, night(31.5, 0, 5));
// 3. Three close together and lower, with somebody under the second.
for (const x of [47, 50.5, 54]) night(x, 0, 4);
// 4. One to ride, up to a shelf.
wall(57.6); night(62.5, 0, 6.5); leaf(64.9, 69.4, 7.5);
// 5. The long row: five nights, five doors, one breath.
wall(80.5); for (let i = 0; i < 5; i++) door(86 + 8 * i + PACE, night(86 + 8 * i, 0, 5));
// 6. The ironing room, and the shaft up to the second floor. Under that floor lies the mending room, a step up from the shaft: whoever falls upstairs lands there.
wall(141, 0, 24); night(144.4, 0, 8); ground(147, 184, 3.9, 12.9); ground(146, 172, 9, 1.2); ground(146.6, 147.2, 24, 24 - 9 - DOOR);
// 7. Upstairs nothing is put back. Two nights to climb out over the linen presses by.
night(150.6, 9, 5, true); ground(153.5, 162, 12.5, 3.5); night(159.1, 12.5, 5, true); ground(162, 164.4, 16, 7);
// 8. The stair nobody folds back, each step at most 1.2 from the footing before it. Two rungs beside it lead whoever fell straight up again.
for (const x of [174.4, 178, 181.6]) night(x, 8.4, 5.6, true); leaf(171.9, 173.3, 5.9); leaf(171.9, 173.3, 7.7);
// 9. The long shelf, and her door.
ground(184, ARENA.door, 9, 9); solids.push(...arena());

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const walker = (kind: Spawn['kind'], x: number, y: number, range: number): Spawn => ({ kind, x, y, range });
export const folds: LevelData = {
  id: 'folds', name: 'The House of Folded Nights', line: 'Washed, ironed, folded, and never once used.', world: 2, dashFromStart: true, pool: 8,
  start: { x: 1, y: 0 }, floor: -8, solids, rush: { x0: 86, x1: 125, behind: 8, speed: 6.5, slower: 1, least: 3, post: 0 },
  blooms: pts([[26, 0], [76, 0], [130.5, 0], [168, 9], [197, 9]]), posts: pts([[70.5, 0], [138.6, 0], [200, 9]]),
  motes: [
    ...line(11.4, 13, 0.9, 2), ...pts([[21, 0.9]]), ...arc(23, 29, 1.2, 1.8, 3), ...arc(38.2, 45.6, 1.6, 1.8, 5), ...line(48.7, 52.3, 1, 2),
    ...pts([[62.5, 3.4], [62.5, 5], [62.5, 6.6], [62.5, 8.6]]), ...line(88.8, 120.8, 1, 5), ...line(97, 113, 1.9, 3),
    ...arc(132.6, 137.4, 1.2, 1.6, 4), ...pts([[144.4, 3], [144.4, 4.8], [144.4, 6.6]]), ...line(165, 151, 4.9, 5),
    ...pts([[150.6, 11.4], [152.6, 13.8]]), ...pts([[159.1, 14.9], [161.2, 17.2], [165.4, 16.4], [166.2, 13.6]]), ...pts([[174.4, 10.6], [178, 11], [181.6, 10.6]]), ...line(186.6, 194.6, 10, 5),
  ],
  relics: pts([[67.4, 8.7], [120.9, 3.9], [142.6, 12.6]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  boss: { who: 'folderol', x0: ARENA.x0, x1: ARENA.x1, y: ARENA.y, lamps: [] }, goal: { x: ARENA.sill, y: ARENA.y },
  spawns: [
    walker('peep', 40.4, 0, 0.7), walker('peep', 42.6, 0, 0.7), walker('peep', 44.8, 0, 0.7), walker('squint', 50.5, 0, 0.7),
    walker('drifter', 131, 5.4, 1.6), walker('drifter', 136, 6, 1.4), walker('squint', 157, 12.5, 0.6), walker('squint', 159.4, 12.5, 0.7),
    // Two nights that got out of their folds, two dummies from the fitting room, and the big press over the way out.
    { kind: 'shy', x: 74.5, y: 4.4, range: 6 }, { kind: 'shy', x: 192, y: 13.4, range: 5 }, { kind: 'roly', x: 66.6, y: 0, range: 1.6 }, { kind: 'roly', x: 158, y: 3.9, range: 2 }, { kind: 'press', x: 134, y: 5.4, over: 5.4, range: 1 },
    walker('squint', 190, 9, 0.7), walker('peep', 192, 9, 0.5), walker('squint', 194, 9, 0.7), walker('peep', 196, 9, 0.5),
  ],
  signs: [
    { x: 5, y: 0, text: 'Night down, door up.' }, { x: 17.4, y: 0, text: 'Do not stop under the linen.' }, { x: 60, y: 0, text: 'What comes down goes up again. So could you.' },
    { x: 72.4, y: 0, text: 'One got loose. Look at it, and it is not there.' }, { x: 83, y: 0, text: 'This row was never very steady. Run.' }, { x: 148.2, y: 9, text: 'Upstairs, nothing is put back.' }, { x: 170, y: 9, text: 'Call one down. Then step on it.' },
    ...ARENA_SIGNS,
  ],
};
