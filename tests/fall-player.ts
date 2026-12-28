/** Imperfect people in The Falling Wood. They press real buttons, never dash, and see everything that moves late. */
import { levels, type Solid } from '../src/level';
import { clone, create, isGone, solidOffset, step, type State } from '../src/sim';
export const L = levels.find(l => l.id === 'fall')!;
export interface Person {
  /** Sees everything this many seconds late. */ late: number;
  /** Stands and looks this long before going on; at most 0.8 s on a leaf, and he hurries once he is low. */ pause?: number;
  /** Lets a creature drift out of his way before he jumps. */ wary?: boolean;
  /** Aims up to this many units beside the middle of a leaf, and lets go of the jump at odd moments. */ clumsy?: number;
}
export interface Told { s: State; time: number; falls: number[]; hurts: { x: number; /** seconds since the last post or return */ after: number }[]; stuck: boolean }
export const GREAT = L.solids.findIndex(o => o.sways !== undefined);
/** Where a road goes on: the forks, and the columns, each with its leaves. */
interface Spot { x0: number; x1: number; ids: number[]; drift: boolean }
export const FORKS = [[-14, 11], [19.4, 24.6], [38, 48], [69.6, 80], [105, 114], [150.2, 154.6]];
export const spots: Spot[] = FORKS.map(([x0, x1]) => ({ x0, x1, drift: false, ids: [L.solids.findIndex(o => o.kind === 'ground' && Math.abs(o.x - x0) < 0.01 && Math.abs(o.x + o.w - x1) < 0.01)] }));
L.solids.forEach((o, i) => { if (o.kind !== 'drift' || i === GREAT) return; const p = spots.find(p => p.drift && Math.abs(p.x0 - o.x) < 0.01); if (p) p.ids.push(i); else spots.push({ x0: o.x, x1: o.x + o.w, ids: [i], drift: true }); });
spots.sort((a, b) => a.x0 - b.x0);
export const mid = (p: Spot) => (p.x0 + p.x1) / 2;
export const topAt = (o: Solid, s: State, i: number) => o.y + o.h + solidOffset(o, s.t, 0, s.sunk[i])[1];

export function play(who: Person, o: { t?: number; post?: number; seed?: number; from?: { x: number; y: number }; until?: (s: State) => boolean; limit?: number } = {}): Told {
  const s = create(); s.t = o.t ?? 0; if (o.post !== undefined && o.post >= 0) { s.post = o.post; Object.assign(s, L.posts[o.post]); } if (o.from) Object.assign(s, o.from);
  let seed = o.seed ?? 7, hold = 0, stood = 0, need = 0, miss = 0, target = -1, over = false, since = 0, was = -99, idle = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const old: State[] = [], out: Told = { s, time: 0, falls: [], hurts: [], stuck: false };
  for (let n = 0; n < (o.limit ?? 200) * 120 && !s.won && !o.until?.(s); n++) {
    old.push(clone(s)); if (old.length > who.late * 120 + 1) old.shift(); const seen = old[0]; let x = 0;
    const go = (to: number, near = 0.25) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x)), press = () => { if (hold <= 0 && !s.prevJump) hold = Math.round(50 * (who.clumsy ? 0.55 + 0.45 * rnd() : 1)); };
    if (hold > 0) hold--; stood = s.grounded ? stood + 1 : 0;
    if (stood === 1) { need = 120 * (s.ride >= 0 ? Math.min(s.y < 21.5 && s.x > 38 ? 0.35 : 0.8, who.pause ?? who.late) : who.pause ?? who.late) * (0.7 + 0.6 * rnd()); miss = (rnd() * 2 - 1) * (who.clumsy ?? 0); }
    if (s.x < 154) {
      const here = spots.findIndex(p => s.x > p.x0 - 0.35 && s.x < p.x1 + 0.35), at = spots[here] as Spot | undefined, next = spots.find(p => p !== at && p.x0 > s.x + (s.grounded ? 0.36 : 0));
      if (!s.grounded) { const p = target >= 0 ? spots[target] : next ?? at; if (p) x = go(miss + (p.drift ? mid(p) : Math.max(p.x0 + 1.2, Math.min(s.x, p.x1 - 1))), 0.4); }
      else {
        target = -1; const blocked = who.wary && seen.enemies.some(e => e.alive && e.x > s.x - 1 && e.x - s.x < 5.4 && e.y - s.y > -0.6 && e.y - s.y < 4.2);
        if (s.ride < 0 && at && !at.drift && s.y > 23.5) { x = s.x < at.x1 - 0.15 ? 1 : 0; if (s.x > at.x1 - 0.45 && next) { x = 0; if (stood > need && (!blocked || stood > 500)) { press(); target = spots.indexOf(next); } } }
        else if (s.ride >= 0 && next && at) {
          x = go(at.x1 - 0.6, 0.2);
          if (stood > need && (!blocked || s.y < (s.x < 38 ? 22 : 18.5))) {
            // Straight up to the leaf above, while a fork is still too high or no leaf of the next column is near.
            const fork = next.drift ? null : L.solids[next.ids[0]], near = !next.drift || next.ids.some(i => { const h = topAt(L.solids[i], seen, i) - s.y; return !isGone(seen, i) && h < 3.6 && h > -4; });
            if (!near || (fork && fork.y + fork.h - s.y > 3.1)) { press(); target = here; } else if (s.x > at.x1 - 0.9) { press(); target = spots.indexOf(next); }
          }
        } else if (s.y > 30) x = 1;
        else {
          // In the bed of leaves, or in the hollow: to the nearest column, and up it.
          const c = spots.filter(p => p.drift).sort((a, b) => Math.abs(mid(a) - s.x) - Math.abs(mid(b) - s.x))[0]; x = go(mid(c), 0.5);
          if (s.y < 20.3 ? s.x < 71.1 : !x && stood > need && c.ids.some(i => { const h = topAt(L.solids[i], seen, i) - s.y; return !isGone(seen, i) && h < 3 && h > 1; })) { press(); target = spots.indexOf(c); }
        }
      }
    } else {
      // The hollow trunk: over the branches that come, back onto the great leaf, and out.
      const G = L.solids[GREAT], [gx, gy] = solidOffset(G, seen.t, 0, seen.sunk[GREAT]), m = G.x + G.w / 2 + gx, y = G.y + G.h + gy;
      if (s.y < 0.6) x = go(L.goal.x, 0.2);
      else if (s.ride === GREAT) { x = go(m - 0.2, 0.7); over = false; if (L.solids.some(q => q.kind === 'ground' && q.w < 6 && q.x > s.x && q.x - s.x < 1.6 && q.y + q.h > s.y + 0.1 && q.y < s.y + 1)) { press(); x = 1; over = true; } }
      else if (s.grounded) x = s.x < 155 ? (seen.sunk[GREAT] ? 0 : 1) : stood > 1200 || (m < 161 && y < s.y) ? -1 : 0;
      else x = over && s.vy > -2 ? 1 : s.x < m - 1.2 ? 1 : s.x > m + 1.2 ? -1 : 0;
    }
    const bx = s.x; step(s, { x, jump: hold > 0, dash: false }); since++;
    for (const e of s.events) { if (e.type === 'fall') out.falls.push(bx); if (e.type === 'hurt') out.hurts.push({ x: bx, after: since / 120 }); if (e.type === 'post' || e.type === 'respawn') since = 0; if (e.type === 'respawn') { hold = 0; old.length = 0; } }
    if (Math.abs(s.x - was) > 1.5) { was = s.x; idle = 0; } else if (++idle > 120 * 25) { out.stuck = true; break; }
  }
  out.time = s.playTime; return out;
}
