import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground, leaf } = kit();
/** How high a sheep's back is when it walks, and when it gallops. */
const TALL = 1.3, LOW = 1.1, W = 2.8, WALK = 3.4, RUN = 5;
/** A row of sheep walking from x0 to x1 with their feet at `feet`, `gap` apart. The way must hold a whole number of them. */
const row = (x0: number, x1: number, feet: number, o: { lamp?: number; fences?: (i: number) => [number, number][] } = {}, gap = 6) => {
  const L = x1 - x0, n = Math.round(L / gap); for (let i = 0; i < n; i++) solids.push({ kind: 'flock', x: x0 - W / 2, y: feet, w: W, h: TALL, mx: L, period: L / WALK, phase: 1 - (i + 0.5) / n, fences: o.fences?.(i), lamp: o.lamp });
};
/** The flock that runs home: bands of five with a hole between them. */
const BAND = 4 * 3.2 + W + 2.2;
const gallop = (x0: number, bands: number, lamp: number) => { const L = bands * BAND; for (let b = 0; b < bands; b++) for (let k = 0; k < 5; k++) solids.push({ kind: 'flock', x: x0 - W / 2, y: 0, w: W, h: LOW, mx: L, period: L / RUN, phase: (b * BAND + k * 3.2 + 1.5) / L, lamp }); };
const D = -1.5;
ground(-24, -22, 9, 18); ground(-22, 15, 0, 9);
// 1. The stones round the bed on the meadow and in the dip behind it are one row. Touch the flower and it sets off, over the bed, down and up again.
ground(15, 41, D, 7.5); row(-1, 47, D, { lamp: 0, fences: () => [[7, 2.2], [29, 2.2]] }); ground(41, 56, 0, 9);
// 2. The gorge. In the middle an islet with a bed, and a flower that has grown through it, at both banks a landing stage beside the row.
row(53, 95, D, { fences: () => [[74, 2.3]] }); ground(70.8, 77.2, D, 38); ground(73.1, 74.9, 0.1, 1.6); leaf(56, 58, 0); leaf(89.4, 92, 0); ground(92, 105, 0, 9);
// 3. Odd or even: two beds to jump over or to creep under, on grass.
/** Beds on high legs, with a mattress from just over the backs of the even ones. */ const BEDS = [114, 126]; ground(105, 135, D, 7.5); row(102, 138, D, { fences: i => (i % 2 ? BEDS.map(x => [x, 2.5] as [number, number]) : []) }); for (const x of BEDS) solids.push({ kind: 'ground', x: x - 0.8, y: D + TALL + 0.05, w: 1.6, h: 0.7 });
// 4. The run home.
ground(135, 256, 0, 9); gallop(153, 5, 4); ground(256, 258, 9, 18);
const r = (kind: Spawn['kind'], x: number, y = 0): Spawn => ({ kind, x, y, range: 0, roams: true }), /** To and fro in one place, so that it can be seen from the back of a sheep. */ pace = (kind: Spawn['kind'], x: number, range: number, y = 0): Spawn => ({ kind, x, y, range }), fly = (x: number, y: number, range: number): Spawn => ({ kind: 'drifter', x, y, range });
/** A paper fish. It comes up once for every two sheep, `phase` says when. */
const fish = (x: number, phase: number): Spawn => ({ kind: 'leaper', x, y: -6.5, range: 0.8, over: 7.4, every: 12 / WALK, phase, beat: true });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const sheep: LevelData = {
  id: 'sheep', name: 'Four Million Sheep', line: 'Everybody has been counting. Here they all are.', world: 2, dashFromStart: true, pool: 9,
  start: { x: -12, y: 0 }, floor: -5, solids,
  blooms: pts([[-3, 0], [54, 0], [74, 0.1], [120, D], [151.6, 0]]), posts: pts([[44.5, 0], [95.5, 0], [149, 0]]),
  motes: [
    ...line(2.5, 11.5, 2.1, 4), ...line(18, 25, 0.7, 3), ...arc(26.4, 31.6, 1, 2.2, 3), ...line(34, 39, 0.7, 3), ...line(60, 69, 0.7, 4), ...line(79, 88, 0.7, 4),
    ...line(107.5, 111.5, 0.7, 2), ...arc(111.6, 116.4, 1.4, 2.2, 3), ...line(118.4, 121.6, 0.7, 2), ...arc(123.6, 128.4, 1.4, 2.2, 3), ...line(131, 134, 0.7, 2),
    ...line(158, 198, 1.95, 9), ...line(210, 238, 1.95, 7),
  ], relics: pts([[25.2, 5.4], [74, 6], [204, 5.4]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 250, y: 0 }, /** in front of three in a row */ tumbles: [{ x: 138, y: 0 }],
  spawns: [pace('peep', 50, 1.3), fly(85, 4.9, 1.4), pace('peep', 100, 1.3), fly(120, 4.8, 1.2), pace('squint', 142, 0.7), pace('peep', 144.4, 0.6), pace('squint', 146.8, 0.7), r('squint', 182), r('squint', 220),
    // Paper fish: the gorge has no water, so they leap for the light, always between two sheep.
    fish(64.5, 0.83), fish(82.5, 0.85)],
  signs: [
    { x: -9, y: 0, text: 'Nobody can sleep, so everybody counts. Touch the flower.' },
    { x: 11, y: 0, text: 'Sit down. They know the way.' },
    { x: 54.5, y: 0, text: 'Mind the wool. It is deeper than it looks.' },
    { x: 100, y: 0, text: 'The odd ones jump. The even ones creep.' },
    { x: 136, y: 0, text: 'A lamp that fell asleep on the way. Give it your light: dash.' },
    { x: 150, y: 0, text: 'They are going home. Get on.' },
    { x: 246, y: 0, text: 'And one more.' },
  ],
};
