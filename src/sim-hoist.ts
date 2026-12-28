/**
 * A hoist: a yard that lies on the deck until the ship's lamp beside it wakes. Then it rises once, smoothly, by `my` in `period` seconds, and stays up for good.
 * It is a floor from above only, so it can lift him but never press him against anything.
 */
import type { Solid } from './level';

export const HOIST = { secs: 1.8 };
const part = (o: Solid, awake: number) => Math.max(0, Math.min(1, awake / (o.period ?? HOIST.secs)));
/** How high it hangs once its lamp has been awake for `awake` seconds. */
export const hoisted = (o: Solid, awake: number) => { const k = part(o, awake); return o.my! * k * k * (3 - 2 * k); };
/** How fast it is rising then. */
export const hoistSpeed = (o: Solid, awake: number) => { const k = part(o, awake); return (o.my! * 6 * k * (1 - k)) / (o.period ?? HOIST.secs); };
