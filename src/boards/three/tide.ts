/** The sea on the board: it comes and goes (docs/world3/plan.md 4.3). The machine turns it (`SLOT.tide`, evenly); here it gets its way of coming: from the rim inwards, sooner along the lane between the arms, with foam before it (`SLOT.come`, drawn by kit.ts and sky.ts). The very first time it tries a shore, draws back, and tries the next, and the picture goes down to him on his island to see it come. */
import { SLOT, V, X, Z, base, clamp, lerp, seaTop, smoothstep } from './kit';
import { Clock, nearer, tall } from './clock';
import type { Land, Part } from './scene';

/** The first time: when it sets out, and how long it needs. */
export const FIRST = { at: 2.3, takes: 6.4 };
/** How far it has come, by how much of its time has gone: three tries, and then all the way. */
const TRIES: [number, number][] = [[0, 0], [0.17, 0.40], [0.27, 0.29], [0.42, 0.57], [0.52, 0.47], [0.69, 0.80], [0.78, 0.72], [1, 1]];
export function tries(t: number) { let i = 1; while (i < TRIES.length - 1 && t > TRIES[i][0]) i++; const [a, u] = TRIES[i - 1], [b, v] = TRIES[i]; return lerp(u, v, smoothstep(t, a, b)); }

export function build({ calm, spray }: Land): Part {
  const clock = new Clock(); let first = false; const AT = V(X(3.7), base(9.4) + 0.05, Z(9.55));
  /** Where its foam breaks: points along the shores, for a few rings as it passes. */
  const shores = Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 1) / 34); return { x: Math.cos(a) * r * 9.6, z: Math.sin(a) * r * 6.2 + 0.1, up: false }; });
  return {
    rest() { first = false; clock.stop(); },
    finish(n) {
      first = n.id === '1' && n.lit && n.sea === 1; if (first) { n.turn(FIRST.at, FIRST.takes); n.tell('sea-up'); n.cue(FIRST.at + FIRST.takes * 0.42, 'sea-up', 1); n.cue(FIRST.at + FIRST.takes * 0.72, 'sea-up', 2); n.hold(FIRST.at + FIRST.takes + 0.5); clock.start(FIRST.at + FIRST.takes + 0.5); }
    },
    update({ S, dt }) {
      clock.tick(dt); const t = S[SLOT.tide]; S[SLOT.come] = calm || t <= 0.0005 || t >= 0.9995 ? 0 : clamp(first ? tries(t) : smoothstep(t, 0, 1), 0.001, 1);
      if (S[SLOT.come] > 0) for (const q of shores) { const y = seaTop(q.x, q.z) - base(q.z + 5.5), up = y > -0.42; if (up !== q.up) { q.up = up; spray.ring(q.x, q.z, 0.2, 0.75, 1.5, 0.55); } }
    },
    // Down to him, low over the water: there it comes, round the corner of the town. Then up again with it, as it runs on into the inner arm.
    eye(_, e) { const k = clock.bow(1.2, 2.9, FIRST.at + FIRST.takes * 0.50, FIRST.at + FIRST.takes * 0.93), t = tall(); nearer(e, k, AT, lerp(0.40, 0.72, t), lerp(0.60, 0.80, t)); e.yaw += 0.16 * k * (1 - t); },
  };
}
