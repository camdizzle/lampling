/** World 6, where the winter was kept: what its floors do. It keeps nothing of its own; sim.ts asks it.
 *   ice     `Solid.ice`: he gets going slowly on it, and stops even more slowly.
 *   belt    `Solid.belt`: a floor that travels, so many units a second, to the right if above 0.
 *   frost   a block of ice, solid on every side, slippery on top. A dash melts it for good. What is in it (a `mote` with `ice`, a bed of thorns) then lies free.
 * And when he makes himself small he is LOW high, and slides on under whatever is no lower than that. */
import { isCold, level, type Solid } from './level';
import { HERO } from './sim-base';
import type { State } from './sim';

export const ICE = { accel: 20, friction: 8, gentle: 1.8 };
export const LOW = 0.62;
/** How fast he creeps where he cannot stand up. */
export const CREEP = 0.35;
const slick = (o: Solid) => !!o.ice || o.kind === 'frost';
/** The floor he stands on, if it is one of these. */
const under = (s: State) => (s.grounded && s.foot >= 0 ? level.solids[s.foot] : undefined);
/** How well his feet hold: as `usual`, or badly. */
export function grip(s: State, move: number, usual: number) { const o = under(s); return o && slick(o) ? (move ? ICE.accel : ICE.friction) * (s.gentle ? ICE.gentle : 1) : usual; }
export const beltOf = (s: State) => under(s)?.belt ?? 0;
/** Whether there is something right over his head, so that he has to stay small. */
export function pressedDown(s: State) {
  if (!isCold()) return false; const w = HERO.w / 2; return level.solids.some((o, i) => (o.kind === 'ground' || o.kind === 'frost' && !s.brambles[i]) && s.x + w > o.x && s.x - w < o.x + o.w && o.y < s.y + HERO.h && o.y > s.y + LOW - 0.05);
}
export const heightOf = (s: State) => (s.duck && isCold() ? LOW : HERO.h);
