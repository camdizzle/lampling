/** The two houses of World 4. Both ask him only to stand in seven places, and both answer at once.
 * The Doorpost (`post`): seven pencil marks, one above the other. He climbs, and each line he reaches lights up. Then he goes down again and stands against the post himself, and is written down too.
 * The Seed Drawers (`drawers`): seven open drawers, in any order. Whatever he lands on comes up at once, as high as the room. The last one is the right size.
 * Events: `mark` (`n` which, 1 to 7), `measured` (his own line is drawn), `drawer` (`i` which drawer, `n` how many so far). */
import { DRAWERS_AT, POST_AT } from './levels/houses-four';
import { give, type HouseRule } from './sim-house-kit';

export interface PostState { /** lines that shine, 0 to 7 */ n: number; /** how many he has climbed past; a line passed over lights up on the way */ want: number; /** seconds since the last line lit up */ since: number; /** seconds since the seventh, 0 before */ top: number; /** seconds he has stood against the post */ still: number; /** seconds since his own line was drawn, 0 before */ own: number }
export interface DrawersState { /** per drawer: seconds since it came up, 0 while it is closed */ up: number[]; n: number; /** the one that came up last */ last: number }
/** `x`, `near`: where he has to stand to be measured. `still`: for how long. `late`: so long after the seventh line it is drawn wherever he is, for whoever does not think of it. `gap`: between two lines he has passed at once. `gift`: so long after his own line. */
export const POSTS = { x: 7, near: 1.5, still: 0.45, late: 16, gap: 0.16, gift: 2.6 };
export const SPROUTS = { gift: 3.2 };
const on = (x: number, y: number, [x0, x1, top]: readonly [number, number, number]) => x > x0 - 0.3 && x < x1 + 0.3 && Math.abs(y - top) < 0.12;

export const POST: HouseRule<PostState> = {
  start: () => ({ n: 0, want: 0, since: 9, top: 0, still: 0, own: 0 }), copy: q => ({ ...q }),
  step(s, h, q, dt, emit) {
    q.since += dt; if (s.grounded) { const k = POST_AT.findIndex(p => on(s.x, s.y, p)); if (k >= q.want) q.want = k + 1; }
    if (q.n < q.want && q.since > POSTS.gap) { q.n++; q.since = 0; emit('mark', POSTS.x, POST_AT[q.n - 1][2], undefined, q.n); if (q.n === POST_AT.length) q.top = 1e-3; }
    if (!q.top) return; q.top += dt; if (q.own) { q.own += dt; if (q.own > POSTS.gift) give(h, emit); return; }
    q.still = s.grounded && s.y < 0.1 && Math.abs(s.x - POSTS.x) < POSTS.near ? q.still + dt : 0;
    if (q.still > POSTS.still || q.top > POSTS.late) { q.own = 1e-3; emit('measured', POSTS.x, 1.2); }
  },
};
export const DRAWERS: HouseRule<DrawersState> = {
  start: () => ({ up: DRAWERS_AT.map(() => 0), n: 0, last: -1 }), copy: q => ({ ...q, up: q.up.slice() }),
  step(s, h, q, dt, emit) {
    for (let i = 0; i < q.up.length; i++) if (q.up[i]) q.up[i] += dt;
    if (s.grounded) { const i = DRAWERS_AT.findIndex(p => on(s.x, s.y, p)); if (i >= 0 && !q.up[i]) { q.up[i] = 1e-3; q.n++; q.last = i; emit('drawer', (DRAWERS_AT[i][0] + DRAWERS_AT[i][1]) / 2, DRAWERS_AT[i][2], i, q.n); } }
    if (q.n === q.up.length && q.up[q.last] > SPROUTS.gift) give(h, emit);
  },
};
