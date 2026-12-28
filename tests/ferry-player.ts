/** Somebody plays the ferry's two places. He knows the still land as everybody does, and sees whatever moves (her, the hills, the creatures) `late` seconds late. */
import { level } from '../src/level';
import { FERRY_AT } from '../src/levels/ferry';
import { GORGE_AT } from '../src/levels/gorge';
import { FERRY, isAboard } from '../src/sim-ferry';
import { SPOON, spoonLive, spoonTime } from '../src/sim-cupboard';
import { TIDE, clone, create, isGone, noonAt, step, type Input, type State } from '../src/sim';

export interface Person { late: number; dash?: boolean; seed?: number; gentle?: boolean; post?: number; low?: boolean; /** he looks round for so long at every stop */ wait?: number; /** he waits so long before he sets off */ first?: number; /** he hops along the surface whenever he can, and never rides */ hops?: boolean }
export const rnd = (seed: number) => { let a = (seed + 1) * 0x9e3779b1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Where he wants to stand next. `done`: he has it. `ship`: it is reached on the deck of ferry `ship`, he stands at that end of her. */
export interface Goal { x: number; y: number; r?: number; done?: (s: State) => boolean; ship?: number; /** he only lets himself down there, without a jump */ low?: true; /** he holds her here until this guest is aboard: he stands in her middle */ hold?: number; /** he does nothing here until this is so */ till?: (s: State) => boolean }
export const spanOf = (s: State, i: number): [x0: number, x1: number, top: number] => { const o = level.solids[i], [x, y] = noonAt(s, i); return [o.x + x, o.x + x + o.w, o.y + y + o.h]; };
/** The way through the Late Ferry, as somebody goes who does not look for anything. */
export const ferryWay = (): Goal[] => [
  { x: 8, y: 7 }, { x: 11, y: 8.4 }, { x: 15, y: 9.9 }, { x: 28.6, y: 9.9 }, { x: 57.5, y: 9.7, ship: FERRY_AT.first }, { x: 63, y: 9.7 }, { x: 70.5, y: 9.7 }, { x: 75.9, y: 7.05, r: 1.4 }, { x: 84, y: 7.05, r: 1.2 }, { x: 87, y: 9.7 }, { x: 94.5, y: 7.05, r: 1.4 }, { x: 102.6, y: 7.05, r: 1.2 }, { x: 109, y: 9.7 },
  { x: 116.5, y: 7, done: s => s.noon!.tide!.by === 0 }, { x: 116.5, y: 0.5, till: s => s.noon!.tide!.h === s.noon!.tide!.to, done: s => s.noon!.tide!.h === s.noon!.tide!.to }, { x: 158, y: 0 }, { x: 161.2, y: 2.3 }, { x: 164.2, y: 4.6 }, { x: 168.4, y: 7, done: s => s.noon!.tide!.by === 1 }, { x: 168.4, y: 7, till: s => s.noon!.tide!.h === s.noon!.tide!.to },
  { x: 176.8, y: 7.05, r: 1.6 }, { x: 185.8, y: 7.05, r: 1.6 }, { x: 229.5, y: 9.7, ship: FERRY_AT.second }, { x: 236, y: 9.7 },
];
const calls = (x: number, y: number, by: number): Goal => ({ x, y, done: s => s.noon!.tide!.by === by }), lies = (x: number, y: number): Goal => ({ x, y, till: s => s.noon!.tide!.h === s.noon!.tide!.to, done: s => s.noon!.tide!.h === s.noon!.tide!.to });
/** The way through the Deep End. `guests`: he stops for those who wait. */
export const gorgeWay = (guests = false): Goal[] => [
  { x: 5.6, y: 24.6 }, calls(11.3, 24.05, 0), lies(11.3, 16.05), { x: 19.4, y: 17.6 }, { x: 27, y: 19 }, { x: 35.4, y: 17.8 }, { x: 43, y: 18.4 }, { x: 49, y: 18.4 }, { x: 55.8, y: 17.6 }, { x: 60.4, y: 16.7, r: 1.6, low: true }, calls(64.8, 16.05, 1), lies(64.8, 8.05),
  { x: 56.6, y: 8.05, r: 1.2 }, { x: 48.2, y: 8.05, r: 1.2 }, { x: 39.2, y: 8.05, r: 1.2 }, { x: 30.4, y: 8.05, r: 1.2 }, { x: 22.2, y: 8.05, r: 1.2 }, { x: 14.2, y: 8.05, r: 1 }, calls(3, 8.4, 2), lies(3, 8.4), { x: 6.2, y: 8.4, r: 1.2, low: true, done: s => s.x > 5.2 && (s.noon!.ferry!.come[GORGE_AT.ship] ?? 0) >= FERRY.come },
  ...(guests ? [0, 1, 2].map((k): Goal => ({ x: level.guests![k].x, y: 0, ship: GORGE_AT.ship, hold: k })) : []), { x: 103.5, y: 5.4, ship: GORGE_AT.ship, done: s => s.x > 101 }, calls(108.9, 4.25, 3), lies(108.9, 24.5), { x: 116, y: 24 }, { x: 132, y: 24 },
];
/** It is not reached on her deck, and nothing is waited for there. */
const ship0 = (g: Goal) => g.ship === undefined && !g.till;
/** What is under a point, and how high. */
const floorAt = (s: State, x: number, from: number) => { let top = -99; level.solids.forEach((o, i) => { if (isGone(s, i) || o.kind === 'sill') return; const [ox, oy] = s.noon ? noonAt(s, i) : [0, 0]; if (x > o.x + ox - 0.1 && x < o.x + ox + o.w + 0.1 && o.y + oy + o.h <= from + 0.15) top = Math.max(top, o.y + oy + o.h); }); return top; };

export function play(goals: Goal[], p: Person, secs: number, from?: State) {
  const s = from ?? create(p.gentle), r = rnd(p.seed ?? 1), said: { type: string; t: number; i?: number; n?: number; x: number }[] = [];
  if (p.post !== undefined && !from) { const q = level.posts[p.post]; Object.assign(s, { x: q.x, y: q.y, post: p.post }); if (p.low) s.hp = 1; if (q.keeps !== undefined) { const t = s.noon!.tide!; t.by = t.kept = q.keeps; t.h = t.to = level.blooms[q.keeps].boat ?? level.blooms[q.keeps].y - TIDE.under; s.blooms[q.keeps] = true; s.glow[q.keeps] = 1; } }
  const past: State[] = [], lag = Math.max(1, Math.round(p.late * 120)); let at = 0, lost = 0, buoy = -1, hold = 0, rest = (p.first ?? 0) * 120, still = 0, most = 0, hurt = 0, wet = 0, early = 0.3, hops = 0;
  const begin = () => { at = 0; if (p.post !== undefined || s.post >= 0) while (at < goals.length - 1 && goals[at].x < s.x - 1 && !(goals[at].done && !goals[at].done!(s))) at++; };
  begin();
  for (let n = 0; n < secs * 120 && !s.won; n++) {
    past.push(clone(s)); if (past.length > lag) past.shift(); const old = past[0], g = goals[Math.min(at, goals.length - 1)], hp = s.hp, falls = s.falls;
    let x = 0, jump = false, dash = false;
    if (rest > 0) rest--;
    else if (g.till && !g.till(old)) { /* he waits */ }
    else {
      const ship = g.ship, on = ship !== undefined && s.ride === ship;
      if (on && g.hold !== undefined) { const [a, b] = spanOf(old, ship), m = (a + b) / 2, v = old.noon!.adrift!.v[ship], ahead = g.x - m - v * Math.abs(v) / 4.4, to = Math.abs(ahead) < 3 ? m : ahead > 0 ? b - 1.5 : a + 1.5; x = Math.abs(to - s.x) > 0.5 ? Math.sign(to - s.x) : 0; }
      else if (on) { const [a, b] = spanOf(old, ship), end = g.x > (a + b) / 2 ? b - 1.1 : a + 1.1, gone = Math.abs((g.x > s.x ? b : a) - g.x) < 2.4; const to = gone ? g.x + Math.sign(g.x - s.x) : end; x = Math.abs(to - s.x) > 0.4 ? Math.sign(to - s.x) : 0; }
      else {
        // In the water before the bank, which is too high for him: he looks for the buoy, and gets aboard from there.
        if (ship !== undefined && s.ride < 0 && !s.grounded && s.y < g.y - 1.5 && Math.abs(g.x - s.x) < 3) buoy = level.solids.findIndex((o, i) => o.kind === 'float' && o.h === 1 && Math.abs(o.x + noonAt(s, i)[0] - s.x) < 12); if (s.y > g.y - 1.5 || ship === undefined) buoy = -1;
        const aim = buoy < 0 ? g.x : level.solids[buoy].x + level.solids[buoy].w / 2, d = aim - s.x; x = Math.abs(d) > 0.35 ? Math.sign(d) : 0;
        if (ship !== undefined) { // she is not under him yet: he waits at the edge, on something that stands, and gets on when she is
          const [a, b, top] = spanOf(old, ship), here = s.x > a + 0.8 && s.x < b - 0.8, ahead = floorAt(s, s.x + x * 1.1, s.y); if (here && s.grounded && s.y < top - 0.2) { jump = true; hold = 40; x = 0; } else if (s.grounded && here && top <= s.y + 0.1) { /* she lies under him: on, over the edge */ } else if (s.grounded && ahead < s.y - 1 && g.y > s.y - 4 && !(a < s.x + 2.6 && b > s.x + 2 && top <= s.y + 0.1)) x = 0;
        }
        if (s.wet) { if (!x && s.y < g.y - 1) x = n % 240 < 120 ? 1 : -1; if (hops-- <= 0) hops = 26; jump = jump || hops > 12; }
        else if (s.grounded && x && hold <= 0) {
          const under = ship !== undefined ? spanOf(old, ship) : null, edge = !(under && s.x > under[0] + 0.8 && s.x < under[1] - 0.8) && floorAt(s, s.x + x * early, s.y) < s.y - 0.5, up = g.y > s.y + 0.3 && Math.abs(d) < 3.4 && ship === undefined;
          if (!g.low && (edge && g.y > s.y - 1.4 || up)) { hold = 26 + Math.floor(r() * 16); early = 0.25 + r() * 0.35; }
        }
        if (p.dash && s.grounded && r() < 0.004 && Math.abs(d) > 6 && ship === undefined && floorAt(s, s.x + x * 4, s.y) > s.y - 0.2) dash = true;
      }
    }
    // He has fallen from a stair, and what he wants is now over his head: back to where it begins.
    lost = s.grounded && ship0(g) && g.y > s.y + 2.7 && Math.abs(g.x - s.x) < 3 ? lost + 1 : 0; if (lost > 60 && at > 0) { at--; lost = 0; }
    // Whoever is in his way: he jumps and comes down on them. What leaps out of the water he lets go by first; its ring tells him.
    if (rest <= 0) level.spawns.forEach((sp, i) => {
      const e = old.enemies[i]; if (!e.alive) return; const way = Math.sign(g.x - s.x) || 1, q = (e.x - s.x) * way, dy = e.y - s.y;
      if (sp.kind === 'spoon') { const [, k] = spoonTime(sp, old.t), soon = k > (sp.every ?? SPOON.every) - 1.15 || k < SPOON.air; if (s.grounded && soon && spoonLive(old, sp) && (sp.x - s.x) * way > -0.5 && Math.abs(sp.x - s.x) < 5 && x) { const edge = floorAt(s, s.x + x * 0.75, s.y) < s.y - 0.5; if (edge || s.ride >= 0 && level.solids[s.ride].bow && Math.abs(sp.x - s.x) < 3) { x = edge ? 0 : -way; hold = 0; jump = false; } } return; }
      if (Math.abs(q) < 3.4 && s.grounded && q > -0.4 && dy < 1.9 && dy > -1 && (x || q < 2.6)) hold = Math.max(hold, 34); else if (!s.grounded && !s.wet && Math.abs(q) < 3 && dy < -0.2 && dy > -4 && s.vy < 4) x = Math.abs(e.x + e.vx * p.late - s.x) > 0.25 ? Math.sign(e.x + e.vx * p.late - s.x) : 0;
    });
    if (hold > 0) { hold--; jump = true; }
    step(s, { x, jump, dash }); if (s.hp < hp || s.falls > falls) hurt++; if (s.wet) wet++;
    for (const e of s.events) { said.push({ type: e.type, t: s.t, i: e.i, n: e.n, x: s.x }); if (e.type === 'respawn') { begin(); rest = 60; } if (e.type === 'post') rest = (p.wait ?? 0) * 120 * r(); }
    if (Math.abs(s.vx) < 0.5 && !rest && s.ride < 0) { still++; most = Math.max(most, still); } else still = 0;
    const h = goals[at]; if (h && (h.hold !== undefined ? isAboard(s, h.hold) || s.x > h.x + 16 : h.done ? h.done(s) : s.grounded && Math.abs(s.x - h.x) < (h.r ?? 0.8) && Math.abs(s.y - h.y) < 0.6) && at < goals.length - 1) at++;
  }
  return { s, t: s.playTime, won: s.won, hurt, wet: wet / 120, stood: most / 120, said, at };
}
