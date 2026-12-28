/** The Waiting Room: he rings the bell, one of the dreams on the bench gets up, and he rides it once round the room. Three rings, three dreams. docs/world2-board.md 5 B.
 * A dream carries him by itself, like the drums do: a house has no platforms of World 2's kinds. */
import { level } from './level';
import { give, type HouseRule } from './sim-house-kit';

type XY = readonly [number, number];
/** Where the bell stands, and how near he must come. */
export const BELL = { x: 4.1, reach: 0.62, high: 1.0 };
/** One dream: where it sits on the bench; `half`: half the length one can stand on; `low`: how high that is over the floor while it waits for him; its way round the room, which ends where it began, with a wave of `wave` in it, `beats` times on the way. */
export interface Dream { id: string; seat: number; half: number; low: number; way: XY[]; wave: number; beats: number }
export const RIDES: Dream[] = [
  { id: 'bath', seat: 6.2, half: 0.92, low: 0.4, wave: 0.14, beats: 9, way: [[6.6, 0], [9.6, 0.7], [13, 1.0], [15.1, 2.4], [13.6, 4.2], [10, 3.9], [6.4, 4.3], [3.6, 3.1], [4.4, 1.0]] },
  { id: 'house', seat: 9.3, half: 0.85, low: 0.95, wave: 0.34, beats: 6, way: [[6.6, 0], [9.4, 1.6], [12.6, 0.4], [15, 1.7], [14.2, 3.7], [11, 2.7], [7.6, 4.0], [4, 3.4], [4.2, 1.2]] },
  { id: 'whale', seat: 12.8, half: 1.1, low: 0.85, wave: 0.1, beats: 3, way: [[6.6, 0], [10.4, 0.5], [14.4, 1.4], [15.2, 3.6], [11.6, 4.9], [8.6, 3.0], [5.4, 3.6], [3.6, 4.0], [3.8, 1.4]] },
];
/** Seconds: it comes from the bench, it waits before it swims towards him, the ride, it lets him down, it goes home. `drift`: how fast it swims to him while it waits. `lift`: how fast it raises him to its back. */
export const RIDE = { come: 1.3, patience: 2.5, round: 8, down: 0.6, home: 1.1, drift: 1.8, lift: 7 };
export type RideMode = 'none' | 'come' | 'wait' | 'round' | 'down' | 'home';
export interface DreamsState { /** dreams ridden so far */ ridden: number; /** the one that is up, or -1 */ up: number; /** the one he rode last, or -1 */ last: number; mode: RideMode; /** seconds in this mode */ t: number; /** the middle of what he stands on */ x: number; y: number; /** where the ride began */ from: number; /** it has him on its back */ on: boolean; /** he stands at the bell, which rings only when he comes to it */ near: boolean; /** seconds since the bell rang */ rang: number }

const ease = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** The first dream that gets up: on a later visit the one after the dream that follows him (`level.turn` 1 to 3). */
export const firstUp = () => (level.turn ? level.turn - 1 : 0);
/** How many dreams he rides before he is given one: all three, and on a later visit just the next. If he goes on ringing after that, every ride gives him the dream he has just ridden instead. */
export const enough = () => (level.turn ? 1 : RIDES.length);
/** Where a dream is after the share `u` of its ride. */
export function wayOf(d: Dream, u: number): XY {
  const n = d.way.length, k = 0.5 * ease(u) + 0.5 * u, f = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(f), v = f - i, p = [i - 1, i, i + 1, i + 2].map(j => d.way[(j + n) % n]);
  const at = (a: 0 | 1) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * v + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * v * v + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * v * v * v);
  return [at(0), Math.max(0, at(1)) + d.low + d.wave * Math.sin(u * Math.PI * 2 * d.beats) * Math.min(1, u * 8, (1 - u) * 8)];
}
export const DREAMS: HouseRule<DreamsState> = {
  start: () => ({ ridden: 0, up: -1, last: -1, mode: 'none', t: 0, x: 0, y: 0, from: 0, on: false, near: false, rang: 99 }), copy: p => ({ ...p }),
  step(s, h, p, dt, emit) {
    p.rang += dt; p.t += dt; const go = (m: RideMode) => { p.mode = m; p.t = 0; };
    const near = Math.abs(s.x - BELL.x) < BELL.reach && s.y < BELL.high; if (near && !p.near && !p.on) { p.rang = 0; emit('ring', BELL.x, 0.7); if (p.mode === 'none') { p.up = (firstUp() + p.ridden) % RIDES.length; const d = RIDES[p.up]; p.x = d.way[0][0]; p.y = d.low; p.on = false; go('come'); emit('dream', d.seat, 1, p.up); } } p.near = near;
    if (p.up < 0) return; const d = RIDES[p.up], x0 = p.x;
    if (p.mode === 'come') { if (p.t > RIDE.come) go('wait'); return; }
    if (p.mode === 'home') { if (p.t < RIDE.home) return; p.up = -1; go('none'); if (h.gift) emit('gift'); else if (p.ridden >= enough()) give(h, emit); return; }
    if (p.mode === 'wait') { if (p.t > RIDE.patience && !p.on) { const to = Math.max(2.4, Math.min(16.8, s.x)), v = Math.min(1, (p.t - RIDE.patience) * 1.5) * RIDE.drift * dt; p.x += Math.max(-v, Math.min(v, to - p.x)); } }
    else if (p.mode === 'round') { const u = Math.min(1, p.t / RIDE.round), [x, y] = wayOf(d, u); p.x = x + (p.from - d.way[0][0]) * (1 - ease(u * 4)); p.y = y; if (u >= 1) go('down'); }
    else if (p.mode === 'down') p.y = d.low * (1 - ease(p.t / RIDE.down));
    // It carries him: he may walk about on it, and jump or step off whenever he likes.
    if (p.on) { s.x += p.x - x0; if (s.vy > 0.01 || Math.abs(s.x - p.x) > d.half + 0.2) p.on = false; }
    else if (p.mode !== 'down' && s.vy <= 0 && s.dashT <= 0 && Math.abs(s.x - p.x) < d.half && s.y <= p.y + 0.06 && s.y > p.y - (p.mode === 'wait' ? d.low + 0.1 : 0.45)) { p.on = true; emit('aboard', p.x, p.y, p.up); if (p.mode === 'wait') { p.from = p.x; go('round'); p.last = p.up; } }
    if (p.on) { s.y = p.y < s.y ? p.y : Math.min(p.y, s.y + RIDE.lift * dt); s.vy = 0; s.grounded = true; s.canDash = true; s.jumping = false; if (p.mode === 'down' && p.t >= RIDE.down) { p.on = false; s.y = 0; } }
    if (p.mode === 'down' && p.t >= RIDE.down) { p.ridden++; go('home'); }
  },
};
