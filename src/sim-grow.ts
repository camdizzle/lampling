/** What has grown too big (`grow`). While its flower (`lamp`) is awake it remembers its right size and sinks by `my`; when the flower closes it shoots up again, and lifts whoever stands on it. With `phase` 1 it is the other way round: small in the dark, and tall in the light. */
import { level } from './level';
import { every, type Rule } from './sim-base';

declare module './sim-base' { interface NoonState { grow?: { small: boolean[] } } }
export const GROWS = { sink: 7, rise: 3.6 };
export const GROW: Rule = {
  start(n) { n.grow = { small: n.x.map(() => false) }; for (const i of every('grow')) if (level.solids[i].phase) { n.y[i] = n.py[i] = -level.solids[i].my!; n.grow.small[i] = true; } },
  step(s, i, dt, emit) {
    const n = s.noon!, g = n.grow!, o = level.solids[i], small = s.glow[o.lamp!] > 0 !== !!o.phase, to = small ? -o.my! : 0;
    if (small !== g.small[i]) { g.small[i] = small; if (Math.abs(o.x - s.x) < 24) emit(small ? 'shrink' : 'sprout', o.x + o.w / 2, o.y + o.h + n.y[i], i); }
    n.y[i] = to < n.y[i] ? Math.max(to, n.y[i] - GROWS.sink * dt) : Math.min(to, n.y[i] + GROWS.rise * dt);
  },
};
