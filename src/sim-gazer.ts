/** Faces on tall stalks (`gazer`) that bend down to look at him; he hops on, and they look for him. docs/world2-board.md 6.1.
 * By day a face stands still at full height, `y + h`. It is awake once its flower (`lamp`) is, or once he has stood on the face named by `from`, and from then on for good.
 * Awake, while he is off it and near enough, it leans towards him by up to `mx` and sinks until it hangs just above the floor he last stood on, at most `my` down. While he is on it, it rises to its full height again and tips to the side he stands on. */
import { level } from './level';
import { clamp, every, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { gazer?: { /** per platform: he has stood on it */ met: boolean[]; /** and it is awake */ awake: boolean[] } } }
/** `see`: how far off, sideways, it notices him. `over`: how high above his floor it stops. `side`, `up`: its greatest speeds. `keen`: how much of the way that is left it covers in a second. `edge`: standing this far from its middle tips it all the way. */
export const LOOK = { see: 13, over: 1.6, side: 4.5, up: 4, keen: 5, edge: 0.4 };
/** Whether face `i` is awake, and whether he has stood on it, for whoever draws it. */
export const isAwake = (s: State, i: number) => !!s.noon?.gazer?.awake[i];
export const hasMet = (s: State, i: number) => !!s.noon?.gazer?.met[i];
export const GAZER: Rule = {
  start(n) { n.gazer = { met: n.x.map(() => false), awake: n.x.map(() => false) }; },
  step(s, i, dt, emit) {
    const n = s.noon!, g = n.gazer!, o = level.solids[i], c = o.x + o.w / 2, top = o.y + o.h, on = s.ride === i;
    if (!g.awake[i] && (o.from === undefined ? o.lamp !== undefined && s.glow[o.lamp] > 0 : g.met[o.from])) { g.awake[i] = true; emit('gaze', c, top, i); if (on) g.met[i] = true; }
    let x = 0, y = 0;
    if (g.awake[i]) {
      const far = s.x - c;
      if (on) x = clamp((far - n.x[i]) / LOOK.edge, -1, 1) * o.mx!;
      else if (Math.abs(far) < LOOK.see) { x = clamp(far, -o.mx!, o.mx!); y = clamp(n.feet + LOOK.over - top, -o.my!, 0); }
    }
    n.x[i] += clamp((x - n.x[i]) * LOOK.keen, -LOOK.side, LOOK.side) * dt; n.y[i] += clamp((y - n.y[i]) * LOOK.keen, -LOOK.up, LOOK.up) * dt;
  },
  /** `n` of the event: 1 the first time he stands on this face. */
  land(s, i, emit) { const g = s.noon!.gazer!, o = level.solids[i]; if (!g.awake[i]) return; emit('tip', o.x + o.w / 2 + s.noon!.x[i], o.y + o.h + s.noon!.y[i], i, g.met[i] ? 0 : 1); g.met[i] = true; },
  key: s => every('gazer').map(i => +s.noon!.gazer!.met[i]).join(''),
};
