/** The thimble (World 5's third place). A thimbler sits in it; bumped out from below, it leaves the thimble lying, and he hops in. In a thimble pins do not prick (`thorns`), and he may land on anything sharp. A bruise costs him the thimble and nothing else. It stays behind where the level ends. */
import { level } from './level';
import type { Rule } from './sim-base';

declare module './sim-base' { interface NoonState { thimble?: { on: boolean; /** where an empty one lies: x, y, for how long */ lies?: [number, number, number] } } }
export const THIMBLE = { lies: 9 };
export const THIMBLES: Rule = {
  start(n) { n.thimble = { on: false }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.thimble!; if (!q.lies) return; const [x, y, t] = q.lies; q.lies = t > THIMBLE.lies ? undefined : [x, y, t + dt];
    if (t > 0.15 && !q.on && Math.abs(s.x - x) < 0.8 && Math.abs(s.y - y) < 1.3) { q.on = true; q.lies = undefined; emit('thimble-on', x, y); }
  },
  back(s) { const q = s.noon!.thimble!; q.on = false; q.lies = undefined; },
  key: s => { const q = s.noon!.thimble!; return q.on ? 'T' : q.lies ? 'l' : ''; },
};
export const hasThimbles = () => level.spawns.some(p => p.kind === 'thimbler');
