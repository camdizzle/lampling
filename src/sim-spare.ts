/** The House of Spare Stars: seven stars hop out of a matchbox and follow him. Each jump leaves one hanging at its highest point, and the seventh makes a drawing of them that rises into the night. docs/world2-board.md 5 C. */
import { give, type HouseRule } from './sim-house-kit';
import { STARS, type Star } from './sky-names';

/** `wakes`: when the matchbox slides open; jumps before that leave nothing. `above`: how high over his feet a star hangs. `hop`: a jump lower than this is only a stumble. `apart`: how near two stars may hang; one that is left nearer slides aside. The room for them is x0 to x1, y0 to y1.
 * After the seventh: at `line` the line begins to run, at `opens` the box begins to fold open, and at `gift` the drawing hangs in the night. */
export const SPARES = { wakes: 1.3, above: 1.2, hop: 0.3, apart: 1, x0: 0.9, x1: 13.1, y0: 1.2, y1: 7.7, line: 0.7, opens: 2.5, gift: 5 };
export interface SpareState { /** where the stars hang, in the order they were left */ stars: Star[]; /** the highest he has been in this jump; -1 on the ground, or when he only fell; -2 once this jump has left its star */ peak: number; /** the height he jumped from */ from: number; /** seconds since the seventh, 0 before it */ whole: number }

/** Where a star comes to hang that was left at `at`: there, or beside the older ones that are in its way. */
export function besides(at: Star, stars: Star[]): Star {
  let { x, y } = at; const { x0, x1, y0, y1, apart } = SPARES, near = (px: number, py: number) => stars.reduce<Star | null>((a, q) => (Math.hypot(q.x - px, q.y - py) < apart - 1e-6 && (!a || Math.hypot(q.x - px, q.y - py) < Math.hypot(a.x - px, a.y - py)) ? q : a), null);
  x = Math.max(x0, Math.min(x1, x)); y = Math.max(y0, Math.min(y1, y)); if (!near(x, y)) return { x, y };
  // The nearest free place on wider and wider rings, sideways first.
  for (let r = 0.12; r < 8; r += 0.12) for (let k = 0; k < 24; k++) { const a = (Math.ceil(k / 2) * (k % 2 ? 1 : -1) * Math.PI) / 12 + (stars.length % 2 ? 0 : Math.PI), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (px >= x0 && px <= x1 && py >= y0 && py <= y1 && !near(px, py)) return { x: px, y: py }; }
  return { x, y };
}
export const SPARE: HouseRule<SpareState> = {
  start: () => ({ stars: [], peak: -1, from: 0, whole: 0 }), copy: p => ({ ...p, stars: p.stars.map(q => ({ ...q })) }),
  step(s, h, p, dt, emit) {
    if (p.whole) { const was = p.whole; p.whole += dt; if (was < SPARES.line && p.whole >= SPARES.line) emit('drawn', 7, 5); if (p.whole > SPARES.gift) give(h, emit); return; }
    if (s.grounded) { p.peak = -1; p.from = s.y; return; }
    if (h.t < SPARES.wakes || p.peak === -2) return;
    if (s.vy > 0) { p.peak = Math.max(p.peak, s.y); return; }
    if (p.peak < 0) return; const high = p.peak; p.peak = high - p.from > SPARES.hop ? -2 : -1; if (p.peak === -1) return;
    const star = besides({ x: s.x, y: high + SPARES.above }, p.stars); p.stars.push(star); emit('star-left', star.x, star.y, undefined, p.stars.length); if (p.stars.length === STARS) p.whole = 1e-3;
  },
};
