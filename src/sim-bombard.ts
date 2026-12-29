/** Maestro Bombard, in the wind room of his bellows ship: the organist who forbade the organ, because he once heard a wrong note. He walks up and down, jumps, and comes down so hard that nobody on the floor can move for a moment; and he throws notes, right ones. His own landing shakes whatever notes are still about out of the air, so that nobody who cannot move is hit by one.
 * One note and a jump at first; then two notes; at the end three, and two jumps one after the other.
 * Three landings on his wig. After each he dives into one of the three pipes in his floor, rumbles about below, and rattles at the mouth he is going to burst out of. */
import { level } from './level';
import { HERO, clamp, type Rule, type Touch } from './sim-base';
import type { State } from './sim';

export type BombardMode = 'sleep' | 'wake' | 'stalk' | 'crouch' | 'jump' | 'rest' | 'aim' | 'dive' | 'under' | 'rattle' | 'burst' | 'done';
declare module './sim-base' { interface NoonState { bombard?: { mode: BombardMode; t: number; x: number; y: number; vx: number; vy: number; face: number; hp: number; turn: number; /** the mouth he dives into, or comes out of */ mouth: number; /** x, y, vx, vy, age */ notes: number[][] } } }
export const BOMBARD = { tall: 2.15, wide: 0.72, wake: 1.7, walk: [2.2, 2.9, 3.6], stalk: [1.5, 1.2, 0.95], crouch: 0.4, up: [13.5, 14.5, 15.5], g: 30, /** always longer than the stun */ rest: [0.95, 0.85, 0.75], stun: 0.5, aim: 0.55, notes: [1, 2, 3], /** the angle between two of them: wide enough to stand or jump between */ fan: [0, 0.42, 0.62], note: 5.6, r: 0.33, life: 3.6, dive: 7.5, sink: 0.45, under: 0.8, rattle: 0.85, burst: 17 };
type B = NonNullable<NonNullable<State['noon']>['bombard']>;
const set = (q: B, mode: BombardMode) => { q.mode = mode; q.t = 0; };
const fresh = () => { const a = level.boss!; return { mode: 'sleep' as BombardMode, t: 0, x: a.x1 - 5, y: a.y, vx: 0, vy: 0, face: -1, turn: 0, mouth: 0, notes: [] as number[][] }; };
export const BOMBARDS: Rule = {
  start(n) { n.bombard = { ...fresh(), hp: 3 }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.bombard!, a = level.boss!, K = BOMBARD, lv = 3 - q.hp, slow = s.gentle ? 0.8 : 1, M = level.bombard!.mouths; q.t += dt;
    if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { set(q, 'wake'); emit('bombard-wake', q.x, q.y); } return; }
    if (q.mode === 'done') { q.notes = []; q.vy -= K.g * dt; q.y = Math.max(a.y, q.y + q.vy * dt); return; }
    s.x = clamp(s.x, a.x0 + 0.5, a.x1 - 0.5); const x0 = a.x0 + 1, x1 = a.x1 - 1, to = s.x < q.x ? -1 : 1;
    q.notes = q.notes.map(([x, y, vx, vy, t]) => [x + vx * slow * dt, y + vy * slow * dt, vx, vy, t + dt]).filter(o => o[4] < K.life && o[1] > a.y - 0.4 && o[0] > a.x0 - 1 && o[0] < a.x1 + 1);
    const fall = () => { q.vy -= K.g * dt; q.x = clamp(q.x + q.vx * dt, x0, x1); q.y += q.vy * dt; if (q.vy < 0 && q.y <= a.y) { q.y = a.y; q.vx = q.vy = 0; emit('bombard-land', q.x, q.y); for (const o of q.notes) emit('note-pop', o[0], o[1]); q.notes = []; if (s.grounded && s.safe <= 0) { s.stun = Math.max(s.stun, K.stun * (s.gentle ? 0.6 : 1)); s.vx = 0; emit('pressed', s.x, s.y); } set(q, 'rest'); } };
    if (q.mode === 'wake') { if (q.t > K.wake) set(q, 'stalk'); return; }
    if (q.mode === 'stalk') { q.face = to; if (Math.abs(s.x - q.x) > 0.4) q.x = clamp(q.x + to * K.walk[lv] * slow * dt, x0, x1); if (q.t > K.stalk[lv] / slow) { q.turn++; if (lv < 2 ? q.turn % 2 : q.turn % 3) set(q, 'crouch'); else { set(q, 'aim'); emit('bombard-aim', q.x, q.y + K.tall); } } return; }
    if (q.mode === 'crouch') { if (q.t > K.crouch / slow) { q.vy = K.up[lv]; q.vx = clamp((s.x - q.x) / (2 * K.up[lv] / K.g), -7, 7) * slow; set(q, 'jump'); emit('bombard-jump', q.x, q.y); } return; }
    if (q.mode === 'jump' || q.mode === 'burst') { fall(); return; }
    if (q.mode === 'rest') { if (q.t > K.rest[lv] / slow) set(q, 'stalk'); return; }
    if (q.mode === 'aim') { q.face = to; if (q.t > K.aim / slow) { const n = K.notes[lv], y = q.y + 1.5, b = Math.atan2(s.y + 0.5 - y, s.x - q.x); for (let k = 0; k < n; k++) { const w = b + (k - (n - 1) / 2) * K.fan[lv]; q.notes = [...q.notes, [q.x + q.face * 0.7, y, Math.cos(w) * K.note, Math.sin(w) * K.note, 0]]; } emit('bombard-note', q.x, y, undefined, n); set(q, 'stalk'); } return; }
    if (q.mode === 'dive') { const x = M[q.mouth], d = x - q.x; if (q.y > a.y) { q.vy -= K.g * dt; q.y = Math.max(a.y, q.y + q.vy * dt); } if (Math.abs(d) > 0.1) { q.x += Math.sign(d) * Math.min(Math.abs(d), K.dive * dt); q.t = 0; return; } q.y = a.y - K.tall * clamp(q.t / K.sink, 0, 1); if (q.t > K.sink) { set(q, 'under'); emit('bombard-under', q.x, a.y); } return; }
    // Never out of the pipe he went into, nor right under his guest.
    if (q.mode === 'under') { if (q.t > K.under / slow) { const free = M.map((_, i) => i).filter(i => i !== q.mouth), far = free.filter(i => Math.abs(M[i] - s.x) > 1.6), of = far.length ? far : free; q.mouth = of[q.turn % of.length]; q.x = M[q.mouth]; set(q, 'rattle'); emit('bombard-rattle', q.x, a.y); } return; }
    if (q.mode === 'rattle' && q.t > K.rattle / slow) { q.vy = K.burst; q.vx = 0; q.y = a.y - 0.5; q.face = to; set(q, 'burst'); emit('bombard-burst', q.x, a.y); }
  },
  touch(s, _i, emit): Touch | null {
    const q = s.noon!.bombard!, K = BOMBARD; if (q.mode === 'sleep' || q.mode === 'done' || q.mode === 'wake') return null;
    const dx = Math.abs(s.x - q.x), dy = s.y - q.y, away = q.mode === 'dive' || q.mode === 'under' || q.mode === 'rattle';
    if (!away && dx < K.wide + 0.2 && dy < K.tall && dy > K.tall - 0.95 && s.vy < Math.min(0, q.vy) && s.dashT <= 0) {
      q.hp--; s.vy = 14.5; s.vx = (s.x < q.x ? -1 : 1) * 6; s.grounded = false; s.jumping = false; s.canDash = true; s.safe = Math.max(s.safe, 0.9); emit('bombard-hit', q.x, q.y + K.tall, undefined, 3 - q.hp); q.vx = 0;
      if (q.hp <= 0) { q.vy = 0; set(q, 'done'); emit('bombard-done', q.x, q.y); } else { const M = level.bombard!.mouths; q.mouth = M.reduce((b, x, i) => (Math.abs(x - q.x) < Math.abs(M[b] - q.x) ? i : b), 0); q.vy = Math.min(0, q.vy); set(q, 'dive'); } return null;
    }
    for (const n of q.notes) { const [x, y] = n, d = Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + 0.05), Math.max(0, y - s.y - HERO.h, s.y - y)); if (d >= K.r) continue; if (s.dashT > 0) { q.notes = q.notes.filter(o => o !== n); s.canDash = true; emit('note-pop', x, y); return null; } if (s.safe <= 0) return x; }
    return s.safe <= 0 && !away && dx < K.wide + HERO.w / 2 - 0.12 && dy < K.tall - 0.95 && dy > -HERO.h ? q.x : null;
  },
  back(s, out) { const q = s.noon!.bombard!; if (q.mode === 'done') return; Object.assign(q, fresh(), { hp: out && !s.gentle ? 3 : q.hp }); },
  over: s => s.noon!.bombard!.mode === 'done',
  key: s => { const q = s.noon!.bombard!; return q.mode === 'sleep' || q.mode === 'done' ? q.mode : `${q.mode}${q.hp}${q.turn % 6},${Math.round(q.t * 6)},${Math.round(q.x * 2)},${Math.round(q.y)},${q.notes.map(b => `${Math.round(b[0])}.${Math.round(b[1])}`).join(' ')}`; },
};
