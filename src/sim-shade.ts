/** Shadows (`shade`) rooted at the foot of a bush. Bored, short, and curled up; whoever comes within reach is watched, and then it rushes out along the hedge, as long as evening. Stand on its toes and it has to hold still. docs/world2-board.md 6.5.
 * A creature, not a platform: nobody rides it, and nothing knocks it out. A door asks `heldFor`. Setting him down at a post draws every one of them in (sim.ts). */
import { level, type Spawn } from './level';
import { HERO, inPool } from './sim-base';
import type { Enemy, State } from './sim';

/** Numbers of the rule. `tall`: how high it stands and hurts. `toes`: how far from the root his feet still tread on it.
 * It wakes when he is within its reach and `see` more, never further off than `far`, nor higher over it than `level`. It crouches for `wind` seconds, `slowWind` if its reach is `long` or more, and watches him until `aim` before the spring.
 * It springs at `speed`, holds for `hold`, creeps home at `back`, then rests. Off its toes he has it held for `least` seconds, and as long again as he stood on them, up to `more`. */
export const SHADE = { tall: 0.95, toes: 0.9, see: 1.6, far: 7.5, level: 2.5, wind: 0.55, slowWind: 0.7, long: 8, aim: 0.2, speed: 19, hold: 0.22, back: 5, rest: 0.5, least: 0.9, more: 0.9, /** how wide he is to it, to each side of his middle */ slim: 0.25 };
/** A tumblelamp that is alight, this near its root, dazzles it for so long: then it holds still, as if he stood on it. */
export const DAZZLE = { near: 3.2, high: 2.5, secs: 3.4 };
export const windOf = (sp: Spawn) => (sp.range >= SHADE.long ? SHADE.slowWind : SHADE.wind);
/** Where its feet are: at its bush, which may stand on a cart. */
export const rootOf = (sp: Spawn, e: Enemy) => (sp.cart ? sp.x + sp.cart[0] * Math.sin((2 * Math.PI * (e.cart ?? 0)) / sp.cart[1]) : sp.x);
/** What it is about, and how far along, 0 to 1. */
export function moodOf(sp: Spawn, e: Enemy): { is: 'gone' | 'curled' | 'held' | 'crouch' | 'spring' | 'hold' | 'back' | 'rest'; k: number } {
  if (e.dark) return { is: 'gone', k: 1 }; if ((e.held ?? 0) > 0) return { is: 'held', k: Math.min(1, e.held! / (SHADE.least + SHADE.more)) }; let t = e.roam; if (!t) return { is: 'curled', k: 0 };
  for (const [is, len] of [['crouch', windOf(sp)], ['spring', sp.range / SHADE.speed], ['hold', SHADE.hold], ['back', sp.range / SHADE.back], ['rest', SHADE.rest]] as const) { if (t < len) return { is, k: t / len }; t -= len; }
  return { is: 'curled', k: 0 };
}
/** How far it can get to that side before a pool of night begins: in there it cannot be. */
export function reachOf(s: State, sp: Spawn, x: number, dir: number) {
  let far = sp.range; const r = level.pool ?? 8;
  level.blooms.forEach((b, i) => { const dy = sp.y + 0.4 - b.y; if (s.glow[i] <= 0 || Math.abs(dy) >= r) return; const edge = (b.x - x) * dir - Math.sqrt(r * r - dy * dy); if (edge >= 0) far = Math.min(far, edge); }); return far;
}
/** One step of shadow `i`, called like the Stamper's. `e.x`: how far out its head is, as a place; `e.vx`: which way it looks; `e.roam`: seconds since it began to crouch, 0 while curled up; `e.held`, `e.stood`, `e.cart`: see `Enemy`. True if it bruises him.
 * Events: `crouch` `lunge` `tread` `let-go`, all with `i`, which `emit` adds by itself. */
export function stepShade(s: State, e: Enemy, sp: Spawn, dt: number, emit: (type: 'crouch' | 'lunge' | 'tread' | 'let-go' | 'dazzle', x: number, y: number) => void): boolean {
  const S = SHADE, wind = windOf(sp), out = sp.range / S.speed; e.held ??= 0; e.stood ??= 0;
  // The cart stands still while its shadow is out, or held.
  if (sp.cart && !e.roam && e.held <= 0) e.cart = (e.cart ?? 0) + dt;
  const x = rootOf(sp, e); e.dark = inPool(s, x, sp.y); if (e.dark) { e.roam = e.held = e.stood = 0; e.x = x; return false; }
  if (s.tumbles?.some(q => q.lit > 0 && !q.lost && Math.abs(q.x - x) < DAZZLE.near && Math.abs(q.y - sp.y) < DAZZLE.high)) { if (e.held < DAZZLE.secs - 0.5) emit('dazzle', x, sp.y); e.held = DAZZLE.secs; }
  if (Math.abs(s.x - x) < S.toes && s.grounded && Math.abs(s.y - sp.y) < 0.6 && !(e.roam > wind && e.roam < wind + out + S.hold)) {
    if (!e.stood) emit('tread', x, sp.y); e.stood = Math.min(1, e.stood + dt); if (e.held <= S.least + S.more) e.held = S.least + S.more * e.stood; e.roam = 0; e.x = x; return false;
  }
  e.stood = 0; if (e.held > 0) { e.held -= dt; e.roam = 0; e.x = x; if (e.held <= 0) { e.held = 0; emit('let-go', x, sp.y); } return false; }
  if (!e.roam) {
    // It leaves a hero alone who has just come back or been hurt.
    e.x = x; if (s.won || s.safe > 0 || Math.abs(s.x - x) >= Math.min(sp.range + S.see, S.far) || s.y - sp.y >= S.level || s.y < sp.y - 1) return false;
    e.roam = dt; e.vx = s.x < x ? -1 : 1; emit('crouch', x, sp.y); return false;
  }
  const was = e.roam; e.roam += dt; const t = e.roam - wind; if (t < -S.aim) e.vx = s.x < x ? -1 : 1; if (was < wind && t >= 0) emit('lunge', x, sp.y);
  e.x = x + e.vx * Math.min(reachOf(s, sp, x, e.vx), Math.max(0, t < out ? t * S.speed : t < out + S.hold ? sp.range : sp.range - (t - out - S.hold) * S.back));
  if (t > out + S.hold + sp.range / S.back + S.rest) e.roam = 0;
  // Only while it springs and holds. On its way home it is harmless.
  return !s.won && t >= 0 && t <= out + S.hold && s.x + S.slim > Math.min(x, e.x) && s.x - S.slim < Math.max(x, e.x) && s.y < sp.y + S.tall && s.y + HERO.h > sp.y;
}
/** Seconds for which shadow `i` still holds still; 0 if nobody holds it. */
export const heldFor = (s: State, i: number) => s.enemies[i]?.held ?? 0;
