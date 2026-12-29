/** The two houses of World 6.
 * The Warm Kitchen (`stove`): a stove that is nearly out, and bellows in front of it. Every landing on the bellows makes the fire bigger; left alone it sinks a little, but never by more than one landing's worth. When it roars, the soup is ready.
 * The Globe Maker (`globes`): six snow globes, two and two alike, all full of flying snow. Landing beside one lets its snow settle. Two that are the same stay clear; two that are not cloud over again after a moment.
 * Events: `puff` (`n` how big the fire is now), `soup`, `globe` (`i` which, `n` what is in it), `pair` (`n` pairs so far), `cloud`. */
import { BELLOWS, GLOBES_AT } from './levels/houses-six';
import { level } from './level';
import { give, type HouseRule } from './sim-house-kit';

export interface StoveState { /** how high the fire is, 0 to `WARM.puffs` */ fire: number; /** the highest it has been, in whole landings */ best: number; /** seconds since the last landing on the bellows */ since: number; /** seconds since the soup is ready, 0 before */ done: number }
export interface GlobesState { /** per globe: what is in it */ inside: number[]; /** seconds since its snow settled, -1 while it is flying */ clear: number[]; /** it has found its other half */ kept: boolean[]; /** the one or two that are clear and not kept */ open: number[]; /** seconds two that differ have been clear */ wait: number; pairs: number; done: number }
export const WARM = { puffs: 6, sink: 0.12, gift: 2.6 };
export const GLOBE = { look: 1.5, gift: 2.6, orders: [[0, 1, 2, 1, 2, 0], [1, 2, 0, 0, 1, 2], [2, 0, 1, 0, 1, 2]] };
const on = (x: number, y: number, [x0, x1, top]: readonly [number, number, number]) => x > x0 - 0.3 && x < x1 + 0.3 && Math.abs(y - top) < 0.12;

export const STOVE_RULE: HouseRule<StoveState> = {
  start: () => ({ fire: 0.6, best: 0, since: 99, done: 0 }), copy: q => ({ ...q }),
  step(s, h, q, dt, emit, _inp, fell) {
    q.since += dt; if (q.done) { q.done += dt; if (q.done > WARM.gift) give(h, emit); return; }
    if (fell && s.grounded && on(s.x, s.y, BELLOWS)) { q.best++; q.fire = q.best; q.since = 0; emit('puff', (BELLOWS[0] + BELLOWS[1]) / 2, BELLOWS[2], undefined, q.best); if (q.best >= WARM.puffs) { q.done = 1e-3; emit('soup', 11.4, 2); } }
    else if (q.since > 0.6) q.fire = Math.max(q.best - 0.8, 0.3, q.fire - WARM.sink * dt);
  },
};
export const GLOBES_RULE: HouseRule<GlobesState> = {
  start: () => ({ inside: GLOBE.orders[(level.turn ?? 0) % 3].slice(), clear: GLOBES_AT.map(() => -1), kept: GLOBES_AT.map(() => false), open: [], wait: 0, pairs: 0, done: 0 }),
  copy: q => ({ ...q, inside: q.inside.slice(), clear: q.clear.slice(), kept: q.kept.slice(), open: q.open.slice() }),
  step(s, h, q, dt, emit, _inp, fell) {
    for (let i = 0; i < q.clear.length; i++) if (q.clear[i] >= 0) q.clear[i] += dt;
    if (q.done) { q.done += dt; if (q.done > GLOBE.gift) give(h, emit); return; }
    if (q.wait) { q.wait += dt; if (q.wait > GLOBE.look) { for (const i of q.open) q.clear[i] = -1; q.open = []; q.wait = 0; emit('cloud', 7.2, 3); } return; }
    if (!fell || !s.grounded) return; const i = GLOBES_AT.findIndex(p => on(s.x, s.y, p)); if (i < 0 || q.clear[i] >= 0) return;
    q.clear[i] = 1e-3; q.open.push(i); emit('globe', (GLOBES_AT[i][0] + GLOBES_AT[i][1]) / 2, GLOBES_AT[i][2] + 1, i, q.inside[i]);
    if (q.open.length < 2) return;
    if (q.inside[q.open[0]] === q.inside[q.open[1]]) { for (const k of q.open) q.kept[k] = true; q.open = []; q.pairs++; emit('pair', s.x, s.y + 1.4, undefined, q.pairs); if (q.pairs === 3) q.done = 1e-3; } else q.wait = 1e-3;
  },
};
