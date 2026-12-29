import { arc, kit, line } from './kit';
import type { Box, LevelData, Pt, Side, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** The same piece, on one side of the mirror only. Both stand on the one floor at y 0. */
const block = (side: Side, x0: number, x1: number, top: number) => { ground(x0, x1, top, top); solids[solids.length - 1].side = side; };
const ledge = (side: Side, x0: number, x1: number, top: number) => { leaf(x0, x1, top); solids[solids.length - 1].side = side; };
const DAY = 0, NIGHT = 1, on = (side: Side, list: Pt[]): Pt[] => list.map(p => ({ ...p, side }));
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
/** Too tall for the highest rise, which is 8. */ const WALL = 9;

// Pools give back the height you fell from, so steps go 2.4, 4.8, 7.2. A pool starts 2 to 4 past the ledge you jump from, and the next ledge 1 or 2 past the pool.
const gates = [
  /* 1 */ { x: -7.5, w: 5 }, { x: 11, w: 5 }, { x: 24, w: 5 }, /* 2 */ { x: 44, w: 5 }, { x: 58, w: 5 }, /* 3 */ { x: 72.5, w: 5 }, { x: 87.5, w: 5 }, { x: 97.8, w: 6.2 },
  /* 4 */ { x: 116.9, w: 6.6 }, { x: 137.5, w: 7 }, /* 5 */ { x: 153, w: 7 }, { x: 167, w: 8.6 }, { x: 181, w: 7 }, { x: 193, w: 6 },
];
// The floor: one ground for both sides, open only at the pools, with a cliff at either end.
[-14, ...gates.map(g => g.x + g.w)].forEach((x, i) => ground(x, gates[i]?.x ?? 210, 0));
ground(-14, -12, 12, 12); ground(208, 210, WALL, WALL);
// 1. Teach: a wall by day, then one by night. To the left, for the curious, the height rule in small.
block(NIGHT, -0.5, 3.5, 2.4); block(DAY, -12, -8.5, 4.8);
block(DAY, 19, 21, WALL); block(NIGHT, 32.5, 34.5, WALL);
// 2. Higher each time: day step, night step, day roof.
block(DAY, 36.8, 40.6, 2.4); block(NIGHT, 50, 53.6, 4.8); block(DAY, 64, 71, 7.2); block(NIGHT, 67, 69, WALL);
// 3. Read the water. A room with no door by day, whose pool is the way out; then over the second pool and through the third. The rung by day and the two ledges by night are the way to the second Old Flame.
ground(71, 80, 7.2, 0.6); solids[solids.length - 1].side = DAY; block(DAY, 83.5, 85.5, 11); block(DAY, 94.5, 96.5, WALL); ledge(NIGHT, 104.7, 107, 2.4); ledge(DAY, 96.5, 97.7, 4.8); ledge(NIGHT, 104.7, 107, 7.2); block(NIGHT, 107, 109, 11);
// 4. Half a house each. One pool, swinging from right to left to right; then a gap too wide to jump, where you go through twice. Rungs lead up out of the well. The night house stands right at the water, so whoever jumps in too low comes back up by day, beside the step.
block(DAY, 125.4, 128.2, 2.4); block(NIGHT, 109, 114, 4.8); ledge(DAY, 124.5, 130.5, 7.2); block(NIGHT, 123.5, 128.5, 7.2); block(NIGHT, 128.5, 130.5, 11);
block(DAY, 130.5, 133.6, 7.2); ledge(DAY, 133.6, 136.2, 2.4); ledge(DAY, 133.6, 135.2, 4.8); block(NIGHT, 144.5, 146.5, WALL); block(DAY, 146.1, 150, 7.2);
// 5. The long one: a stone skipped over the spines. Rungs again, back up to the roof. The bell's own house stops whoever flies too far over the last pool, and the island is one step, so that everybody who stands on it lights its post.
ledge(DAY, 150, 152.8, 2.4); ledge(DAY, 150, 151.8, 4.8);
block(DAY, 162.8, 165, WALL); block(NIGHT, 177.2, 179.2, WALL); block(DAY, 189.8, 191.4, WALL); block(DAY, 200, 208, 2.4); block(NIGHT, 199, 203, 11);

const spines = (side: Side, x0: number, x1: number): Box => ({ x: x0, y: 0, w: x1 - x0, h: 0.6, side });
// Behind the tall house by night hangs a loft that nobody mentions: only a rise from the roof reaches it, back over the way one came. A jump in short, or a dash back at the top, gets there; its floor ends 1.2 before the pool, so the way out is the way in.
export const LOFT = { x0: 130.5, x1: 136.3, y: 7.2, top: 11 };
ledge(NIGHT, LOFT.x0, LOFT.x1, LOFT.y); ground(LOFT.x0, LOFT.x1 - 0.4, LOFT.top, 0.4); solids[solids.length - 1].side = NIGHT;

export const flats: LevelData = {
  id: 'flats', name: 'The Still Flats', line: 'Look down. Somebody left the lights on.', world: 2, dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -7, solids, gates,
  blooms: pts([[6, 0], [-10.4, 4.8], [17.6, 0], [22.4, 0], [38.8, 2.4], [56, 0], [70, 7.2], [79, 0], [86.5, 0], [115, 0], [127, 2.4], [131.8, 7.2], [148.6, 7.2], [202.5, 2.4]]),
  posts: pts([[30.6, 0], [65.6, 7.2], [105.2, 0], [147, 7.2], [176.4, 0], [200.5, 2.4]]),
  motes: [
    // 1
    ...on(DAY, [...line(8.4, 10, 0.8, 2), ...pts([[-5, 1.7], [-8.2, 5.2]]), ...arc(26.2, 28.6, 1.7, 0.4, 3)]), ...on(NIGHT, [...pts([[-0.9, 5.4], [-3.6, 5.4]]), ...arc(13, 15.4, 1.7, 0.4, 3), ...line(18.6, 21.4, 0.8, 2)]),
    // 2
    ...on(DAY, pts([[42, 5.3], [44.1, 6], [46.2, 3.2], [61.9, 2.4], [63.2, 5.6]])), ...on(NIGHT, pts([[49, 3.8], [50.2, 6], [54.8, 7.7], [57, 8.3], [59, 5.4]])),
    // 3
    ...on(DAY, [...line(73.6, 77.6, 8, 2), ...line(81.7, 81.7, 5.2, 1), ...line(81.7, 81.7, 2.6, 1), ...arc(100.2, 102.6, 1.7, 0.4, 3), ...pts([[97.8, 3.4], [99.6, 7.8], [101.4, 8.2]])]), ...on(NIGHT, [...line(82, 82, 0.8, 1), ...arc(88.2, 91.6, 2.9, 0.8, 3), ...pts([[102.6, 5.8]])]),
    // 4
    ...on(DAY, pts([[124.6, 5.4], [122.6, 6], [120.6, 3.4], [123.3, 2.6], [124.8, 5.9], [139.2, 7.4], [141, 3.6], [144.2, 3.2], [144.4, 6.2]])), ...on(NIGHT, pts([[117.6, 4], [115.6, 6], [117, 8.3], [119.4, 7.2], [122.6, 5.8], [143.8, 4.6], [143.8, 7.4]])),
    // the loft: down the light that falls in
    ...on(NIGHT, pts([[135.4, 8.4], [134.8, 8.15], [134.2, 7.9], [131.15, 8.25], [130.95, 8.85]])),
    // 5
    ...on(DAY, pts([[154.6, 7.4], [156.4, 4.6], [171.4, 2.4], [172.6, 5], [174.2, 7.2], [176.4, 7.6], [179.6, 5], [197.6, 3.4], [199, 6.4], [200.8, 7.6]])),
    ...on(NIGHT, pts([[159.4, 2.4], [160.5, 5], [162.2, 7.4], [165.6, 7.8], [167.2, 6.6], [168.8, 4.4], [185, 4.2], [186.6, 7], [188.8, 8.1], [191.7, 6.2]])),
  ],
  relics: [{ x: 46.5, y: 7.9, side: DAY }, { x: 105.9, y: 8.2, side: NIGHT }, { x: 127.3, y: 8.2, side: NIGHT }],
  drums: [], dash: null, goal: { x: 205.2, y: 2.4 },
  thorns: [spines(NIGHT, 161.2, 165.8), spines(DAY, 178.2, 180.3), spines(NIGHT, 190, 191.6)],
  // Sleepwalkers doze a little more than 11 from the post before them, so that nobody who waits there is walked into. Whoever is awake from 105 to 134 lies down when the flower beside its beat opens: one
  // meeting, then quiet to look at the pools.
  spawns: [
    { kind: 'squint', x: 34.4, y: 0, range: 0.9 }, { kind: 'squint', x: 53.4, y: 0, range: 1.6 }, { kind: 'drifter', x: 54, y: 3.4, range: 1.4 }, { kind: 'squint', x: 110.6, y: 0, range: 1.3, wake: 9 }, { kind: 'squint', x: 76.7, y: 7.2, range: 0, roams: true },
    { kind: 'skimmer', x: 75, y: 0, range: 4 }, { kind: 'skimmer', x: 90, y: 0, range: 4 }, { kind: 'skimmer', x: 100.9, y: 0, range: 4 }, { kind: 'peep', x: 116.5, y: 0, range: 0, roams: true, wake: 9 },
    /* the other two of three on the long roof. They notice a runner one after the other and end up 1.5 apart, which is how far they walk during one small bounce */ { kind: 'squint', x: 78.18, y: 7.2, range: 0, roams: true }, { kind: 'squint', x: 79.65, y: 7.2, range: 0, roams: true },
    { kind: 'squint', x: 131, y: 7.2, range: 1, wake: 11 },
  ] as Spawn[],
  signs: [
    { x: 7.6, y: 0, text: 'The dark pools go through.' },
    { x: 35.4, y: 0, text: 'You come up as high as you fell. Jump in from the step.' },
    { x: 81.6, y: 0, text: 'No door by day. The pool is the way out.' },
    { x: 111, y: 0, text: 'Half the stairs are up here. Half are down there.' },
    { x: 127, y: 5, side: 0, text: 'Now jump back into the pool.' },
    { x: 129, y: 7.2, side: DAY, text: 'Too wide to jump. Go through the pool twice.' },
    { x: 147.6, y: 7.2, text: 'Jump into the pool. Dash when you stop rising.' },
    { x: 176.4, y: 0, side: DAY, text: 'Jump in high. Dash when you stop rising.' },
  ],
  waters: [], bubbles: [], winds: [],
};
