/** The Honey House: the bees tell him the way by dancing it. They light the cells (`LevelData.dance`) one after another, then he steps on the same ones in the same order. Three rounds: three, four and five cells.
 * A wrong cell brings the swarm, low over the floor, and they dance it again. From the second round on the swarm also comes by itself, by turns over the floor and over the cells, and is heard and seen well before. */
import { level } from './level';
import { HERO, type Emit, type Rule } from './sim-base';
import type { State } from './sim';

export type DanceMode = 'sleep' | 'show' | 'turn' | 'cheer' | 'done';
declare module './sim-base' { interface NoonState { dance?: { mode: DanceMode; t: number; round: number; /** how many of this round's cells he has done, and the cell he is on */ done: number; on: number;
  /** the swarm: seconds of its flight, below 0 while it gathers, 99 while it is away; its way, its height; seconds until the next */ fly: number; way: number; high: number; next: number } } }
/** Which cells, by round. */
export const STEPS = [[0, 2, 1], [3, 1, 2, 0], [1, 3, 0, 2, 3]];
export const DANCE = { /** seconds for each cell while they show it, and before the first */ beat: 0.72, lead: 0.9, cheer: 1.5, /** the swarm: gathers, crosses, is so thick */ warn: 1, cross: 2, r: 0.75, every: 5.2 };
/** Which cell is lit while they show it, or -1. */
export function shown(s: State) { const d = s.noon!.dance!; if (d.mode !== 'show') return -1; const k = (d.t - DANCE.lead) / DANCE.beat, i = Math.floor(k); return k >= 0 && k - i < 0.72 ? STEPS[d.round][i] ?? -1 : -1; }
/** Where the swarm is, or null. */
export function swarmAt(s: State): [x: number, y: number] | null { const d = s.noon!.dance!, a = level.boss!; if (d.fly > DANCE.cross) return null; const u = Math.max(0, d.fly) / DANCE.cross, from = d.way > 0 ? a.x0 - 1 : a.x1 + 1; return [from + d.way * u * (a.x1 - a.x0 + 2), a.y + d.high + 0.25 * Math.sin(u * 14)]; }
const cellUnder = (s: State) => (s.grounded ? level.dance!.findIndex(c => Math.abs(s.x - c.x) < 1.15 && Math.abs(s.y - c.y) < 0.12) : -1);
const set = (s: State, mode: DanceMode) => { const d = s.noon!.dance!; d.mode = mode; d.t = 0; };
const send = (s: State, high: number, emit: Emit) => { const d = s.noon!.dance!, a = level.boss!; d.way = s.x > (a.x0 + a.x1) / 2 ? 1 : -1; d.high = high; d.fly = -DANCE.warn; emit('swarm', d.way > 0 ? a.x0 : a.x1, a.y + high); };
export const DANCES: Rule = {
  start(n) { n.dance = { mode: 'sleep', t: 0, round: 0, done: 0, on: -1, fly: 99, way: 1, high: 0.6, next: DANCE.every }; },
  step(s, _i, dt, emit) {
    const d = s.noon!.dance!, a = level.boss!; d.t += dt; if (d.fly < DANCE.cross) { d.fly += dt; if (d.fly >= DANCE.cross) d.fly = 99; }
    if (d.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { emit('dance-wake', (a.x0 + a.x1) / 2, a.y); set(s, 'show'); } return; }
    if (d.mode === 'done') return;
    // The door is honeycomb until they are done.
    s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x)); const want = STEPS[d.round];
    if (d.mode === 'show') { const k = Math.floor((d.t - DANCE.lead) / DANCE.beat), was = Math.floor((d.t - dt - DANCE.lead) / DANCE.beat); if (k !== was && k >= 0 && k < want.length) emit('dance-cell', level.dance![want[k]].x, level.dance![want[k]].y, want[k], k); if (k >= want.length) { set(s, 'turn'); d.done = 0; d.on = cellUnder(s); d.next = DANCE.every; } return; }
    if (d.mode === 'cheer') { if (d.t > DANCE.cheer) { if (++d.round >= STEPS.length) { d.round = STEPS.length - 1; set(s, 'done'); emit('dance-done', (a.x0 + a.x1) / 2, a.y); } else set(s, 'show'); } return; }
    if (d.round && !s.gentle && (d.next -= dt) <= 0 && d.fly > DANCE.cross) { send(s, d.high > 1 ? 0.6 : level.dance![0].y - a.y + 0.6, emit); d.next = DANCE.every; }
    const on = cellUnder(s); if (on === d.on) return; d.on = on; if (on < 0) return; const c = level.dance![on];
    if (on === want[d.done]) { emit('dance-step', c.x, c.y, on, d.done); if (++d.done === want.length) { set(s, 'cheer'); emit('dance-round', c.x, c.y, on, d.round); } }
    // The cell he has just left does not count against him: he may only have slipped.
    else if (on !== want[d.done - 1]) { emit('dance-wrong', c.x, c.y, on); if (d.fly > DANCE.cross) send(s, 0.6, emit); set(s, 'show'); }
  },
  touch(s) { const p = swarmAt(s); if (!p || s.noon!.dance!.fly < 0) return null; const dx = Math.abs(s.x - p[0]), dy = Math.max(s.y - p[1], p[1] - s.y - HERO.h, 0); return Math.hypot(Math.max(0, dx - HERO.w / 2), dy) < DANCE.r - 0.15 ? p[0] : null; },
  back(s, out) { const d = s.noon!.dance!; if (d.mode === 'done') return; const round = s.gentle || !out ? d.round : 0; Object.assign(d, { mode: 'sleep', t: 0, round, done: 0, on: -1, fly: 99, next: DANCE.every }); },
  over: s => s.noon!.dance!.mode === 'done',
  key: s => { const d = s.noon!.dance!; return d.mode === 'sleep' ? '' : `${d.mode}${d.round}${d.done}${Math.round(d.t * 15)}.${d.fly < 9 ? Math.round(d.fly * 8) : ''}`; },
};
