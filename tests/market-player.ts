/** People who walk through The Rattling Market for the first time. They see everything `late` seconds after it was so, go to the right, and press jump when something is in their way: a creature, a step, water. `timid` stops before every creature and waits until it goes away; `greedy` goes wherever something glitters (`GREEDY`); without `dash` nobody ever dashes. */
import { level, type Solid } from '../src/level';
import { AWNINGS, CELLAR, CRATES, FRONT, HANDLE, HILL, M, OPEN, TERRACE, UMBRELLAS } from '../src/levels/market';
import { HERO, step, type Input, type State } from '../src/sim';
import { spoonAt, spoonTime } from '../src/sim-cupboard';
import { late } from './night-lab';

export interface Who { late: number; secs?: number; dash?: boolean; timid?: boolean; /** places to go to first, one after the other; whoever does not get to one within 14 s gives it up */ to?: { x: number; y: number }[]; until?: (s: State) => boolean; /** he never leaves the water by himself, only hops along it */ hops?: boolean }
const firm = (o: Solid) => o.kind === 'ground' || o.kind === 'leaf';
/** Highest floor at x that is no higher than `y`. */
const floorAt = (x: number, y: number) => level.solids.reduce((m, o) => (firm(o) && x > o.x - 0.2 && x < o.x + o.w + 0.2 && o.y + o.h <= y + 0.05 ? Math.max(m, o.y + o.h) : m), -99);
const wallAt = (x: number, y: number) => level.solids.some(o => o.kind === 'ground' && x > o.x && x < o.x + o.w && y + 0.25 < o.y + o.h && y + HERO.h > o.y);
/** The places somebody greedy goes to: up the crates, all along the umbrellas, on to the hill, the handle, awnings, the front, and first of all down for the flame under the boards. */
export const GREEDY = [{ x: 27.8, y: -2.8 }, { x: 39.6, y: -3 }, { x: 52, y: -2.6 }, { x: 55, y: 0 }, ...CRATES.map(c => ({ x: (c[0] + c[1]) / 2, y: c[2] })), ...[4, 5, 6, 7, 6, 5, 4].map(i => ({ x: UMBRELLAS[i][0], y: UMBRELLAS[i][1] })), { x: 62.9, y: 6 }, ...[0, 1].map(i => ({ x: UMBRELLAS[i][0], y: UMBRELLAS[i][1] })), { x: 83.6, y: TERRACE[2] }, ...[2, 3].map(i => ({ x: UMBRELLAS[i][0], y: UMBRELLAS[i][1] })), { x: HILL.x, y: HILL.y }, { x: (HANDLE[0] + HANDLE[1]) / 2, y: HANDLE[2] }];
void AWNINGS; void CELLAR; void FRONT;

export function person(s: State, w: Who) {
  const see = late<{ x: number; y: number; vx: number; vy: number; grounded: boolean; wet: boolean; foes: { x: number; y: number; vx: number; kind: string; i: number }[] }>(w.late), said: string[] = []; let press = 0, held = 0, wait = 0, place = 0, since = 0, stuck = 0, lastX = s.x, back = 0, still = 0, longest = 0, hurts = 0, splash = -99, leapt = false, from = 0;
  for (let n = 0; n < (w.secs ?? 200) * 120 && !s.won && !w.until?.(s); n++) {
    const v = see({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, grounded: s.grounded, wet: s.wet, foes: s.enemies.flatMap((e, i) => (e.alive && Math.abs(e.x - s.x) < 9 ? [{ x: e.x, y: e.y, vx: e.vx, kind: level.spawns[i].kind, i }] : [])) });
    let g: { x: number; y: number } | null = null; if (w.to && place < w.to.length) { g = w.to[place]; if (s.grounded) for (from = place; from > 0 && w.to[from].y > s.y + 2.9 && w.to[from - 1].y >= 0; ) from--; g = w.to[from]; since++; if (from === place && Math.abs(s.x - g.x) < 0.9 && Math.abs(s.y - g.y) < 1.1 && (s.grounded || s.wet)) { place++; since = 0; continue; } if (since > 14 * 120) { said.push(`gave up ${w.to[place].x.toFixed(1)},${w.to[place].y}`); place++; since = 0; } }
    let dir: 1 | 0 | -1 = g ? (Math.abs(g.x - s.x) < 0.35 ? 0 : g.x > s.x ? 1 : -1) : 1, jump = false, dash = false;
    // Whoever has run into something for a while takes a run-up.
    if (Math.abs(s.x - lastX) > 0.6) { lastX = s.x; stuck = 0; } else stuck++; if (stuck > 200) { back = 45; stuck = 0; } if (back > 0) { back--; dir = (-dir || -1) as 1 | -1; }
    const w0 = dir || 1;
    if (v.wet || s.wet) {
      if (w.hops) { jump = n % 24 < 12; dir = 1; }
      else if (g && g.y < M.sea) { const dy = g.y - v.y; jump = dy > 0.2 && n % 40 < 8; }
      else { // To the nearest way out, and up.
        const out = OPEN.map(([a, b]) => [a, b, Math.min(Math.abs(a - s.x), Math.abs(b - s.x))] as const).sort((p, q) => p[2] - q[2]).filter(([a, b]) => clear(s.x, (a + b) / 2)).sort((p, q) => (g ? 0 : q[0] - p[0]))[0], inside = out && s.x > out[0] + 0.25 && s.x < out[1] - 0.25;
        if (out) { dir = inside ? (g ? (g.x > s.x ? 1 : -1) : 1) : s.x < out[0] + 0.5 ? 1 : -1; jump = inside ? n % 26 < 20 : n % 46 < 8; } }
    } else {
      const ahead = v.foes.filter(e => (e.x - s.x) * w0 > -0.4 && (e.x - s.x) * w0 < 6 && e.y < s.y + 1.4 && e.y > s.y - 1.2 && e.kind !== 'spoon').sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0], d = ahead ? (ahead.x - s.x) * w0 : 99, coming = ahead ? ahead.vx * w0 < 0 : false;
      const under = floorAt(s.x + w0 * 0.5, s.y), next = floorAt(s.x + w0 * 1.1, s.y), wall = [0.5, 0.8, 1.1].some(q => wallAt(s.x + w0 * q, s.y)), up = g && g.y > s.y + 0.7 && Math.abs(g.x - s.x) < 5.2, gap = !up && next < s.y - 1.3 && !(g && g.y < s.y - 1);
      if (w.timid && ahead && d < 5 && d > 0.6 && s.grounded && wait < 5 * 120) { wait++; if (coming || d > 3.4) { if (d < 3.2) dir = -w0 as 1 | -1; else dir = d > 4.2 ? w0 as 1 | -1 : 0; } } else if (!ahead) wait = 0;
      // A spoon: he waits for the ring and lets it pass.
      const sp = level.spawns.find(p => p.kind === 'spoon' && (p.x - s.x) * w0 > 0 && (p.x - s.x) * w0 < 3.4); if (sp && s.grounded) { const t = s.t - w.late, k = spoonTime(sp, t)[1], every = sp.every ?? 3.4; if (spoonAt(sp, t)[2] || k > every - 0.75) { if ((sp.x - s.x) * w0 < 3) dir = 0; press = 0; } else if (gap) { press = 46; } }
      else if (s.grounded && press <= 0 && back <= 0) { if (dir && (wall || gap) || d < (coming ? 3.1 : 2.4) && dir || up) { press = up || wall || gap ? 46 : 34; held = 0; } }
      if (w.dash && s.grounded && !ahead && !gap && !wall && n % 260 === 0 && !g) dash = true; void under;
      if (g && !s.grounded && Math.abs(g.x - s.x) < 0.5) dir = 0;
    }
    if (s.wet) leapt = jump; else if (leapt) { jump = s.vy > 0; if (!jump) leapt = false; }
    if (press > 0) { press--; held++; jump = press > 4; }
    const hp = s.hp, post = s.post, f = s.falls; step(s, { x: dir, jump, dash } as Input); if (Math.abs(s.vx) < 0.5 && s.grounded) { still++; longest = Math.max(longest, still); } else still = 0;
    if (s.hp < hp) { hurts++; said.push(`hurt@${s.x.toFixed(0)},${s.y.toFixed(0)}`); } if (s.falls > f) said.push(`out@${s.x.toFixed(0)}`); if (s.post > post) said.push(`post${s.post + 1} ${s.t.toFixed(0)}s`); for (const e of s.events) if (e.type === 'splash' && s.wet) { if (s.x - splash > 3 || splash > s.x + 3) said.push(`wet@${s.x.toFixed(0)}`); splash = s.x; } else if (e.type === 'stomp') said.push(`cup@${s.x.toFixed(0)}${e.n && e.n > 1 ? `x${e.n}` : ''}`); else if (e.type === 'relic') said.push(`flame${e.i! + 1}`);
  }
  return { said, hurts, place, longest: longest / 120, t: s.t };
}
/** Nothing solid in the water between two places. */
const clear = (a: number, b: number) => !level.solids.some(o => o.kind === 'ground' && o.y + o.h > -0.6 && o.y < -3 && o.x < Math.max(a, b) && o.x + o.w > Math.min(a, b));
