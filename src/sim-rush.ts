/** The long row (`level.rush`): the house comes down behind him while he runs. docs/world2-board.md 6.3.
 * It sets off when he passes x0 to the right, `behind` him, and runs to x1, where it lies down for good. Whoever it reaches is wrapped up and set down at the row's post, and next time it is slower.
 * It is no platform, so `i` is -1 and nobody rides it; it is drawn from `n.rush`. The common part of the rules bruises him (not in gentle mode, not while he is safe) and emits `caught` and `respawn`. */
import { level } from './level';
import { HERO, type Rule } from './sim-base';

declare module './sim-base' { interface NoonState { rush?: { /** where its front is, or null while nothing comes */ x: number | null; /** how often it has set off */ times: number; /** it has run its way: the row is quiet from now on */ over: boolean; /** where he was one step ago */ was: number } } }
export const RUSH: Rule = {
  start(n) { n.rush = { x: null, times: 0, over: false, was: level.start.x }; },
  step(s, _i, dt, emit) {
    const r = level.rush!, w = s.noon!.rush!, was = w.was; w.was = s.x; if (w.over || s.won) return;
    if (w.x === null) { if (was < r.x0 && s.x >= r.x0 && s.x < r.x1) { w.x = r.x0 - r.behind; w.times++; emit('rush', w.x, r.x0); } return; }
    // Slower each time it has to come, until really everybody is through. In gentle mode it begins where it would otherwise nearly end.
    w.x += Math.max(r.least * 0.4, (s.gentle ? r.least : r.speed) - r.slower * (w.times - 1)) * dt;
    if (w.x >= r.x1) { w.x = r.x1; w.over = true; }
  },
  touch(s) { const w = s.noon!.rush!; return w.x !== null && !w.over && s.x < w.x + HERO.w / 2 && s.x > level.rush!.x0 - level.rush!.behind - 3 ? { from: w.x, post: level.rush!.post } : null; },
  back(s) { const w = s.noon!.rush!; if (!w.over) w.x = null; w.was = s.x; },
  key: s => { const x = s.noon!.rush!.x; return x === null ? '' : String(Math.round(x)); },
};
