/** Mistress Flatly, on her own ship, the Flatiron. Nobody took the sky in, so she has come to press it. She is heavy: when she comes down the whole deck jumps, and whoever stands on it cannot move for a moment; whoever is in the air can. In between she aims her steam at him. Three landings on her bun. After each she spins in her skirts, and nobody should be near. */
import { level } from './level';
import { HERO, clamp, type Rule, type Touch } from './sim-base';
import type { State } from './sim';

export type FlatlyMode = 'sleep' | 'wake' | 'stalk' | 'crouch' | 'jump' | 'land' | 'aim' | 'puff' | 'spin' | 'done';
declare module './sim-base' { interface NoonState { flatly?: { mode: FlatlyMode; t: number; x: number; y: number; vx: number; vy: number; face: number; hp: number; turn: number; /** her steam: x, y, vx, vy, age */ shot?: number[] } } }
export const FLATLY = { wide: 1.05, tall: 2.3, wake: 1.4, stalk: 2.4, stalks: [1.5, 1.2, 0.9], crouch: 0.42, vy: 16, g: 34, vx: 6.2, land: 0.7, stun: 0.95, aim: 0.75, puff: 0.35, shot: [6.2, 7, 7.8], r: 0.5, spin: 1.7, spins: 7.5, life: 3.2 };
type F = NonNullable<NonNullable<State['noon']>['flatly']>;
const set = (q: F, mode: FlatlyMode) => { q.mode = mode; q.t = 0; };
export const FLATLIES: Rule = {
  start(n) { const a = level.boss!; n.flatly = { mode: 'sleep', t: 0, x: a.x1 - 3.5, y: a.y, vx: 0, vy: 0, face: -1, hp: 3, turn: 0 }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.flatly!, a = level.boss!, K = FLATLY, slow = s.gentle ? 0.8 : 1, lv = 3 - q.hp; q.t += dt; if (q.shot) { const [x, y, vx, vy, t] = q.shot; q.shot = t > K.life || x < a.x0 || x > a.x1 || y < a.y - 0.2 ? undefined : [x + vx * dt, y + vy * dt, vx, vy, t + dt]; }
    if (q.mode === 'done') { q.shot = undefined; q.y = Math.max(a.y, q.y - 8 * dt); return; }
    if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { set(q, 'wake'); emit('flatly-wake', q.x, q.y); } return; }
    s.x = clamp(s.x, a.x0 + 0.5, a.x1 - 0.5); const x0 = a.x0 + 1.2, x1 = a.x1 - 1.2, to = s.x < q.x ? -1 : 1;
    if (q.mode === 'wake') { if (q.t > K.wake) set(q, 'stalk'); return; }
    if (q.mode === 'stalk') { if (Math.abs(s.x - q.x) > 0.5) q.face = to; q.x = clamp(q.x + q.face * K.stalk * slow * dt, x0, x1); if (q.t > K.stalks[lv] / slow) { if (q.turn++ % 3 === 2) { set(q, 'aim'); emit('flatly-aim', q.x, q.y); } else set(q, 'crouch'); } return; }
    if (q.mode === 'crouch') { if (q.t > K.crouch) { q.vy = K.vy; q.vx = clamp((s.x - q.x) / ((2 * K.vy) / K.g), -K.vx, K.vx) * slow; set(q, 'jump'); emit('flatly-jump', q.x, q.y); } return; }
    if (q.mode === 'jump') { q.vy -= K.g * dt; q.x = clamp(q.x + q.vx * dt, x0, x1); q.y += q.vy * dt; if (q.y <= a.y) { q.y = a.y; q.vy = 0; set(q, 'land'); emit('flatly-land', q.x, q.y); if (s.grounded && s.safe <= 0) { s.stun = K.stun * (s.gentle ? 0.6 : 1); s.vx = 0; s.dashT = 0; emit('pressed', s.x, s.y); } } return; }
    if (q.mode === 'land') { if (q.t > K.land) set(q, 'stalk'); return; }
    if (q.mode === 'aim') { q.face = to; if (q.t > K.aim / slow) { const dx = s.x - q.x, dy = s.y + 0.5 - (q.y + 1.2), l = Math.hypot(dx, dy) || 1, v = K.shot[lv] * slow; q.shot = [q.x + q.face * 0.9, q.y + 1.2, (dx / l) * v, (dy / l) * v, 0]; set(q, 'puff'); emit('flatly-steam', q.x, q.y); } return; }
    if (q.mode === 'puff') { if (q.t > K.puff) set(q, 'stalk'); return; }
    if (q.mode === 'spin') { q.x += q.face * K.spins * slow * dt; if (q.x < x0) { q.x = x0; q.face = 1; } else if (q.x > x1) { q.x = x1; q.face = -1; } if (q.t > K.spin) { q.turn = 0; set(q, 'crouch'); } }
  },
  touch(s, _i, emit): Touch | null {
    const q = s.noon!.flatly!, K = FLATLY; if (q.mode === 'sleep' || q.mode === 'done' || q.mode === 'wake') return null;
    if (q.shot && s.safe <= 0) { const [x, y] = q.shot; if (Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2), Math.max(0, y - s.y - HERO.h, s.y - y)) < K.r - 0.08) { q.shot = undefined; return x; } }
    const dx = Math.abs(s.x - q.x), dy = s.y - q.y; if (dx > K.wide || dy > K.tall || dy < -HERO.h + 0.1) return null;
    if (q.mode !== 'spin' && s.vy < 0 && dy > K.tall * 0.5 && s.dashT <= 0) { q.hp--; s.vy = 15; s.vx = (s.x < q.x ? -1 : 1) * 6; s.grounded = false; s.jumping = false; s.canDash = true; s.safe = Math.max(s.safe, 0.9); q.vy = 0; q.shot = undefined; emit('flatly-hit', q.x, q.y + K.tall, undefined, 3 - q.hp); if (q.hp <= 0) { set(q, 'done'); emit('flatly-done', q.x, q.y); } else { q.y = level.boss!.y; q.face = s.x < q.x ? 1 : -1; set(q, 'spin'); } return null; }
    return s.safe > 0 ? null : q.x;
  },
  back(s, out) { const q = s.noon!.flatly!, a = level.boss!; if (q.mode === 'done') return; Object.assign(q, { mode: 'sleep', t: 0, x: a.x1 - 3.5, y: a.y, vx: 0, vy: 0, face: -1, turn: 0, shot: undefined, hp: out && !s.gentle ? 3 : q.hp }); },
  over: s => s.noon!.flatly!.mode === 'done',
  key: s => { const q = s.noon!.flatly!; return q.mode === 'sleep' || q.mode === 'done' ? q.mode : `${q.mode}${q.hp}${Math.round(q.t * 8)},${Math.round(q.x * 2)},${Math.round(q.y)},${q.shot ? Math.round(q.shot[0]) : ''},${s.stun > 0 ? 1 : 0}`; },
};
