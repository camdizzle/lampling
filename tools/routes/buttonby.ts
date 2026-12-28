import { level } from '../../src/level';
import { BUTTONBY } from '../../src/sim-buttonby';
import { isChild } from '../../src/sim-cuff';
import type { Way } from './ways';

const toward = (rx: number, ry: number, cx: number, cy: number, still: boolean, x: number, y: number, reach: number) => (still ? Math.hypot(cx - x, cy - y - 0.5) : 8 + Math.abs(Math.hypot(rx - x, ry - y - 0.5) - reach) + Math.max(0, 1.6 - Math.hypot(cx - x, cy - y - 0.5)) * 3);
/** Shake the hand of sleeve `i` in `spawns`: wait at the end of its reach until it trembles. */
export const shake = (i: number): Way => { const p = level.spawns[i]; return { name: `hand ${i}`, x: p.x, y: p.y, steps: 400, done: s => !s.enemies[i].alive, score: s => { const c = s.noon!.cuff!.find(c => c.i === i)!; return isChild(p) ? Math.hypot(c.x - s.x, c.y - s.y - 0.5) : toward(p.x, p.y, c.x, c.y, c.still > 0, s.x, s.y, p.range); } }; };
/** For the route of the level he lives in: `[..., his(1), ..., his(6), seated(), win()]`. */
export const his = (n: number): Way => ({ name: `his hand ${n}`, x: 0, y: 0, beam: 120, steps: 500, done: s => s.noon!.hands!.got >= n, score: s => {
  const m = s.noon!.hands!, a = level.hands!; if (!m.seen) return 60 + Math.hypot(s.x - a.x - 5, s.y - a.y - 4); const free = m.h.filter(h => !h.shaken), h = free.find(h => h.still > 0) ?? m.h[m.one] ?? free[0]; if (!h) return 50; return toward(h.bx, h.by, h.x, h.y, h.still > 0, s.x, s.y, BUTTONBY.reach - 0.6);
} });
/** He has sat down, and the way to the bell is open. */
export const seated = (): Way => ({ name: 'he sits down', x: 0, y: 0, beam: 20, steps: 200, done: s => s.noon!.hands!.done > BUTTONBY.opens, score: s => Math.abs(s.x - level.hands!.x - BUTTONBY.wide + 4) });
