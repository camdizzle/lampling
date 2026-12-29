/** The bonus houses of World 7.
 * tangle: a light sits in one of three mouths up on the wall. He follows its pipe with his eyes and jumps onto the stand where he thinks it comes out; then it sets off, and shows him. Three rounds, and one that goes wrong is only played again.
 * practice: five keys. Whatever he plays is right. When he stands still for a while it is played back to him. */
import { PRACTICE_KEYS, STANDS } from './levels/houses-seven';
import { level } from './level';
import { clamp, ease } from './sim-base';
import { give, type HouseRule } from './sim-house-kit';

export interface TangleState { round: number; mode: 'ask' | 'run' | 'right' | 'wrong' | 'done'; t: number; /** the stand he has chosen */ chose: number }
export interface PracticeState { /** the keys played, the last eight at most */ notes: number[]; /** seconds since the last */ since: number; /** the key he stands on, or -1 */ under: number; /** which of them is played back, or -1; seconds since */ back: number; t: number; done: boolean; /** per key: seconds since it sounded */ rang: number[] }
export const TANGLE = { run: 2.6, look: 1.5, gift: 1.8 };
export const PRACTICE = { least: 4, most: 8, wait: 1.5, beat: 0.42 };
/** For each round: which mouth above leads to which stand, and where the light sits. */
const ROUNDS: [to: [number, number, number], at: number][][] = [[[[1, 0, 2], 0], [[2, 0, 1], 1], [[1, 2, 0], 2]], [[[0, 2, 1], 2], [[1, 2, 0], 1], [[2, 1, 0], 0]], [[[2, 1, 0], 2], [[2, 0, 1], 0], [[0, 2, 1], 1]]];
export const tangleRound = (round: number) => ROUNDS[(level.turn ?? 0) % 3][Math.min(round, 2)];
export const TANGLE_TOP = 7.9, TANGLE_END = 3.2;
const middle = (i: number) => (STANDS[i][0] + STANDS[i][1]) / 2;
/** The way of the pipe that begins above stand `from` and ends over `to`, `u` 0 to 1: down, across in its own layer, round a loop, down. */
export function tanglePath(from: number, to: number, round: number, u: number): [x: number, y: number, z: number] {
  const a = middle(from), b = middle(to), k = ease((u - 0.12) / 0.76), way = from - 1, y = TANGLE_TOP + (TANGLE_END - TANGLE_TOP) * u, turns = 1 + (from + round) % 2, sway = Math.sin(k * Math.PI * 2 * turns) * (1.5 - 0.3 * way) * (from === to ? 1.5 : 1);
  return [clamp(a + (b - a) * k + sway * Math.sin(k * Math.PI), 1.5, 13.3), y + Math.sin(k * Math.PI * 3) * 0.35, -2.5 + way * 0.55 + Math.cos(k * Math.PI * 2) * 0.12];
}
const on = (x: number, y: number, tops: readonly (readonly [number, number, number])[]) => tops.findIndex(([x0, x1, top]) => x > x0 - 0.3 && x < x1 + 0.3 && Math.abs(y - top) < 0.12);
export const TANGLE_RULE: HouseRule<TangleState> = {
  start: () => ({ round: 0, mode: 'ask', t: 0, chose: -1 }), copy: q => ({ ...q }),
  step(s, h, q, dt, emit, _inp, fell) {
    q.t += dt; const set = (m: TangleState['mode']) => { q.mode = m; q.t = 0; }, [to, at] = tangleRound(q.round);
    if (q.mode === 'ask') { const i = fell && s.grounded ? on(s.x, s.y, STANDS) : -1; if (i >= 0) { q.chose = i; set('run'); emit('tangle-go', middle(at), TANGLE_TOP, at, q.round); } return; }
    if (q.mode === 'run') { if (q.t > TANGLE.run) { const good = to[at] === q.chose; set(good ? 'right' : 'wrong'); emit('tangle-out', middle(to[at]), TANGLE_END, to[at], good ? 1 : 0); } return; }
    if (q.mode === 'wrong') { if (q.t > TANGLE.look) set('ask'); return; }
    if (q.mode === 'right') { if (q.t > TANGLE.look) { if (q.round === 2) set('done'); else { q.round++; set('ask'); } } return; }
    if (q.t > TANGLE.gift - TANGLE.look) give(h, emit);
  },
};
export const PRACTICE_RULE: HouseRule<PracticeState> = {
  start: () => ({ notes: [], since: 0, under: -1, back: -1, t: 0, done: false, rang: PRACTICE_KEYS.map(() => 99) }), copy: q => ({ ...q, notes: q.notes.slice(), rang: q.rang.slice() }),
  step(s, h, q, dt, emit, _inp, fell) {
    q.since += dt; q.rang = q.rang.map(v => v + dt); const sound = (i: number, own: number) => { q.rang[i] = 0; emit('practice-note', (PRACTICE_KEYS[i][0] + PRACTICE_KEYS[i][1]) / 2, PRACTICE_KEYS[i][2], i, own); };
    const i = s.grounded ? on(s.x, s.y, PRACTICE_KEYS) : -1, played = i >= 0 && (fell > 0 || i !== q.under); if (s.grounded) q.under = i;
    if (q.back >= 0) { q.t += dt; if (q.t > PRACTICE.beat) { q.t = 0; q.back++; if (q.back < q.notes.length) sound(q.notes[q.back], 0); else { q.back = -1; q.notes = []; q.since = 0; q.done = true; give(h, emit); } } return; }
    if (played) { q.notes = [...q.notes, i].slice(-PRACTICE.most); q.since = 0; sound(i, 1); }
    else if (q.notes.length >= PRACTICE.least && q.since > PRACTICE.wait) { q.back = 0; q.t = 0; sound(q.notes[0], 0); }
  },
};
