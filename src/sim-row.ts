/** The Lamplighter's Line: every world hangs there as a lantern. He jumps into one, and it takes him in. The room is in levels/house-row.ts. */
import { level } from './level';
import { ROW_AT } from './levels/house-row';
import { HERO, ease } from './sim-base';
import type { HouseRule } from './sim-house-kit';

/** `near`: how close his middle has to come to the middle of a lantern. `takes`: seconds until it has him. */
export const ROW = { near: 1.2, takes: 1 };
export interface RowState { /** the world (from 0) whose lantern has him, or -1 */ into: number; /** seconds since */ t: number; /** where he touched it */ x: number; y: number; gone: boolean }
/** Which lanterns he can get at: the one upstairs only with a second hook. */
export const hangs = (turn = level.turn ?? 0) => ROW_AT.filter(l => turn > 0 || !l.high);
export const LINE: HouseRule<RowState> = {
  start: () => ({ into: -1, t: 0, x: 0, y: 0, gone: false }), copy: p => ({ ...p }),
  step(s, h, p, dt, emit) {
    // There is nothing to be done in here first: the door lets him out at once.
    if (!h.gift) h.gift = 1e-3;
    if (p.into < 0) {
      const l = s.grounded ? undefined : hangs().find(l => Math.hypot(s.x - l.x, s.y + HERO.h / 2 - l.y) < ROW.near); if (!l) return;
      p.into = l.world; p.x = s.x; p.y = s.y; emit('lantern', l.x, l.y, undefined, l.world);
    }
    p.t += dt; const l = ROW_AT.find(l => l.world === p.into)!, k = ease(p.t / 0.6); Object.assign(s, { x: p.x + (l.x - p.x) * k, y: p.y + (l.y - 0.62 - p.y) * k, vx: 0, vy: 0, dashT: 0, grounded: false, ride: -1, coyote: 0, buffer: 0, jumping: false });
    if (p.t >= ROW.takes && !p.gone) { p.gone = true; emit('warp', l.x, l.y, undefined, l.world); }
  },
};
