/** Waypoints for the test player: each is a goal it must reach with real button presses, without being hurt. */
import { level } from '../../src/level';
import { BOSS, VIGIL, besideVigil, isOpen, type State } from '../../src/sim';

export interface Way { name: string; done: (s: State) => boolean; x: number; y: number; /** lower is better; default is distance to (x, y) */ score?: (s: State) => number; beam?: number; steps?: number; /** how many of the others are kept beside the best, 120 if absent */ spread?: number }
export const at = (name: string, x: number, y: number, r = 0.9): Way => ({ name, x, y, done: s => s.grounded && Math.abs(s.x - x) < r && Math.abs(s.y - y) < 0.3 });
/** Stand on the breathing hill that covers x, wherever in its breath it is. */
export const hill = (x: number): Way => { const i = level.solids.findIndex(o => o.kind === 'hill' && x > o.x && x < o.x + o.w), o = level.solids[i]; return { name: `hill at ${x}`, x, y: o.y + o.h + o.my! / 2, done: s => s.ride === i && Math.abs(s.x - x) < 1.4 }; };
/** Pass near a point, standing or not (for swimming and flying). */
export const near = (name: string, x: number, y: number, r = 1.2): Way => ({ name, x, y, done: s => Math.hypot(s.x - x, s.y - y) < r });
export const relic = (i: number): Way => ({ name: `old flame ${i + 1}`, ...level.relics[i], done: s => s.relics[i] });
export const post = (i: number): Way => ({ name: `post ${i + 1}`, ...level.posts[i], done: s => s.post >= i && s.grounded });
/** Mirror levels: stand near (x, y) on this side. */
export const on = (side: 0 | 1, name: string, x: number, y: number, r = 0.9): Way => ({ name, x, y, done: s => s.side === side && s.grounded && Math.abs(s.x - x) < r && Math.abs(s.y - y) < 0.3, score: s => Math.hypot(s.x - x, (s.y - y) * 0.5) + (s.side === side ? 0 : 6) - (s.grounded && s.side === side ? 0.6 : 0) - Math.min(s.peak, 8) * 0.1 });
/** Fall through the mirror between x0 and x1, having been at least `h` high. */
export const cross = (to: 0 | 1, x0: number, x1: number, h = 0): Way => ({ name: `cross to ${to ? 'night' : 'day'}`, x: (x0 + x1) / 2, y: 0, done: s => s.side === to && s.x > x0 && s.x < x1 && s.vy >= Math.sqrt(75 * Math.max(1.6, h)) - 0.4, score: s => Math.abs(s.x - (x0 + x1) / 2) + (s.side === to ? 3 : 0) - Math.min(s.peak, h) });
/** Wake flower i, or wake it again. */
export const awake = (i: number): Way => ({ name: `flower ${i + 1}`, ...level.blooms[i], done: s => s.glow[i] > (level.fade ?? 1) - 0.2 });
/** Stand on a platform that a flower opens. */
export const fan = (name: string, x: number, y: number, r = 1): Way => ({ name, x, y, done: s => s.grounded && Math.abs(s.x - x) < r && Math.abs(s.y - y) < 0.3 });
export { isOpen };
/** Tide flower `i`, and the sea lying still at its feet. */
export const called = (i: number, still = true): Way => ({ name: `sea to flower ${i + 1}`, ...level.blooms[i], done: s => s.noon!.tide!.by === i && (!still || s.noon!.tide!.h === s.noon!.tide!.to) });
/** Stand on platform `i`, wherever it is just now. */
export const aboard = (i: number, name = `aboard ${i}`): Way => { const o = level.solids[i]; return { name, x: o.x + o.w / 2, y: o.y + o.h, done: s => s.ride === i, score: s => Math.max(0, Math.abs(s.x - o.x - o.w / 2 - s.noon!.x[i]) - o.w / 2) + Math.abs(s.y - o.y - o.h - s.noon!.y[i]) }; };
export const win = (): Way => ({ name: 'great lamp', ...level.goal, done: s => s.won });
/** Wait out one round with the boss and touch her while she rests. */
export const bossHit = (left: number): Way => ({
  name: `boss to ${left}`, x: 0, y: 0, beam: 500, steps: 400, done: s => s.boss!.hp <= left,
  score: s => { const b = s.boss!, a = level.boss!, order = ['sleep', 'reel', 'hover', 'aim', 'swoop', 'tired', 'calm'].indexOf(b.mode); return -order * 40 - (b.mode === 'swoop' || b.mode === 'aim' ? -b.left * 12 : 0) + (b.mode === 'sleep' ? 60 + Math.abs(s.x - a.x0 - 4) : b.mode === 'tired' && b.y === a.y ? Math.abs(s.x - b.x) - (s.y > b.y + 1 ? 1 : 0) : Math.abs(s.x - (a.x0 + a.x1) / 2) * 0.2 - Math.min(1, s.safe + BOSS.r)); },
});
/** Tend the three flowers until Old Vigil yawns, then sit with him. */
export const vigilRound = (left: number): Way => ({
  name: `vigil to ${left}`, x: 0, y: 0, beam: 500, steps: 460, done: s => s.vigil!.hp <= left,
  score: s => {
    const v = s.vigil!, a = level.boss!, mid = (a.x0 + a.x1) / 2, need = VIGIL.need[Math.min(2, 3 - v.hp)];
    if (v.mode === 'yawn') return -100 + (besideVigil(s.x) ? 0 : Math.abs(s.x - mid)) - v.beside * 20;
    let near = 99, up = 0; for (const i of a.flowers!) if (s.glow[i] > 0) up++; else near = Math.min(near, Math.abs(level.blooms[i].x - s.x));
    return -(v.dusk / need) * 60 - up * 6 + (up < 3 ? near * 0.4 : Math.abs(s.x - (level.blooms[v.target < 0 ? a.flowers![1] : v.target]?.x ?? mid)) * 0.2) + (v.mode === 'sleep' ? 30 + Math.abs(s.x - a.x0 - 3) : 0);
  },
});
