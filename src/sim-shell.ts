/** Nana Fathom (`level.shell`), who does not know that anybody sees her. She looks for the sea with both her eyes, and it is behind her. He brings it to a storey of her shell and the windows there light up. She starts, draws herself in, and that makes a swell which runs outwards over the water; then the sea goes down by one storey. The second time it stays. Whoever the first swell knocked over gets one the second time, not two. At the third storey she does not start any more: one eye turns round, then the other, and then she lights her lamp, by herself. docs/world3/plan.md 8.3.
 * `x0`, `x1`: from where to where the swell runs; `ys`: her storeys, from below, each with a tide flower. The room itself is in levels/fathom-shell.ts, she is drawn by nana.ts and nana-shell.ts and heard by audio-shell.ts.
 * Events: `window` (`n` 1 to 3: this storey is lit), `fright` (`n` the same), `swell` (one sets off), `eye` (`n` 1, 2: it has begun to turn round), `lamp-hers`, `first-note`. */
import { level } from './level';
import { HERO, clamp, type Emit, type Rule } from './sim-base';
import type { State } from './sim';
import { send } from './sim-tide';

declare module './sim-base' { interface NoonState { shell?: {
  /** storeys lit */ lit: number; /** seconds since she started, 0 if she has not; until the sea has been sent down */ t: number; /** swells still to come, in seconds, and those that run */ due: number[]; w: { x: number; y: number; dir: number }[];
  /** seconds since the third storey was lit, 0 before */ look: number; /** seconds since she lit her lamp, 0 before */ done: number; /** how often he has been bruised here, and his hearts one step ago */ hurts: number; hp: number } } }
export const SHELL = {
  /** she trembles for so long before the first swell */ tell: 0.8, speed: 9, slow: 6.3, high: 0.95, half: 0.5, /** seconds between two swells */ gap: 1.2, /** for so long after the sea was sent down the flowers are buds */ buds: 1.9,
  /** seconds after the third storey is lit: her first eye, her second, and her lamp */ eyes: [1.1, 3.3], lamp: 6.3, /** seconds after her lamp: the morning begins and the place is done; the sea goes down and lies down round her; her horn */ win: 3, ebb: 3.6, horn: 13 };
/** Her flowers, by their numbers in `level.blooms`, from below. Kept for the level being played. */
let known: unknown = null, mine: number[] = [];
export function flowers() { if (known !== level.blooms) { known = level.blooms; const c = level.shell!; mine = level.blooms.flatMap((b, i) => (b.tide && b.x >= c.x0 && b.x <= c.x1 ? [i] : [])).sort((a, b) => level.blooms[a].y - level.blooms[b].y); } return mine; }
/** The storey the sea stands at just now because of one of her flowers, 1 to 3, or 0. */
export const storeyOf = (s: State) => { const t = s.noon!.tide!; return Math.abs(t.h - t.to) < 0.02 ? flowers().indexOf(t.by) + 1 : 0; };
/** She looks at him, and he stands still for it: he comes to rest between her eyes, up out of the water if he has to. */
function hold(s: State) {
  const g = level.goal, dx = g.x - s.x; s.stun = 0.05; s.safe = Math.max(s.safe, 0.3); s.dashT = 0; if (s.y < g.y - 0.02) { s.grounded = false; s.vy = clamp((g.y + 0.9 - s.y) * 3, 2.5, 6); s.vx = clamp(dx * 2.5, -5, 5); return; }
  s.vx = clamp(dx * 3, -2.4, 2.4); if (Math.abs(dx) > 0.12) s.face = dx < 0 ? -1 : 1; else if (s.grounded) { s.vx = dx * 3; s.face = 0; }
}
function swells(s: State, dt: number, emit: Emit) {
  const f = s.noon!.shell!, c = level.shell!, y = c.ys[f.lit - 1], m = (c.x0 + c.x1) / 2, v = s.gentle ? SHELL.slow : SHELL.speed;
  for (let i = 0; i < f.due.length; i++) f.due[i] -= dt; while (f.due.length && f.due[0] <= 0) { f.due.shift(); f.w.push({ x: m, y, dir: -1 }, { x: m, y, dir: 1 }); emit('swell', m, y, undefined, f.lit); }
  for (const w of f.w) w.x += w.dir * v * dt; if (f.w.length) f.w = f.w.filter(w => w.x > c.x0 && w.x < c.x1);
}
export const SHELLS: Rule = {
  start(n) { n.shell = { lit: 0, t: 0, due: [], w: [], look: 0, done: 0, hurts: 0, hp: 3 }; },
  step(s, _i, dt, emit) {
    const f = s.noon!.shell!, t = s.noon!.tide!, c = level.shell!; if (s.hp < f.hp && s.x > c.x0 && f.w.length) f.hurts++; f.hp = s.hp;
    if (s.won && !f.done) Object.assign(f, { lit: 3, look: 9, done: SHELL.win + 5.2 }); /* watched again from the board */
    if (f.done) { const was = f.done; f.done += dt; if (was < SHELL.ebb && f.done >= SHELL.ebb) send(s, -1, 99, emit); if (was < SHELL.horn && f.done >= SHELL.horn) emit('first-note', s.x, s.y); if (!s.won) hold(s); return; }
    if (f.look) {
      const was = f.look; f.look += dt; SHELL.eyes.forEach((at, k) => { if (was < at && f.look >= at) emit('eye', level.goal.x, level.goal.y, undefined, k + 1); }); if (f.look > SHELL.eyes[0]) hold(s);
      if (f.look >= SHELL.lamp && s.grounded && Math.abs(s.x - level.goal.x) < 0.4 && Math.abs(s.y - level.goal.y) < 0.1) { f.done = dt; emit('lamp-hers', level.goal.x, level.goal.y); } return;
    }
    const at = flowers(); if (!f.t && f.lit < 3 && t.by === at[f.lit] && Math.abs(t.h - t.to) < 0.02) {
      const b = level.blooms[t.by]; f.lit++; emit('window', b.x, c.ys[f.lit - 1], undefined, f.lit); if (f.lit === 3) { f.look = dt; return; } f.t = dt; emit('fright', b.x, c.ys[f.lit - 1], undefined, f.lit);
    }
    if (!f.t) return; const was = f.t, m = (c.x0 + c.x1) / 2; f.t += dt; t.buds = Math.max(t.buds, 0.1);
    // He looks where it comes from, and so does the picture.
    if (s.grounded && Math.abs(s.vx) < 0.4 && Math.abs(s.x - m) > 3 && f.t > 0.25) s.face = s.x < m ? 1 : -1;
    if (was < SHELL.tell && f.t >= SHELL.tell) f.due = f.lit === 1 || f.hurts > 0 ? [0] : [0, SHELL.gap];
    swells(s, dt, emit); if (f.t > SHELL.tell && !f.due.length && !f.w.length) { f.t = 0; send(s, f.lit > 1 ? at[f.lit - 2] : -1, SHELL.buds, emit); }
  },
  touch(s) { for (const w of s.noon!.shell!.w) if (Math.abs(w.x - s.x) < SHELL.half + HERO.w * 0.3 && s.y < w.y + SHELL.high && s.y > w.y - 0.6) return w.x; return null; },
  // The windows he has lit stay lit, however often he has to come back.
  back(s) { const f = s.noon!.shell!; f.t = 0; f.due = []; f.w = []; f.hp = s.hp; },
  over: s => s.noon!.shell!.done >= SHELL.win,
  key: s => { const f = s.noon!.shell!; return `${f.lit}${Math.round(f.t * 5)}${f.look ? 'l' + Math.round((f.look + f.done) * 15) : ''}${f.w.map(w => Math.round(w.x)).join()}`; },
};
