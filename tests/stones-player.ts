/** Imperfect players for The Forgetful Stones. They know the land and the one rule; creatures they see `late` seconds late. */
import { level } from '../src/level';
import { DT, clone, create, isGone, noonAt, step, type State } from '../src/sim';
import { inPool } from '../src/sim-base';
import { heapOf, heapSince, starLit } from '../src/sim-star';

export interface Kind { late: number; /** never dashes */ walks?: boolean; /** which heaps he bothers with, besides the first */ wants?: number[]; /** seconds he looks about on each new footing */ look?: number; /** stands still for so long at each flower he has woken */ rests?: number; /** share of his jumps that go wrong */ slips?: number; seed?: number; gentle?: boolean; post?: number; limit?: number; /** starts hurt */ hurt?: boolean }
export interface Tale { s: State; secs: number; hurts: { x: number; y: number; t: number; why: string }[]; rose: (number | null)[]; far: string }
interface Place { x0: number; x1: number; y: number; solid: boolean }
export const place = (s: State, i: number): Place => { const o = level.solids[i], [x, y] = s.noon && o.kind === 'star' ? noonAt(s, i) : [0, 0]; return { x0: o.x + x, x1: o.x + o.w + x, y: o.y + o.h + y, solid: o.kind === 'ground' }; };
/** Whether a careful jump takes him from one to the other. */
function reach(a: Place, b: Place) { const up = b.y - a.y, gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1); if (up < 0 && b.x0 > a.x0 - 0.6 && b.x1 < a.x1 + 0.6) return false; return up <= 2.35 && gap <= (up > 1.5 ? 3 : up > 0 ? 4 : 4.8); }
/** The next footing on the way from `from` to `to`, fewest jumps first. */
function route(s: State, from: number, to: number) {
  const n = level.solids.length, prev = new Array<number>(n).fill(-1), all = level.solids.map((_, i) => place(s, i)), q = [from]; prev[from] = from;
  for (let k = 0; k < q.length; k++) { const a = q[k]; if (a === to) break; for (let i = 0; i < n; i++) if (prev[i] < 0 && !isGone(s, i) && level.solids[i].h < 30 && Math.abs(all[i].x0 - all[a].x0) < 80 && reach(all[a], all[i])) { prev[i] = a; q.push(i); } }
  if (prev[to] < 0) return -1; let i = to; while (prev[i] !== from) i = prev[i]; return i;
}
export function play(k: Kind): Tale {
  const s = create(k.gentle), L = level; if (k.post !== undefined && k.post >= 0) { const p = L.posts[k.post]; Object.assign(s, { post: k.post, x: p.x, y: p.y }); if (k.post >= 0) heapOf(0).forEach(i => { s.noon!.star!.lit[i] = true; }); s.noon!.star!.since[0] = 60; }
  if (k.hurt) s.hp = 1;
  let seed = k.seed ?? 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, seen: State[] = [], tale: Tale = { s, secs: 0, hurts: [], rose: L.heaps!.map(() => null), far: '' };
  const cliff = L.solids.findIndex(o => o.kind === 'ground' && L.goal.x > o.x && L.goal.x < o.x + o.w), done = new Set<number>(), rested = new Set<number>();
  let hold = 0, rest = 0, foot = -1, was = -2, look = 0, to = -1, stay = 0, late = 0, dash = 0, pick = -1;
  for (let n = 0; n < (k.limit ?? 200) * 120 && !s.won; n++) {
    seen.push(clone(s)); if (seen.length > k.late * 120 + 1) seen.shift(); const old = seen[0]; let x = 0, d = false; if (hold > 0) { if (!--hold) rest = 4; } else if (rest > 0) rest--; if (dash > 0) dash--;
    const press = (h = 52) => { if (hold <= 0 && rest <= 0) hold = Math.round(h * (rnd() < (k.slips ?? 0) ? 0.45 : 1)); };
    L.blooms.forEach((b, i) => { if (k.rests && s.glow[i] > 0 && !rested.has(i)) { rested.add(i); stay = k.rests; } });
    if (s.grounded) { foot = s.ride >= 0 ? s.ride : L.solids.findIndex((_, i) => { if (isGone(s, i)) return false; const p = place(s, i); return s.x + 0.35 > p.x0 && s.x - 0.35 < p.x1 && Math.abs(p.y - s.y) < 0.05; }); if (foot !== was) { was = foot; look = k.look ?? 0; late = rnd() * 0.3; } }
    if (foot >= 0) {
      // What he is about: a heap he wants that is near, or the ride he is on, or the way to the cliff.
      let aim = cliff, ride = false; const p = place(s, foot);
      for (let g = 0; g < L.heaps!.length; g++) {
        const mine = heapOf(g), t = heapSince(s, g); if (t && tale.rose[g] === null) tale.rose[g] = n * DT; if (t) { if (g && L.solids[foot].group === g && t < (L.heaps![g].secs ?? 0) + 1.7) { ride = true; aim = mine[g === 1 ? 4 : 8]; } if (g && t > 9) done.add(g); continue; }
        if (g && !k.wants?.includes(g) || done.has(g)) continue; const xs = mine.map(i => L.solids[i].x); if (s.x < Math.min(...xs) - 3 || s.x > Math.max(...xs) + 8) continue;
        const left = mine.filter(i => !starLit(s, i)).sort((a, b) => Math.abs(place(s, a).x0 + 1.4 - s.x) + Math.abs(place(s, a).y - s.y) - Math.abs(place(s, b).x0 + 1.4 - s.x) - Math.abs(place(s, b).y - s.y)); if (left.length) { if (!left.includes(pick)) pick = left[0]; aim = pick; break; }
      }
      if (s.grounded) {
        if (stay > 0) { stay -= DT; to = -1; } else if (look > 0) { look -= DT; to = -1; }
        else if (aim === foot) { to = -1; x = ride ? (Math.abs((p.x0 + p.x1) / 2 - s.x) > 0.6 ? Math.sign((p.x0 + p.x1) / 2 - s.x) : 0) : 1; }
        else {
          to = route(s, foot, aim); if (to < 0) { to = -1; if (ride) x = 0; else x = Math.sign(place(s, aim).x0 - s.x); }
          else {
            const q = place(s, to), up = q.y - s.y, right = q.x0 + q.x1 > 2 * s.x, over = s.x > q.x0 + 0.2 && s.x < q.x1 - 0.2;
            if (up <= 0.02 && !over && (right ? q.x0 - p.x1 : p.x0 - q.x1) < 0.5) x = right ? 1 : -1;
            else if (over) { if (up > 0.02) press(); else x = right ? 1 : -1; }
            else { x = right ? 1 : -1; const near = right ? q.x0 - s.x : s.x - q.x1, edge = right ? p.x1 - s.x : s.x - p.x0; if (q.solid && up > 0.2 ? near < 1.5 : edge < 0.35 + late || near < 0.4) press(); }
          }
        }
      } else if (to >= 0) { const q = place(s, to), m = q.x1 - q.x0 > 6 ? Math.max(q.x0 + 1.2, Math.min(q.x1 - 1.2, s.x)) : (q.x0 + q.x1) / 2, wall = q.solid && s.y < q.y - 0.1 && q.y > s.y; x = Math.abs(m - s.x - s.vx * 0.05) < 0.3 ? 0 : Math.sign(m - s.x); if (wall && s.vy > 0) x = Math.sign(m - s.x); { const p = place(s, Math.max(0, foot)), fall = Math.max(0, s.y - p.y), tt = s.vy > 0 ? 1 : (Math.sqrt(s.vy * s.vy + 105 * fall) + s.vy) / 52.5; if (m > p.x1 && s.x < p.x1 && s.vy <= 0 && s.x + s.vx * tt < q.x0 && q.y <= p.y + 0.5) x = s.x + 1.2 > p.x1 ? -1 : 0; } if (!k.walks && s.vy < -3 && s.canDash && Math.abs(m - s.x) > (q.x1 - q.x0) / 2 + 0.8 && s.y > q.y + 0.2) d = true; }
    }
    // Creatures come first: on to the plain ones, through the prickly ones, or over them.
    for (let i = 0; i < s.enemies.length; i++) {
      const e = old.enemies[i], sp = L.spawns[i]; if (!e.alive || !s.enemies[i].alive || sp.kind === 'drifter' || Math.abs(e.y - s.y) > 1.6) continue; const ahead = e.x + e.vx * (e.roam > 0.4 ? 3 : 0) * k.late - s.x, night = inPool(old, e.x, e.y), sharp = (sp.sharp || sp.kind === 'ray') && !night; if (sp.kind === 'ray' && night) continue; // a sunbeam that lies down is nothing to him
      if (Math.abs(ahead) > 5 || !s.grounded && !(sharp && !k.walks)) { if (!s.grounded && !sharp && Math.abs(ahead) < 2.2 && s.vy < 2) { x = Math.abs(ahead) < 0.2 ? 0 : Math.sign(ahead); hold = Math.max(hold, 2); } continue; }
      if (sharp && !k.walks) { if (Math.abs(ahead) < 2.9 && dash <= 0) { x = Math.sign(ahead); d = true; dash = 60; } }
      else if (sharp) { if (Math.abs(ahead) < 2.6) { x = Math.sign(ahead); press(50); } else x = 0; }
      else if (Math.abs(ahead) < 3.1) { x = Math.sign(ahead); press(24); }
    }
    step(s, { x, jump: hold > 0, dash: d });
    for (const e of s.events) if (e.type === 'hurt' || e.type === 'fall') { let near = -1, nd = 9; s.enemies.forEach((c, i) => { const q = Math.hypot(c.x - e.x, c.y - e.y); if (c.alive && q < nd) { nd = q; near = i; } }); tale.hurts.push({ x: +e.x.toFixed(1), y: +e.y.toFixed(1), t: +(n * DT).toFixed(1), why: e.type === 'fall' ? 'fall' : near < 0 ? '?' : `${L.spawns[near].sharp ? 'sharp ' : ''}${L.spawns[near].kind} ${L.spawns[near].x}` }); } else if (e.type === 'respawn') { seen.length = 0; hold = 0; to = foot = -1; was = -2; }
    tale.secs = n * DT;
  }
  tale.far = `${s.x.toFixed(1)},${s.y.toFixed(1)} foot ${foot} to ${to}`; return tale;
}
