/** The two houses of World 5.
 * Lost Property (`lost`): three baskets on a shelf. The one he stands on opens, and what is in it is his; the other two stay shut until he comes again.
 * The Odd Drawer (`odd`): three drums side by side, each with a third of three pictures on it, turning at their own pace. Landing on a treadle stops its drum. If the three parts belong together the house is done; if not, they set off again, a little slower each time, and after a few times the last one stops where it should.
 * Events: `open` (`i` which basket), `reel` (`i` which drum, `n` which picture), `match` (`n` which picture), `again` (`n` how many times so far). */
import { BASKETS_AT, TREADLES_AT } from './levels/houses-five';
import { give, type HouseRule } from './sim-house-kit';

export interface LostState { /** the basket he has chosen, or -1 */ pick: number; /** seconds since */ since: number }
export interface OddState { /** per drum: where it is, in pictures; a whole number is a picture seen from the front */ turn: number[]; /** the picture it has stopped at, or -1 */ at: number[]; /** seconds since that drum was stopped */ held: number[]; /** how many times it did not fit */ missed: number; /** seconds since all three stand, 0 before */ still: number; /** seconds since they agreed, 0 before */ done: number }
export const LOST = { gift: 2.6 };
/** `every`: seconds a drum shows one picture, for each of the three; `slower`: that much longer after each miss, up to `most`. `sway`: the part of that time in which it turns on. `wait`: how long three that do not fit stand still. `mercy`: after so many misses the last one stops right. */
export const ODD = { every: [1.0, 1.25, 1.1], slower: 0.25, most: 2.2, sway: 0.3, wait: 1.5, mercy: 2, gift: 2.6, pictures: 3 };
const on = (x: number, y: number, [x0, x1, top]: readonly [number, number, number]) => x > x0 - 0.3 && x < x1 + 0.3 && Math.abs(y - top) < 0.12;

export const LOST_RULE: HouseRule<LostState> = {
  start: () => ({ pick: -1, since: 0 }), copy: q => ({ ...q }),
  step(s, h, q, dt, emit) {
    if (q.pick >= 0) { q.since += dt; if (q.since > LOST.gift) give(h, emit); return; }
    if (s.grounded) { const i = BASKETS_AT.findIndex(p => on(s.x, s.y, p)); if (i >= 0) { q.pick = i; q.since = 1e-3; emit('open', (BASKETS_AT[i][0] + BASKETS_AT[i][1]) / 2, BASKETS_AT[i][2], i, i); } }
  },
};
/** Seconds for which a drum shows one picture. */
export const pace = (i: number, missed: number) => Math.min(ODD.most, ODD.every[i] + ODD.slower * missed);
/** What is seen of a drum: it rests on a picture and then goes on to the next with a jerk. */
export const shown = (turn: number) => { const k = Math.floor(turn), f = (turn - k - (1 - ODD.sway)) / ODD.sway; return k + (f <= 0 ? 0 : f * f * (3 - 2 * f)); };
export const ODD_RULE: HouseRule<OddState> = {
  start: () => ({ turn: [0, 1, 2], at: [-1, -1, -1], held: [0, 0, 0], missed: 0, still: 0, done: 0 }), copy: q => ({ ...q, turn: q.turn.slice(), at: q.at.slice(), held: q.held.slice() }),
  step(s, h, q, dt, emit, _inp, fell) {
    if (q.done) { q.done += dt; if (q.done > ODD.gift) give(h, emit); return; }
    for (let i = 0; i < 3; i++) if (q.at[i] < 0) q.turn[i] += dt / pace(i, q.missed); else q.held[i] += dt;
    if (q.still) { q.still += dt; if (q.still > ODD.wait) { q.still = 0; q.missed++; q.at = [-1, -1, -1]; q.held = [0, 0, 0]; emit('again', 7.2, 4, undefined, q.missed); } return; }
    if (!fell || !s.grounded) return; const i = TREADLES_AT.findIndex(p => on(s.x, s.y, p)); if (i < 0 || q.at[i] >= 0) return;
    const others = q.at.filter(k => k >= 0), last = others.length === 2, same = last && others[0] === others[1]; let k = Math.round(shown(q.turn[i])) % ODD.pictures;
    // Whoever has tried for long is helped: the second and the third stop where the first one did.
    if (q.missed >= ODD.mercy && others.length && (!last || same)) k = others[0];
    q.at[i] = k; q.turn[i] = Math.floor(q.turn[i] / ODD.pictures) * ODD.pictures + k; q.held[i] = 1e-3; emit('reel', (TREADLES_AT[i][0] + TREADLES_AT[i][1]) / 2, 1, i, k);
    if (last) { if (same && k === others[0]) { q.done = 1e-3; emit('match', 7.2, 4, undefined, k); } else q.still = 1e-3; }
  },
};
