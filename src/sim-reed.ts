/** What grows in the mouths of World 7's pipes. (x, y) is the middle of the rim. World 5's and 6's creatures work here too.
 *   reed     a red reed with a mouth of its own. It comes `over` high out of its pipe once in `every` seconds, and stays inside while he is right beside it. Nobody lands on it; a dash puts it out.
 *   spitter  the same, and it spits a ball of ink after him.
 * `down`: out of a pipe that hangs. `phase`: where in its time it begins. */
import { level, type Spawn } from './level';
import { HERO, clamp, ease, type Emit } from './sim-base';
import { apart } from './sim-airy';
import type { Enemy, State } from './sim';

export const REED = { every: 4.2, over: 1.75, hide: 0.42, rise: 0.09, near: 1.35, wide: 0.42, shot: 5.2, life: 3.4, r: 0.3 };
export const isReed = (p: Spawn) => p.kind === 'reed' || p.kind === 'spitter';
/** How far it is out, 0 to 1. */
export function reedOut(p: Spawn, clock: number) { const T = p.every ?? REED.every, k = clock / T - Math.floor(clock / T), { hide, rise } = REED; return k < hide ? 0 : ease(Math.min((k - hide) / rise, (1 - k) / rise)); }
export const reedClock = (e: Enemy, p: Spawn) => e.clock ?? (p.phase ?? 0) * (p.every ?? REED.every);
export function stepReed(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  if (Math.abs(sp.x - s.x) > 30) return false;
  if (e.shot) { const [x, y, vx, vy, q] = e.shot, n = [x + vx * dt, y + vy * dt, vx, vy, q + dt]; e.shot = q > REED.life ? undefined : n; if (e.shot && !s.won && apart(s, n[0], n[1]) < REED.r) { e.shot = undefined; emit('ink-pop', n[0], n[1]); if (s.dashT <= 0) return true; } }
  if (!e.alive || s.won) return false; const T = sp.every ?? REED.every, was = reedClock(e, sp), k0 = was / T - Math.floor(was / T), far = Math.abs(s.x - sp.x), dir = sp.down ? -1 : 1;
  // It is shy: nobody comes out under his feet.
  let clock = was + dt; const k = clock / T - Math.floor(clock / T); if (k0 < REED.hide && k >= REED.hide && far < REED.near && Math.abs(s.y - sp.y) < 4) clock = was; e.clock = clock;
  const now = clock / T - Math.floor(clock / T); if (k0 < REED.hide && now >= REED.hide && far < 16) emit('reed-up', sp.x, sp.y);
  const out = reedOut(sp, clock), h = (sp.over ?? REED.over) * out; e.x = sp.x; e.y = sp.y + dir * h; e.vx = s.x < sp.x ? -1 : 1;
  if (sp.kind === 'spitter' && k0 < 0.68 && now >= 0.68 && far < 15 && far > 1.6 && !e.shot) { const y = e.y - dir * 0.35, dx = s.x - sp.x, dy = s.y + 0.5 - y, d = Math.hypot(dx, dy); e.shot = [sp.x + Math.sign(dx) * 0.4, y, dx / d * REED.shot, clamp(dy / d, -0.75, 0.75) * REED.shot, 0]; emit('ink', sp.x, y); }
  if (h < 0.3) return false; const lo = Math.min(sp.y, e.y), hi = Math.max(sp.y, e.y); if (far > REED.wide + HERO.w / 2 - 0.08 || s.y > hi - 0.1 || s.y + HERO.h < lo + 0.05) return false;
  if (s.dashT > 0) { e.alive = false; s.canDash = true; emit('stomp', sp.x, e.y); return false; } return true;
}
/** He is back at a post: nobody waits for him with a full mouth. */
export function calmReed(e: Enemy, p: Spawn) { if (isReed(p)) { e.shot = undefined; e.clock = undefined; } }
/** For the test player: what is going on near him. */
export const reedKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; return !isReed(sp) || Math.abs(sp.x - s.x) > 13 ? '' : `${Math.round((reedClock(e, sp) % (sp.every ?? REED.every)) * 4)}${e.alive ? '' : 'x'}${e.shot ? Math.round(e.shot[0]) + '.' + Math.round(e.shot[1]) : ''}`; }).join('|');
