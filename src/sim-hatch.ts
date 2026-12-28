/** White sliding doors (`hatch`): solid on every side while shut, not there while open. A door is opened by a roll (`bolt`, sim-bolt.ts) or by a shadow that is held (`held`, sim-shade.ts). It never closes where he is. */
import { level } from './level';
import { HERO, every, type Rule } from './sim-base';
import { boltOpens } from './sim-bolt';
import { heldFor } from './sim-shade';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { hatch?: { /** per platform */ open: boolean[] } } }
/** How near his middle may be to the middle of a door that is to close. */
export const DOORWAY = 1.1;
const wanted = (s: State, i: number) => { const o = level.solids[i]; return (o.bolt !== undefined && boltOpens(s, o.bolt)) || (o.held !== undefined && heldFor(s, o.held) > 0); };
const inWay = (s: State, i: number) => { const o = level.solids[i]; return Math.abs(s.x - o.x - o.w / 2) < Math.max(DOORWAY, (o.w + HERO.w) / 2 + 0.3) && s.y < o.y + o.h + 0.2 && s.y + HERO.h > o.y - 0.2; };
/** Whether door `i` stands open, for whoever draws it. */
export const hatchOpen = (s: State, i: number) => !!s.noon?.hatch?.open[i];
export const HATCH: Rule = {
  start(n) { n.hatch = { open: n.x.map(() => false) }; },
  step(s, i, _dt, emit) {
    const h = s.noon!.hatch!, o = level.solids[i], want = wanted(s, i) || (h.open[i] && inWay(s, i));
    if (want !== h.open[i]) { h.open[i] = want; emit('door', o.x + o.w / 2, o.y, i, want ? 1 : 0); }
  },
  gone: (s, i) => s.noon!.hatch!.open[i],
  key: s => every('hatch').map(i => +s.noon!.hatch!.open[i]).join(''),
};
