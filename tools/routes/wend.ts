import { level } from '../../src/level';
import { WEND, doorOf, matAt, placeOf, wide } from '../../src/sim-wend';
import type { Way } from './ways';

/** For the route of the level he runs in: `[..., meetWend(1), meetWend(2), meetWend(3), win()]`. Be on the mat of the door that his back still comes out of while his head is behind the walls, and out of its way when it comes. */
export const meetWend = (n: number): Way => ({
  name: `Mr. Wend, meeting ${n}`, x: 0, y: 0, beam: 60, steps: 1500, done: s => { const w = s.noon!.wend!; return n < 3 ? w.got >= n : w.mode === 'calm'; },
  score: s => {
    const w = s.noon!.wend!, a = level.wend!; if (w.mode === 'sleep') return 900 + Math.abs(s.x - a.x0 - WEND.wake); if (w.got >= n || w.mode === 'meet') return 0;
    const l = w.legs[w.legs.length - 1], back = doorOf(l.y, l.dir), m = matAt(back), h = placeOf(w, 0), way = Math.abs(s.x - m.x) + Math.abs(s.y - m.y) * 2.2 - (s.y > m.y + 0.1 && m.y < 1 ? 0 : 0);
    const near = h && Math.abs(h.y - s.y) < WEND.tall && (s.x - h.x) * h.dir > -WEND.head ? Math.max(0, 5 - Math.abs(h.x - s.x)) * 3 : 0, rung = w.next === back || w.lit === back;
    // Up to the landings one goes by the hanging doors.
    return 300 + w.miss * 200 - Math.min(60, w.d + 10) + (rung ? 0 : 40 + way) + near + (w.mode === 'go' && w.d < wide() && w.lit < 0 ? 0 : 0);
  },
});
