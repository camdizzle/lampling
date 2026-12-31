/** What the noon of World 2 leaves lying about, and what the wind there does. For whoever writes a level, (x, y) is where a thing stands.
 *   ray      a stray sunbeam, curled up in the grass. When he is near it hops after him, every third hop so high that he fits through below, never further than `range` from its place; the ground must be level that far. Nobody lands on it; a dash puts it out. In a pool of night it lies still and harms nobody.
 *   curler   a mooncutter: walks `range` to each side and throws a paper moon, once in `every` seconds, that flies out high and comes home low. A dash breaks the moon; he himself is landed on like anybody.
 *   twister  a dust devil that wanders `range` to each side. It harms nobody, but it takes him up and throws him the way it is going. Nothing puts it out; a pool of night lays it to rest while it is in there.
 * The rolling night counts as a pool. In it he is also hidden from the sun (`level.scowl` with `hides`, sim-dusk.ts).
 *
 * FOR DRAWING:  moonAt(e)   the paper moon: x, y, how far along it is, 0 to 1; or null
 *               curlUp(e, sp) how near his next throw is, 0 to 1 */
import { level, type Spawn } from './level';
import { HERO, clamp, ease, inPool, type Emit } from './sim-base';
import { apart } from './sim-airy';
import type { Enemy, State } from './sim';

export const RAY = { see: 7, level: 4, rest: 0.4, vy: 8.4, high: 11.5, vx: 2.6, g: 26, r: 0.3 };
export const CURL = { every: 3.2, wind: 0.55, reach: 6, secs: 1.9, high: 1.75, low: 0.4, r: 0.26, pace: 1.1, see: 12 };
export const TWIST = { speed: 3, wide: 0.85, tall: 3, up: 14.5, vx: 8, stun: 0.3, calm: 1.1 };
const KINDS = ['ray', 'curler', 'twister'];
/** Whether sim.ts hands this creature over to `stepGlint`. */
export const isGlint = (p: Spawn) => KINDS.includes(p.kind);
/** Whether a point lies in the dark: in a flower's pool, or in the night that rolls along. */
export const inNight = (s: State, x: number, y: number) => inPool(s, x, y) || !!s.roll && !!s.blooms[0] && (x - s.roll.x) ** 2 + (y - level.roll!.y) ** 2 < level.roll!.r ** 2;

export function moonAt(e: Enemy): { x: number; y: number; k: number } | null {
  if (!e.shot) return null; const [x0, y0, dir, q, , home] = e.shot, C = CURL, k = clamp(q / C.secs, 0, 1);
  return { x: x0 + dir * C.reach * Math.sin(Math.PI * k) + (home - x0) * k * k, y: y0 + C.high + (C.low - C.high) * ease((k - 0.38) / 0.24), k };
}
export const curlUp = (e: Enemy, sp: Spawn) => clamp(((e.clock ?? 0) - (sp.every ?? CURL.every) + CURL.wind) / CURL.wind, 0, 1);

const bounce = (s: State) => { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = false; s.grounded = false; s.canDash = true; s.dashCool = 0; };
/** On this side of the mirror? */
const here = (s: State, e: Enemy) => !level.gates || e.side === s.side;

export function stepGlint(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  if (Math.abs(sp.x - s.x) > 30 + sp.range || s.won) return false; const near = Math.abs(s.x - e.x);
  if (sp.kind === 'ray') {
    if (!e.alive) return false; const K = RAY, was = e.dark; e.dark = inNight(s, e.x, sp.y + 0.3); if (e.dark && !was && near < 14) emit('ray-curl', e.x, e.y);
    if (e.vy || e.y > sp.y) { e.vy -= K.g * dt; e.y += e.vy * dt; e.x = clamp(e.x + e.vx * K.vx * (s.gentle ? 0.8 : 1) * dt, sp.x - sp.range, sp.x + sp.range); if (e.y <= sp.y) { e.y = sp.y; e.vy = 0; e.clock = 0; } }
    else if (e.dark) e.clock = 0;
    else if ((e.clock = (e.clock ?? 0) + dt) > K.rest) { if (near < K.see && Math.abs(s.y - e.y) < K.level && s.safe <= 0) { e.vx = s.x < e.x ? -1 : 1; e.held = ((e.held ?? 0) + 1) % 3; e.vy = e.held === 0 ? K.high : K.vy; emit('ray-hop', e.x, e.y); } else e.clock = K.rest; }
    if (apart(s, e.x, e.y + 0.35) >= K.r) return false;
    if (s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; emit('stomp', e.x, e.y); return false; } return !e.dark;
  }
  if (sp.kind === 'curler') {
    const K = CURL, T = sp.every ?? K.every; let hit = false;
    if (e.shot) { const q = e.shot[3] + dt; e.shot = q >= K.secs ? undefined : [e.shot[0], e.shot[1], e.shot[2], q, 0, e.alive ? e.x : e.shot[0]]; if (!e.shot) { if (e.alive && near < 16) emit('moon-back', e.x, e.y); } else { const m = moonAt(e)!; if (here(s, e) && apart(s, m.x, m.y) < K.r) { if (s.dashT > 0) { e.shot = undefined; emit('moon-pop', m.x, m.y); } else hit = true; } } }
    if (!e.alive) return hit; e.cart = (e.cart ?? 0) + dt; e.x = sp.x + sp.range * Math.sin(e.cart * K.pace); e.vx = s.x < e.x ? -1 : 1;
    let c = (e.clock ?? 0) + dt; if (c > T - K.wind && c - dt <= T - K.wind && (e.shot || near > K.see || Math.abs(s.y - e.y) > 5 || !here(s, e) || s.safe > 0)) c = T - K.wind; if (c >= T) { c = 0; e.shot = [e.x + e.vx * 0.3, e.y, e.vx, 0, 0, e.x]; emit('moon-off', e.x, e.y + 1); } e.clock = c;
    const dy = s.y - e.y; if (!here(s, e) || Math.abs(s.x - e.x) > 0.75 || dy > 0.95 || dy < -HERO.h) return hit; const landed = s.dashT <= 0 && s.vy < 0 && dy > 0.3;
    if (landed || s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; if (landed) bounce(s); emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false; } return hit || !s.chain || s.vy <= 0 || dy < 0.3;
  }
  // The dust devil. `roam`: seconds it lets him alone.
  const K = TWIST; e.dark = inNight(s, e.x, sp.y + 1); e.roam = Math.max(0, e.roam - dt);
  e.x += e.vx * K.speed * (e.dark ? 0.6 : 1) * dt; if (e.x < sp.x - sp.range) e.vx = 1; else if (e.x > sp.x + sp.range) e.vx = -1;
  if (e.dark || e.roam || s.dashT > 0 || Math.abs(s.x - e.x) > K.wide || s.y > sp.y + K.tall || s.y + HERO.h < sp.y) return false;
  e.roam = K.calm; Object.assign(s, { vx: e.vx * K.vx, vy: K.up, stun: K.stun, canDash: true, grounded: false, ride: -1, jumping: false, slide: false, dashCool: 0 }); emit('twist', s.x, s.y); return false;
}
/** He has been set down at a post: everybody is back in his place and nothing is in the air. */
export function calmGlint(e: Enemy, p: Spawn) { if (!isGlint(p)) return; e.shot = undefined; e.roam = e.held = e.cart = 0; e.vy = 0; e.clock = 0; if (e.alive) { e.x = p.x; e.y = p.y; } }
/** For the test player: what those near him are about. */
export const glintKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isGlint(sp) || Math.abs(e.x - s.x) > 13) return ''; if (!e.alive && !e.shot) return 'x'; return `${Math.round(e.x * 2)},${Math.round(e.y * 2)}${e.vx > 0 ? 'r' : 'l'}${sp.kind === 'twister' ? '' : Math.round((e.clock ?? 0) * 5)}${e.held ?? ''}${e.shot ? 'm' + Math.round(e.shot[3] * 6) : ''}`; }).join('|');
