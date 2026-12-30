/** World 4's little wooden men. (x, y) is where one stands; he waddles `range` to each side. There is lead in his foot: whoever lands on him or dashes into him knocks him over, and as long as he lies he harms nobody, but he always comes up again. Only light that is thrown, or a tumblelamp that is alight, puts one out for good (sim-kit.ts). */
import { level, type Spawn } from './level';
import { HERO, type Emit } from './sim-base';
import type { Enemy, State } from './sim';

export const ROLY = { speed: 1.9, lies: 3.4, rocks: 0.9, wide: 0.72, tall: 0.95 };
export const isRoly = (p: Spawn) => p.kind === 'roly';
/** How far over he is, 0 upright to 1, and how much he rocks because he is about to come up. */
export function rolyLean(e: Enemy): [over: number, rocks: number] { const d = e.down ?? 0, K = ROLY; if (!d) return [0, 0]; const up = Math.max(0, (d - K.lies) / 0.25); return [Math.max(0, Math.min(1, d / 0.18) - up), Math.max(0, Math.min(1, (d - K.lies + K.rocks) / K.rocks))]; }
export function stepRoly(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  if (!e.alive || s.won || Math.abs(sp.x - s.x) > 28) return false; const K = ROLY;
  if (e.down) { e.down += dt; if (e.down > K.lies + 0.25) { e.down = 0; e.vx = s.x < e.x ? -1 : 1; emit('roly-up', e.x, e.y); } return false; }
  e.x += e.vx * K.speed * dt; if (e.x < sp.x - sp.range) e.vx = 1; else if (e.x > sp.x + sp.range) e.vx = -1;
  const dy = s.y - e.y; if (Math.abs(s.x - e.x) > K.wide || dy > K.tall || dy < -HERO.h) return false; const landed = s.dashT <= 0 && s.vy < 0 && dy > 0.3;
  if (landed || s.dashT > 0) { e.down = dt; s.canDash = true; if (landed) { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = s.grounded = false; s.dashCool = 0; s.chain++; } emit('roly-down', e.x, e.y); return false; }
  return !s.chain || s.vy <= 0 || dy < 0.3;
}
/** For the test player. */
export const rolyKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; return !isRoly(sp) || Math.abs(sp.x - s.x) > 14 ? '' : e.alive ? `${Math.round(e.x * 2)}${e.down ? 'd' + Math.round(e.down * 3) : ''}` : 'x'; }).join('|');
