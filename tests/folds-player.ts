/** Somebody walking through the House of Folded Nights. He sees everything `late` seconds late and decides from that alone: what hangs, what lies, which door is shut, who stands in his way. */
import { level, levels, useLevel } from '../src/level';
import { clone, create, isGone, noonAt, step, type State } from '../src/sim';
import { boltMode } from '../src/sim-bolt';

const I = levels.findIndex(l => l.id === 'folds');
export const F = levels[I];
export const NIGHTS = F.solids.flatMap((o, i) => (o.kind === 'bolt' ? [i] : [])), DOORS = F.solids.flatMap((o, i) => (o.kind === 'hatch' ? [i] : []));
export interface Guest { /** seconds between seeing and doing */ late: number; /** what he does when something shivers over his way: runs on, stops short, or steps back */ habit: 'runs' | 'stops' | 'steps back'; /** how hard he pushes the stick */ pace?: number; dashes?: boolean; seed?: number }
export interface Visit { x?: number; y?: number; post?: number; safe?: number; gentle?: boolean; secs?: number; until?: (s: State) => boolean; before?: (s: State, n: number) => void }
const mid = (i: number) => F.solids[i].x + F.solids[i].w / 2;
export function visit(who: Guest, o: Visit = {}) {
  useLevel(I); const s = create(o.gentle); if (o.post !== undefined) { s.post = o.post; Object.assign(s, F.posts[o.post]); } if (o.x !== undefined) s.x = o.x; if (o.y !== undefined) s.y = o.y; s.safe = o.safe ?? 0;
  let seed = who.seed ?? 7, hold = 0, back = 0, stuck = 0, hurts = 0, caught = 0, falls = 0, held = 0, close = 99, dash = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hist: State[] = [], log: string[] = [], until = o.until ?? (q => q.won);
  const jump = (n = 46) => { if (hold <= 0 && !s.prevJump) hold = Math.round(n * (0.8 + 0.2 * rnd())); };
  for (let n = 0; n < (o.secs ?? 240) * 120 && !until(s); n++) {
    if (n % 3 === 0 || !hist.length) { hist.push(clone(s)); if (hist.length > who.late * 40 + 1) hist.shift(); } const q = hist[0]; o.before?.(s, n);
    let x = who.pace ?? 1; if (hold > 0) hold--; const near = NIGHTS.filter(i => Math.abs(mid(i) - s.x) < 7), seen = (i: number) => boltMode(q, i), top = (i: number) => F.solids[i].y + 1 + noonAt(q, i)[1], lies = (i: number) => seen(i) === 'lie' || (seen(i) === 'wind' && top(i) - s.y < 2.6);
    // What stands in his way at the height of his knees, how high it is, and whether it is a door.
    let wall = -1, up = 0; F.solids.forEach((b, i) => { if ((b.kind === 'ground' || b.kind === 'hatch') && !isGone(q, i) && b.x > s.x && b.x - s.x < 1.6 && b.y < s.y + 0.8 && b.y + b.h > s.y + 0.3 && (wall < 0 || b.x < F.solids[wall].x)) { wall = i; up = b.y + b.h - s.y; } });
    const foe = s.enemies.some((e, i) => q.enemies[i].alive && q.enemies[i].x > s.x + 0.4 && q.enemies[i].x - s.x < 2.7 && Math.abs(q.enemies[i].y - s.y) < 0.6), shaft = s.x > 141.6 && s.x < 147 && s.y < 8.9, ledge = s.x > 171.4 && s.x < 184 && s.y > 7.6;
    const next = near.filter(i => mid(i) > s.x + 0.2).sort((a, b) => mid(a) - mid(b))[0], shiver = next !== undefined && (seen(next) === 'shake' || seen(next) === 'fall' && who.habit === 'stops') && s.x < mid(next) - 1.2;
    if (shaft) { const i = NIGHTS.find(k => Math.abs(mid(k) - 144.4) < 0.1)!; if (s.ride === i) x = Math.abs(mid(i) - s.x) > 0.4 ? Math.sign(mid(i) - s.x) : 0; else if (lies(i) && top(i) < s.y + 2.6) { x = Math.sign(mid(i) - s.x); if (Math.abs(mid(i) - s.x) < 2.6) jump(30); } else { const to = s.y > 3.5 ? 146 : 142.1; x = Math.abs(s.x - to) > 0.2 ? Math.sign(to - s.x) : 0; } }
    else if (ledge) { const i = next !== undefined && mid(next) > s.x + 1.3 ? next : -1; if (!s.grounded) x = 1; else if (i >= 0 && !lies(i)) { const edge = s.ride >= 0 ? mid(s.ride) + 0.9 : 172; x = Math.abs(s.x - edge) > 0.15 ? Math.sign(edge - s.x) * 0.6 : 0; } else { x = 1; jump(16); } }
    else if (s.y < 8 && s.x >= 146.5) x = -1;                                                    // fell from upstairs: back to the shaft
    else if (back > 0) { back--; x = -1; }
    else if (wall >= 0 && s.grounded) {
      const step1 = near.find(i => lies(i) && Math.abs(top(i) - s.y - 1) < 0.2 && mid(i) < s.x + 1);
      if (F.solids[wall].kind === 'hatch') { stuck++; if (stuck > 60) { back = 45 + Math.round(20 * rnd()); stuck = 0; } }
      else if (up < 2.9) jump(); else if (step1 !== undefined) { back = Math.round((s.x - mid(step1)) * 15); jump(26); } else x = 0;
    } else stuck = 0;
    if (s.ride >= 0 && NIGHTS.includes(s.ride) && !shaft && !ledge && s.x > 150 && s.x < 162) { x = 1; back = 0; if (F.solids.some(b => b.kind === 'ground' && b.x > s.x && b.x - s.x < 2.6 && b.y + b.h > s.y + 1)) jump(50); }
    // The same on his way back, below.
    if (x < 0 && s.grounded && s.enemies.some((e, i) => q.enemies[i].alive && s.x - q.enemies[i].x > 0.4 && s.x - q.enemies[i].x < 2.7 && Math.abs(q.enemies[i].y - s.y) < 0.6)) jump(30);
    if (foe && s.grounded && !shaft && back <= 0) jump(30);
    if (shiver && back <= 0 && !shaft && !ledge && s.x < 150) x = who.habit === 'runs' ? x : who.habit === 'stops' ? 0 : -1;
    dash = who.dashes && s.grounded && x > 0 && !ledge && !shaft && n % 90 === 0 && wall < 0 ? 4 : dash - 1;
    const was = s.hp; step(s, { x, jump: hold > 0, dash: dash > 0 }); const w = s.noon!.rush!; if (w.x !== null && !w.over) close = Math.min(close, s.x - w.x);
    if (s.x > F.rush!.x0 && s.x < F.rush!.x1 && Math.abs(s.vx) < 0.5 && s.stun <= 0) held++;
    for (const e of s.events) { if (e.type === 'hurt') { hurts++; log.push(`hurt at ${s.x.toFixed(1)},${s.y.toFixed(1)} t${s.t.toFixed(1)}`); } if (e.type === 'caught') { caught++; log.push(`caught at ${e.x.toFixed(1)} t${s.t.toFixed(1)}`); } if (e.type === 'fall') falls++; if (e.type === 'respawn') { hist.length = 0; hold = back = 0; } }
    if (was > 0 && s.hp <= 0) break;
  }
  return { s, ok: until(s), time: s.playTime, hurts, caught, falls: s.falls, held: held / 120, close, log };
}
