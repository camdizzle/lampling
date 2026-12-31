/** Places where the picture goes on by itself (`LevelData.sweep`): the wind takes the whole line along, and he has to keep up. Between its ends the picture is `wide` units wide and its left edge travels from `x0` at `speed`; its floor lies at the height that `up` gives for that edge. The left edge pushes him, the right one holds him; with `loose` he may run on ahead, and the picture goes with him.
 * It waits at the post he was set down at until he goes. */
import { level } from './level';
import { clamp, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { sweep?: { /** the left edge */ x: number; on: boolean; /** it has come to its end */ done: boolean } } }
export const SWEEP = { wide: 20, start: 7, gentle: 0.72, squeeze: 0.7, /** loose: how far behind him it begins again */ far: 12 };
/** The height of the picture's floor when its left edge is at x. */
export function sweepFloor(x: number) { const u = level.sweep?.up; if (!u) return 0; let i = 1; while (i < u.length - 1 && u[i][0] < x) i++; const [a, b] = [u[i - 1], u[i]]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1); }
/** What the camera shows just now, or null where he is free: left edge, width, floor. */
export const sweepView = (s: State): { x: number; wide: number; y: number } | null => { const q = s.noon?.sweep, w = level.sweep; return q && w && !q.done && s.x > w.x0 - 1 ? { x: w.loose ? Math.max(q.x, s.x - SWEEP.wide * 0.55) : q.x, wide: SWEEP.wide, y: sweepFloor(w.loose ? Math.max(q.x, s.x - SWEEP.wide * 0.55) : q.x) } : null; };
export const SWEEPS: Rule = {
  start(n) { n.sweep = { x: level.sweep!.x0, on: false, done: false }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.sweep!, w = level.sweep!; if (q.done || s.x < w.x0 - 1) return;
    /** a pipe has taken him past the end before the picture got there */ if (s.x > w.x1 + 2) { q.x = w.x1 - SWEEP.wide; q.done = true; emit('sweep-end', w.x1, sweepFloor(q.x)); return; }
    if (!q.on) { if (s.x > q.x + (w.loose ? SWEEP.far + 2 : SWEEP.start)) { q.on = true; emit('sweep', q.x, sweepFloor(q.x)); } else if (q.x > w.x0) s.x = Math.max(q.x + 0.5, s.x); return; }
    let v = w.speed; for (const [x, k] of w.slow ?? []) if (q.x > x) v = k; q.x += v * (s.gentle ? SWEEP.gentle : 1) * dt; if (q.x >= w.x1 - SWEEP.wide) { q.x = w.x1 - SWEEP.wide; q.done = true; emit('sweep-end', w.x1, sweepFloor(q.x)); return; }
    s.x = clamp(s.x, q.x + 0.5, w.loose ? 1e9 : q.x + SWEEP.wide - 0.5);
  },
  touch(s) { const q = s.noon!.sweep!; return q.on && !q.done && s.x < q.x - SWEEP.squeeze ? { from: s.x - 1, post: s.post } : null; },
  back(s) { const q = s.noon!.sweep!, w = level.sweep!; q.on = false; q.done = s.x > w.x1 - 6; q.x = clamp(s.x - (w.loose ? SWEEP.far : 5), w.x0, w.x1 - SWEEP.wide); },
  key: s => { const q = s.noon!.sweep!; return q.on ? `${Math.round(q.x * 3)}` : ''; },
};
