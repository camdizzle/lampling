/** Somebody's shadow, in the shape of a cat, out for a walk: once the garden is lit it trots round the ring between the fork and the place where the roads meet, belongs to nobody and gives nothing. */
import { SLOT, V, X, Z, land } from './kit';
import type { Nights } from './nights';
import type { Land, Part } from './scene';

/** Its round, on the inner side of the roads. */
const ROUND: [number, number][] = [[3.0, 5.52], [4.6, 5.46], [5.3, 5.48], [5.48, 5.0], [5.46, 3.2], [5.42, 2.75], [4.9, 2.55], [3.6, 2.50], [1.2, 2.46], [0.55, 2.62], [0.50, 3.2], [0.52, 4.9], [0.62, 5.45], [1.4, 5.52]];
const PACE = 0.55;

export function buildShadow({ nights, calm }: Land & { nights: Nights }): Part {
  const L = ROUND.map((p, i) => { const q = ROUND[(i + 1) % ROUND.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), all = L.reduce((a, b) => a + b, 0), P = V(0, 0, 0);
  const at = (s: number) => { s = ((s % all) + all) % all; let i = 0; while (s > L[i]) s -= L[i++]; const a = ROUND[i], b = ROUND[(i + 1) % ROUND.length], u = s / L[i]; return P.set(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u); };
  let way = 0, turn = 0;
  return { update({ S, time, dt }) {
    const here = S[SLOT.shadow]; nights.trot.y = here; if (here <= 0) return;
    // now and then it stops and sits for a moment, as they do
    const stop = calm ? 0 : Math.max(0, Math.min(1, (Math.sin(time * 0.21) + 0.86) * 6)), go = calm ? 0 : PACE * stop; way += go * dt; nights.trot.x += go * dt * 15; const n = at(way + 0.25), nx = n.x, nz = n.z, a = at(way), dx = nx - a.x, dz = nz - a.z, to = Math.atan2(dz, dx); turn += Math.atan2(Math.sin(to - turn), Math.cos(to - turn)) * Math.min(1, dt * 5); nights.cat.set(X(a.x), land(a.x, a.z), Z(a.z), turn);
  } };
}
