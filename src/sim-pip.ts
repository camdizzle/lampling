/** Pip Rime, on his great sledge: the boy who kept the first snow and does not want to come in for supper. He balances on a snowball as high as a door, rolls to and fro on it and does not mind the ice at all.
 * Now and then he stops and whistles for another ball. Those stay, and hop about: whoever lands on one is thrown up, which helps, and whoever is run into by one is bruised. A dash breaks them. Three landings on his hat. After each he hides in his scarf while the ball runs wild. */
import { level } from './level';
import { HERO, clamp, type Rule, type Touch } from './sim-base';
import type { State } from './sim';

export type PipMode = 'sleep' | 'wake' | 'roll' | 'call' | 'tumble' | 'done';
declare module './sim-base' { interface NoonState { pip?: { mode: PipMode; t: number; x: number; y: number; vx: number; face: number; hp: number; turn: number; /** seconds until he whistles again */ next: number; /** x, y (the middle), vx, vy, age */ balls: number[][] } } }
export const PIP = { r: 0.8, feet: 1.5, tall: 2.65, wide: 0.75, wake: 1.5, roll: [3.1, 3.9, 4.7], acc: 9, call: 0.85, calls: [4.2, 3.4, 2.8], most: [1, 2, 3], ball: 0.55, hop: 8.6, g: 21, runs: [2.6, 3, 3.4], tumble: 1.5, tumbles: 7.4, /** in a tumble he turns this far from the wall: room for one */ room: 2, /** how high a knock against the wall throws the other balls, at the last */ knock: 11 };
type P = NonNullable<NonNullable<State['noon']>['pip']>;
const set = (q: P, mode: PipMode) => { q.mode = mode; q.t = 0; };
export const PIPS: Rule = {
  start(n) { const a = level.boss!; n.pip = { mode: 'sleep', t: 0, x: a.x1 - 4, y: a.y, vx: 0, face: -1, hp: 3, turn: 0, next: 1.6, balls: [] }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.pip!, a = level.boss!, K = PIP, slow = s.gentle ? 0.8 : 1, lv = 3 - q.hp; q.t += dt; if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { set(q, 'wake'); emit('pip-wake', q.x, q.y); } return; }
    if (q.mode === 'done') { q.balls = []; q.vx *= 1 - 2 * dt; q.x = clamp(q.x + q.vx * dt, a.x0 + 1.2, a.x1 - 1.2); return; }
    s.x = clamp(s.x, a.x0 + 0.5, a.x1 - 0.5); const x0 = a.x0 + K.r, x1 = a.x1 - K.r;
    q.balls = q.balls.map(([x, y, vx, vy, t]) => { let nx = x + vx * slow * dt, ny = y + vy * dt, v = vx, w = vy - K.g * dt; if (nx < a.x0 + K.ball) { nx = a.x0 + K.ball; v = Math.abs(vx); } if (nx > a.x1 - K.ball) { nx = a.x1 - K.ball; v = -Math.abs(vx); } if (ny < a.y + K.ball) { ny = a.y + K.ball; w = K.hop; } return [nx, ny, v, w, t + dt]; });
    if (q.mode === 'wake') { if (q.t > K.wake) set(q, 'roll'); return; }
    const move = (top: number, acc: number, x0 = a.x0 + K.r, x1 = a.x1 - K.r) => { const turns = q.turn; q.vx += clamp(q.face * top - q.vx, -acc * dt, acc * dt); q.x += q.vx * dt; if (q.x < x0 && q.vx < 0) { q.x = Math.max(q.x, a.x0 + K.r); q.face = 1; q.vx = Math.abs(q.vx) * 0.6; q.turn++; } else if (q.x > x1 && q.vx > 0) { q.x = Math.min(q.x, a.x1 - K.r); q.face = -1; q.vx = -Math.abs(q.vx) * 0.6; q.turn++; }
      // At the last he knocks against the wall so hard that the balls jump, and comes back as fast as he went.
      if (lv === 2 && q.mode === 'roll' && q.turn !== turns) { q.vx /= 0.6; for (const b of q.balls) b[3] = K.knock; emit('pip-ball', q.x, a.y); } };
    if (q.mode === 'roll') {
      q.next -= dt; move(K.roll[lv] * slow, K.acc);
      // Now and then he thinks better of it, but only away from the walls.
      if (q.t > 1.7 + 0.5 * ((q.turn * 7) % 4)) { q.t = 0; q.turn++; if (q.x > x0 + 4 && q.x < x1 - 4) q.face = s.x < q.x ? -1 : 1; }
      if (q.next <= 0 && q.balls.length < K.most[lv]) { set(q, 'call'); emit('pip-call', q.x, q.y + K.tall); } return;
    }
    if (q.mode === 'call') { q.vx *= 1 - 5 * dt; q.x = clamp(q.x + q.vx * dt, x0, x1); if (q.t > K.call) { const near = Math.abs(s.x - q.x) < 2.6, /* never on to somebody's head */ to = (s.x < q.x ? -1 : 1) * (near ? -1 : 1); q.balls = [...q.balls, [clamp(q.x + to * 1.2, a.x0 + 1, a.x1 - 1), a.y + 3.4, to * K.runs[lv], 2, 0]]; q.next = K.calls[lv] / slow; set(q, 'roll'); emit('pip-ball', q.x + to * 1.2, a.y + 3.4); } return; }
    if (q.mode === 'tumble') { move(K.tumbles * slow, 30, a.x0 + K.room, a.x1 - K.room); if (q.t > K.tumble && q.x > x0 + 1 && q.x < x1 - 1) { set(q, 'roll'); q.next = 0.9; emit('pip-up', q.x, q.y); } }
  },
  touch(s, _i, emit): Touch | null {
    const q = s.noon!.pip!, K = PIP; if (q.mode === 'sleep' || q.mode === 'done' || q.mode === 'wake') return null;
    const dx = Math.abs(s.x - q.x), dy = s.y - q.y; if (dx < K.wide && dy < K.tall && dy > -HERO.h && q.mode !== 'tumble' && s.vy < 0 && dy > K.feet + 0.3 && s.dashT <= 0) {
      q.hp--; s.vy = 15; s.vx = (s.x < q.x ? -1 : 1) * 6; s.grounded = false; s.jumping = false; s.canDash = true; s.safe = Math.max(s.safe, 0.9); emit('pip-hit', q.x, q.y + K.tall, undefined, 3 - q.hp); if (q.hp <= 0) { set(q, 'done'); emit('pip-done', q.x, q.y); } else { q.face = s.x < q.x ? 1 : -1; set(q, 'tumble'); } return null;
    }
    for (const b of q.balls) {
      const [x, y] = b, d = Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + 0.05), Math.max(0, y - s.y - HERO.h, s.y - y)); if (d >= K.ball) continue;
      if (s.dashT > 0) { q.balls = q.balls.filter(o => o !== b); s.canDash = true; emit('snow-pop', x, y); return null; }
      if (s.vy < 0 && s.y > y + 0.12) { s.vy = s.prevJump ? 16.5 : 11.5; s.grounded = false; s.jumping = false; s.canDash = true; s.dashCool = 0; b[3] = -5; emit('pip-hop', x, y); return null; } if (b[4] > 0.4 && s.safe <= 0 && s.vy <= 0.5) return x;
    }
    if (s.safe > 0) return null; const body = dx < K.wide && dy < K.tall - 0.1 && dy > K.feet - HERO.h, ball = Math.hypot(Math.max(0, dx - HERO.w / 2 + 0.06), Math.max(0, q.y + K.r - s.y - HERO.h, s.y - q.y - K.r)) < K.r - 0.06; return body || ball ? q.x : null;
  },
  back(s, out) { const q = s.noon!.pip!, a = level.boss!; if (q.mode === 'done') return; Object.assign(q, { mode: 'sleep', t: 0, x: a.x1 - 4, y: a.y, vx: 0, face: -1, turn: 0, next: 1.6, balls: [], hp: out && !s.gentle ? 3 : q.hp }); },
  over: s => s.noon!.pip!.mode === 'done',
  key: s => { const q = s.noon!.pip!; return q.mode === 'sleep' || q.mode === 'done' ? q.mode : `${q.mode}${q.hp}${Math.round(q.t * 6)},${Math.round(q.x * 2)},${q.balls.map(b => `${Math.round(b[0] * 2)}.${Math.round(b[1])}`).join(' ')}`; },
};
