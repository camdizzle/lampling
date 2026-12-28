/** Somebody plays the Fleet of Beds. He knows the still land as everybody does, sees whatever moves (the beds he is not on, the spoons, the walkers) `late` seconds late, and walks towards what he wants next: on a bed that is all it takes to steer it. */
import { level } from '../src/level';
import { bedAt, inBed } from '../src/sim-adrift';
import { SPOON, spoonFrom, spoonLive, spoonTime } from '../src/sim-cupboard';
import { clone, create, isGone, noonAt, step, type Input, type State } from '../src/sim';

export interface Person { late: number; dash?: boolean; seed?: number; gentle?: boolean; post?: number; low?: boolean; /** he looks round for up to so long at every stop */ wait?: number; first?: number; /** he hops along the surface and never rides */ hops?: boolean; /** he stands still until every spoon he can see is down, and goes on only then */ timid?: boolean; /** he does not look at spoons at all */ blind?: boolean; /** he wants every flower, every flame, and whatever motes hang on the way */ greedy?: boolean }
export const rnd = (seed: number) => { let a = (seed + 1) * 0x9e3779b1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** What he wants next. `high`: he has to leap for it there. `done`: he has it; without it he only has to come past. `secs`: so long he tries, then he lets it be. */
export interface Goal { x: number; y?: number; high?: number; done?: (s: State) => boolean; secs?: number }
/** The way of somebody who looks for nothing, and of somebody who wants it all. */
export const way = (greedy = false): Goal[] => greedy ? [
  ...[0, 1].map(k => flower(k)), flame(0), flower(2), { x: 56.6, done: s => inBed(s) >= 0 && s.x > 55.6 }, flame(1), ...[3, 4, 5, 6].map(k => flower(k)), flame(2), ...[7, 8, 9].map(k => flower(k)), { x: level.goal.x },
] : [{ x: level.goal.x }];
const flower = (k: number): Goal => ({ x: level.blooms[k].x, done: s => s.blooms[k], secs: 25 }), flame = (k: number): Goal => ({ ...level.relics[k], high: level.relics[k].y, done: s => s.relics[k], secs: 40 });
/** What is under a point, and how high. */
const floorAt = (s: State, x: number, from: number) => { let top = -99; level.solids.forEach((o, i) => { if (isGone(s, i)) return; const [ox, oy] = noonAt(s, i); if (x > o.x + ox - 0.1 && x < o.x + ox + o.w + 0.1 && o.y + oy + o.h <= from + 0.15) top = Math.max(top, o.y + oy + o.h); }); return top; };
/** The next thing in his way: how far off its face is, and how high its top. */
function wallAt(s: State, dir: number): [far: number, top: number] | null { let best: [number, number] | null = null; for (const o of level.solids) if (o.kind === 'ground' && o.y + o.h > s.y + 0.25 && o.y < s.y + 1.05) { const d = dir > 0 ? o.x - s.x : s.x - o.x - o.w; if (d > -0.1 && (!best || d < best[0])) best = [d, o.y + o.h]; } return best; }

export function play(p: Person, secs: number, from?: State, goals = way(p.greedy)) {
  const s = from ?? create(p.gentle), r = rnd(p.seed ?? 1), said: { type: string; t: number; i?: number; n?: number; x: number }[] = [], past: State[] = [], lag = Math.max(1, Math.round(p.late * 120));
  if (p.post !== undefined && !from) { const q = level.posts[p.post]; Object.assign(s, { x: q.x, y: q.y, post: p.post }); if (p.low) s.hp = 1; }
  let at = 0, since = 0, hold = 0, rest = (p.first ?? 0) * 120, hurt = 0, wet = 0, still = 0, most = 0, early = 1.2, hops = 0, scared = 0; while (at < goals.length - 1 && goals[at].x < s.x - 3) at++;
  for (let n = 0; n < secs * 120 && !s.won; n++) {
    past.push(clone(s)); if (past.length > lag) past.shift(); const old = past[0], g = goals[at], hp = s.hp, falls = s.falls, dir = Math.sign(g.x - s.x) || 1, off = Math.abs(g.x - s.x), bed = inBed(s); let x = off > 0.45 ? dir : 0, jump = false, dash = false;
    if (rest > 0) { rest--; x = 0; }
    else {
      if (p.hops) { if (hops-- <= 0) hops = r() < 0.3 ? 50 : 26; jump = hops > 10 && (s.wet || s.bob > 0 || s.jumping); }
      else if (s.wet) { // he keeps himself up; whatever comes for him, he gets on it
        const b = level.solids.findIndex((o, i) => o.kind === 'adrift' && Math.abs(bedAt(old, i)[0] + o.w / 2 - s.x) < 9); if (b >= 0) { const [a, c] = bedAt(old, b), m = Math.max(a + 0.7, Math.min(c - 0.7, s.x)); x = Math.abs(m - s.x) > 0.3 ? Math.sign(m - s.x) : 0; }
        if (hold < -8) hold = 34;
      }
      // Over the water he wants to be on a bed that has not come yet: he waits at the edge for it.
      const ahead = floorAt(s, s.x + dir * 0.9, s.y), b = level.solids.findIndex((o, i) => o.kind === 'adrift' && Math.abs(o.x + o.w / 2 - s.x) < 60 && s.x > (o.x0 ?? 0) - 1.4 && s.x < (o.x1 ?? 0) - 1);
      if (!p.hops && s.grounded && bed < 0 && x && ahead < -2 && b >= 0) { const [a, c] = bedAt(old, b), near = dir > 0 ? a - s.x < 2.4 && c > s.x + 1.6 : s.x - c < 2.4 && a < s.x - 1.6; if (!near && still < 360) x = 0; }
      const w = wallAt(s, dir); if (s.grounded && hold < -2 && w && x && w[0] < early && w[1] - s.y < 3.2) { hold = 34 + Math.floor(r() * 14); early = 0.7 + r() * 1.1; }
      if (s.grounded && x && bed < 0 && ahead < s.y - 0.5 && ahead < -2 && level.solids.some(o => o.kind === 'ground' && o.y + o.h > 1 && (dir > 0 ? o.x > s.x && o.x < s.x + 6 : o.x + o.w < s.x && o.x + o.w > s.x - 6) && o.y + o.h < s.y + 2)) hold = Math.max(hold, 40);
      if (g.high !== undefined && off < 0.9 && s.grounded && hold < -20) hold = 44;
      if (p.dash && s.grounded && r() < 0.004 && x && off > 6 && floorAt(s, s.x + x * 4, s.y) > s.y - 0.3) dash = true;
      if (!p.hops) for (const [i, sp] of level.spawns.entries()) {
        const e = old.enemies[i], q = (e.x - s.x) * dir, dy = e.y - s.y; if (!e.alive) continue;
        if (sp.kind === 'spoon') { if (p.blind || !s.grounded) continue; const [leap, t] = spoonTime(sp, old.t), every = sp.every ?? SPOON.every, ring = t > every - SPOON.ring, up = t < SPOON.air; if (!spoonLive(old, sp) || !e.roam || !ring && !up) continue; const start = spoonFrom(sp, ring ? leap + 1 : leap), a = (Math.min(start[1], sp.x * 2 - start[1]) - s.x) * dir, c = (Math.max(start[1], sp.x * 2 - start[1]) - s.x) * dir, lo = Math.min(a, c), hi = Math.max(a, c);
          if (hi > -1 && lo < (p.timid ? 9 : 5.5)) { x = lo < 3.2 && bed >= 0 ? -dir : 0; if (bed >= 0 && lo >= 3.2) { const [l, m] = bedAt(s, bed), mid = (l + m) / 2 - s.x; x = Math.abs(mid) > 0.4 ? Math.sign(mid) : 0; } if (hold < 30) hold = Math.min(hold, 0); } continue; }
        if (sp.kind === 'brolly') { if (s.grounded && s.y < 3 && q > 0 && q < 4 && e.y > s.y - 0.4 && e.y < s.y + 2.6 && x && scared < 400) { scared++; x = 0; hold = Math.min(hold, 0); } continue; }
        if (Math.abs(q) < 3.2 && q > -0.4 && s.grounded && Math.abs(dy) < 1.2) hold = Math.max(hold, 34); else if (!s.grounded && !s.wet && Math.abs(q) < 3 && dy < -0.2 && dy > -4 && s.vy < 4) x = Math.abs(e.x + e.vx * p.late - s.x) > 0.25 ? Math.sign(e.x + e.vx * p.late - s.x) : 0;
      }
    }
    if (hold > 0) jump = true; hold--;
    const inp: Input = { x, jump, dash }; step(s, inp); since++; if (s.hp < hp || s.falls > falls) hurt++; if (s.wet) wet++; if (Math.abs(s.vx) < 0.5 && !rest && inBed(s) < 0) { still++; most = Math.max(most, still); } else still = 0;
    for (const e of s.events) { said.push({ type: e.type, t: s.t, i: e.i, n: e.n, x: s.x }); if (e.type === 'respawn') { rest = 60; at = 0; while (at < goals.length - 1 && (goals[at].done?.(s) || !goals[at].done && goals[at].x < s.x)) at++; since = 0; } if (e.type === 'post' || e.type === 'aboard' && p.timid) rest = (p.wait ?? 0) * 120 * r(); }
    if (at < goals.length - 1 && (g.done ? g.done(s) : dir * (g.x - s.x) < 0.5) || g.secs !== undefined && since > g.secs * 120) { at++; since = 0; }
  }
  return { s, t: s.playTime, won: s.won, hurt, wet: wet / 120, stood: most / 120, said };
}
