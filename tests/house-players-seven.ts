/** The same five people as in house-players.ts, in the two houses of World 7. */
import { PRACTICE_KEYS, STANDS } from '../src/levels/houses-seven';
import type { Input, State } from '../src/sim';
import { tangleRound } from '../src/sim-music';
import { PEOPLE, random, type Who } from './house-players';

export const ROOMS_SEVEN = ['tangle', 'practice'];
type Top = readonly [number, number, number];
const no: Input = { x: 0, jump: false, dash: false };
/** `tangle`: follows the pipe with his eyes, and sometimes loses it on the way; `aimless` only guesses. `practice`: jumps from key to key until he has had enough, then stands and listens. */
export function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = [], shaky = { aimless: 1, hasty: 0.3, late: 0.15, steady: 0.05, distracted: 0.4 }[who as string] ?? 0.3; let plan = no, think = 0, odd = 0, oddly = no, off = 0, n = 0, goal = -1, round = -1, left = 4 + Math.floor(r() * 5);
  const hop = (s: State, [a, b, y]: Top): Input => { const d = (a + b) / 2 + off * 0.4 - s.x, x = Math.abs(d) < 0.35 ? 0 : Math.sign(d); if (!s.grounded) return { x, jump: s.vy > 0, dash: false }; return { x, jump: Math.abs(d) < 1.6 && !s.prevJump && (y - s.y > 0.3 || !x), dash: false }; };
  const wants = (s: State): Input => {
    const h = s.house!; if (h.gift) return no;
    if (h.tangle) { const q = h.tangle; if (q.mode !== 'ask') { round = -1; return no; } if (round !== q.round) { round = q.round; const [to, at] = tangleRound(round); goal = r() < shaky ? Math.floor(r() * 3) : to[at]; } const t = STANDS[goal]; if (s.grounded && Math.abs(s.y - t[2]) < 0.2 && s.x > t[0] - 0.2 && s.x < t[1] + 0.2 && s.prevJump) return no; return hop(s, t); }
    const q = h.practice!; if (q.done || q.back >= 0) return no; if (q.notes.length >= left) return no; if (goal < 0 || q.notes[q.notes.length - 1] === goal) goal = Math.max(0, Math.min(4, (goal < 0 ? 0 : goal) + [-2, -1, 1, 1, 2][Math.floor(r() * 5)])); return hop(s, PRACTICE_KEYS[goal]);
  };
  return (s: State): Input => {
    const clock = n++ / 120; if (clock >= think) { think = clock + p.think * (0.7 + 0.6 * r()); if (r() < 0.4) off = (r() * 2 - 1) * p.off; if (clock >= odd && r() * 100 < p.wild) { odd = clock + 0.2 + r() * 0.7; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.45, dash: r() < 0.12 }; } plan = clock < odd ? oddly : wants({ ...s, x: s.x + line.reduce((a, i) => a + i.x, 0) * (8 / 120) * p.feel }); }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}
