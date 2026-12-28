/** Somebody plays Dear Night. He knows what stands still, and sees whatever moves (letters, umbrellas, the spoon, the lamp) `late` seconds late. */
import { level } from '../src/level';
import { LETTERS_AT as A } from '../src/levels/letters';
import { HERO, clone, create, isGone, noonAt, step, type State } from '../src/sim';
import { holdOf } from '../src/sim-letter';
import { lampAt, spoonLive, spoonTime, SPOON } from '../src/sim-cupboard';

export interface Person { late: number; seed?: number; gentle?: boolean; post?: number; /** one heart left */ low?: boolean; /** he stands so long on every letter before he goes on */ stay?: number; /** and so long at every stop */ wait?: number; first?: number; /** he uses the dash when a jump comes out too short */ dash?: boolean; /** he wants every Old Flame */ greedy?: boolean; /** he does nothing about whatever flies about */ blind?: boolean }
export const rnd = (seed: number) => { let a = (seed + 1) * 0x9e3779b1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Where he wants to stand next: on the ground at (x, y), or on any of these letters. `relic`: he takes this flame on the way, from the letter he is on. */
export interface Goal { x?: number; y?: number; on?: number[]; relic?: number; stay?: number }
const g = (x: number, y: number): Goal => ({ x, y }), l = (...on: number[]): Goal => ({ on }), all = () => level.solids.flatMap((o, i) => (o.kind === 'letter' && o.my === undefined ? [i] : []));
export const way = (greedy = false): Goal[] => { const still = all().filter(i => i !== A.back), row = still.slice(0, 6), out = still.slice(6, 11), up = still.slice(11, 15), big = still.slice(15);
  return [g(10, 1), ...row.map((i, k): Goal => (greedy && k === 2 ? { on: [i], relic: 0, stay: 9 } : l(i))), g(41, 3.6), g(47, 3.6), ...out.slice(0, 3).map(i => l(i)), g(67, 5.2), ...out.slice(3).map(i => l(i)), g(83, 6.8), g(88.6, 6.8), l(...A.one), g(99.4, 8), g(103.2, 8), g(104.8, 8), l(...A.two), l(...A.three), g(121, 8.6), g(125.8, 8.6), ...up.slice(0, 3).map(i => l(i)), g(136, 18.4), g(137.2, 18.4), l(up[3]), g(146.4, 22.6), g(151.4, 22.6), ...big.map(i => l(i)), g(176, 36.4), g(178.8, 36.4), g(186, 36.8), g(191, 36.8)]; };
interface Spot { x0: number; x1: number; top: number; i: number }
/** How high he gets with one jump, and how far he trusts it. */
const REACH = 2.95;
function spots(s: State, goal: Goal, y: number): Spot | null {
  if (!goal.on) return { x0: goal.x! - 0.5, x1: goal.x! + 0.5, top: goal.y!, i: -1 };
  let best: Spot | null = null, worth = -99; for (const i of goal.on) { if (isGone(s, i) || s.noon!.letter!.t[i] > holdOf(s, i) - 0.7) continue; const o = level.solids[i], [x, dy] = noonAt(s, i), top = o.y + dy + o.h; if (top > y + REACH || top < y - 5) { if (goal.on.length > 1) continue; } const w = -Math.abs(top - y - 0.6); if (w > worth) { worth = w; best = { x0: o.x + x, x1: o.x + x + o.w, top, i }; } } return best;
}
/** `goal`: which one he has just reached. */
export function play(p: Person, secs: number, from?: State, goal = -1) {
  const s = from ?? create(p.gentle), goals = way(p.greedy), r = rnd(p.seed ?? 1); if (p.post !== undefined && !from) { const q = level.posts[p.post]; Object.assign(s, { x: q.x, y: q.y, post: p.post }); } if (p.low) s.hp = 1;
  const past: State[] = [], lag = Math.max(1, Math.round(p.late * 120));
  let at = 0, hold = 0, rest = (p.first ?? 0) * 120, stood = 0, under = -9, slip = 0.3 + r() * 0.3, tries = 0, hurt = 0, falls = 0, most = 0, idle = 0, want: Spot | null = null, wet = 0; const log: string[] = [];
  const begin = () => { const x = s.x; at = 0; goals.forEach((q, k) => { if (!q.on && q.x! <= x + 0.6 && Math.abs(q.y! - s.y) < 1.5) at = k; }); };
  begin(); if (goal >= 0) at = goal;
  for (let n = 0; n < secs * 120 && !s.won; n++) {
    past.push(clone(s)); if (past.length > lag) past.shift(); const old = past[0], hp = s.hp; let q = goals[Math.min(at, goals.length - 1)], x = 0, jump = false, dash = false;
    if (s.grounded) { const now = s.ride; if (now !== under) { under = now; stood = 0; } stood += 1 / 120; } else under = -9;
    if (rest > 0) rest--;
    else {
      // In the pool: back to the pier, or up on to the nearest letter that lies there.
      if (s.wet || s.y < -0.95 && s.x > A.pool.x && s.x < A.pool.x + A.pool.w) { const near = s.x < 15 ? 0 : -1; const to = near === 0 ? 10.5 : (() => { let b = 13, d = 99; for (const i of A.row) if (!isGone(old, i)) { const m = level.solids[i].x + 1.3; if (Math.abs(m - s.x) < d) { d = Math.abs(m - s.x); b = m; } } return b; })(); x = Math.abs(to - s.x) > 0.3 ? Math.sign(to - s.x) : 0; if (hold <= -6) hold = s.x < 15 ? 22 : 40; }
      else {
        const letter = s.ride >= 0 && level.solids[s.ride].kind === 'letter', left = letter ? holdOf(s, s.ride) - s.noon!.letter!.t[s.ride] : 9; const seen = spots(old, q, s.y); if (seen && (s.grounded || !want || want.i === seen.i)) want = seen; else if (s.grounded) want = null;
        const t = want;
        if (!t) x = 0;
        else if (s.grounded) {
          const mid = (t.x0 + t.x1) / 2, way = Math.sign(mid - s.x) || 1, o = letter ? level.solids[s.ride] : null, [nx] = letter ? noonAt(s, s.ride) : [0], a = o ? o.x + nx : -999, b = o ? o.x + nx + o.w : 999, me = (a + b) / 2;
          const stay = q.stay ?? p.stay ?? 0;
          if (letter && q.relic !== undefined && !s.relics[q.relic] && q.on!.includes(s.ride)) { x = 0; if (left < 0.35 && Math.abs(level.relics[q.relic].x - s.x) < 2) { hold = 40; } }
          else if (letter && stood < Math.min(stay, holdOf(s, s.ride) - 0.35)) x = Math.abs(me - s.x) > 0.3 ? Math.sign(me - s.x) : 0;
          else if (t.i < 0 && !letter && Math.abs(t.top - s.y) < 0.35 && floor(s, s.x + way * 0.9, s.y) > s.y - 0.4) { x = Math.abs(mid - s.x) > 0.25 ? way : 0; if (x && hold < -4 && wall(s, x)) hold = 36; } // over flat ground, and over what stands on it
          else {
            const edge = letter ? (way > 0 ? b : a) : edgeOf(s, way), off = (edge - s.x) * way, clear = p.blind || safe(old, s, mid, t.top, letter), high = t.top <= s.y + REACH;
            if (off > slip + 0.12) x = way; else x = 0;
            if (off <= slip + 0.15 && (letter ? left < 0.25 || high : high && clear && t.top > s.y - 4.2)) { hold = t.top > s.y - 0.8 ? 44 : 30; slip = 0.15 + r() * 0.35; x = way; }
          }
        } else {
          const relic = q.relic !== undefined && !s.relics[q.relic] ? level.relics[q.relic] : null, mid = relic && s.vy > -4 ? relic.x : (t.x0 + t.x1) / 2, d = mid - s.x; x = Math.abs(d) > 0.3 ? Math.sign(d) : 0;
          if (p.dash && s.canDash && s.vy < -2 && Math.abs(d) > 2.6 && s.y < t.top + 1.2 && s.y > t.top - 0.6 && !s.jumping) dash = true;
        }
      }
      // Whoever is in his way on the ground.
      if (!p.blind && s.grounded && s.ride < 0) level.spawns.forEach((sp, i) => { if (sp.kind !== 'spoon' || !old.enemies[i].alive || !x) return; const [, k] = spoonTime(sp, old.t), soon = k > (sp.every ?? SPOON.every) - 0.75 || k < SPOON.air; if (soon && spoonLive(old, sp) && (sp.x - s.x) * x > 0 && Math.abs(sp.x - s.x) < 3.2) { x = 0; if (hold > 0) hold = 0; } });
    }
    if (hold > 0) jump = true; hold--;
    step(s, { x, jump, dash }); if (s.hp < hp) hurt++; if (s.wet) wet++;
    for (const e of s.events) { if (e.type === 'fall') { falls++; log.push(`fall ${s.falls} goal ${at} ${e.x.toFixed(1)}`); } if (e.type === 'hurt') log.push(`hurt ${s.x.toFixed(1)},${s.y.toFixed(1)} goal ${at}`); if (e.type === 'respawn') { begin(); rest = 50; hold = 0; want = null; tries++; } if (e.type === 'post') rest = (p.wait ?? 0) * 120 * r(); }
    if (Math.abs(s.vx) < 0.5 && s.ride < 0 && rest <= 0) most = Math.max(most, ++idle); else idle = 0;
    q = goals[at]; if (q && at < goals.length - 1 && s.grounded) {
      if (q.on ? q.on.includes(s.ride) && true : Math.abs(s.x - q.x!) < 0.9 && Math.abs(s.y - q.y!) < 0.3) { if (!(q.relic !== undefined && !s.relics[q.relic] && q.on!.includes(s.ride))) at++; }
      // On something further on than he had thought.
      else for (let k = at + 1; k < goals.length; k++) if (goals[k].on?.includes(s.ride)) { at = k + 1; break; }
      // Or he has fallen on to something further back.
      if (s.ride < 0 && goals[at]?.on) for (let k = at - 1; k > 0; k--) { const b = goals[k]; if (!b.on && Math.abs(b.y! - s.y) < 0.3 && Math.abs(b.x! - s.x) < 7) { let last = k; for (let j = k; j < at; j++) if (!goals[j].on && Math.abs(goals[j].y! - s.y) < 0.3 && goals[j].x! < s.x + 7) last = j; if (last < at - 1) at = last; break; } }
    }
  }
  return { s, t: s.playTime, won: s.won, hurt, falls, log, at, stood: most / 120, tries, wet: wet / 120 };
}
/** Something stands in his way. */
const wall = (s: State, way: number) => level.solids.some(o => o.kind === 'ground' && o.y + o.h > s.y + 0.3 && o.y + o.h < s.y + 2.6 && (way > 0 ? o.x - s.x > 0 && o.x - s.x < 1.1 : s.x - o.x - o.w > 0 && s.x - o.x - o.w < 1.1));
/** The highest floor under a point that he can step on to, and where the ground he stands on ends. */
function floor(s: State, x: number, y: number) { let top = -99; level.solids.forEach((o, i) => { if (o.kind !== 'ground' && o.kind !== 'leaf' || isGone(s, i)) return; if (x > o.x - 0.05 && x < o.x + o.w + 0.05 && o.y + o.h <= y + 0.1) top = Math.max(top, o.y + o.h); }); return top; }
function edgeOf(s: State, way: number) { let x = s.x; for (let k = 0; k < 60; k++) { x += way * 0.15; if (floor(s, x, s.y) < s.y - 0.4 || level.solids.some(o => o.kind === 'ground' && x > o.x - 0.35 && x < o.x + o.w + 0.35 && o.y + o.h > s.y + 0.3 && o.y < s.y + HERO.h)) return x; } return x; }
/** Whether nothing that flies about is on the way there. Only asked where he can wait. */
function safe(old: State, s: State, x: number, y: number, letter: boolean) {
  if (letter) return true; const a = Math.min(s.x, x) - 1.2, b = Math.max(s.x, x) + 1.2; return level.spawns.every((sp, i) => { const e = old.enemies[i]; if (!e.alive || sp.x < a || sp.x > b) return true; if (sp.kind === 'brolly') return e.y > Math.max(s.y + 4.3, y + 1.2) || e.y < Math.min(s.y, y) - 0.4; if (sp.kind === 'swing') { const [q] = lampAt(sp, old); return Math.abs(q - sp.x) > 1.1 && (q - sp.x) * Math.cos(2 * Math.PI * (old.t / (sp.every ?? 3.2) + (sp.phase ?? 0))) > 0; } return true; });
}
