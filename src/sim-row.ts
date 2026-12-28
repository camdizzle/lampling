/** The Lamplighter's Line: every world hangs there as a lantern. He jumps into one, and it takes him in. The room is in levels/house-row.ts. */
import { WORLDS, level } from './level';
import { HANGS, ROWS } from './levels/house-row';
import { HERO, ease } from './sim-base';
import type { HouseRule } from './sim-house-kit';

/** `near`: how close his middle has to come to the middle of a lantern. `takes`: seconds until it has him. */
export const ROW = { near: 1.2, takes: 1 };
export interface RowState { /** the world (from 0) whose lantern has him, or -1 */ into: number; /** seconds since */ t: number; /** where he touched it */ x: number; y: number; gone: boolean }
/** The lanterns that hang there: those worlds of this row that are in the game. */
export const lanterns = (turn = level.turn ?? 0) => ROWS[turn].map((world, i) => ({ world, ...HANGS[i] })).filter(l => l.world < WORLDS.length);
export const LINE: HouseRule<RowState> = {
  start: () => ({ into: -1, t: 0, x: 0, y: 0, gone: false }), copy: p => ({ ...p }),
  step(s, _h, p, dt, emit) {
    if (p.into < 0) {
      const l = s.grounded ? undefined : lanterns().find(l => Math.hypot(s.x - l.x, s.y + HERO.h / 2 - l.y) < ROW.near); if (!l) return;
      p.into = l.world; p.x = s.x; p.y = s.y; emit('lantern', l.x, l.y, undefined, l.world);
    }
    p.t += dt; const l = lanterns().find(l => l.world === p.into)!, k = ease(p.t / 0.6); Object.assign(s, { x: p.x + (l.x - p.x) * k, y: p.y + (l.y - 0.62 - p.y) * k, vx: 0, vy: 0, dashT: 0, grounded: false, ride: -1, coyote: 0, buffer: 0, jumping: false });
    if (p.t >= ROW.takes && !p.gone) { p.gone = true; emit('warp', l.x, l.y, undefined, l.world); }
  },
};
