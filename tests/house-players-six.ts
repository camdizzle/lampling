/** The same five people as in house-players.ts, in the two houses of World 6. */
import { BELLOWS, GLOBES_AT } from '../src/levels/houses-six';
import type { Input, State } from '../src/sim';
import { PEOPLE, random, type Who } from './house-players';

export const ROOMS_SIX = ['stove', 'globes'];
type Top = readonly [number, number, number];
const no: Input = { x: 0, jump: false, dash: false };
/** `stove`: jumps on the bellows until the soup is ready. `globes`: goes round the boards and remembers what he has seen, unless he forgets; `aimless` never remembers. */
export function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = [], seen = new Map<number, number>(), shaky = { aimless: 1, hasty: 0.3, late: 0.3, steady: 0.05, distracted: 0.5 }[who as string] ?? 0.3; let plan = no, think = 0, odd = 0, oddly = no, off = 0, n = 0, goal = -1;
  const hop = (s: State, [a, b, y]: Top, now = true): Input => { const m = (a + b) / 2 + off * 0.4, d = m - s.x, up = y - s.y, x = Math.abs(d) < 0.35 ? 0 : Math.sign(d); if (!s.grounded) return { x, jump: s.vy > 0, dash: false }; if (up > 0.3) return { x: Math.abs(d) < 1.6 && !now ? 0 : x, jump: now && Math.abs(d) < 1.6 && !s.prevJump, dash: false }; return { x, jump: now && !x && !s.prevJump, dash: false }; };
  const to = (s: State, i: number): Input => { const t = GLOBES_AT[i], x = (t[0] + t[1]) / 2; if (t[2] - s.y < 1.7) return s.y - t[2] > 1.5 ? { x: Math.abs(x - s.x) < 1.6 && s.grounded ? (x < 7 ? 1 : -1) : Math.sign(x - s.x), jump: false, dash: false } : hop(s, t); if (s.y > 1.8) return hop(s, t); const leaf: Top = Math.abs(5.4 - s.x) < Math.abs(9 - s.x) ? [4.9, 5.9, 2.1] : [8.5, 9.5, 2.1]; if (s.y > 0.7) return hop(s, leaf); return hop(s, GLOBES_AT[leaf[0] < 7 ? 0 : 2]); };
  const wants = (s: State): Input => {
    const h = s.house!; if (h.gift) return no; if (h.stove) return h.stove.done ? no : hop(s, BELLOWS);
    const q = h.globes!; q.clear.forEach((c, i) => { if (c > 0 && !seen.has(i) && r() > shaky) seen.set(i, q.inside[i]); }); if (q.done || q.wait) return no;
    if (goal < 0 || q.clear[goal] >= 0) { const shut = q.clear.map((_, i) => i).filter(i => q.clear[i] < 0), first = q.open[0], twin = first === undefined ? shut.find(i => seen.has(i) && shut.some(j => j !== i && seen.get(j) === seen.get(i))) : shut.find(i => seen.get(i) === q.inside[first]), fresh = shut.filter(i => !seen.has(i)), pool = fresh.length ? fresh : shut; goal = twin ?? pool[Math.floor(r() * pool.length)] ?? 0; }
    return to(s, goal);
  };
  return (s: State): Input => {
    const clock = n++ / 120; if (clock >= think) { think = clock + p.think * (0.7 + 0.6 * r()); if (r() < 0.4) off = (r() * 2 - 1) * p.off; if (clock >= odd && r() * 100 < p.wild) { odd = clock + 0.2 + r() * 0.7; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.45, dash: r() < 0.12 }; } plan = clock < odd ? oddly : wants({ ...s, x: s.x + line.reduce((a, i) => a + i.x, 0) * (8 / 120) * p.feel }); }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}
