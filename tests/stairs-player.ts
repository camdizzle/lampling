/** People who walk up The Sea on the Stairs and come home by sea: they go where a lamp, a flower or the light of the next stone draws them, see everything `late` seconds after it was so, and press the way people do. And the hillside on squared paper (`cells`), to prove what can and cannot be reached. */
import { level } from '../src/level';
import { CROWNS, H, PIPE } from '../src/levels/stairs';
import { step, type Input, type State } from '../src/sim';
import { late, sea } from './night-lab';

/** Where he wants to go next. `post`, `flower`, `mote`, `relic`: what tells him that he has it; otherwise he is there when he is this near. `stand`: only with his feet on it. */
export interface Stop { x: number; y: number; near?: number; stand?: true; post?: number; flower?: number; relic?: number; end?: true }
const p = (x: number, y: number, near = 1): Stop => ({ x, y, near }), on = (x: number, y: number, near = 1.2): Stop => ({ x, y, near, stand: true });
const post = (n: number): Stop => ({ ...level.posts[n], post: n }), f = (n: number): Stop => ({ ...level.blooms[n], flower: n }), relic = (n: number): Stop => ({ ...level.relics[n], relic: n });
/** Out on foot. `all`: with every flower and the flame under the stairs. */
export const out = (all = false): Stop[] => [on(9, 3.6), on(11, 1.8), on(19, 0, 2), on(24, 1.2, 2), on(30, 2.4, 2), post(0), on(43, 3.6, 2), on(50, 4.8, 2), ...(all ? [on(61, 4.8, 1), relic(0), on(61, 4.8, 1)] : []), on(60.4, 6, 1.4), post(1), on(74, 8.4, 2), on(84, 8.4, 2), on(90, 9.6, 2), post(2), f(0)];
const there = (s: State, w: Stop) => (w.flower !== undefined ? s.blooms[w.flower] : w.post !== undefined ? s.post >= w.post : w.relic !== undefined ? s.relics[w.relic] : w.end ? s.won : Math.abs(s.x - w.x) < (w.near ?? 1) && Math.abs(s.y - w.y) < (w.stand ? 0.35 : 1.6) && (!w.stand || s.grounded));
export interface Habit { late: number; dash?: boolean; /** waits until what comes has come, and jumps on the spot */ timid?: boolean; secs?: number; until?: (s: State) => boolean }
export function person(s: State, way: Stop[], o: Habit) {
  const see = late<{ x: number; y: number; vx: number; vy: number; wet: boolean; grounded: boolean; foe: number; high: number }>(o.late), said: string[] = []; let at = 0, press = 0, rest = 0, since = 0, best = 1e9, tries = 0; const t0 = s.t;
  for (let n = 0; n < (o.secs ?? 200) * 120 && !s.won && !o.until?.(s); n++) {
    while (at < way.length && there(s, way[at])) { at++; since = 0; best = 1e9; } if (at >= way.length) break;
    // Whoever is past a stone does not go back to it.
    if (way[at].stand && way[at + 1] && there(s, way[at + 1])) { at++; continue; }
    const g = way[at], d = Math.hypot(s.x - g.x, s.y - g.y); since++; if (d < best - 0.3) { best = d; since = Math.min(since, 60); }
    if (since > 120 * 6) { since = 0; best = 1e9; tries++; if (g.stand && at + 1 < way.length) at++; else at = Math.max(0, at - 1); continue; }
    let foe = 99, high = 0; s.enemies.forEach((e, i) => { const k = level.spawns[i].kind; if (!e.alive || k === 'sleeve') return; const dx = e.x - s.x; if (Math.abs(dx) < Math.abs(foe) && e.y - s.y < 2.6 && e.y - s.y > -1.6) { foe = dx; high = e.y - s.y; } });
    const v = see({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, wet: s.wet, grounded: s.grounded, foe, high }), dx = g.x - v.x; let dir = Math.abs(dx) > 0.35 ? Math.sign(dx) : 0, jump = false, dash = false; press--; rest--;
    if (v.wet) { if (g.y > v.y + 0.4) jump = n % 34 < 12; }
    else if (v.grounded) {
      const danger = Math.abs(v.foe) < (o.timid ? 2.4 : 3.4) && (Math.sign(v.foe) === dir || Math.abs(v.foe) < 1.2);
      if (danger && o.timid && Math.abs(v.foe) > 1.6 && v.high < 1.4) dir = 0;
      if (press < -6 && (danger && v.high < 1.2 || g.y > v.y + 0.5 && Math.abs(dx) < 5.6 || Math.abs(v.vx) < 0.5 && dir && since > 30)) press = 44;
      if (o.dash && Math.abs(dx) > 8 && Math.abs(v.foe) > 6 && n % 150 === 0) dash = true;
    } else if (o.dash && v.vy < 1 && Math.abs(dx) > 4 && rest < 0 && !v.wet) { dash = true; rest = 60; }
    if (press > 0) jump = true;
    const inp: Input = { x: dir as Input['x'], jump, dash }, hp = s.hp; step(s, inp); if (s.hp < hp) said.push(`hurt@${s.x.toFixed(0)},${s.y.toFixed(0)}`); for (const e of s.events) if (e.type === 'respawn' || e.type === 'chimney' || e.type === 'relic' || e.type === 'warm') said.push(`${e.type}@${s.x.toFixed(0)}`);
  }
  return { at, want: way[Math.min(at, way.length - 1)], said, t: s.t - t0 };
}

/** Home by sea, always to the left. `high`: over the treetops wherever he can get on to one. `surface`: hops along the water and lets himself sink under whatever hangs over it, for that is all he has understood. `low`: down the well and through the culvert. */
export type Road = 'high' | 'surface' | 'low';
export function homeward(s: State, road: Road, o: Habit) {
  const see = late<{ x: number; y: number; wet: boolean; grounded: boolean; foe: number; high: number; h: number }>(o.late), said: string[] = [], t0 = s.t; let press = 0, tops = 0, last = '', still = 0;
  const [w0, w1] = PIPE.well, [e0, e1] = PIPE.last;
  for (let n = 0; n < (o.secs ?? 60) * 120 && !s.won && !o.until?.(s); n++) {
    let foe = 99, high = 0; s.enemies.forEach((e, i) => { if (!e.alive || level.spawns[i].kind === 'sleeve') return; const dx = e.x - s.x; if (Math.abs(dx) < Math.abs(foe) && Math.abs(e.y - s.y) < 2.6) { foe = dx; high = e.y - s.y; } });
    const v = see({ x: s.x, y: s.y, wet: s.wet, grounded: s.grounded, foe, high, h: sea(s).h }); press--; let x: number = -1, jump = false, dash = false;
    // The sea has gone back because he came to grief: he touches the flower again.
    if (s.noon!.tide!.by !== 0) x = 1;
    else if (road === 'low' && v.x < w1 + 1.6 && v.x > e0 - 0.4) { const over = v.x > w0 - 0.5 && v.y > PIPE.high[3] - 1.6; x = over ? (v.x > (w0 + w1) / 2 + 0.3 ? -1 : v.x < (w0 + w1) / 2 - 0.3 ? 1 : 0) : v.x < e1 - 0.4 && v.y < H.sea - 1.5 ? 0 : -1; }
    else if (v.x < 11.5 && v.y < H.jetty - 0.3) { x = v.x > 7.5 ? -1 : v.x < 5.4 ? 1 : 0; jump = n % 40 < 24; }
    else if (v.y > H.jetty - 0.3 && v.x < 12 && s.grounded) x = Math.sign(level.goal.x - v.x);
    else if (v.wet) {
      // What hangs over the water between here and two steps further: on to a low one he leaps, under a tall one he lets himself sink.
      const over = CROWNS.find(([a, b]) => v.x > a - 0.6 && v.x < b + 2.2), get = over && over[3] - H.sea < 1.6 && v.x > over[1] + 0.2;
      jump = road !== 'low' && (!over || !!get) ? n % 30 < 20 : v.y > v.h - 0.5 ? false : v.y < v.h - 3 && n % 40 < 10; if (road === 'low' && v.x < w1 + 6) jump = false;
    } else if (v.grounded) {
      const q = level.solids.find(q => Math.abs(q.y + q.h - s.y) < 0.4 && s.x > q.x - 0.4 && s.x < q.x + q.w + 0.4 && q.y + q.h > H.sea), left = q ? s.x - q.x : 9;
      if (road !== 'low' && q && q.y + q.h > (road === 'high' ? 9.5 : H.sea + 0.3) && left < 0.8 && press < 0) press = 48; if (Math.abs(v.foe) < 3 && v.foe < 0 && press < 0 && road !== 'low') press = 40; if (o.dash && left > 9 && n % 160 === 0) dash = true;
      if (road === 'low' && s.vx > -0.5 && press < -10 && v.y > H.sea) press = 30;
    } else if (o.dash && road !== 'low' && press < 20 && press > -30 && s.canDash) dash = true;
    if (press > 0) jump = true;
    // Whoever has pushed against a wall for a second tries it lower down, and if that does not help higher up.
    if (Math.abs(s.vx) > 0.5) still = 0; else if (v.wet && v.x > 11.5) { still++; if (still > 120 && still % 360 < 180) jump = false; else if (still > 120) jump = n % 30 < 20; }
    const hp = s.hp; step(s, { x: x as Input['x'], jump, dash }); if (s.hp < hp) said.push(`hurt@${s.x.toFixed(0)},${s.y.toFixed(0)}`); for (const e of s.events) if (e.type === 'respawn' || e.type === 'chimney' || e.type === 'relic' || e.type === 'warm' || e.type === 'post') said.push(`${e.type}@${s.x.toFixed(0)}`);
    if (s.grounded && s.y > H.sea + 0.4 && s.x < 90) { const k = `${Math.round(s.y * 10)}:${CROWNS.findIndex(c => s.x > c[0] - 0.4 && s.x < c[1] + 0.4)}`; if (k !== last) { last = k; tops++; } }
  }
  return { said, t: s.t - t0, tops };
}

/** The hillside on squared paper, half a unit a square. A place is where his feet are. */
export const Q = 0.5; const NX = 280, NY = 64, X0 = -14, Y0 = -5;
export const id = (x: number, y: number) => Math.round((y - Y0) / Q) * NX + Math.round((x - X0) / Q), back = (c: number): [number, number] => [X0 + (c % NX) * Q, Y0 + Math.floor(c / NX) * Q];
/** All squares that can be reached from `from`. `sea`: how high it lies; `open`: which of the trees are there. `jump`, `leap`: how many squares up from a floor, out of the water. `kind`: 'bold', who can do more than anybody can: one leap carries him 14 to the side, and he swims against every stream; 'shy', who does less than anybody can: no stream carries him where he does not want, none can be swum against either, and in the air he only gets as far sideways as he falls or rises. */
export function cells(from: number[], o: { sea: number; awake: boolean; jump: number; leap: number; kind: 'bold' | 'shy'; /** where one can go on from: filled with what led to each state */ led?: Map<number, number[]> }) {
  const solids = level.solids.filter(q => q.wake === undefined || o.awake).map(q => (q.kind === 'float' ? { ...q, y: Math.max(q.y, o.sea + 0.35 - q.h) } : q)), hard = solids.filter(q => q.kind === 'ground'), soft = solids.filter(q => q.kind !== 'ground');
  const memo = new Map<number, boolean>(), free = (c: number) => { let v = memo.get(c); if (v === undefined) { const [x, y] = back(c); v = c >= 0 && c < NX * NY && !hard.some(q => x + 0.3 > q.x && x - 0.3 < q.x + q.w && y + 0.95 > q.y && y + 0.05 < q.y + q.h - 0.25); memo.set(c, v); } return v; };
  const on = (l: typeof solids, x: number, y: number) => l.some(q => x + 0.3 > q.x && x - 0.3 < q.x + q.w && Math.abs(q.y + q.h - y) <= 0.31), wet = (c: number) => back(c)[1] + 0.47 < o.sea, bold = o.kind === 'bold', far = bold ? 22 : 7;
  let now = -1; const seen = new Set<number>(), out = new Set<number>(), M = 32, todo: number[] = [], add = (c: number, up: number, side: number) => { if (!free(c)) return; const k = (c * M + up) * 24 + side; if (o.led && now >= 0) { const l = o.led.get(k); if (l) l.push(now); else o.led.set(k, [now]); } if (!seen.has(k)) { seen.add(k); todo.push(k); } }; for (const c of from) add(c, 0, 0);
  while (todo.length) { const k = now = todo.pop()!, side = k % 24, u = Math.floor(k / 24), up = u % M, c = Math.floor(u / M), [x, y] = back(c); out.add(c);
    if (wet(c)) { const w = level.winds.filter(q => x > q.x && x < q.x + q.w && y > q.y - 0.6 && y < q.y + q.h), vx = w.reduce((s, q) => s + (q.vx ?? 0), 0), vy = w.reduce((s, q) => s + (q.vy ?? 0), 0);
      if (bold || vx >= -3) add(c + 1, 0, 0); if (bold || vx <= 3) add(c - 1, 0, 0); if (bold || vy >= 0) add(c + NX, 0, 0); if ((bold || vy <= 0) && !on(soft, x, y)) add(c - NX, 0, 0); if (vy > 8) add(c + NX, 5, bold ? 22 : 4); if (!wet(c + NX)) add(c + NX, o.leap - 1, bold ? 22 : 5); continue; }
    if (on(hard, x, y) || on(soft, x, y)) { add(c + 1, 0, bold ? 22 : 0); add(c - 1, 0, bold ? 22 : 0); add(c + NX, o.jump - 1, far); if (!on(soft, x, y)) add(c - NX, 0, 7); continue; }
    if (up > 0) add(c + NX, up - 1, side); if (side > 0) { add(c + 1, up, side - 1); add(c - 1, up, side - 1); } add(c - NX, 0, Math.min(far, side + 1)); }
  return out;
}
/** From which of these squares he, who does less than anybody can, does not get to `goal`. */
export function lost(all: Iterable<number>, goal: number, o: { sea: number; awake: boolean; jump: number; leap: number }) {
  const led = new Map<number, number[]>(), list = [...all]; cells(list, { ...o, kind: 'shy', led }); const good = new Set<number>(), todo: number[] = []; for (const k of led.keys()) if (Math.floor(k / 768) === goal) { good.add(k); todo.push(k); }
  while (todo.length) for (const k of led.get(todo.pop()!) ?? []) if (!good.has(k)) { good.add(k); todo.push(k); } return list.filter(c => !good.has(c * 768) && c !== goal).map(back);
}
