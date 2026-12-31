import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, crumble, ferry } = kit();
/** Feather step: a leaf that is only there while flower `wake` is awake. */
const feather = (wake: number, x0: number, x1: number, top: number, after: number) => { leaf(x0, x1, top); Object.assign(solids[solids.length - 1], { wake, after }); };

// 1. The toe: over solid floor, so letting the night run out costs nothing. Its scales are low enough to walk over.
ground(-14, -12.5, 8, 17); ground(-12.5, 21, 0, 9);
feather(0, 11, 14, 2.6, 0.25); feather(0, 16, 19, 5, 0.5);
ground(21, 58.4, 6, 15); ground(26, 34, 6.2, 0.7); ground(26.8, 33.2, 6.4, 0.9); ground(27.6, 32.4, 6.6, 1.1); ground(28.4, 31.6, 6.8, 1.3);
// 2. The first leg: three storeys between its near side and a wall. A slip lands on the storey below, never outside.
ground(58.4, 60, 22.6, 31.6);
// Up: two feathers, the plain way.
feather(1, 46, 48.6, 8.4, 0.2); feather(1, 49.8, 52.4, 10.4, 0.4); ground(52.9, 58.4, 12, 1.2); leaf(45.6, 52.9, 12);
// There and back: a dry feather that is always there but sinks, then a waking one behind you, then a long leap over the storey.
crumble(49.2, 51.6, 14.2); feather(2, 53, 55.6, 16.2, 0.3); ground(41, 45.2, 18, 1.2); leaf(45.2, 49.6, 18);
// A stair that builds itself: three feathers open one after another, each as you stand on the one before.
feather(3, 45.4, 47.6, 19.8, 0.3); feather(3, 48, 50.2, 21.2, 1.2); feather(3, 50.6, 52.8, 22.6, 2.1); ground(53, 57.4, 24, 1.2);
// Outside the third band, over the floor of the first storey.
feather(3, 35.8, 38.4, 18.8, 0.2); feather(3, 30.8, 33.4, 20.6, 0.45);
// 3. The Step. A feather leads out to a ribbon halfway, which never folds: from there the Step can be boarded nearly all the time, and on its way up it takes along whoever stands there.
ferry(57.8, 24, 4, 16, 4, 9); feather(4, 61.9, 64.2, 24.6, 0.3); leaf(65.6, 68.2, 25.8);
// 4. The tail walk: quills over open sky.
ground(79.2, 86.4, 28, 1.2); feather(5, 90.4, 93, 29.4, 0.4);
ground(97.4, 106, 30, 1.2); feather(6, 107.4, 110.6, 32.2, 0.4);
ground(112.6, 120.2, 34.6, 1.2); leaf(122.6, 125.6, 34.4);
feather(6, 102.4, 104.8, 34.8, 0.6); ground(92, 100.4, 37, 1.2);
ground(131.6, 138, 30.8, 1.2); feather(7, 139.8, 142.6, 32.9, 0.4); crumble(134.8, 137.2, 35.5);
// 5. The bank, and the floor where he lays his head.
ground(145, 172, 34, 8); ground(172, 176, 42, 16);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const legs: LevelData = {
  id: 'legs', name: 'The Long Legs of Noon', line: 'Somebody up here is holding the day open.', world: 2, fade: 9, dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -4, floors: [{ x0: 62, x1: 145, y: 17 }], solids,
  blooms: pts([[6.6, 0], [42.8, 6], [56.4, 12], [43.2, 18], [56, 24], [84, 28], [101, 30], [135, 30.8], [153, 34], [161, 34], [169, 34]]),
  posts: pts([[38.8, 6], [54.2, 24], [80.4, 28], [98.8, 30], [133, 30.8], [147.2, 34]]),
  motes: [
    ...line(2.4, 4.4, 0.8, 2), ...pts([[12.5, 3.6], [15, 5.4], [17.5, 6], [20, 7.4]]), ...arc(27, 33, 7.4, 1, 4),
    ...pts([[47.3, 9.4], [51.1, 11.4], [54.4, 12.9], [50.4, 15.2], [54.3, 17.2], [51.4, 18.9], [44.6, 19.4], [46.5, 20.8], [49.1, 22.2], [51.7, 23.6]]), ...pts([[37.1, 19.8], [34.6, 21.4]]),
    ...line(59.8, 75.8, 25, 5).map((m, i) => ({ x: m.x, y: m.y + i })),
    ...arc(86.8, 90.6, 29.6, 1.5, 3), ...arc(93.4, 97.2, 30.8, 1.3, 3), ...pts([[106.4, 32.4], [109, 33.2], [111.8, 35.6]]), ...line(114.6, 117.4, 35.4, 3),
    ...pts([[119, 36.6], [121.2, 37.4], [124.1, 35.3], [127, 36.8], [129.2, 36.4], [131, 34.6]]), ...pts([[103.6, 35.8], [98.4, 38], [96.2, 38]]),
    ...pts([[138.6, 32.6], [141.2, 34], [143.8, 35.4], [136, 36.3]]),
  ],
  relics: pts([[31.4, 22], [94.2, 38], [134.4, 38.3]]),
  drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 161, y: 34 }, /** the tail swings: whoever is on it goes along */ sweep: { x0: 78.5, x1: 146, speed: 2.4, slow: [[86, 0.9], [98, 2.2]], loose: true, up: [[78.5, 25], [96, 27], [108, 30], [126, 29.5]] }, boss: { who: 'vigil', x0: 150, x1: 172, y: 34, lamps: [], flowers: [8, 9, 10] },
  spawns: [
    { kind: 'squint', x: 30, y: 6.8, range: 1.2 }, { kind: 'peep', x: 35.8, y: 6, range: 1 }, { kind: 'squint', x: 52, y: 6, range: 2, wake: 1 }, { kind: 'peep', x: 47, y: 12, range: 1, wake: 2 },
    { kind: 'drifter', x: 47.4, y: 24.4, range: 1.2 }, { kind: 'drifter', x: 88.4, y: 33.6, range: 1 }, { kind: 'peep', x: 103.8, y: 30, range: 1.2, wake: 6 },
    { kind: 'peep', x: 117.2, y: 34.6, range: 1.2 }, { kind: 'drifter', x: 28.4, y: 22.4, range: 0.8 }, { kind: 'peep', x: 136, y: 30.8, range: 0.8, wake: 7 },
    // Hollow quills that puff out sunflower seeds.
    { kind: 'gun', x: 97.9, y: 31, range: 10, way: -1, every: 3 }, { kind: 'gun', x: 145.3, y: 35, range: 11, way: -1, every: 3.2 },
  ] as Spawn[],
  signs: [
    { x: 9.6, y: 0, text: 'Night wears off up here. Touch the flower to wake it again.' },
    { x: 40.6, y: 6, text: 'Climb. If you slip, you land one floor down.' },
    { x: 55, y: 24, text: 'This step moves on its own. Go and meet it at the ribbon.' },
    { x: 82, y: 28, text: 'The tail swings, and will not wait. Wake the flower and go.' },
    { x: 100, y: 30, text: 'Wake it, and up. The tail is still swinging.' },
    { x: 148.6, y: 34, text: 'Wake all three flowers. When he yawns, sit beside him.' },
  ],
};
