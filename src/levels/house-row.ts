/** The hidden room: the loft where the lamplighter keeps the worlds, each in its lantern on a line. No board has a stop for it; he hangs himself up there by a hook (`hooks` in save.ts), and the lantern he jumps into uses that hook up. The rule is in sim-row.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

/** Which worlds hang on the line together, counted from 0. Which row he finds depends on the world he hangs himself up in: there is no way back, and no way to the end at once. */
export const ROWS: readonly (readonly number[])[] = [[1, 2, 3], [4, 5, 6], [7]];
export const rowFrom = (world: number) => (world < 1 ? 0 : world < 6 ? 1 : 2);
/** Where the lanterns of a row hang: the middle of each. */
export const HANGS: readonly { x: number; y: number }[] = [{ x: 5.6, y: 4 }, { x: 10.2, y: 4 }, { x: 14.8, y: 4 }];
export const ROW_W = 18;
export const row = (turn: number): LevelData => ({
  ...none(), id: 'row', house: 'row', turn, name: 'The Lamplighter\u2019s Line', line: 'Every world hangs here when nobody is using it.', start: { x: 2, y: 0 }, solids: room(ROW_W).solids, view: { x0: -0.4, x1: ROW_W + 0.4, y0: -0.9, y1: 9.6 },
  signs: [{ x: 2, y: 0, text: 'Jump into a lantern to go there. Your hook holds once.' }],
});
