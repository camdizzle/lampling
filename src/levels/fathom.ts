/** Nana Fathom. A whole harbour is being pulled along, one quay tied behind the other: whoever goes with the rope is carried (sim-tow.ts). Between the rows old piers stand still, with the flowers and the posts. Then the crane, up over the harbour wall, the church and the last houses, and her foot. The back of her shell is levels/fathom-shell.ts. docs/world3/plan.md 7.12.
 * The sea lies still at -1.2 and hurts nobody: every pier can be climbed out of it, and under the quays he can swim through. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import { fathomShell } from './fathom-shell';
import type { LevelData, Pt, Spawn, Wind } from '../level';

const { solids, leaf } = kit(), at = (x: number, y: number): Pt => ({ x, y });
const block = (x0: number, x1: number, y0: number, y1: number) => solids.push({ kind: 'ground', x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
const BED = -6.6, SEA = -1.2; let group = 0;
/** One piece of the train: where it begins, and its floors, each from where to where (from its left end) and how high. The lowest is the quay itself. */
export interface Quay { x: number; end: number; /** number of its first floor in `solids`, for its lamps */ i: number; top: number }
const quay = (x: number, floors: [x0: number, x1: number, top: number][], pull?: number): Quay => { const g = ++group, i = solids.length; for (const [a, b, top] of floors) solids.push({ kind: 'tow', x: x + a, y: top - 0.3, w: b - a, h: 0.3, group: g, ...(pull === undefined ? {} : { mx: pull }) }); return { x, end: x + Math.max(...floors.map(f => f[1])), i, top: floors[0][2] }; };
/** A lamp on its rope over the floor at `top`, so far from the left end of its quay. On the short pieces they swing less far, so that there is room beside them. */
const lamp = (q: Quay, dx: number, top: number, swing?: number): Spawn => ({ kind: 'swing', x: q.x + dx, y: top + 4.05, range: 0, cord: 3, hangs: q.i, ...(swing ? { swing } : {}) });
/** A spoon in the gap before a quay, where there is water whether that has lurched or not. */
const spoon = (q: Quay, dx: number, phase: number, over = 3.4): Spawn => ({ kind: 'spoon', x: q.x - dx, y: SEA, range: 1.1, over, phase, every: 3.4 });

/** A bottle that shoots its cork to the left, out over the gap before its pier (`gun` in sim-airy.ts). */
const bottle = (x: number): Spawn => ({ kind: 'gun', x, y: 0.75, range: 9, way: -1, every: 3.4 });

// The bed of the sea, and an end to it on both sides.
block(-24, 270, BED - 8, BED); block(-24, -14, BED, 30);
// 1. Her silver road, high and dry. It hums, and it goes on under his feet.
const ROAD = 13; block(-14, ROAD, 2.4, 3); const winds: Wind[] = [{ x: 3.6, y: 2.6, w: ROAD - 3.4, h: 2, vx: 4, ground: true }];
// 2. The first pier, and a row to learn it on: a quay with nothing on it at all, one with a lamp, one on two floors.
const P0 = [ROAD, 23]; block(P0[0], P0[1], BED, 0);
const A1 = quay(P0[1] + 2.4, [[0, 8, 0]]), A2 = quay(A1.end + 4.4, [[0, 9, 0.9]]), A3 = quay(A2.end + 5, [[0, 7.4, 0.4], [3.2, 7.4, 2.7]]);
// 3. The second pier. The net loft, spoons in the gaps, and then a quay with two lamps.
const P1 = [A3.end + 5.4, A3.end + 17]; block(P1[0], P1[1], BED, 0);
const B1 = quay(P1[1] + 2.4, [[0, 9, 0], [2.4, 9, 2.6], [3.4, 8.4, 5.2]]), B2 = quay(B1.end + 5, [[0, 7, 0.4]]), B3 = quay(B2.end + 4.6, [[0, 10, 1.2]]);
// 4. The pier of the crane. The harbour wall is too high for anybody, so the hook takes him: up past the cabin and over it all.
const P2 = [B3.end + 5.4, B3.end + 19.4]; block(P2[0], P2[1], BED, 0); block(P2[1], P2[1] + 1.2, BED, 4.4);
/** The seat on the hook: how far up and across, and how long that takes. */
const LIFT = { up: 14, over: 7, time: 5.2 }; solids.push({ kind: 'tow', x: P2[1] - 2.6, y: -0.25, w: 2.4, h: 0.3, my: LIFT.up, mx: LIFT.over, period: LIFT.time }); const CABIN = [P2[1] - 9.4, P2[1] - 4.6]; leaf(CABIN[0], CABIN[1], 8);
// 5. The church and the last houses, quickly one after the other, and lower and lower. At their feet each has steps out of the sea.
const C1 = quay(P2[1] + 7, [[0, 10.6, 0], [0, 2.6, 2.6], [1.8, 5, 5.2], [0.6, 10.2, 8], [6.6, 9.4, 10.4], [6.6, 9.4, 12.8]]);
const C2 = quay(C1.end + 4, [[0, 5.6, 0], [0, 1.6, 2.4], [0, 5.6, 4.6], [0, 5.6, 6.8]]), C3 = quay(C2.end + 4.6, [[0, 5.6, 0], [0, 1.6, 2.4], [0, 5.6, 5.2]]), C4 = quay(C3.end + 4.6, [[0, 5.6, 0], [0, 5.6, 2.2], [0, 5.6, 4]]), C5 = quay(C4.end + 4.6, [[0, 5.2, 0], [0, 5.2, 2.2]], 2);
// 6. Her foot: soft, silver and enormous. It and all that comes after it is levels/fathom-shell.ts.
const FOOT = C5.end + 5.4, S = FOOT + 10, shell = fathomShell(S);
// Nobody swims in under her: her foot stands on the bed.
block(FOOT, S + 29, BED, -3);

/** Where everything is, for worlds/fathom*.ts, the sounds and the tests. */
export const F = { bed: BED, sea: SEA, road: ROAD, piers: [P0, P1, P2], wall: P2[1], cabin: CABIN, lift: LIFT, rows: [[A1, A2, A3], [B1, B2, B3], [C1, C2, C3, C4, C5]], foot: FOOT, shell: S };

export const fathom: LevelData = {
  ...none3(), id: 'fathom', name: 'Nana Fathom', line: 'She is looking for the sea. It is right behind her.',
  start: at(0, 3), solids: [...solids, ...shell.solids], winds, tide: { start: SEA },
  frames: [{ x0: -14, x1: 14, y0: -2.6, y1: 9 }, { x0: P2[1] - 4, x1: C4.end, y0: -3, y1: 20, high: 12.6 }, shell.frame],
  blooms: [at(8, 3), at(20.4, 0), at(P1[0] + 3.2, 0), at(P1[1] - 2.8, 0), at(P2[0] + 6.8, 0), at(FOOT + 4.4, 0), ...shell.blooms],
  posts: [at(17.4, 0), at(P1[1] - 1.2, 0), at(P2[0] + 8.6, 0), at(FOOT + 6, 0)],
  relics: [at(CABIN[0] + 1.8, 9.2), at(C1.x + 8, 14.6), shell.relic],
  motes: [
    ...line(3.4, 5.8, 4.2, 3), ...arc(ROAD - 0.4, 16, 3.6, 1.2, 3), ...arc(A1.end - 0.4, A2.x + 0.8, 1.4, 2, 4), ...arc(A2.end - 0.4, A3.x + 0.8, 2, 1.8, 4), ...line(A3.x + 4.2, A3.x + 6.2, 3.9, 2), ...arc(A3.end + 0.2, P1[0] + 0.4, 2.6, 1.4, 3),
    ...line(B1.x + 3.8, B1.x + 7.4, 6.4, 3), ...line(B1.x + 4.8, B1.x + 7.8, 3.8, 2), ...line(B2.x + 2, B2.x + 5, 1.6, 3), ...arc(B3.end, P2[0] - 0.2, 2.6, 1.8, 4), at(P2[1] + 1.6, 9), at(P2[1] + 3.6, 13), at(P2[1] + 5.2, 16),
    ...arc(C1.end - 0.4, C2.x + 0.4, 8.6, 1.6, 3), ...arc(C2.end, C3.x + 0.4, 7.4, 1.4, 3), ...arc(C3.end, C4.x + 0.4, 5.8, 1.4, 3), ...arc(C4.end, C5.x + 0.4, 4.4, 1.4, 3), ...arc(C5.end, FOOT - 0.4, 2.8, 1.2, 3), ...line(28, 31, -4.6, 3), ...line(B3.x + 3, B3.x + 6, -4.8, 3), ...shell.motes,
  ],
  goal: shell.goal, shell: shell.shell, boss: shell.boss,
  spawns: [
    bottle(P1[0] + 6.4), bottle(P2[0] + 5.2),
    lamp(A2, 4.8, 0.9), spoon(B2, 1.2, 0), spoon(B3, 1.2, 0.3), lamp(B3, 4, 1.2), lamp(B3, 6.1, 1.2),
    lamp(C2, 3.6, 6.8, 0.55), lamp(C3, 3.6, 5.2, 0.55), spoon(C4, 1.2, 0.4, 7), lamp(C4, 3.6, 4, 0.55), spoon(C5, 0.6, 0.15, 3.4), { ...spoon(C5, 0, 0.1, 4.6), x: FOOT - 1.1 },
  ],
  sweep: { x0: 19, x1: P2[0] + 7, speed: 3, loose: true, up: [[19, -2.7], [120, -2.7]] },
  signs: [
    { x: 2.6, y: 3, text: 'She left in a hurry. The harbour was still tied on.' },
    { x: 21.8, y: 0, text: 'When a rope goes tight, go with it. She is not waiting.' },
    ...shell.signs,
  ],
};
