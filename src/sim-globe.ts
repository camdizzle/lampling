/** Pears of glass (`level.globes`), tied to their stalks in the sea. He swims into one and is inside: it comes loose and rises, he steers it to the side, and nothing stings through glass. docs/world3/plan.md 6.5.
 * It is a ball of radius `GLOBE.wall`: it rolls round corners, and is thrown back by wood, by nettles, by creatures and by the pears that hang in its way, each time with a note. Curtains (`thorns` with `soft`) let it through.
 * Under something flat it finds the nearer way out by itself. Where there is none it gives up and opens: nobody stays shut in. A press of jump makes it hop; a dash, or jump held long, opens it; at the surface it opens by itself and throws him up.
 * While he is inside, `s.safe` stays just above 0, so that sim.ts lets everything off that would hurt him.
 * Pears with the same `tree` belong together: when each of them has rung once, that tree blossoms. Nothing depends on it.
 * Events: `glass-in` (`i` the pear), `glass-bump` (`i` the pear that rings, his own or the one he has run into, `n` how hard, 0 to 1), `glass-pop` (`i`; `n` 1 at the surface, 0 anywhere else), `blossom` (`i` the tree). */
import { level, type Box, type Solid } from './level';
import { clamp, type Emit, type Rule } from './sim-base';
import type { State } from './sim';

declare module './level' { interface Pt { /** Pears of glass only: which tree it hangs on. */ tree?: number } }
declare module './sim-base' { interface NoonState { globe?: {
  /** the pear he is in, or -1 */ in: number; /** seconds he has been in it */ t: number; /** per pear: seconds until a new one hangs there */ gone: number[];
  /** how fast it goes to the side, and how high it was a step ago */ vx: number; was: number; /** what is left of a hop */ hop: number;
  /** seconds jump has been held inside, -1 for a press that began before */ held: number; /** seconds it has hung under something, how long since it was last higher than ever, which way it then goes by itself */ hung: number; tired: number; /** the highest it has been */ top: number; way: number;
  /** it does not ring again so soon */ quiet: number; /** per pear: it has rung */ rung: boolean[] } } }

export const GLOBE = { /** as it is drawn, and as it touches things */ r: 1.1, wall: 1, /** he is caught at this distance from its middle */ hold: 1.25, /** its middle above his feet */ mid: 0.52,
  rise: 5.5, /** it takes so long to get going */ soon: 0.4, /** it answers him this much more slowly than water does */ lazy: 0.55, /** seconds until there is a new one, and for slow players */ back: 3, slow: 1.5,
  /** thrown back by what stings or lives, and by wood: a share of what it came with */ bump: 6.5, wood: 0.55, /** a hop */ hop: 5, /** jump held for so long opens it */ burst: 1.2, /** hanging for so long it looks for a way */ stuck: 0.35, slide: 4.5, /** and without one it opens after so long; tossed about without getting any higher, after `fuss`; with a way, after `end` at the latest */ tired: 2.2, fuss: 4, end: 7,
  /** how fast it throws him out of the sea, and how fast it gets out of whatever it touches */ pop: 13.8, push: 11 };
const list = () => level.globes ?? [];
/** The nearest point of a box. */
const to = (x: number, y: number, b: { x: number; y: number; w: number; h: number }): [number, number] => [clamp(x, b.x, b.x + b.w), clamp(y, b.y, b.y + b.h)];
/** What is hard for glass: wood, and nettles that are not a curtain. Kept for the level being played. */
let known: unknown = null, wood: Solid[] = [], sting: Box[] = [];
const survey = () => { if (known !== level.solids) { known = level.solids; wood = level.solids.filter(o => o.kind === 'ground'); sting = level.thorns.filter(h => !h.soft); } };
const free = (x: number, y: number) => { const r = GLOBE.wall - 0.06, hits = (b: { x: number; y: number; w: number; h: number }) => { const [px, py] = to(x, y, b); return (px - x) ** 2 + (py - y) ** 2 < r * r; }; return !wood.some(hits) && !sting.some(hits); };
/** Which way it gets out from under what holds it at x, y (its middle): the nearer side where it could go on up, or 0. */
export function wayOut(x: number, y: number) {
  survey(); const go = [true, true]; y -= 0.08;
  for (let d = 0.25; d < 16; d += 0.25) for (const [k, e] of [[0, -1], [1, 1]] as const) { if (!go[k]) continue; if (!free(x + e * d, y)) { go[k] = false; continue; } if (free(x + e * d, y + 0.45) && free(x + e * d, y + 0.9)) return e; }
  return 0;
}
/** Which pears belong to a tree. */
export const treeOf = (tree: number) => list().flatMap((g, i) => (g.tree === tree ? [i] : []));

export const GLOBES: Rule = {
  start(n) { n.globe = { in: -1, t: 0, gone: list().map(() => 0), vx: 0, was: 0, hop: 0, held: -1, hung: 0, tired: 0, top: 0, way: 0, quiet: 0, rung: list().map(() => false) }; },
  step(s, _i, dt, emit) {
    const g = s.noon!.globe!, all = list(); survey(); g.quiet = Math.max(0, g.quiet - dt); for (let i = 0; i < all.length; i++) if (g.gone[i] > 0) g.gone[i] = Math.max(0, g.gone[i] - dt);
    if (g.in < 0) {
      if (!s.wet || s.won || s.stun > 0) return; const cy = s.y + GLOBE.mid, i = all.findIndex((p, k) => !g.gone[k] && Math.hypot(p.x - s.x, p.y - cy) < GLOBE.hold); if (i < 0) return;
      Object.assign(g, { in: i, t: 0, vx: s.vx * 0.3, was: s.y, hop: 0, held: -1, hung: 0, tired: 0, top: s.y, way: 0 }); s.vx = g.vx; s.vy *= 0.3; s.dashT = 0; s.canDash = true; s.grounded = false; s.ride = -1; emit('glass-in', all[i].x, all[i].y, i); ring(s, i, emit);
    }
    const out = (top: boolean) => { const i = g.in; g.gone[i] = s.gentle ? GLOBE.slow : GLOBE.back; g.in = -1; s.canDash = true; s.buffer = 0; if (top) { s.vy = GLOBE.pop; s.jumping = false; } emit('glass-pop', s.x, s.y + GLOBE.mid, i, top ? 1 : 0); };
    g.t += dt; const h = s.noon!.tide?.h ?? Infinity;
    if (s.y + GLOBE.mid > h - 0.2) { out(true); return; }
    if (s.dashT > 0 || s.stun > 0 || !s.wet) { out(false); return; }
    // The press he came in with does not count.
    if (!s.prevJump) g.held = 0; else if (g.held >= 0) { g.held += dt; if (g.held > GLOBE.burst) { out(false); return; } }
    if (s.buffer > 0) { s.buffer = 0; if (g.t > 0.2) { g.hop = GLOBE.hop; if (g.quiet <= 0) { g.quiet = 0.1; emit('glass-bump', s.x, s.y + GLOBE.mid, g.in, 0.25); } } }
    g.hop *= Math.exp(-5 * dt);
    // What he steers is what the water did with him in the step before, only lazier.
    let vx = g.vx + (s.vx - g.vx) * GLOBE.lazy; const rose = s.y - g.was; g.was = s.y;
    if (s.y > g.top + 0.02) { g.top = s.y; g.tired = 0; } else if (g.t > 0.5) g.tired += dt;
    if (g.t > 0.5) { if (rose < GLOBE.rise * dt * 0.4) { g.hung = Math.min(GLOBE.stuck + 0.12, g.hung + dt * (Math.abs(vx) > 1.5 && !g.way ? 0.35 : 1)); } else g.hung = Math.max(0, g.hung - 3 * dt); }
    if (g.hung > GLOBE.stuck) { if (!g.way) g.way = wayOut(s.x, s.y + GLOBE.mid); if (g.way) vx = g.way * GLOBE.slide; } else if (!g.hung) g.way = 0;
    if (g.tired > (g.way ? GLOBE.end : g.hung ? GLOBE.tired : GLOBE.fuss)) { out(false); return; }
    s.vy = GLOBE.rise * Math.min(1, g.t / GLOBE.soon) + g.hop + 11 * dt; s.safe = Math.max(s.safe, 0.05);
    // Whatever it runs into throws it back.
    const hit = (dx: number, dy: number, far: number, hard: number, who = g.in) => {
      const d = Math.hypot(dx, dy); if (d >= far || d < 1e-6) return; const nx = dx / d, ny = dy / d, into = -(vx * nx + s.vy * ny), by = Math.min(far - d, GLOBE.push * dt); s.x += nx * by; s.y += ny * by; if (into <= 0) return;
      if (Math.abs(nx) > 0.35) vx = hard ? Math.sign(nx) * Math.max(hard * Math.abs(nx), Math.abs(vx)) : vx + nx * into * (1 + GLOBE.wood); if (hard && ny < -0.3) g.hop = Math.min(g.hop, -3 * Math.abs(ny));
      if (into > 1.4 && g.quiet <= 0 && !g.hung) { g.quiet = 0.14; emit('glass-bump', s.x - nx * GLOBE.r, s.y + GLOBE.mid - ny * GLOBE.r, who, clamp(into / 8, 0.2, 1)); } if (who !== g.in) ring(s, who, emit);
    };
    for (let k = 0; k < 2; k++) {
      for (const o of sting) { if (Math.abs(o.x + o.w / 2 - s.x) > o.w / 2 + 2) continue; const cy = s.y + GLOBE.mid, [px, py] = to(s.x, cy, o); hit(s.x - px, cy - py, GLOBE.wall, GLOBE.bump); }
      for (const o of wood) { if (o.x > s.x + 2 || o.x + o.w < s.x - 2 || o.y > s.y + 4) continue; const cy = s.y + GLOBE.mid, [px, py] = to(s.x, cy, o); hit(s.x - px, cy - py, GLOBE.wall, 0); }
    }
    for (let i = 0; i < all.length; i++) if (i !== g.in && !g.gone[i]) hit(s.x - all[i].x, s.y + GLOBE.mid - all[i].y, GLOBE.wall + GLOBE.r, 4.5, i);
    for (let i = 0; i < s.enemies.length; i++) { const e = s.enemies[i]; if (e.alive && Math.abs(e.x - s.x) < 3) hit(s.x - e.x, s.y + GLOBE.mid - e.y - 0.5, GLOBE.wall + 0.6, GLOBE.bump); }
    s.vx = g.vx = clamp(vx, -9, 9);
  },
  back(s) { const g = s.noon!.globe!; g.in = -1; g.gone.fill(0); },
  key: s => { const g = s.noon!.globe!; return `${g.in}${g.in < 0 ? '' : `:${Math.ceil(Math.max(0, g.held) * 5)}:${Math.round(g.tired)}:${g.way}`}${g.gone.map((t, i) => (t && Math.abs(list()[i].x - s.x) < 14 ? `/${i}${Math.ceil(t)}` : '')).join('')}`; },
};
function ring(s: State, i: number, emit: Emit) {
  const g = s.noon!.globe!, tree = list()[i].tree; if (g.rung[i]) return; g.rung[i] = true; if (tree === undefined) return; const mine = treeOf(tree); if (mine.every(k => g.rung[k])) emit('blossom', mine.reduce((a, k) => a + list()[k].x, 0) / mine.length, Math.max(...mine.map(k => list()[k].y)), tree);
}
/** Whether this tree has blossomed. */
export const inBlossom = (s: State, tree: number) => treeOf(tree).every(i => s.noon!.globe!.rung[i]);
