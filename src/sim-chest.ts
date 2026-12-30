/** The lamplighter's store: a small room with a chest in it, and in the chest a hook. In one of the three, two of his old snuffers stand guard and throw hot wicks. The room is in levels/house-chest.ts. */
import { level } from './level';
import { CHEST_AT, FLOOR_W, guarded } from './levels/house-chest';
import { HERO } from './sim-base';
import type { HouseRule } from './sim-house-kit';

/** `near`: how close he has to come to the chest. `lid`, `gives`, `leaves`: seconds after that until it is open, the hook is his, and the room lets him go. `falls`: how long the chest takes to come down once the guards are beaten. */
export const CHEST = { near: 0.95, lid: 0.45, gives: 0.9, leaves: 3, falls: 0.9 };
/** The guards. `hop`, `high`: how fast they jump up, by turns. `rest`: seconds on the ground between two jumps. `pace`: how fast they drift about, and `way` how far. `throws`: seconds between two wicks; in gentle mode longer. */
export const GUARD = { w: 0.5, h: 1.5, hop: 9.5, high: 14.5, rest: 0.45, pace: 1.7, way: 1.7, throws: 1.9, gentle: 1.6, gravity: 34 };
/** The wicks they throw: how fast, how high they bounce, and how long they glow. */
export const WICK = { v: 5.2, up: 3.5, bounce: 6, gravity: 26, r: 0.22, lasts: 3.2 };
export interface Guard { x: number; y: number; vy: number; home: number; dir: number; /** which way it looks */ face: number; rest: number; hops: number; /** seconds until it throws */ aim: number; /** seconds since it was beaten, 0 while it stands */ out: number; /** by a dash, to this side */ flung: number }
export interface Wick { x: number; y: number; vx: number; vy: number; t: number }
export interface ChestState { /** the hook was taken on an earlier visit */ had: boolean; guards: Guard[]; wicks: Wick[]; /** seconds since the chest began to come down */ down: number; /** seconds since he touched it, 0 before */ open: number; falls: number }

const guards = (): Guard[] => (!guarded(level) ? [] : level.turn === 3 ? [11.5] : [10.5, 14.5]).map((x, i) => ({ x, y: 0, vy: 0, home: x, dir: i ? 1 : -1, face: -1, rest: 0.8 + i * 0.5, hops: i, aim: 1.7 + i * 0.95, out: 0, flung: 0 }));
/** How high over its place the chest still is. */
export const chestUp = (p: ChestState) => { if (!guarded(level) || p.had) return 0; const k = Math.min(1, p.down / CHEST.falls); return 9 * (1 - k * k); };
export const STORE: HouseRule<ChestState> = {
  start: () => ({ had: false, guards: guards(), wicks: [], down: 0, open: 0, falls: 0 }), copy: p => ({ ...p, guards: p.guards.map(g => ({ ...g })), wicks: p.wicks.map(w => ({ ...w })) }),
  step(s, h, p, dt, emit, inp) {
    if (!h.gift) h.gift = 1e-3; let from: number | undefined;
    if (p.had) p.guards.length = 0;
    // Whoever is sent back to the door finds both of them there again.
    if (s.falls !== p.falls) { p.falls = s.falls; if (!p.down) p.guards = guards(); p.wicks.length = 0; }
    for (const g of p.guards) {
      if (g.out) { g.out += dt; g.vy -= GUARD.gravity * dt; g.y += g.vy * dt; g.x += g.flung * 9 * dt; continue; }
      g.face = s.x < g.x ? -1 : 1; g.aim -= dt;
      if (g.y > 0 || g.vy > 0) { g.vy -= GUARD.gravity * dt; g.y = Math.max(0, g.y + g.vy * dt); g.x += g.dir * GUARD.pace * dt; if (!g.y) { g.vy = 0; g.rest = GUARD.rest; if (Math.abs(g.x - g.home) > GUARD.way) g.dir = g.x > g.home ? -1 : 1; } }
      else if ((g.rest -= dt) <= 0) { g.vy = g.hops++ % 3 === 2 ? GUARD.high : GUARD.hop; emit('guard-hop', g.x, g.y); }
      if (g.aim <= 0 && !s.stun) { g.aim = GUARD.throws * (s.gentle ? GUARD.gentle : 1); p.wicks.push({ x: g.x + g.face * 0.5, y: g.y + 0.9, vx: g.face * WICK.v, vy: WICK.up, t: 0 }); emit('wick', g.x + g.face * 0.5, g.y + 0.9); }
      // What he throws finds them too, and so does he himself, turning or shining.
      const k = s.kit, shot = k?.shots.find(q => Math.abs(q.x - g.x) < GUARD.w + 0.25 && q.y > g.y - 0.2 && q.y < g.y + GUARD.h + 0.2); if (k && (shot || k.spin > 0 && Math.abs(s.x - g.x) < 1.7 && Math.abs(s.y - g.y) < 1.4)) { if (shot) k.shots = k.shots.filter(q => q !== shot); g.flung = Math.sign(g.x - s.x) || 1; g.out = dt; g.vy = 6; emit('guard-out', g.x, g.y); continue; }
      const dx = Math.abs(s.x - g.x), dy = s.y - g.y; if (dx > GUARD.w + HERO.w / 2 - 0.1 || dy > GUARD.h || dy < -HERO.h) continue;
      if (s.dashT > 0) { g.flung = s.dashDir; s.canDash = true; } else if (s.vy < 0 && dy > GUARD.h * 0.55) { Object.assign(s, { vy: inp.jump ? 15.5 : 10.5, jumping: false, canDash: true, dashCool: 0 }); } else { from = g.x; continue; }
      g.out = dt; g.vy = g.flung ? 6 : 3; emit('guard-out', g.x, g.y);
    }
    p.wicks = p.wicks.filter(w => {
      w.t += dt; w.vy -= WICK.gravity * dt; w.x += w.vx * dt; w.y += w.vy * dt; if (w.y < WICK.r) { w.y = WICK.r; w.vy = WICK.bounce; }
      if (Math.abs(s.x - w.x) < HERO.w / 2 + WICK.r - 0.06 && w.y > s.y - WICK.r + 0.05 && w.y < s.y + HERO.h + WICK.r - 0.1) { if (s.dashT <= 0) from = w.x; return false; }
      return w.t < WICK.lasts && w.x > WICK.r && w.x < FLOOR_W - WICK.r;
    });
    const free = p.guards.every(g => g.out > 0.7); if (free) p.down += dt; if (p.guards.length && p.guards.every(g => g.out)) p.wicks.length = 0;
    if (p.had) return from;
    if (!p.open) { if (free && !chestUp(p) && Math.abs(s.x - CHEST_AT) < CHEST.near && s.y < 1.6) { p.open = dt; emit('lid', CHEST_AT, 0.9); } return from; }
    const was = p.open; p.open += dt; if (was < CHEST.gives && p.open >= CHEST.gives) emit(level.prize ? 'prize' : 'hook', CHEST_AT, 2.1); if (p.open >= CHEST.leaves && !h.left) { h.left = true; emit('leave', s.x, s.y); }
    return from;
  },
};
