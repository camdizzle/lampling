/** Old Starch, who keeps both strongholds of World 5: a shirt so stiff that he cannot sit down. He comes at whoever is there with his sleeves flying. Three landings on his collar take the starch out of him; after each he crouches for a moment, points upwards, and nobody may land on him.
 * On the ground (`LevelData.starch` 'walks') he then leaps, and in the end runs to and fro. In the sky ('flies') he fills with wind instead after the first landing, sails above and comes down on him. */
import { level } from './level';
import { HERO, clamp, type Rule, type Touch } from './sim-base';
import type { State } from './sim';

export type StarchMode = 'sleep' | 'wake' | 'walk' | 'crouch' | 'leap' | 'rush' | 'puff' | 'sail' | 'dive' | 'flat' | 'done';
declare module './sim-base' { interface NoonState { starch?: { mode: StarchMode; t: number; x: number; y: number; vx: number; vy: number; face: number; hp: number; turn: number } } }
export const STARCH = { wide: 0.95, tall: 1.9, walk: 2.6, wake: 1, crouch: 1.1, flat: 0.75, leap: 13.5, g: 30, rush: [6, 7.2], puff: 0.7, high: 5.6, sail: 5.2, sailing: 2.6, dive: 15, off: 11 };
type S = NonNullable<NonNullable<State['noon']>['starch']>;
const set = (q: S, mode: StarchMode) => { q.mode = mode; q.t = 0; };
const open = (q: S) => q.mode !== 'crouch' && q.mode !== 'wake' && q.mode !== 'sleep' && q.mode !== 'done' && q.mode !== 'puff';
export const STARCHES: Rule = {
  start(n) { const a = level.boss!; n.starch = { mode: 'sleep', t: 0, x: a.x1 - 3, y: a.y, vx: 0, vy: 0, face: -1, hp: 3, turn: 0 }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.starch!, a = level.boss!, K = STARCH, slow = s.gentle ? 0.8 : 1, flies = level.starch === 'flies'; q.t += dt; if (q.mode === 'done') { q.y = Math.max(a.y, q.y - 6 * dt); return; }
    if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { set(q, 'wake'); emit('starch-wake', q.x, q.y); } return; }
    s.x = clamp(s.x, a.x0 + 0.5, a.x1 - 0.5); const x0 = a.x0 + 1, x1 = a.x1 - 1, to = s.x < q.x ? -1 : 1;
    if (q.mode === 'wake') { if (q.t > K.wake) set(q, 'walk'); return; }
    if (q.mode === 'crouch') { if (q.t > K.crouch) { q.face = to; q.turn = 0; if (q.hp === 1) { set(q, 'rush'); emit('starch-rush', q.x, q.y); } else if (flies) { set(q, 'puff'); emit('starch-puff', q.x, q.y); } else set(q, 'walk'); } return; }
    if (q.mode === 'walk') {
      if (Math.abs(s.x - q.x) > 0.6) q.face = to; q.x = clamp(q.x + q.face * K.walk * (q.hp < 3 ? 1.25 : 1) * slow * dt, x0, x1);
      if (q.t > (q.hp < 3 ? 1 : 2) / slow) { if (q.hp < 3 || q.turn++ % 2) { q.vy = q.hp < 3 ? K.leap * 1.12 : K.leap * 0.8; q.vx = clamp((s.x - q.x) / (2 * q.vy / K.g), -6.5, 6.5) * slow; set(q, 'leap'); emit('starch-leap', q.x, q.y); } else q.t = 0; } return;
    }
    if (q.mode === 'leap') { q.vy -= K.g * dt; q.x = clamp(q.x + q.vx * dt, x0, x1); q.y += q.vy * dt; if (q.y <= a.y) { q.y = a.y; q.vy = 0; set(q, 'flat'); emit('starch-land', q.x, q.y); } return; }
    if (q.mode === 'flat') { if (q.t > K.flat) { if (flies && q.hp === 2) { set(q, 'puff'); emit('starch-puff', q.x, q.y); } else set(q, 'walk'); } return; }
    if (q.mode === 'rush') { q.x += q.face * K.rush[flies ? 1 : 0] * slow * dt; if (q.x < x0) { q.x = x0; q.face = 1; q.turn++; } else if (q.x > x1) { q.x = x1; q.face = -1; q.turn++; } if (q.turn > 2) { q.turn = 0; q.vy = K.leap * 0.8; q.vx = q.face * 3; set(q, 'leap'); emit('starch-leap', q.x, q.y); } return; }
    if (q.mode === 'puff') { q.y = a.y + K.high * clamp(q.t / K.puff, 0, 1); if (q.t > K.puff) set(q, 'sail'); return; }
    if (q.mode === 'sail') { q.face = to; const over = s.x + 1.8 * Math.sin(q.t * 2.6); q.x = clamp(q.x + clamp(over - q.x, -1, 1) * K.sail * slow * dt, x0, x1); q.y = a.y + K.high + 0.5 * Math.sin(q.t * 3.4); if (q.t > K.sailing / slow) { q.vx = 0; q.vy = 0; set(q, 'dive'); emit('starch-dive', q.x, q.y); } return; }
    if (q.mode === 'dive') { if (q.t > 0.35) { q.y -= K.dive * slow * dt; if (q.y <= a.y) { q.y = a.y; set(q, 'flat'); emit('starch-land', q.x, q.y); } } }
  },
  touch(s, _i, emit): Touch | null {
    const q = s.noon!.starch!, K = STARCH; if (q.mode === 'sleep' || q.mode === 'done' || q.mode === 'wake') return null; const dx = Math.abs(s.x - q.x), dy = s.y - q.y; if (dx > K.wide || dy > K.tall || dy < -HERO.h + 0.1) return null;
    if (open(q) && s.vy < 0 && dy > K.tall * 0.45 && s.dashT <= 0) { q.hp--; s.vy = 14; s.vx = (s.x < q.x ? -1 : 1) * 5; s.grounded = false; s.jumping = false; s.canDash = true; s.safe = Math.max(s.safe, 0.5); q.y = q.mode === 'leap' || q.mode === 'sail' || q.mode === 'dive' ? q.y : level.boss!.y; q.vy = 0; emit('starch-hit', q.x, q.y + K.tall, undefined, 3 - q.hp); if (q.hp <= 0) { set(q, 'done'); emit('starch-done', q.x, q.y); } else { q.y = level.boss!.y; set(q, 'crouch'); } return null; }
    return s.safe > 0 ? null : q.x;
  },
  back(s, out) { const q = s.noon!.starch!, a = level.boss!; if (q.mode === 'done') return; Object.assign(q, { mode: 'sleep', t: 0, x: a.x1 - 3, y: a.y, vx: 0, vy: 0, face: -1, turn: 0, hp: out && !s.gentle ? 3 : q.hp }); },
  over: s => s.noon!.starch!.mode === 'done',
  key: s => { const q = s.noon!.starch!; return q.mode === 'sleep' || q.mode === 'done' ? q.mode : `${q.mode}${q.hp}${Math.round(q.t * 8)},${Math.round(q.x * 2)},${Math.round(q.y)}`; },
};
