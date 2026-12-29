import { level } from '../../src/level';
import type { State } from '../../src/sim';
import { at, awake, into, past, pull, relic, steady, vane, win, type Way } from './dusk-ways';

/** Stand still on the storey above Father Douse until he has come down on the same tiles twice, and go down after him. The best place is a tile that has cracked already; once he is in the air, anywhere else. */
const down = (left: number): Way => ({ name: `douse to ${left}`, x: 0, y: 0, beam: 40, spread: 30, steps: 620, done: s => s.noon!.douse!.hp <= left && s.noon!.douse!.mode !== 'fall' && s.grounded && s.y < (level.douse!.floors[2 - left] ?? 0) - 3,
  score: s => {
    const q = s.noon!.douse!, a = level.boss!, up = s.y - (level.douse!.floors[3 - q.hp] ?? a.y); if (q.mode === 'sleep') return 900 + Math.abs(s.x - a.x0 - 4);
    const cracks = level.solids.flatMap((o, i) => (o.kind === 'tile' && Math.abs(o.y + o.h - (level.douse!.floors[3 - q.hp] ?? 99)) < 0.1 && q.tiles[i] === 1 ? [o.x + 1] : [])), holes = level.solids.flatMap((o, i) => (o.kind === 'tile' && Math.abs(o.y + o.h - (level.douse!.floors[2 - q.hp] ?? 99)) < 0.1 && q.tiles[i] === 2 ? [o.x + 1] : [])), off = (l: number[]) => Math.min(...l.map(x => Math.abs(x - s.x)));
    const base = q.hp * 200 - (cracks.length ? 40 : 0) - (q.turn % 2 ? 10 : 0); if (q.hp <= left) return base + (holes.length && up > 1 ? off(holes) + up : 0);
    if (up > 2 && holes.length) return base + 60 + off(holes) + up;
    if (q.mode === 'jump' || q.mode === 'land') { const to = q.x + q.vx * Math.max(0, q.vy / 14); return base - Math.min(4, Math.abs(to - s.x)) + (cracks.length ? off(cracks) * 0.1 : 0); }
    return base + (cracks.length ? off(cracks) : Math.abs(s.x - (a.x0 + a.x1) / 2) * 0.3) - Math.min(3, Math.abs(s.x - q.x)) * 1.5;
  } });
export const WAYS: Record<string, () => Way[]> = {
  darkhouse: () => ([awake(0), awake(1), at('p1', 29.2, 1, 1.2), relic(0), at('s1', 37.3, 2.6, 1.3), awake(2), vane(0, 57, 1.4, 2), vane(0, 57, 7, 2.4), vane(0, 62, 7, 2.6), awake(3), past(79.4, 8, 1.5), relic(1), awake(4), awake(5), into(1), awake(6), pull(0), awake(7), past(132, 0, 2), awake(8), past(148, 0, 2), awake(9), at('p5', 161, 2.6, 1.2), relic(2), awake(10), at('p7', 177, 6.2, 1.2), at('p8', 181, 7.6, 1.2), awake(11), awake(12), down(2), down(1), down(0), win()] as Way[]).map(w => ({ beam: 80, spread: 40, ...(w.score ? w : steady(w)) })),
};
