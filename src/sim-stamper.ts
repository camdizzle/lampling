/** The Stamper: a heavy brass postmark stamp on two feet. Landing on it throws the hero up, only a dash knocks it over, and it hurts from the side. It is a danger and a ladder.
 * Without `roams` it walks to and fro like a snuffer, `range` to each side; with it, it dozes and sets off by the sleepwalker rule. */
import type { Spawn } from './level';
import type { Enemy, State } from './sim';

/** `top`: how high its head is, and the hero's feet when it throws him. `throws`: his speed then, about 4.8 units up. `reach` and `side`: how near his middle must be for a landing or a dash, and for a bruise; the landing is the wider one, on purpose.
 * `head`: feet above this land on it, below it bump into it. `pace`: its walk. `lies`: seconds on its side, then `rocks` seconds of rocking before it stands again, so that nobody can use up the ladder. `room`: it waits for as long as he is this near. */
export const STAMPER = { top: 1.2, throws: 18.9, reach: 0.9, side: 0.7, head: 0.55, tall: 1.05, pace: 1.3, lies: 5, rocks: 0.9, room: 1.8 };
/** Standing, lying on its side, or rocking to and fro just before it gets up: 0, 1, or 1 to 2. */
export const toppled = (e: Enemy) => (!e.down ? 0 : 1 + Math.max(0, Math.min(1, (e.down - STAMPER.lies) / STAMPER.rocks)));

/** One step of one Stamper. True if it bruises the hero. `walk` is the sleepwalker rule. */
export function stepStamper(s: State, e: Enemy, sp: Spawn, dt: number, walk: () => void, emit: (type: 'spring' | 'topple' | 'upright', x: number, y: number) => void): boolean {
  const S = STAMPER;
  if (!e.alive) return false;
  if (e.down) {
    // It never gets up into somebody.
    if (e.down < S.lies || Math.abs(s.x - e.x) > S.room || Math.abs(s.y - e.y) > 2.5) e.down += dt;
    if (e.down > S.lies + S.rocks) { e.down = 0; e.vx = s.x < e.x ? -1 : 1; emit('upright', e.x, e.y); }
    return false;
  }
  if (sp.roams) walk();
  else if (Math.abs(sp.x - s.x) < 26) { e.x += e.vx * S.pace * dt; if (e.x < sp.x - sp.range) e.vx = 1; else if (e.x > sp.x + sp.range) e.vx = -1; }
  const dx = Math.abs(s.x - e.x), dy = s.y - e.y;
  if (s.won || dx > S.reach || dy > S.top + 0.06 || dy < -S.tall) return false;
  if (s.dashT > 0) { e.down = dt; e.vx = s.dashDir; s.canDash = true; emit('topple', e.x, e.y); return false; }
  if (dy >= S.head) {
    if (s.vy >= 0) return false;
    Object.assign(s, { y: e.y + S.top, vy: S.throws, grounded: false, ride: -1, coyote: 0, jumping: false, canDash: true, dashCool: 0 }); emit('spring', e.x, e.y); return false;
  }
  return dx < S.side;
}
