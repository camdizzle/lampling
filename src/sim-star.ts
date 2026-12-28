/** Heaps of stones (`star`) that remember what they were once he has stood on every one of them. docs/world2-board.md 6.4.
 * A stone lights when he stands on it and stays lit. When the last of its heap lights, all rise together to their `mx`, `my` in RISE seconds and carry whoever stands on them; then the whole heap may travel by `dx`, `dy` in `secs`.
 * `stay` seconds after they were lit they flicker for FADE seconds, let go, and lie dark in their old place again. `stay` 0: up for good. Nothing is lost by a fall or a hit. */
import { level } from './level';
import { clamp, ease, every, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { star?: { /** per platform */ lit: boolean[]; /** per heap: seconds since its last stone lit, 0 while it lies in the dark */ since: number[] } } }
/** Seconds: of rising; of flickering before they let go; of getting up to speed on the way, and of slowing down again. */
export const STARS = { rise: 1.6, fade: 1, ramp: 0.7 };
/** How far along its way a heap is, 0..1, `t` seconds after it set off: evenly, but for a soft start and end. */
export const along = (t: number, secs: number) => { const r = STARS.ramp, k = clamp(t, 0, secs), u = Math.min(k, secs - k), f = u < r ? (u * u) / (2 * r) : u - r / 2, all = secs - r; return (k > secs / 2 ? all - f : f) / all; };
/** Where a stone is, from its place in the level data, `since` seconds after its heap was lit. */
export function starAt(i: number, since: number): [number, number] {
  if (since <= 0) return [0, 0]; const o = level.solids[i], h = level.heaps![o.group!], k = ease(since / STARS.rise), q = h.secs ? along(since - STARS.rise, h.secs) : 0;
  return [(o.mx ?? 0) * k + (h.dx ?? 0) * q, (o.my ?? 0) * k + (h.dy ?? 0) * q];
}
/** For whoever draws or plays them: seconds since heap `g` was lit, 0 while it lies there; how many of its stones are lit; and whether it is about to let go, 0..1. */
export const heapSince = (s: State, g: number) => s.noon?.star?.since[g] ?? 0;
export const starLit = (s: State, i: number) => !!s.noon?.star?.lit[i];
export const letting = (s: State, g: number) => { const h = level.heaps![g], t = heapSince(s, g); return h.stay && t > h.stay ? clamp((t - h.stay) / STARS.fade, 0, 1) : 0; };
let heapsOf: unknown = null, heaps: number[][] = [];
/** The stones of a heap, by platform. The same list every time: do not change it. */
export const heapOf = (g: number): readonly number[] => { if (heapsOf !== level) { heapsOf = level; heaps = (level.heaps ?? []).map((_, k) => every('star').filter(i => level.solids[i].group === k)); } return heaps[g] ?? []; };

export const STAR: Rule = {
  start(n) { n.star = { lit: n.x.map(() => false), since: (level.heaps ?? []).map(() => 0) }; },
  tick(s, dt, emit) {
    const m = s.noon!.star!;
    for (let g = 0; g < m.since.length; g++) {
      if (!m.since[g]) continue; const h = level.heaps![g]; m.since[g] += dt; if (!h.stay || m.since[g] < h.stay + STARS.fade) continue;
      let x = 0, y = 0, k = 0; for (let i = 0; i < m.lit.length; i++) if (level.solids[i].kind === 'star' && level.solids[i].group === g) { const o = level.solids[i], n = s.noon!; m.lit[i] = false; x += o.x + o.w / 2 + n.x[i]; y += o.y + o.h + n.y[i]; k++; }
      m.since[g] = 0; emit('heap-down', x / k, y / k, g);
    }
  },
  step(s, i) { const n = s.noon!, [x, y] = starAt(i, n.star!.since[level.solids[i].group!]); n.x[i] = x; n.y[i] = y; },
  land(s, i, emit) {
    const m = s.noon!.star!, o = level.solids[i], g = o.group!; if (m.lit[i]) return; m.lit[i] = true;
    let many = 0, all = 0; for (let k = 0; k < m.lit.length; k++) if (level.solids[k].kind === 'star' && level.solids[k].group === g) { all++; if (m.lit[k]) many++; }
    emit('stone', o.x + o.w / 2, o.y + o.h, i, many);
    if (many === all && !m.since[g]) { m.since[g] = 1e-6; emit('heap-up', o.x + o.w / 2, o.y + o.h, g); }
  },
  key: s => { const m = s.noon!.star!; return m.lit.map((l, i) => (level.solids[i].kind === 'star' ? (l ? 1 : 0) : '')).join('') + m.since.map(t => Math.round(t * 4)).join(','); },
};
