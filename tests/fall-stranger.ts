/** Somebody who has never seen The Falling Wood. He knows nothing of columns or routes: he sees only what is in the picture, late, picks what looks near enough, and aims a little beside it. No dash. */
import { type Solid } from '../src/level';
import { clone, create, driftSeen, isGone, solidOffset, step, type State } from '../src/sim';
import { GREAT, L } from './fall-player';
export interface Stranger { late: number; /** seconds of thought before each jump, at least and at most */ think: [number, number]; /** units beside the middle */ aim: number; /** how much too short a jump may be, 0 to 1 */ tap: number }
interface Seen { i: number; x0: number; x1: number; top: number; ground: boolean }
/** What is in the picture, where he judges it to be by now. */
function look(q: State, late: number): Seen[] {
  const out: Seen[] = [], cx = q.x + q.face * 2.1;
  L.solids.forEach((o: Solid, i) => {
    if (isGone(q, i) || (o.kind === 'drift' && driftSeen(o, q.t, q.sunk[i]) < 0.6) || (o.kind === 'ground' && o.h > 11 && o.y + o.h > q.y + 3.2)) return;
    const [ox, oy] = solidOffset(o, q.t, 0, q.sunk[i]), [px, py] = solidOffset(o, q.t - 0.05, 0, Math.max(0, q.sunk[i] - 0.05)), vx = (ox - px) / 0.05, vy = Math.abs(oy - py) > 0.25 ? 0 : (oy - py) / 0.05;
    const x0 = o.x + ox, top = o.y + o.h + oy; if (x0 + o.w < cx - 11.9 || x0 > cx + 11.9 || top < q.y - 4.6 || top > q.y + 8.5) return;
    out.push({ i, x0: x0 + vx * late, x1: x0 + o.w + vx * late, top: top + vy * late, ground: o.kind !== 'drift' });
  });
  return out;
}
export function wander(who: Stranger, o: { t?: number; post?: number; seed?: number } = {}) {
  const s = create(), hist: State[] = []; s.t = o.t ?? 0; if ((o.post ?? -1) >= 0) { s.post = o.post!; Object.assign(s, L.posts[o.post!]); }
  let seed = o.seed ?? 5, hold = 0, wait = -1, stand = 0, err = 0, target: Seen | null = null, falls = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const jump = (to: Seen, frames = 50) => { if (s.prevJump) return; hold = Math.round(frames * (1 - who.tap * rnd())); target = to; err = (rnd() * 2 - 1) * who.aim; wait = -1; };
  for (let n = 0; n < 180 * 120 && !s.won; n++) {
    hist.push(clone(s)); if (hist.length > who.late * 120 + 1) hist.shift(); const q = hist[0], G = L.solids[GREAT], inside = s.x > 154.8 && s.x < 166 && s.y > 0.5; let x = 0; if (hold > 0) hold--;
    if (!s.grounded) { wait = -1; stand = 0; const to = target ? look(s, 0).find(k => k.i === target!.i) ?? target : null; if (to) { const d = (to.x0 + to.x1) / 2 + err - s.x - s.vx * 0.06; x = Math.abs(d) < 0.35 ? 0 : Math.sign(d); } else if (inside) x = Math.sign(G.x + G.w / 2 + solidOffset(G, q.t, 0, q.sunk[GREAT])[0] - s.x); }
    else {
      target = null; stand++; if (wait < 0) wait = Math.round(120 * (who.think[0] + rnd() * (who.think[1] - who.think[0]))); if (wait > 0) wait--;
      const all = look(q, who.late), foot = look(s, 0).find(k => Math.abs(k.top - s.y) < 0.05 && s.x > k.x0 - 0.4 && s.x < k.x1 + 0.4), leaf = all.find(k => k.i === GREAT), m = leaf ? (leaf.x0 + leaf.x1) / 2 : 160;
      if (s.y < 0.5) x = 1;
      else if (inside && s.ride === GREAT) { x = foot && Math.abs((foot.x0 + foot.x1) / 2 - s.x) > 0.5 ? Math.sign((foot.x0 + foot.x1) / 2 - s.x) : 0; const branch = all.find(k => k.ground && k.x0 > 160 && k.x1 < 166.1 && Math.abs(k.top - q.y - 0.2) < 1.2 && k.x0 - s.x > 0 && k.x0 - s.x < 3.4); if (branch && !wait) { x = 1; jump(branch, 45); } }
      else if (inside) { if (!wait && stand > 200) x = Math.sign(m - s.x) || -1; if (!wait && leaf && leaf.top < s.y + 1 && Math.abs(m - s.x) < 4.5) jump(leaf, 25); }
      else if (!wait && foot) {
        let best: Seen | null = null, most = -2;
        for (const k of all) {
          const gap = Math.max(0, k.x0 - s.x, s.x - k.x1), up = k.top - s.y, ahead = (k.x0 + k.x1) / 2 - s.x; if (k.i === s.ride || (k.i === foot.i) || (!gap && up < 0.8) || up < -5.2 || up > (k.ground ? 2.9 : gap < 0.6 ? 3.75 : 3.2) || gap > (up > 1.5 ? 3 : up > -0.5 ? 4.3 : 4.9)) continue;
          const v = (ahead > 1.2 ? 6 : ahead < -1.2 ? -8 : 0) + up * 0.9 + (k.ground && ahead > 1 ? 5 : 0) - Math.max(0, gap - 3) - (k.ground && up < -2 ? 5 : 0); if (v > most) { most = v; best = k; }
        }
        if (best) { const right = (best.x0 + best.x1) / 2 > s.x, near = right ? best.x0 - s.x : s.x - best.x1; if (near < 1.6 || (right ? s.x > foot.x1 - 0.7 : s.x < foot.x0 + 0.7)) jump(best); else x = right ? 1 : -1; } else x = s.x < foot.x1 - 0.5 ? 1 : 0;
      }
    }
    step(s, { x, jump: hold > 0, dash: false }); for (const e of s.events) { if (e.type === 'fall') falls++; if (e.type === 'respawn') { hist.length = 0; hold = 0; target = null; wait = -1; } }
  }
  return { won: s.won, time: s.playTime, falls };
}
