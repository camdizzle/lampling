/** The same five people as in house-players.ts, in the two houses of World 4. */
import { DRAWERS_AT, POST_AT } from '../src/levels/houses-four';
import type { Input, State } from '../src/sim';
import { PEOPLE, random, type Who } from './house-players';

export const ROOMS_FOUR = ['post', 'drawers'];
type Top = readonly [number, number, number];
const no: Input = { x: 0, jump: false, dash: false };
/** Reads what the picture shows: the next peg, or the nearest drawer that is still shut and within reach. */
export function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = []; let plan = no, think = 0, odd = 0, oddly = no, off = 0, n = 0, foot = 0;
  /** One hop towards `t`: beside it, or from under it, for one can jump up through these. */
  const hop = (s: State, [a, b, y]: Top): Input => { const m = (a + b) / 2 + off * 0.5, up = y - s.y, over = up < -0.3 && s.grounded && s.x > a - 0.6 && s.x < b + 0.6, d = over ? (m < 7 ? 9 : -9) : m - s.x; if (up > 0.3) { if (!s.grounded) return { x: Math.abs(d) < 0.35 ? 0 : Math.sign(d), jump: s.vy > 0, dash: false }; return Math.abs(d) < 4.4 && !s.prevJump ? { x: Math.abs(d) < 0.5 ? 0 : Math.sign(d), jump: true, dash: false } : { x: Math.abs(d) < 0.5 ? 0 : Math.sign(d), jump: false, dash: false }; } return { x: Math.abs(d) < 0.4 ? 0 : Math.sign(d), jump: s.grounded ? !over && Math.abs(d) > 1.3 && !s.prevJump : s.vy > 0, dash: false }; };
  const wants = (s: State): Input => {
    const h = s.house!; if (h.gift) return no; if (s.grounded) foot = s.y;
    if (h.post) { const q = h.post; if (q.want >= POST_AT.length) return { x: Math.abs(7 + off - s.x) < 0.5 ? 0 : Math.sign(7 + off - s.x), jump: false, dash: false }; const now = POST_AT.reduce((k, t, i) => (foot > t[2] - 0.2 ? i + 1 : k), 0); const [a, b, y] = POST_AT[Math.min(now, 6)]; return hop(s, a < 7 ? [b - 2.6, b, y] : [a, a + 2.6, y]); }
    const q = h.drawers!, open = DRAWERS_AT.map((t, i) => ({ t, i })).filter(o => !q.up[o.i]); if (!open.length) return no; const far = (t: Top) => Math.hypot((t[0] + t[1]) / 2 - s.x, (t[2] - foot) * 1.5), best = open.sort((a, b) => far(a.t) - far(b.t))[0].t;
    if (best[2] - foot < 2.2) return hop(s, best); const step = DRAWERS_AT.filter(t => t[2] > foot + 0.4 && t[2] - foot < 2.2).sort((a, b) => Math.abs((a[0] + a[1] - best[0] - best[1]) / 2) - Math.abs((b[0] + b[1] - best[0] - best[1]) / 2))[0]; return hop(s, step ?? best);
  };
  return (s: State): Input => {
    const clock = n++ / 120; if (clock >= think) { think = clock + p.think * (0.7 + 0.6 * r()); if (r() < 0.4) off = (r() * 2 - 1) * p.off; if (clock >= odd && r() * 100 < p.wild) { odd = clock + 0.2 + r() * 0.7; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.45, dash: r() < 0.12 }; } plan = clock < odd ? oddly : wants({ ...s, x: s.x + line.reduce((a, i) => a + i.x, 0) * (8 / 120) * p.feel }); }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}
