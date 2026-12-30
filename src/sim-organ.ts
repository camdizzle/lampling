/** World 7, an organ as big as an island: what its pipes, lights, stops and keys do.
 *   pipes   `level.pipes`: in at one mouth, out at the other. On one that opens upwards he makes himself small, one in a wall he walks into, one that hangs he jumps into. While he is inside, everything else holds its breath.
 *   brights `level.brights`: for some seconds nothing can touch him, and whoever he runs into is put out. It is there again a little later.
 *   stops   `level.stops`: he steps on one, and for some seconds every `plug` is gone and every `tone` is there.
 *   key     a wide key with a note in it: it throws him up, higher if he holds the jump.
 *   vane    a lift. It sets off when he stands on it and takes its next direction whenever he jumps off it; left alone it goes home.
 *   unseen  nothing at all until his head bumps into it from below; from then on it is a foothold (sim.ts). */
import { unmoved } from './sim-kit';
import { level, type Mouth, type Pipe } from './level';
import { DT, HERO, clamp, ease, every, type Emit, type NoonState, type Rule } from './sim-base';
import { isReed } from './sim-reed';
import type { Input, State } from './sim';

interface Organ { /** the pipe he is in, or -1; which end he went in at; seconds inside */ pipe: number; end: number; t: number; /** seconds he has asked for the mouth he is at */ hold: number; /** he has just come out, and has to let go first */ lock: boolean; /** seconds since he came out */ out: number;
  /** seconds the stops stay pulled, the bright light lasts, until each light is there again */ stop: number; bright: number; lights: number[]; /** the stop pulled last */ pulled: number; /** plugs that are out of the way */ open: boolean[];
  /** vanes: which of its directions, whether he was on it, seconds since */ turn: number[]; on: boolean[]; idle: number[] }
declare module './sim-base' { interface NoonState { organ?: Organ } }
export const PIPE = { hold: 0.09, dip: 0.32, speed: 34, least: 0.25, most: 1, after: 0.8, wide: 0.55 };
export const BRIGHT = { lasts: 7, gentle: 9.5, back: 5, fade: 1.6, reach: 0.95 };
export const STOP = { lasts: 8, gentle: 11, tick: 3 };
export const KEY = { low: 12, high: 19.5 };
export const VANE = { speed: 3.3, home: 4.5 };
const memory = (n: NoonState): Organ => (n.organ ??= { pipe: -1, end: 0, t: 0, hold: 0, lock: false, out: 9, stop: 0, pulled: -1, bright: 0, lights: (level.brights ?? []).map(() => 0), open: n.x.map(() => false), turn: n.x.map(() => 0), on: n.x.map(() => false), idle: n.x.map(() => 0) });

/** How long the way through a pipe is, in seconds, without the two mouths. */
const middle = (p: Pipe) => clamp(Math.hypot(p.a[0] - p.b[0], p.a[1] - p.b[1]) / PIPE.speed, PIPE.least, PIPE.most);
/** Where his feet are when he stands at a mouth. */
const feet = ([x, y, d]: Mouth): [number, number] => (d === 'l' ? [x - HERO.w / 2 - 0.03, y] : d === 'r' ? [x + HERO.w / 2 + 0.03, y] : d === 'd' ? [x, y - HERO.h] : [x, y]);
const way = (d: Mouth[2]): [number, number] => (d === 'l' ? [1, 0] : d === 'r' ? [-1, 0] : d === 'd' ? [0, 1] : [0, -1]);
/** Whether he asks to be let in at this mouth. */
function asks(s: State, inp: Input, [x, y, d]: Mouth) {
  if (d === 'u') return s.grounded && !!inp.duck && Math.abs(s.x - x) < PIPE.wide && Math.abs(s.y - y) < 0.12;
  if (d === 'd') return inp.jump && s.vy > -4 && Math.abs(s.x - x) < PIPE.wide && Math.abs(s.y + HERO.h - y) < 0.16;
  const gap = d === 'l' ? x - s.x - HERO.w / 2 : s.x - HERO.w / 2 - x; return s.grounded && (d === 'l' ? inp.x > 0 : inp.x < 0) && gap > -0.3 && gap < 0.08 && Math.abs(s.y - y) < 0.25;
}
/** Where he is on his way: `in` 0 to 1 while he goes in, `out` 1 to 0 while he comes out, and between them `along` the pipe. Null if he is in none. */
export function journey(s: State): { pipe: Pipe; from: Mouth; to: Mouth; dip: number; along: number; phase: 'in' | 'along' | 'out' } | null {
  const q = s.noon?.organ; if (!q || q.pipe < 0) return null; const pipe = level.pipes![q.pipe], from = q.end ? pipe.b : pipe.a, to = q.end ? pipe.a : pipe.b, m = middle(pipe), D = PIPE.dip;
  if (q.t < D) return { pipe, from, to, dip: q.t / D, along: 0, phase: 'in' }; if (q.t < D + m) return { pipe, from, to, dip: 1, along: (q.t - D) / m, phase: 'along' }; return { pipe, from, to, dip: clamp(1 - (q.t - D - m) / D, 0, 1), along: 1, phase: 'out' };
}
/** Whether he should not blink although nothing can touch him. */
export const unblinking = (s: State) => { const q = s.noon?.organ; return unmoved(s) || !!q && (q.bright > 0 || q.out < PIPE.after || q.pipe >= 0); };
/** Before anything else in a step. True: he is in a pipe, and that was all. */
export function stepPipes(s: State, inp: Input, emit: Emit): boolean {
  const q = s.noon?.organ, pipes = level.pipes; if (!q || !pipes) return false;
  if (q.pipe >= 0) {
    q.t += DT; const j = journey(s)!, a = feet(j.from), b = feet(j.to); s.prevJump = inp.jump; s.prevDash = inp.dash; s.vx = s.vy = 0; s.duck = false;
    if (q.t >= 2 * PIPE.dip + middle(j.pipe)) { const d = j.to[2]; q.pipe = -1; q.out = 0; q.hold = 0; q.lock = true; [s.x, s.y] = b; s.grounded = d !== 'd'; s.face = d === 'l' ? -1 : d === 'r' ? 1 : s.face; s.safe = Math.max(s.safe, PIPE.after); s.canDash = true; s.peak = s.y; return true; }
    if (j.phase === 'along') { const k = ease(j.along); s.x = a[0] + (b[0] - a[0]) * k; s.y = a[1] + (b[1] - a[1]) * k; } else { const m = j.phase === 'in' ? j.from : j.to, [x, y] = feet(m), [wx, wy] = way(m[2]); if (j.phase === 'out' && q.t - DT < PIPE.dip + middle(j.pipe)) emit('pipe-out', x, y, q.pipe); s.x = x + wx * j.dip * 1.25; s.y = y + wy * j.dip * 1.25; }
    return true;
  }
  let at = -1, end = 0; pipes.forEach((p, i) => { if (asks(s, inp, p.a)) { at = i; end = 0; } else if (!p.one && asks(s, inp, p.b)) { at = i; end = 1; } });
  if (at < 0) { q.lock = false; q.hold = 0; return false; } if (q.lock || s.won || s.stun > 0 || s.dashT > 0) return false;
  const m = end ? pipes[at].b : pipes[at].a; q.hold += DT; if (q.hold < (m[2] === 'u' ? PIPE.hold : m[2] === 'd' ? 0 : 0.04)) return false;
  Object.assign(q, { pipe: at, end, t: 0, hold: 0 }); [s.x, s.y] = feet(m); s.vx = s.vy = 0; s.ride = s.hill = -1; s.grounded = false; s.jumping = false; s.duck = false; s.buffer = s.coyote = 0; s.chain = 0; emit('pipe-in', s.x, s.y, at); return true;
}

/** Who a bright light does not put out. */
const FIRM = ['flail', 'press', 'steam', 'gun', 'glare', 'rocket', 'shy', 'slab', 'jet', 'shade'];
/** The clocks of the whole level. */
export const ORGANS: Rule = {
  start(n) { memory(n); },
  step(s, _i, dt, emit) {
    const q = s.noon!.organ!; q.out += dt; q.lights = q.lights.map(v => Math.max(0, v - dt)); const over = (x: number, y: number, rx: number, ry: number) => Math.abs(s.x - x) < rx && Math.abs(s.y + 0.5 - y) < ry;
    level.brights?.forEach((p, i) => { if (!q.lights[i] && over(p.x, p.y, 0.95, 1.15)) { q.bright = s.gentle ? BRIGHT.gentle : BRIGHT.lasts; q.lights[i] = q.bright + BRIGHT.back; emit('bright-on', p.x, p.y, i); } });
    if (q.bright > 0) {
      const was = q.bright; q.bright = Math.max(0, was - dt); s.safe = Math.max(s.safe, 0.06); if (was > BRIGHT.fade && q.bright <= BRIGHT.fade) emit('bright-fade', s.x, s.y); if (!q.bright) emit('bright-off', s.x, s.y);
      s.enemies.forEach((e, i) => { if (e.alive && !FIRM.includes(level.spawns[i].kind) && Math.abs(e.x - s.x) < BRIGHT.reach && (isReed(level.spawns[i]) && !level.spawns[i].down ? level.spawns[i].y : e.y) - s.y < HERO.h + 0.2 && s.y - e.y < 1.1) { e.alive = false; e.clock = 0; emit('stomp', e.x, e.y, i); } });
    }
    if (q.stop > 0) { const was = q.stop; q.stop = Math.max(0, was - dt); if (!q.stop) emit('stop-end', s.x, s.y); else if (q.stop < STOP.tick && Math.floor(q.stop * 2) !== Math.floor(was * 2)) emit('stop-tick', s.x, s.y); }
    // Another one than the last starts the time again, so nobody is punished for being quick.
    level.stops?.forEach((p, i) => { if ((!q.stop || q.pulled !== i) && Math.abs(s.x - p.x) < 0.75 && s.y - p.y > -0.1 && s.y - p.y < 0.5 && s.vy <= 0) { q.pulled = i; q.stop = s.gentle ? STOP.gentle : STOP.lasts; emit('stop-pull', p.x, p.y, i); } });
  },
  back(s) { const q = s.noon!.organ!; Object.assign(q, { pipe: -1, t: 0, hold: 0, lock: true, stop: 0, pulled: -1, bright: 0, out: 9 }); q.lights.fill(0); q.open.fill(false); },
  key: s => { const q = s.noon!.organ!; return `${q.pipe}:${Math.round(q.t * 20)}:${Math.ceil(q.stop * 3)}:${Math.ceil(q.bright * 3)}:${q.lock ? 1 : 0}`; },
};
const inside = (s: State, i: number) => { const o = level.solids[i], w = HERO.w / 2 + 0.05; return s.x + w > o.x && s.x - w < o.x + o.w && s.y + HERO.h > o.y && s.y < o.y + o.h; };
export const PLUG: Rule = { start(n) { memory(n); }, step(s, i) { const q = s.noon!.organ!; if (q.stop > 0) q.open[i] = true; else if (q.open[i] && !inside(s, i)) q.open[i] = false; }, gone: (s, i) => s.noon!.organ!.open[i] };
export const TONE: Rule = { start(n) { memory(n); }, step() {}, gone: s => s.noon!.organ!.stop <= 0 };
export const KEYS: Rule = {
  start(n) { memory(n); }, step(s, i, dt) { const n = s.noon!; n.y[i] += clamp(-n.y[i], -1.6 * dt, 1.6 * dt); },
  land(s, i, emit) { s.vy = s.prevJump ? KEY.high : KEY.low; s.grounded = false; s.ride = -1; s.coyote = 0; s.buffer = 0; s.jumping = false; s.canDash = true; s.dashCool = 0; if (s.dashT > 0) return; /* he skims over it, and is thrown when the dash is over */ const n = s.noon!; n.y[i] = n.py[i] = -0.28; emit('organ-key', s.x, s.y, i); },
  back(s) { const n = s.noon!; for (const i of every('key')) n.y[i] = n.py[i] = 0; },
};
/** Whether his head would bump into something `v` further up. */
const roof = (s: State, v: number) => level.solids.some((o, i) => (o.kind === 'ground' || o.kind === 'plug' && !s.noon!.organ!.open[i] || o.kind === 'unseen' && s.brambles[i]) && s.x + HERO.w / 2 > o.x && s.x - HERO.w / 2 < o.x + o.w && s.y + HERO.h <= o.y + 0.05 && s.y + HERO.h + v > o.y);
export const VANES: Rule = {
  start(n) { memory(n); },
  step(s, i, dt, emit) {
    const n = s.noon!, q = n.organ!, o = level.solids[i], on = s.ride === i, t = o.turns!;
    if (on && !q.on[i] && !q.idle[i] && !n.x[i] && !n.y[i]) emit('vane-off', o.x + o.w / 2, o.y + o.h, i);
    if (!on && q.on[i] && s.vy > 4 && s.stun <= 0 /* a knock is no jump */) { q.turn[i] = (q.turn[i] + 1) % t.length; emit('vane-turn', o.x + n.x[i] + o.w / 2, o.y + n.y[i] + o.h, i); } q.on[i] = on; const going = on || q.idle[i] > 0; if (!going) return;
    q.idle[i] = on ? 0.001 : q.idle[i] + dt; if (q.idle[i] > VANE.home) { q.idle[i] = 0; q.turn[i] = 0; n.x[i] = n.y[i] = n.px[i] = n.py[i] = 0; /* it is there at once, and lifts nobody on its way */ emit('vane-home', o.x + o.w / 2, o.y + o.h, i); return; }
    const d = t[q.turn[i]], v = Math.min(VANE.speed, level.sweep?.speed ?? VANE.speed) * dt /* never faster than the picture, or its edge would push him off */, [x0, x1, y0, y1] = o.reach!; n.x[i] = clamp(n.x[i] + (d === 'r' ? v : d === 'l' ? -v : 0), x0, x1); if (d !== 'u' || !on || !roof(s, v)) n.y[i] = clamp(n.y[i] + (d === 'u' ? v : d === 'd' ? -v : 0), y0, y1);
  },
  back(s) { const n = s.noon!, q = n.organ!; for (const i of every('vane')) { n.x[i] = n.px[i] = n.y[i] = n.py[i] = 0; q.turn[i] = 0; q.on[i] = false; q.idle[i] = 0; } },
  key: s => { const q = s.noon!.organ!; return every('vane').map(i => q.turn[i]).join(''); },
};
/** Which way a vane goes now, or would go. */
export const heading = (s: State, i: number) => level.solids[i].turns![s.noon!.organ!.turn[i]];
export const hasOrgan = () => level.pipes?.length || level.brights?.length || level.stops?.length;
