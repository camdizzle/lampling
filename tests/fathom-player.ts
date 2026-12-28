/** People who go through Nana Fathom for the first time, up to her foot: they walk to the right, jump where a quay ends, wait for what swings or leaps in front of them. They know where they are themselves, but see everything else `late` seconds after it was so, and press too early by up to half of that. */
import { level } from '../src/level';
import { F } from '../src/levels/fathom';
import { lampAt, lampAwake, spoonAt, spoonTime, SPOON } from '../src/sim-cupboard';
import { step, type Input, type State } from '../src/sim';
import { noonAt } from '../src/sim-noon';
import { pieceOf } from '../src/sim-tow';
import { late } from './night-lab';

export interface Who { late: number; /** seconds he stands on every quay before he goes on */ stays?: number; dash?: boolean; /** he looks out for nothing at all */ blind?: boolean; /** he never leaves the water of his own will */ swims?: boolean; /** he goes for the sparks and the flames he can see */ greedy?: boolean; secs?: number; to?: (s: State) => boolean }
/** The floor under his feet, or the one he could stand on at x: from where to where, and how high, now. */
const floors = (s: State) => level.solids.map((o, i) => { const [dx, dy] = o.kind === 'tow' ? noonAt(s, i) : [0, 0]; return { i, x0: o.x + dx, x1: o.x + o.w + dx, y: o.y + o.h + dy, kind: o.kind, seat: pieceOf(i)?.seat ?? false }; });
export interface Report { said: string[]; t: number; dips: number; hurts: number; x: number }
export function person(s: State, w: Who): Report {
  const see = late<{ foes: { kind: string; x: number; y: number; soon: boolean; hook?: number; wide?: boolean }[]; f: ReturnType<typeof floors> }>(w.late), said: string[] = []; let toe = 0.5, brave = 0, waits = 0, lx = 0, press = 0, stood = 0, last = '', dips = 0, hurts = 0, stuck = 0, bx = s.x, away = 0, want = -1, eager = 0; const bored = new Set<number>(), sparks = [...level.motes, ...level.relics]; const t0 = s.t;
  for (let n = 0; n < (w.secs ?? 200) * 120 && !s.won && !w.to?.(s); n++) {
    const v = { ...see({ f: floors(s), foes: s.enemies.flatMap((e, i) => { const p = level.spawns[i]; if (!e.alive || Math.abs(p.x - s.x) > 16) return [];
      if (p.kind === 'spoon') { const [, k] = spoonTime(p, s.t), out = spoonAt(p, s.t); return [{ kind: 'spoon', x: p.x, y: out[1], soon: k > (p.every ?? SPOON.every) - SPOON.ring || k < SPOON.air * 0.95 }]; }
      if (p.kind === 'swing') { const [x, y] = lampAt(p, s); return [{ kind: 'lamp', x, y, soon: lampAwake(p, s), hook: p.x + (p.hangs === undefined ? 0 : s.noon!.x[p.hangs]), wide: p.hangs !== undefined && s.noon!.tow!.jerk[p.hangs] < 2.6 }]; } return [{ kind: 'walker', x: e.x, y: e.y, soon: true }]; }) }), x: s.x, y: s.y, grounded: s.grounded, wet: s.wet, ride: s.ride };
    const on = floors(s).filter(f => v.grounded && Math.abs(f.y - v.y) < 0.2 && v.x + 0.35 > f.x0 && v.x - 0.35 < f.x1).sort((a, b) => +b.seat - +a.seat || b.x1 - a.x1)[0]; const key = on ? `${on.i}` : ''; if (key && key !== last) { stood = 0; last = key; toe = 0.15 + 8 * (w.late / 2) * ((Math.sin((n + s.t) * 91.7) + 1) / 2); } stood += 1 / 120; if (press > 0) press--;
    let x: -1 | 0 | 1 = 1, jump = press > 0, dash = false;
    // He sees something shining near him, and wants it, for three seconds.
    if (w.greedy && !v.wet && !on?.seat && v.x < F.shell) { const got = (i: number) => (i < level.motes.length ? s.motes[i] : s.relics[i - level.motes.length]); if (want >= 0 && (got(want) || (eager -= 1 / 120) < 0)) { bored.add(want); want = -1; } if (want < 0) { want = sparks.findIndex((m, i) => !got(i) && !bored.has(i) && Math.abs(m.x - v.x) < 4 && m.y > v.y - 0.4 && m.y < v.y + 3); eager = 3; } }
    if (want >= 0 && w.greedy && on && !on.seat && !v.wet && press <= 0) { const m = sparks[want], d = m.x - v.x; x = Math.abs(d) < 0.25 ? 0 : d < 0 ? -1 : 1; if (Math.abs(d) < 1.6 && m.y > v.y + 1.2 || x === 1 && on.x1 - v.x < 0.5 || x === -1 && v.x - on.x0 < 0.5) press = 44; jump = press > 0; }
    else if (want >= 0 && !v.wet && !v.grounded && !on) { const d = sparks[want].x - v.x; x = Math.abs(d) < 0.2 ? 0 : d < 0 ? -1 : 1; }
    else if (v.wet) { // Up, and out beside the first thing that stands on the water.
      const near = v.f.find(f => f.y > -1 && f.y < 0.75 && f.x1 > v.x - 0.2 && f.x0 < v.x + 1.6), wall = v.f.find(f => f.kind === 'ground' && f.y > F.bed + 1 && f.x0 > v.x - 0.2 && f.x0 < v.x + 1.2); if (w.swims ? wall || n % 34 < 10 : near || wall || v.y < F.sea - 0.6 || n % 40 < 12) jump = n % 44 < 36; else jump = n % 34 < 9; press = jump ? 30 : 0;
      if (w.swims && !wall && near) jump = n % 34 < 9;
    } else if (on?.seat) { const seat = v.f[on.i]; x = seat.y < F.lift.up - 0.5 ? 0 : 1; }
    else if (on) {
      const edge = on.x1 - v.x, next = v.f.filter(f => f.x0 > v.x + 0.4 && f.x0 < on.x1 + 7 && f.y > v.y - 7 && f.y < v.y + 2.5 && f.y > F.bed + 1).sort((a, b) => a.x0 - b.x0)[0];
      const foe = w.blind ? undefined : v.foes.find(f => f.kind === 'spoon' && f.soon && f.x > v.x - 0.5 && f.x < v.x + 5.5 && edge < 2.2), walker = v.foes.find(f => f.kind === 'walker' && f.x > v.x - 0.3 && f.x < v.x + 2.6 && Math.abs(f.y - v.y) < 1);
      // A lamp that swings: he stops where it does not reach, and goes under it when it flies away from him, or over it when it no longer does.
      const l = w.blind || brave > 0 ? undefined : v.foes.find(f => f.kind === 'lamp' && f.soon && f.hook! > v.x + 0.4 && f.hook! < v.x + 3.3 && Math.abs(f.y - v.y - 1.2) < 1.4), away1 = l ? l.wide! && l.x > lx + 0.002 && l.x > l.hook! - 0.6 && l.x < l.hook! + 0.8 : false; if (l) lx = l.x; if (brave > 0) brave--; else if (!l) waits = 0;
      if (l) { waits++; if (l.hook! - v.x < 2.9 && v.x - on.x0 > 0.5 && !away1) x = l.hook! - v.x < 2.5 ? -1 : 0; if (away1 || !l.wide && waits > 60 && Math.abs(l.x - v.x - 2.6) < 0.8) { if (!away1) press = 26; brave = 70; waits = 0; x = 1; } }
      if (l && x !== 1) { /* waits */ }
      else if (foe) x = 0;
      else if (walker && press <= 0) press = 30;
      else if (stood < (w.stays ?? 0) && v.x > on.x0 + Math.min(2.5, (on.x1 - on.x0) / 2) && on.x1 - on.x0 < 12) x = 0;
      else if (edge < toe && press <= 0 && (next || on.x1 < F.shell - 8)) press = next && (next.y > v.y + 0.8 || next.x0 - on.x1 > 3.4) ? 50 : 34;
      else if (next && next.y > v.y + 0.5 && next.x0 - v.x < 1.4 && press <= 0) press = 40;
      if (w.dash && edge < 0.4 && n % 3 === 0) dash = true;
    } else if (w.dash && press <= 0 && n % 50 === 0) dash = true;
    // Whoever gets no further jumps, and if that does not help goes back a little and tries again.
    if (Math.abs(s.x - bx) > 1) { bx = s.x; stuck = 0; } else stuck++; if (stuck > 120 * (3 + (w.stays ?? 0)) && !on?.seat) { if (press <= 0) press = 40; if (stuck % 360 > 240) away = 40; } if (away > 0) { away--; x = -1; }
    const inp: Input = { x, jump, dash }, hp = s.hp, wet = s.wet; step(s, inp); if (s.wet && !wet) dips++; if (s.hp < hp) { hurts++; said.push(`hurt@${s.x.toFixed(0)}`); } for (const e of s.events) if (e.type === 'fall' || e.type === 'respawn') said.push(`${e.type}@${s.x.toFixed(0)}`);
  }
  return { said, t: s.t - t0, dips, hurts, x: s.x };
}
/** From her foot up her shell to the end: he goes to the flower above him, waits there for the sea, and jumps over a swell when he sees it come. (tests/shell-player.ts looks at the shell by itself, in many windows.) */
const WAY = [[[17.5, 2.4], [21.6, 4.8], [24, 4.8]], [[4.6, 5.9], [7.8, 8.2], [4.4, 10.4], [1.6, 10.4]], [[22.4, 11.5], [18.8, 13.8], [22, 16], [25.1, 16]]];
export function climber(s: State, reacts: number, secs = 150, runs = false): Report {
  const see = late<{ w: { x: number; y: number; dir: number }[]; h: number; ready: boolean; busy: boolean }>(reacts), t0 = s.t, said: string[] = []; let hold = 0, cool = 0, stood = 0, hurts = 0, dips = 0;
  for (let n = 0; n < secs * 120 && !s.won; n++) {
    const f = s.noon!.shell!, t = s.noon!.tide!, e = see({ w: f.w.map(w => ({ ...w })), h: t.h, ready: Math.abs(t.h - t.to) < 0.02 && f.t <= 0, busy: f.t > 0 }), v = s.gentle ? 6.3 : 9; let x = 0, jump = false; cool--; if (s.grounded) stood = s.y; else if (s.wet) stood = e.h - 0.6;
    if (s.grounded && hold <= 0 && e.w.some(w => { const gap = (s.x - w.x - w.dir * v * reacts) * w.dir; return gap > -0.6 && gap < 0.7 + v * 0.18 && Math.abs(w.y - s.y) < 2; })) hold = 34;
    if (!e.busy) {
      const at = level.blooms.findIndex((_, i) => i === t.by) - level.blooms.length + 4, k = Math.max(0, at), way = k && !e.ready ? WAY[k - 1].slice(-1) : WAY[Math.min(k, 2)], base = s.wet ? e.h - 0.6 : stood, to = way.find(([, y]) => y > base + 0.4) ?? way[way.length - 1], d = to[0] + F.shell - s.x; x = Math.abs(d) > 0.35 ? Math.sign(d) : 0;
      if (s.wet) { if (cool < 0 && (s.y < e.h - 2.2 || Math.abs(d) < 2.2 || Math.abs(s.vx) < 0.5)) { hold = Math.abs(s.vx) < 0.5 ? 30 : 18; cool = 42; } } else if (s.grounded && to[1] > s.y + 0.4 && cool < 0 && Math.abs(d) < 4.4) { hold = 40; cool = 60; }
    }
    if (hold > 0) { hold--; jump = true; } if (jump && !s.prevJump && !s.grounded && !s.wet) jump = false;
    const hp = s.hp, wet = s.wet; step(s, { x, jump, dash: runs && s.wet && n % 90 === 0 }); if (s.wet && !wet) dips++; if (s.hp < hp) { hurts++; said.push(`hurt@${s.x.toFixed(0)}`); }
  }
  return { said, t: s.t - t0, dips, hurts, x: s.x };
}
