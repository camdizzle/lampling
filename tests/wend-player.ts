/** People who meet Mr. Wend. They know where they stand; him, his doors and his lights they see `late` seconds late, and only what is inside their picture. */
import type { LevelData } from '../src/level';
import { doorsArena } from '../src/levels/doors-arena';
import { none3 } from '../src/levels/night-kit';
import { DT, clone, create, step, type State } from '../src/sim';
import { WEND, matAt, placeOf, wendView, wide, type WendState } from '../src/sim-wend';

export const X = 214, A = doorsArena(X);
/** His room behind a bare corridor, and nothing else. */
export const ROOM: LevelData = {
  ...none3(), id: 'wend-room', name: 'Mr. Wend', line: '', start: { x: X - 12, y: 0 }, floor: -30, calm: true, solids: [{ kind: 'ground', x: X - 30, y: -14, w: 28, h: 14 }, { kind: 'ground', x: X - 34, y: 0, w: 4, h: 14 }, ...A.solids],
  posts: [{ x: X - 2.4, y: 0 }], boss: A.boss, wend: A.wend, goal: A.goal, frames: [A.frame], signs: A.signs, motes: A.motes, relics: [],
} as LevelData;
/** Half of what three windows show of the play plane, and how far ahead of him they look: an upright phone, one lying down, a laptop. */
export const WIDE = { phone: [5.56, 1.29], lying: [13.2, 1], laptop: [10.9, 1] } as const;
export type Window = keyof typeof WIDE;
export interface Person {
  /** seconds between seeing and doing */ late: number; window: Window; seed?: number; gentle?: boolean; /** share of his jumps that come too late or not at all */ clumsy?: number;
  /** what he makes of it. knows: rings where the back still comes out. any: rings somewhere, never twice the same. none: runs and jumps about and thinks nothing. still: stands in the middle and jumps over the head. */ head?: 'knows' | 'any' | 'none' | 'still';
  /** the picture looks towards the middle of the room instead of ahead of him (what the report asks of stage.ts) */ middle?: boolean; dashes?: boolean; limit?: number; from?: State; spy?: (s: State) => void;
}
export interface Meeting { s: State; secs: number; hurts: number; falls: number; won: boolean; /** when each meeting was */ met: number[]; /** knocks by somebody who was not in the picture half a second before */ unseen: number; passes: number; inputs: number[] }
interface Seen { x: number; y: number; mode: string; head: { x: number; y: number; dir: number } | null; /** a door in the picture out of which his back is coming, and one it goes in at; below or above */ out: number; in: number; /** which way the back runs that one sees on each floor */ run: [number, number]; light: number; on: number }
export function meet(p: Person): Meeting {
  const s = p.from ? clone(p.from) : create(p.gentle), a = A.wend, [half, more] = WIDE[p.window], q: Seen[] = [], out: Meeting = { s, secs: 0, hurts: 0, falls: 0, won: false, met: [], unseen: 0, passes: 0, inputs: [] }, L = wide();
  let seed = p.seed ?? 7, lead = 2, hold = 0, begun = 0, last = -1, spot = X + 9, slip = 0, since = 9, mode = '', wait = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
  const wend = () => s.noon!.wend as WendState, shown = (x: number) => Math.abs(x - s.x - lead) < half;
  for (let n = 0; n < (p.limit ?? 150) * 120 && !s.won; n++) {
    const w = wend(), view = wendView(s); lead += ((p.middle && view !== null ? Math.max(-0.55 * half, Math.min(0.55 * half, view - s.x)) : (s.face * 2.1 + s.vx * 0.12) * more) - lead) * (1 - Math.exp(-1.8 * DT));
    const v: Seen = { x: s.x, y: s.y, mode: w.mode, head: null, out: -1, in: -1, run: [0, 0], light: w.lit >= 0 && shown(w.lit & 1 ? a.x1 : a.x0) ? w.lit : -1, on: w.on }, h = placeOf(w, 0);
    if (h && shown(h.x)) v.head = h; since = h && !shown(h.x) ? 0 : since + DT;
    for (let b = 0; b <= w.long; b += 0.5) { const c = placeOf(w, b); if (!c || !shown(c.x)) continue; const f = c.y > 1 ? 1 : 0; v.run[f] = c.dir; const u = c.dir > 0 ? c.x - a.x0 : a.x1 - c.x; if (u < 0.8) v.out = c.door; if (u > L - 0.8) v.in = c.door ^ 1; }
    q.push(v); if (q.length > Math.max(1, p.late * 120)) q.shift(); const e = q[0];
    if (w.mode !== 'sleep' && w.mode !== 'calm') begun += DT;
    let x = 0, jump = false, dash = false; const go = (to: number, near = 0.35) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x)), floor = s.y > 4.6 ? 1 : 0;
    /** Walks to a mat, up over the hanging door or down over the edge. */
    const walk = (door: number, near = 0.35) => {
      const m = matAt(door), up = m.y > 1, east = m.x > X + 9.5;
      if (up && s.y < 4.9) { const st = X + (east ? 14.75 : 4.25), land = X + (east ? 17 : 2); if (s.y < 2.4) { if (Math.abs(st - s.x) < 1.6 && s.grounded) hold = 40; return go(st, 0.5); } if (s.grounded) hold = 40; return go(land); }
      if (up && floor === 1 && (s.x > X + 9.5) !== east) { if (s.grounded && Math.abs(s.x - X - 9.5) < 3.2) hold = 44; return go(m.x); }
      if (!up && s.y > 4.9 && s.grounded) return s.x < X + 9.5 ? 1 : -1; return go(m.x, near);
    };
    const head = p.head ?? 'knows';
    if (e.mode === 'calm') { if (s.y > 4.9 && s.grounded) x = s.x < X + 9.5 ? 1 : -1; else x = go(X + 9.5); }
    else if (e.mode === 'sleep') x = 1;
    else if (head === 'none') { if (n % 150 === 0) { spot = X + rnd() * 19; if (rnd() < 0.6) hold = 40; } x = go(spot, 0.4); }
    else if (head === 'still') x = go(X + 9.5);
    else {
      if (e.out >= 0) last = e.out;
      if (head === 'any') { if (e.mode === 'go' && e.on >= 0 && e.on === last) last = -1; if (last < 0) last = Math.floor(rnd() * 4); x = walk(last); }
      // He goes against the way the back runs, until he sees where it comes from.
      else if (e.out < 0 && last < 0) { const f = e.run[floor] ? floor : 1 - floor; x = e.run[f] ? walk(f * 2 + (e.run[f] > 0 ? 0 : 1)) : go(X + 9.5, 1); if (e.light >= 0) x = go(X + 9.5, 2); }
      else x = walk(last);
      if (e.mode === 'see' || e.mode === 'part') { last = -1; x = go(X + 9.5, 3); }
      if (e.light >= 0 && e.light !== last && e.on === e.light) x = e.light & 1 ? -1 : 1;
    }
    // Nobody sets off at once, and nobody after the same time.
    if (w.mode !== mode) { mode = w.mode; wait = Math.floor(rnd() * 60); } if (wait > 0 && head !== 'none') { wait--; x = 0; }
    // A head that comes is jumped over, as late as he sees it.
    const h0 = e.head; if (h0 && e.mode === 'go' && Math.abs(h0.y - (floor ? 5 : 0)) < 1 && s.grounded) { const now = h0.x + h0.dir * w.v * p.late, gap = (s.x - now) * h0.dir; if (gap > -0.4 && gap < 0.7 + (w.v + Math.abs(x) * 4) * 0.27) { if (rnd() < 0.05 * (p.clumsy ?? 0) * 6) slip = 40; if (slip <= 0) { hold = 46; } } }
    slip--; if (h0 && !s.grounded && Math.abs(h0.x - s.x) < 3 && head !== 'none') x = -h0.dir;
    if (hold > 0) { hold--; jump = hold < 41 || s.prevJump || s.grounded; if (!hold) jump = false; } if (p.dashes && n % 200 === 0) dash = true;
    out.inputs.push(x + 1 + (jump ? 3 : 0) + (dash ? 6 : 0)); step(s, { x, jump, dash }); out.secs = begun;
    for (const ev of s.events) { if (ev.type === 'hurt') { out.hurts++; if (since < 0.5) out.unseen++; } if (ev.type === 'wend-meets') { out.met.push(+begun.toFixed(1)); last = -1; } if (ev.type === 'wend-pass') out.passes++; if (ev.type === 'respawn') { out.falls++; q.length = 0; last = -1; } }
    p.spy?.(s); if (s.won) out.won = true;
  }
  return out;
}
export const many = (p: Omit<Person, 'seed'>, n = 24) => { const all = Array.from({ length: n }, (_, i) => meet({ ...p, seed: 101 + i * 977 })), secs = all.map(m => m.secs).sort((a, b) => a - b); return { won: all.filter(m => m.won).length, half: +secs[n >> 1].toFixed(1), most: +secs[n - 1].toFixed(1), hurts: +(all.reduce((k, m) => k + m.hurts, 0) / n).toFixed(2), falls: all.reduce((k, m) => k + m.falls, 0), unseen: all.reduce((k, m) => k + m.unseen, 0), passes: +(all.reduce((k, m) => k + m.passes, 0) / n).toFixed(1) }; };
void WEND;
