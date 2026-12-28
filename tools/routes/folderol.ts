import { level } from '../../src/level';
import { FOLDEROL } from '../../src/sim';
import type { Way } from './ways';

/** For the route of the level she stands in: `[..., pullOut(2), pullOut(1), pullOut(0), win()]`. Keep off the floor before her while she runs, and dash through the lowest fold while the pile sways. */
export const pullOut = (left: number): Way => ({
  name: `folderol to ${left}`, x: 0, y: 0, beam: 60, steps: 330, done: s => s.folderol!.hp <= left && (left > 0 || s.folderol!.mode === 'calm'),
  score: s => {
    const f = s.folderol!, a = level.boss!, mid = (a.x0 + a.x1) / 2, off = Math.abs(s.x - f.x);
    if (f.mode === 'sleep') return 600 + Math.abs(s.x - a.x0 - 4);
    if (f.hp <= left) return Math.abs(s.x - mid) * 0.2;
    // On the shelf or the heap on her side of the room until she has come to the end of her way.
    if (f.mode !== 'sway') return 300 + (f.mode === 'run' ? Math.abs(f.x - (f.dir < 0 ? a.x0 : a.x1)) : 40) + Math.abs(s.x - mid) * 0.3 - (s.y > a.y + 1 ? 2 : 0);
    const foot = f.y + (f.hp === 1 ? 0.2 : 0); return Math.max(0, off - FOLDEROL.reach) + (s.y > foot - 0.6 && s.y < foot + 1 ? 0 : 3 + Math.abs(s.y - foot));
  },
});
