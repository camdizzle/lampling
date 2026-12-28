/** The hidden room: the loft where the lamplighter keeps the worlds, each in its lantern on a line. No board has a stop for it; he hangs himself up there by a hook (`hook` in the save). The rule is in sim-row.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

/** Where each world hangs: the middle of its lantern. `world` counts from 0. `high`: on the second line, over the shelf, for whoever has two hooks. */
export const ROW_AT: { world: number; x: number; y: number; high?: true }[] = [{ world: 0, x: 4.6, y: 4 }, { world: 1, x: 9.2, y: 4 }, { world: 2, x: 13.8, y: 4 }, { world: 3, x: 18.6, y: 8.9, high: true }];
/** The shelf, and the two steps that a second hook lets down to it. */
export const LOFT = { x0: 16.7, x1: 20.6, y: 5.2 }, STEPS: readonly [number, number, number][] = [[18.2, 20, 1.8], [16.3, 18, 3.5]];
export const row = (turn: number): LevelData => {
  const { solids, leaf } = room(20.6); leaf(LOFT.x0, LOFT.x1, LOFT.y); if (turn) for (const s of STEPS) leaf(...s);
  return { ...none(), id: 'row', house: 'row', turn, name: 'The Lamplighter\u2019s Line', line: 'Every world hangs here when nobody is using it.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 21, y0: -0.9, y1: 11.2 },
    signs: [{ x: 2, y: 0, text: turn ? 'Two hooks, two lines. Jump into a lantern to go there. The door leads back.' : 'Jump into a lantern to go there. The door leads back.' }] };
};
