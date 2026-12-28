/** The Cup (`cup`): a tea towel stretched over the foot of a huge upturned cup, tight as a drum. Each bounce goes higher, and the higher he goes, the further he sees. From the seventh he does not fall at once: a paper lantern, for a moment, floats. docs/world3/plan.md 5 P.
 * Events: `china` (`n` which landing, 1 to 7), `view` (he is at the top of the seventh). */
import { give, type HouseRule } from './sim-house-kit';

export interface CupState { /** bounces so far */ n: number; /** the highest he has been */ best: number; /** seconds since he saw the other cup, 0 before */ seen: number; /** the towel has thrown him and he is still in the air */ up: boolean; /** where on the towel he last landed, seconds since, and how hard, for the eye */ at: number; since: number; hard: number }
/** `x0` to `x1`: the towel; outside of it lies the china rim, where he comes to rest. `high`: how high each bounce goes. `ease`: how much of his weight is left while the towel's throw carries him. `soft`: a slower landing throws nobody. `float`: how fast he sinks from the seventh, for `long` seconds, and then `after`. `gift`: so long after the view. */
export const CUPS = { most: 7, x0: 2, x1: 12, high: [2.2, 3.5, 5.1, 7.1, 9.6, 12.6, 16], weight: 17, soft: 4, float: 0.9, long: 3.4, after: 7, gift: 3 };
export const CUP: HouseRule<CupState> = {
  start: () => ({ n: 0, best: 0, seen: 0, up: false, at: 7, since: 99, hard: 0 }), copy: q => ({ ...q }),
  step(s, h, q, dt, emit, inp, fell) {
    const C = CUPS; q.best = Math.max(q.best, s.y); q.since += dt; if (q.seen) { q.seen += dt; if (q.seen > C.gift) give(h, emit); }
    if (s.grounded) {
      const on = s.x > C.x0 && s.x < C.x1; q.up = false; if (on && fell > C.soft) {
        q.n = Math.min(C.most, q.n + 1); Object.assign(q, { up: true, at: s.x, since: 0, hard: Math.min(1, 0.45 + fell / 34) }); Object.assign(s, { vy: Math.sqrt(2 * C.weight * C.high[q.n - 1]), grounded: false, ride: -1, jumping: false, canDash: true, coyote: 0 }); emit('china', s.x, 0, undefined, q.n);
      } return;
    }
    if (!q.up || s.dashT > 0) return;
    // The game has just taken its full weight off his speed; most of it is given back here.
    const g = 37.5 * (s.vy < 0 ? 1.4 : 1) * (Math.abs(s.vy) < 2 && inp.jump ? 0.55 : 1); s.vy += (g - C.weight) * dt;
    if (q.n < C.most) return; if (s.vy <= 0 && !q.seen && s.y > C.high[C.most - 1] * 0.7) { q.seen = 1e-3; emit('view', s.x, s.y); }
    if (q.seen && s.vy < 0) s.vy = Math.max(s.vy, q.seen < C.long ? -C.float : -C.after);
  },
};
