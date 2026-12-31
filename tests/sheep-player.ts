/** People for Four Million Sheep, who play by simple habits: they see only what is near them, and late. */
import { level } from '../src/level';
import { DT, isGone, noonAt, step, type State } from '../src/sim';

export type Habit = 'ride' | 'hop' | 'dash';
export interface Way { won: boolean; t: number; falls: number; hurt: number; put: number; stuck: number; at: string[] }
/** Middle and height of the back of sheep `i`, and whether it is out of its gate. */
export const back = (s: State, i: number) => { const o = level.solids[i], [x, y] = noonAt(s, i); return { x: o.x + o.w / 2 + x, y: o.y + o.h + y, out: !isGone(s, i) }; };
export const flock = () => level.solids.flatMap((o, i) => (o.kind === 'flock' ? [i] : []));
/**
 * `ride`: gets on the first sheep that comes and stands still until it has set him down. `hop`: runs from back to back. `dash`: the same, with a dash whenever a jump looks short.
 * `late`: seconds between seeing and doing. `rest`: stands still so long after each flower. Everything is decided from the level itself, `late` seconds ago. */
export function play(s: State, habit: Habit, late: number, o: { rest?: number; until?: (s: State) => boolean; max?: number } = {}): Way {
  const herd = flock(), was: { x: number; y: number }[][] = [], lag = Math.round(late / DT), r: Way = { won: false, t: 0, falls: 0, hurt: 0, put: 0, stuck: 0, at: [] }; const speed = (b: { x: number }) => { const k = was[was.length - 1].findIndex(q => Math.abs(q.x - b.x) < 2); const o = level.solids[herd[Math.max(0, k)]]; return (o.mx! / o.period!) * (b.x < 1e5 && (o.lamp === undefined || s.glow[o.lamp] > 0) ? 1 : 0); }; let left = -1, hold = 0, idle = 0, ridden = -1, far = s.x, lost = 0;
  const wall = (x: number, y: number, h = 1) => level.solids.some(q => q.kind === 'ground' && q.y + q.h > y + 0.25 && q.y < y + h && x > q.x && x < q.x + q.w), floor = (x: number, y: number) => level.solids.some(q => q.kind === 'ground' && x > q.x && x < q.x + q.w && q.y + q.h <= y + 0.3 && q.y + q.h > y - 3);
  while (!s.won && r.t < (o.max ?? 300) && !o.until?.(s)) {
    was.push(herd.map(i => { const b = back(s, i); return { x: b.out ? b.x : 1e6, y: b.y }; })); if (was.length > lag + 1) was.shift(); const seen = was[0];
    let x = 0, jump = false, dash = false; const on = s.ride >= 0 ? herd.indexOf(s.ride) : -1, beasts = s.enemies.filter(e => e.alive && Math.abs(e.y - s.y) < 1.4 && e.x > s.x && e.x - s.x < 2.6);
    if (idle > 0) idle -= DT;
    else if (on >= 0) { // on a back
      ridden = on; left = s.ride; const me = back(s, herd[on]); const o0 = level.solids[herd[on]], fast = Math.abs(o0.mx!) / o0.period! > 4;
      if (habit === 'ride' && !fast) x = Math.abs(me.x - s.x) > 0.5 && s.x < me.x ? Math.sign(me.x - s.x) : 0;
      else { x = 1; /** a paper fish is up in the gap, or about to be */ const fish = level.spawns.some((p, i) => p.kind === 'leaper' && s.enemies[i].alive && p.x > s.x && p.x - s.x < 6 && s.enemies[i].y > p.y + 0.1); const next = seen.some((b, k) => k !== on && b.x - 1.4 > s.x - 0.3 && b.x - 1.4 < me.x + 2.2); const over = (o0.fences ?? []).some(([f]) => me.x > f - 2.8 && me.x < f + 1.9); if (over) x = s.x > me.x + 0.3 ? 0 : 1; if (!next && !over && s.x > me.x + (fast ? 0.7 : 0.9) && !fish) hold = 0.42; }
    } else if (s.grounded) {
      left = -1; if (ridden >= 0) { r.put++; ridden = -1; }
      const slow = seen.map((b, k) => ({ ...b, k })).filter(b => { const q = level.solids[herd[b.k]]; return b.x > s.x + 0.9 && b.x < s.x + 3.1 && b.y < s.y + 2 && b.y > s.y - 1.2 && (q.lamp === undefined || s.glow[q.lamp] > 0); })[0];
      const edge = !floor(s.x + 0.9, s.y), lamp = level.blooms.findIndex((b, i) => s.glow[i] <= 0 && Math.abs(b.y - s.y) < 1 && b.x > s.x - 0.5 && b.x < s.x + 20);
      if (beasts.length) { x = 1; if (beasts[0].x - s.x < 2.2) hold = 0.2; } else if (slow && (habit !== 'ride' || s.x > 6)) { x = 1; hold = 0.4; } else if (edge) x = floor(s.x + 0.5, s.y) ? 1 : 0; else x = 1;
      if (wall(s.x + 0.6, s.y)) { x = 1; hold = Math.max(hold, 0.42); } void lamp;
    } else { // in the air: steer for the next back ahead
      const land = (b: { x: number; y: number }) => { const h = Math.max(0, s.y - b.y), g = 45, t = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * g * h))) / g; return { t, off: b.x + speed(b) * t - s.x }; };
      const ways = seen.map((b, k) => ({ ...b, k })).filter(b => b.x < 1e5 && b.k !== herd.indexOf(left) && b.x > s.x - 2 && b.x < s.x + 9).map(b => ({ b, ...land(b) })).filter(w => w.off > -1.2 && w.off < 8.4 * w.t + 1.2).sort((p, q) => p.off - q.off)[0];
      x = !ways ? 1 : Math.abs(ways.off - s.vx * ways.t) < 0.5 ? s.vx / 8 : Math.max(-1, Math.min(1, ways.off / Math.max(0.05, ways.t) / 8)); if (beasts.length && s.vy < 0) x = 1;
      if (habit === 'dash' && s.vy < -3 && ways && ways.off > 8 * ways.t && !s.prevDash) dash = true;
    }
    if (hold > 0) { hold -= DT; jump = true; }
    step(s, { x, jump, dash }); r.t += DT; for (const e of s.events) { if (e.type === 'fall' || e.type === 'hurt') r.at.push(`${e.type[0]}${s.x.toFixed(0)}:${far.toFixed(0)}`); if (e.type === 'fall') { r.falls++; ridden = -1; } if (e.type === 'hurt') r.hurt++; if (e.type === 'bloom' && o.rest) idle = o.rest; }
    if (s.x > far + 0.5) { far = s.x; lost = 0; } else if ((lost += DT) > 40) break;
  }
  r.won = s.won; r.stuck = s.x; return r;
}
