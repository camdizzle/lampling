/** The same five people as in house-players.ts, in the two houses of World 5. */
import { BASKETS_AT, TREADLES_AT } from '../src/levels/houses-five';
import type { Input, State } from '../src/sim';
import { ODD, shown } from '../src/sim-lost';
import { PEOPLE, random, type Who } from './house-players';

export const ROOMS_FIVE = ['lost', 'odd'];
type Top = readonly [number, number, number];
const no: Input = { x: 0, jump: false, dash: false };
/** `lost`: goes for one basket and stays there. `odd`: takes the drums from left to right, and jumps when the picture is there that the first one shows, if he looks at all. */
export function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = [], mine = Math.floor(r() * 3); let plan = no, think = 0, odd = 0, oddly = no, off = 0, n = 0;
  const hop = (s: State, [a, b, y]: Top, now = true): Input => { const m = (a + b) / 2 + off * 0.4, d = m - s.x, up = y - s.y, x = Math.abs(d) < 0.35 ? 0 : Math.sign(d); if (!s.grounded) return { x, jump: s.vy > 0, dash: false }; if (up > 0.3) return { x: Math.abs(d) < 1.6 && !now ? 0 : x, jump: now && Math.abs(d) < 1.6 && !s.prevJump, dash: false }; return { x, jump: now && !x && !s.prevJump, dash: false }; };
  const wants = (s: State): Input => {
    const h = s.house!; if (h.gift) return no; if (h.lost) { if (h.lost.pick >= 0) return no; const t = BASKETS_AT[mine]; if (mine === 1 && s.y < 1.2) return hop(s, [5.3, 6.1, 1.5]); return hop(s, t); }
    const q = h.odd!; if (q.done || q.still) return no; const i = q.at.findIndex(k => k < 0), first = q.at.find(k => k >= 0), at = Math.floor(shown(q.turn[i] + 0.35 / (ODD.every[i] + ODD.slower * q.missed))) % ODD.pictures; return hop(s, TREADLES_AT[i], who === 'aimless' || q.missed > 1 || first === undefined || at === first);
  };
  return (s: State): Input => {
    const clock = n++ / 120; if (clock >= think) { think = clock + p.think * (0.7 + 0.6 * r()); if (r() < 0.4) off = (r() * 2 - 1) * p.off; if (clock >= odd && r() * 100 < p.wild) { odd = clock + 0.2 + r() * 0.7; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.45, dash: r() < 0.12 }; } plan = clock < odd ? oddly : wants({ ...s, x: s.x + line.reduce((a, i) => a + i.x, 0) * (8 / 120) * p.feel }); }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}
