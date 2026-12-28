/**
 * Miss Folderol, the dormouse who keeps house for the night, on her tottering pile. She is helped, not beaten. docs/world2-board.md 6.3, "The encounter".
 * She cannot bear the mess and runs from wall to wall on three folded nights. At the wall she stops and the pile does not: it sways, and its lowest fold sticks out. Dash through it and the bottom night comes out from under her.
 * The first sails out of the window. The second falls into a heap in the middle, a step 1.2 high. With the third in her arms she runs up on to the rail; whoever jumps and dashes there, while she sways at its end, sets it free too.
 * Only the running pile bruises, and only from the side it runs to. Landing on it throws him up again. The shelves are out of its way, and so is every place behind it. Each round he misses gives him more time in the next.
 * She is nobody's platform. The heap is a `leaf` of the level with `pulled: 2`: gone until `pulled` says so. Shelves and heap are in levels/folds-arena.ts.
 */
import { level } from './level';
import type { State } from './sim';

/** sleep: she tidies and has not seen him. wake: she has. run: from wall to wall. sway: the pile totters, a night can be pulled. stare: one has just gone. climb: up on to the rail with the last. calm: it is over, and the way to the bell is free. */
export type FolderolMode = 'sleep' | 'wake' | 'run' | 'sway' | 'stare' | 'climb' | 'calm';
export interface FolderolState { /** nights still to be pulled out, 3 at first */ hp: number; mode: FolderolMode; /** seconds in this mode */ t: number; /** the foot of her pile, or her own feet once she has none, and which way she faces */ x: number; y: number; dir: number; /** how fast she runs */ v: number; /** rounds in which he missed, since the last night he pulled */ missed: number }
export const FOLDEROL = {
  wake: 3, /** she sees him, and jumps on her pile */ gasp: 1.15,
  /** by round: how fast she runs, how long the pile sways */ run: [5.5, 6.25, 7], sway: [1.3, 1.2, 1.1], acc: 11, /** until she is as fast as this she runs nobody down, and for so many seconds after a sway he missed the fold can still be caught: never when she sets off fresh */ brisk: 3.6, grace: 0.13, /** from the second miss in a round on, so much more of it each time, up to `most` */ longer: 0.5, most: 1.5,
  /** how near a wall she stops, on the floor and on the rail */ wall: 1.6, post: 2.4, /** half her pile's width, one fold's height, and hers as she sits on it */ half: 1.1, fold: 0.5, seat: 0.8,
  /** How far off the dash takes hold: on the side where the fold sticks out, and behind her. */ reach: 2, behind: 1.5, /** and how high over the foot of the pile */ grip: 1.3,
  stare: 1.3, /** the second night is in the air for so long before it is a heap */ drop: 0.6, climb: 0.8,
  /** The rail, over the floor. She runs on it with the last night in her arms. */ rail: 3.4, /** feet no lower than this under the rail reach the night she holds */ under: 0.65, /** and no lower than this they are run into */ low: 0.3, slim: 0.75,
  /** the last one lets her down to the floor in so many seconds */ down: 1.5, /** then she stands a while, and walks out */ stand: 1.5, walk: 2.6, out: 6.6, throws: 13,
};
const F = FOLDEROL, round = (f: FolderolState) => Math.max(0, Math.min(2, 3 - f.hp));
/** `hp`: in gentle mode, nights already pulled stay pulled. */
export const newFolderol = (hp = 3): FolderolState => { const a = level.boss!, x = a.x1 - 3; return { hp: Math.max(1, hp), mode: 'sleep', t: 0, x, y: a.y + (hp === 1 ? F.rail : 0), dir: -1, v: 0, missed: 0 }; };
export const cloneFolderol = (f: FolderolState): FolderolState => ({ ...f });
export type FolderolSaid = 'folderol-wake' | 'folderol-run' | 'folderol-sway' | 'folderol-pull' | 'folderol-fright' | 'folderol-done' | /** he landed on the pile */ 'spring';
/** How many nights he has pulled out and are where they belong: the second counts once it lies. */
export const pulled = (f: FolderolState | null) => (!f ? 0 : f.hp === 1 && f.mode === 'stare' && f.t < F.drop ? 1 : 3 - f.hp);
/** She is up on the rail, or on her way down from it. */
export const railed = (f: FolderolState) => f.hp === 1 && f.mode !== 'stare' && f.mode !== 'climb';
/** How long the pile sways this time. */
export const sways = (f: FolderolState, gentle = false) => (F.sway[round(f)] + Math.min(F.most, Math.max(0, f.missed - 1) * F.longer)) * (gentle ? 1.4 : 1);
/** Where she stops at the end she faces. */
const end = (f: FolderolState) => { const a = level.boss!, w = f.hp === 1 ? F.post : F.wall; return f.dir < 0 ? a.x0 + w : a.x1 - w; };

/** One step, after he has moved. Returns the x he is knocked away from if she bruises him, else null. `heroH`: his height. sim.ts holds him in the arena while she is neither asleep nor calm, and brings her back to `sleep` when he has lost his last flame. */
export function stepFolderol(s: State, f: FolderolState, dt: number, heroH: number, emit: (type: FolderolSaid, x: number, y: number, n?: number) => void): number | null {
  const a = level.boss!, go = (m: FolderolMode) => { f.mode = m; f.t = 0; f.v = 0; }, r = round(f); f.t += dt;
  if (f.mode === 'sleep') { if (s.x > a.x0 + F.wake && s.x < a.x1 && s.y >= a.y - 0.5) { go('wake'); f.dir = -1; emit('folderol-wake', f.x, f.y); } return null; }
  if (f.mode === 'calm') {
    // Out on to the sill, past the bell, to where the house ends.
    if (f.t > F.stand) { const m = F.walk * dt, to = a.x1 + F.out, d = to - f.x; f.x += Math.min(m, Math.max(0, d)); f.dir = 1; f.v = d > m ? F.walk : 0; } return null;
  }
  if (f.mode === 'wake') { if (f.t >= F.gasp) { go('run'); emit('folderol-run', f.x, f.y, 3 - f.hp); } return null; }
  if (f.mode === 'climb') { const k = Math.min(1, f.t / F.climb), to = end(f); f.x += Math.max(-2 * dt, Math.min(2 * dt, to - f.x)); f.y = a.y + F.rail * k * k * (3 - 2 * k); if (k >= 1) { f.dir = f.x > (a.x0 + a.x1) / 2 ? -1 : 1; go('run'); emit('folderol-run', f.x, f.y, 3 - f.hp); } return null; }
  if (f.mode === 'stare') {
    if (f.hp > 0) { if (f.t >= F.stare) { const near = f.x > (a.x0 + a.x1) / 2 ? 1 : -1; if (f.hp === 1) { f.dir = near; go('climb'); } else { f.dir = -near; go('run'); emit('folderol-run', f.x, f.y, 3 - f.hp); } } return null; }
    // The last night opens like a sail and sets her down.
    const k = Math.min(1, f.t / F.down); f.y = a.y + F.rail * (1 - k * k * (3 - 2 * k)); if (k >= 1) { f.y = a.y; f.dir = 1; go('calm'); emit('folderol-done', f.x, f.y); } return null;
  }

  const dx = s.x - f.x, up = s.y - f.y, high = f.hp === 1, half = high ? F.slim : F.half, top = (high ? 1 : f.hp) * F.fold + F.seat;
  if (f.mode === 'run') {
    const v = F.run[r] * (s.gentle ? 0.8 : 1), to = end(f), d = (to - f.x) * f.dir; f.v = Math.min(v, f.v + F.acc * dt); f.x += f.dir * Math.min(f.v * dt, Math.max(0, d));
    if (d <= f.v * dt) { f.x = to; go('sway'); emit('folderol-sway', f.x, f.y, 3 - f.hp); }
  }
  if (f.mode === 'sway' || f.missed && f.t < F.grace && f.t > 0) {
    // Out from under her, like a cloth from under the cups. `wall` is the side she stands at, whichever way she faces by now.
    const wall = f.x > (a.x0 + a.x1) / 2 ? 1 : -1;
    if (s.dashT > 0 && !s.won && Math.abs(dx) < (dx * wall < 0 ? F.reach : F.behind) && (high ? up > -F.under && up < F.grip : up < F.grip && up > -heroH)) {
      f.hp--; f.missed = 0; f.dir = -wall; go('stare'); emit('folderol-pull', f.x, f.y, 3 - f.hp); emit('folderol-fright', f.x, f.y); s.canDash = true; return null;
    }
    if (f.mode === 'sway' && f.t >= sways(f, s.gentle)) { f.missed++; f.dir = -f.dir; go('run'); emit('folderol-run', f.x, f.y, 3 - f.hp); }
  }
  if (s.won || Math.abs(dx) > half + 0.35) return null;
  // From above it only throws him.
  if (s.vy < 0 && up > top - 0.75 && up < top + 0.1) {
    Object.assign(s, { vy: F.throws, vx: (dx < 0 ? -1 : 1) * 5, grounded: false, ride: -1, coyote: 0, jumping: false, canDash: true, dashCool: 0, dashT: 0 }); emit('spring', f.x, f.y + top - 0.6); return null;
  }
  // Only who is before her and not running away from her faster than she runs.
  return f.mode === 'run' && f.v > F.brisk && dx * f.dir > 0.2 && s.vx * f.dir < f.v && up < top - 0.5 && up > (high ? -F.low : -heroH) ? f.x - f.dir * 0.01 : null;
}
