/** Somebody plays the Sea Upstairs. He knows the still land as everybody does, and sees whatever moves (pillows, creatures) `late` seconds late. He knows the rule only as far as the place has shown it: a noise brings a pillow, a dash moves it. */
import { level } from '../src/level';
import { AUNT, falls, lies, wallBy, type Pillow } from '../src/sim-aunt';
import { clone, create, step, type State } from '../src/sim';

export interface Person { late: number; /** pushes pillows, and dashes over gaps */ dash?: boolean; /** never makes a noise on purpose, and waits a while at every post */ timid?: boolean; /** wants all three Old Flames and hops all the time */ greedy?: boolean; seed?: number; gentle?: boolean; post?: number; /** begins with one light left */ low?: boolean }
export const rnd = (seed: number) => { let a = (seed + 1) * 0x9e3779b1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const floorAt = (x: number, from: number) => { let top = -99; for (const o of level.solids) if ((o.kind === 'ground' || o.kind === 'leaf') && x > o.x - 0.1 && x < o.x + o.w + 0.1 && o.y + o.h <= from + 0.15) top = Math.max(top, o.y + o.h); return top; };
interface Out { s: State; won: boolean; t: number; hurt: number; /** the longest he was held up at one wall */ held: number; walls: { x: number; t: number }[]; thrown: number; said: { type: string; t: number; x: number; i?: number; n?: number }[] }

export function play(p: Person, secs: number, from?: State, until?: (s: State) => boolean): Out {
  const s = from ?? create(p.gentle), r = rnd(p.seed ?? 1); if (p.post !== undefined && !from) { const q = level.posts[p.post]; Object.assign(s, { x: q.x, y: q.y, post: p.post }); s.noon!.aunt!.asked = true; } if (p.low) s.hp = 1;
  const past: State[] = [], lag = Math.max(1, Math.round(p.late * 120)), said: Out['said'] = [], walls: Out['walls'] = [];
  let hold = 0, rest = p.timid ? 240 : 0, hurt = 0, held = 0, stay = 0, spot = 1 + r() * 4.6, aside = 0, stage = 0, wait = 0, stood = s.y, known: { x: number; top: number } | null = null;
  for (let n = 0; n < secs * 120 && !s.won && !until?.(s); n++) {
    past.push(clone(s)); if (past.length > lag) past.shift(); const old = past[0], hp = s.hp, fell = s.falls, seen = old.noon!.aunt!.p, down = seen.filter(q => lies(old, q)), up = seen.filter(q => !lies(old, q) && falls(old, q) > -0.6);
    let x = 1, jump = false, dash = false, wall = wallBy(s);
    if (s.grounded) stood = s.y;
    // He does not forget a wall when he steps back from it.
    if (wall !== null) known = { x: wall, top: Math.max(...level.solids.filter(o => o.kind === 'ground' && o.x === wall).map(o => o.y + o.h)) }; else if (known && s.x < known.x && s.x > known.x - 11 && s.y < known.top - 0.1) wall = known.x; else known = null;
    // The greedy one: up into the sea, over the table, down on the ledge.
    const G = p.greedy ? greedy(s, stage) : null; if (G?.next) { stage++; wait = 0; } if (G?.wall !== undefined && s.x > G.wall - 7 && s.x < G.wall + 0.4 && s.y < G.top! - 0.1 && s.y > G.top! - 4.2) wall = G.wall;
    const over = up.find(q => Math.abs(q.x - s.x) < 1.9 && Math.abs(q.y - s.y) < 4);
    if (rest > 0) { rest--; x = 0; }
    else if (G?.steer) { [x, jump] = G.steer(n); if (++wait > 120 * 40) { stage++; wait = 0; } }
    else if (wall !== null) {
      // At a wall: on to a pillow that lies near enough; push one that does not; or make a noise.
      const f = floorAt(wall - 1, s.y + 0.1), low = down.filter(q => q.x < wall && Math.abs(q.y - f) < 1.8).sort((a, b) => b.x - a.x), near = low.find(q => wall - q.x < 4.4), on = low.find(q => s.y > q.y + 1.5 && Math.abs(s.x - q.x) < 1.7), far = low.find(q => wall - q.x >= 4.4 && wall - q.x < 12), aim = near ?? null;
      if (on && s.grounded && wall - s.x < 5) { x = 1; if (s.x > on.x + 0.2 || wall - s.x < 1.6) hold = 40; else jump = false; }
      else if (!s.grounded && s.y > f + 1.2 && near && stood < near.y + 1 && Math.abs(near.x - s.x) < 2.4) x = Math.abs(near.x - s.x) > 0.3 ? Math.sign(near.x - s.x) : 0;
      else if (!s.grounded && s.y > f + 1.7) x = 1;
      else if (aim) { const d = aim.x - s.x; x = Math.abs(d) > 0.4 ? Math.sign(d) : 0; if (!x && s.grounded && Math.abs(s.vx) < 2 && hold <= 0) hold = 40; }
      else if (over && s.y < f + 1.4) x = s.x > over.x && wall - s.x > 2.2 ? 1 : -1;
      else if (up.length && up.some(q => Math.abs(q.x - s.x) < 7)) x = 0;
      else if (far && p.dash) { const at = far.x - 2.4; if (s.x < at - 0.4) x = 1; else if (s.x > at + 0.5) x = -1; else { x = 1; dash = s.face > 0 && s.grounded; } }
      else if (p.timid) x = wall - s.x > 1.2 ? 1 : 0;
      else { const at = p.dash ? wall - spot : wall - 0.5 - r() * 0.6; x = Math.abs(at - s.x) > 0.4 ? Math.sign(at - s.x) : 0; if (!x && s.grounded && s.noon!.aunt!.t > AUNT.soon && hold <= 0) { hold = 14 + Math.floor(r() * 14); spot = 1 + r() * 4.6; } }
    } else {
      if (over && aside <= 0) aside = 1; if (aside > 0) aside--;
      const under = floorAt(s.x + 0.35 + r() * 0.35, s.y), ahead = floorAt(s.x + 1.2, s.y + 3.4);
      if (s.grounded && hold <= 0) { if (under < s.y - 0.5 && [1, 2, 3, 4].some(d => floorAt(s.x + d, s.y) < s.y - 8)) hold = 44; else if (ahead > s.y + 0.3 && ahead < s.y + 3.4) hold = 30 + Math.floor(r() * 10); else if (p.greedy && r() < 0.01) hold = 20; }
      if (p.dash && !s.grounded && s.vy < 1 && floorAt(s.x, s.y) < s.y - 6 && s.canDash) dash = true;
      if (p.dash && s.grounded && r() < 0.003 && floorAt(s.x + 5, s.y) > s.y - 3) dash = true;
      if (s.x > level.goal.x + 0.4) x = -1;
    }
    // Whoever is in his way: he comes down on them.
    level.spawns.forEach((_, i) => { const e = old.enemies[i]; if (!e.alive || rest > 0 || G?.steer) return; const q = e.x - s.x, dy = e.y - s.y;
      if (s.grounded && Math.abs(q) < 3.4 && dy < 1.9 && dy > -1.4 && (x ? q * x > -0.6 : Math.abs(q) < 1.8)) { if (Math.abs(q) < 2.9) hold = Math.max(hold, 34); } else if (!s.grounded && !s.wet && Math.abs(q) < 2.4 && dy < -0.2 && dy > -4 && s.vy < 4 && floorAt(e.x, e.y + 0.2) > -20) x = Math.abs(q + e.vx * p.late * 2) > 0.25 ? Math.sign(q + e.vx * p.late * 2) : 0; });
    if (hold > 0) { hold--; jump = true; }
    step(s, { x, jump, dash }); if (s.hp < hp || s.falls > fell) hurt++;
    for (const e of s.events) { said.push({ type: e.type, t: s.t, x: s.x, i: e.i, n: e.n }); if (e.type === 'respawn') { rest = 40; hold = 0; if (s.post < 0 || stage) stage = stage; } if (e.type === 'post' && p.timid) rest = 120 + r() * 240; }
    if (wallBy(s) !== null) { stay++; held = Math.max(held, stay); } else if (s.grounded && stay) { walls.push({ x: s.x, t: stay / 120 }); stay = 0; }
  }
  return { s, won: s.won, t: s.playTime, hurt, held: held / 120, walls, thrown: s.noon!.aunt!.n, said };
}
/** The three detours, one after the other. */
function greedy(s: State, stage: number): { next?: boolean; wall?: number; top?: number; steer?: (n: number) => [number, boolean] } {
  const [a, b, c] = level.relics, swim = (x: number, y: number) => (n: number): [number, boolean] => [Math.abs(x - s.x) > 0.4 ? Math.sign(x - s.x) : 0, s.y < y && n % 28 < 10];
  if (stage === 0) { const w = level.waters.find(q => q.wake === 2)!; if (s.relics[0]) return { next: true }; if (s.x < level.blooms[2].x - 0.4) return {}; return { steer: n => (s.wet ? swim(s.y > 12 ? a.x : w.x + 3, a.y - 0.4)(n) : [Math.abs(level.blooms[2].x - s.x) > 0.3 ? Math.sign(level.blooms[2].x - s.x) : 0, false]) }; }
  if (stage === 1) { const t = level.solids.find(o => o.kind === 'leaf')!; if (s.relics[1] || s.x > t.x + t.w + 2) return { next: true }; return { wall: t.x + 0.9, top: t.y + t.h }; }
  if (stage === 2) { const l = level.solids.filter(o => o.kind === 'leaf')[1]; if (s.relics[2] || s.x > l.x + l.w + 3) return { next: true }; if (s.x > l.x - 1.3 && s.x < l.x + l.w && s.y > l.y - 1) return { steer: () => [s.grounded && s.y > l.y + 1 ? 0.35 : Math.abs(c.x - s.x) > 0.2 ? Math.sign(c.x - s.x) : 0, false] }; }
  return {};
}
export type { Pillow };
