import { AIRY_IDS, COLD_IDS, DUSK_IDS, NIGHT_IDS, PIPED_IDS, TALL_IDS, airyPlaces, coldPlaces, duskPlaces, level, levels, nightPlaces, pipedPlaces, tallPlaces, useLevel } from '../src/level';
import { route as orchard } from './routes/orchard';
import { route as sorting } from './routes/sorting';
import { route as fall } from './routes/fall';
import { route as glasshouse } from './routes/glasshouse';
import { route as harbor } from './routes/harbor';
import { route as nest } from './routes/nest';
import { route as hauler } from './routes/hauler';
import { route as reef } from './routes/reef';
import { route as flats } from './routes/flats';
import { route as legs } from './routes/legs';
import { route as hours } from './routes/hours';
import { route as downs } from './routes/downs';
import { route as stare } from './routes/stare';
import { route as sheep } from './routes/sheep';
import { route as folds } from './routes/folds';
import { route as stones } from './routes/stones';
import { route as toes } from './routes/toes';
import { route as town } from './routes/town';
import { route as beds } from './routes/beds';
import { route as ferry } from './routes/ferry';
import { route as doors } from './routes/doors';
import { route as upstairs } from './routes/upstairs';
import { route as pears } from './routes/pears';
import { route as letters } from './routes/letters';
import { route as market } from './routes/market';
import { route as gorge } from './routes/gorge';
import { route as cloaks } from './routes/cloaks';
import { route as stairs } from './routes/stairs';
import { route as fathom } from './routes/fathom';
import { AIRY_ROUTES } from './routes/airy';
import { COLD_ROUTES } from './routes/cold';
import { PIPED_ROUTES } from './routes/piped';
import { DUSK_ROUTES } from './routes/dusk';
import { TALL_ROUTES } from './routes/tall';
import { slopesOf } from '../src/sim-roll';
import { airyClock, airyKey, isAiryKind } from '../src/sim-airy';
import { isRoly, rolyKey } from '../src/sim-roly';
import { isSeaFolk, seaFolkKey } from '../src/sim-sea-folk';
import { isVisitor, visitorKey } from '../src/sim-visitors';
import { glintKey, isGlint } from '../src/sim-glint';
import { coldClock, coldKey, isColdKind } from '../src/sim-cold';
import { isReed, reedKey } from '../src/sim-reed';
import { duskKey, isDuskKind } from '../src/sim-dusk';
import { isCupboard } from '../src/sim-cupboard';
import { noonKey } from '../src/sim-noon';
import { clone, create, step, type Input, type State } from '../src/sim';

/** Beam search over real button presses: proves each stretch can be crossed using only the game's own rules. */
export type { Way } from './routes/ways';
import type { Way } from './routes/ways';
const HOLD = 8;
const acts: Input[] = [];
for (const x of [1, 0, -1]) for (const jump of [true, false]) for (const dash of [false, true]) acts.push({ x, jump, dash });

/** Which flowers near the hero are awake, and for how much longer. */
const woken = (s: State) => level.blooms.map((b, i) => (Math.abs(b.x - s.x) < 24 && s.glow[i] > 0 ? (level.fade ? Math.ceil(s.glow[i] * 2) : 1) : 0)).join('');
/** A platform nearby is still about to open. */
const busy = (s: State) => level.solids.some(o => o.wake !== undefined && s.glow[o.wake] > 0 && s.woke[o.wake] < (o.after ?? 0) && Math.abs(o.x - s.x) < 18);
/** Sleepwalkers near the hero: where each one is depends on when it was woken, and from which side. */
const awakened = (s: State) => level.spawns.flatMap((sp, i) => { const e = s.enemies[i]; return sp.roams && e.alive && e.roam > 0 && Math.abs(e.x - s.x) < 14 ? [i, e.vx, Math.round(e.x * 2), Math.round(e.y)] : []; });
/** A yard nearby is still rising, or the captain is at work: then it matters when he is where. */
const hoisting = (s: State) => (s.tallow && s.tallow.mode !== 'sleep' ? [s.tallow.mode, Math.round(s.tallow.t * 10), Math.round(s.tallow.x), Math.round(s.tallow.bx)] : level.solids.some(o => o.kind === 'hoist' && s.glow[o.lamp!] > 0 && s.woke[o.lamp!] < o.period! && Math.abs(o.x - s.x) < 14) ? [Math.round(s.y * 6)] : []);
/** What moves in Worlds 2 and 3 and goes by a rule (each rule file says its own key), who lives in the cupboard, the shadows within reach and Miss Folderol: where they are, and what they are about. */
const noonish = (s: State) => [...(s.noon ? [noonKey(s)] : []), ...level.spawns.flatMap((sp, i) => { const e = s.enemies[i]; return sp.kind === 'shade' && Math.abs(sp.x - s.x) < 14 ? [Math.ceil(e.roam * 8), Math.ceil((e.held ?? 0) * 6), sp.cart ? Math.round((e.cart ?? 0) * 3) : 0] : isCupboard(sp) && e.alive && Math.abs(e.x - s.x) < 14 ? [Math.round(e.x * 2), Math.round(e.y * 2)] : []; }), ...(s.folderol && s.folderol.mode !== 'sleep' ? [s.folderol.mode, s.folderol.hp, Math.round(s.folderol.x * 2), Math.round(s.folderol.t * 8)] : [])];
const noon = () => level.world === 2, first = () => !level.world, night = () => level.world === 3, tall = () => level.world === 4, cold = () => level.world! > 5, piped = () => level.world! >= 7, dusk = () => level.world === 8, airy = () => level.world === 5 || cold(), /** he can make himself small, and in World 6 that gets him somewhere */ small: Input[] = [...acts, { x: 0, jump: false, dash: false, duck: true }];
interface Node { v: number; s: State; prev: Node | null; act: Input | null }
export function solve(from: State, w: Way, beam = w.beam ?? 260, maxSteps = w.steps ?? 260, /** how many ways of getting there to pass over */ skip = 0): { state: State; inputs: Input[] } | null {
  let front: Node[] = [{ s: clone(from), prev: null, act: null, v: 0 }];
  const seen = new Set<string>();
  const score = (s: State) => Math.hypot((s.x - w.x), (s.y - w.y) * 1.3) - (s.grounded ? 0.6 : 0) + (s.y < w.y - 6 ? 8 : 0);
  const rate = w.score ?? score;
  for (let n = 0; n < maxSteps; n++) {
    const next: Node[] = [];
    for (const node of front) for (const a of cold() || slopesOf().length && (first() || airy()) ? small : acts) {
      if (a.dash && !(node.s.hasDash && node.s.canDash)) continue;
      const s = clone(node.s), hp = s.hp;
      let ok = true, done = false;
      for (let i = 0; i < HOLD; i++) { step(s, a); if (s.hp < hp || s.events.some(e => e.type === 'thimble-off' || e.type === 'caught')) { ok = false; break; } if (w.done(s)) done = true; }
      if (!ok) continue;
      const child = { s, prev: node, act: a, v: 0 };
      if (done && skip-- <= 0) { const inputs: Input[] = []; for (let c: Node | null = child; c?.act; c = c.prev) for (let i = 0; i < HOLD; i++) inputs.unshift(c.act); return { state: s, inputs }; }
      const key = [Math.round(s.x * 3), Math.round(s.y * 3), Math.round(s.vx / 4), Math.round(s.vy / 4), +s.canDash, +s.prevJump, s.side, level.gates ? Math.round(s.peak) : 0, s.roll ? Math.round(s.roll.x * 2) : 0, level.world ? woken(s) : 0, s.vigil ? s.vigil.mode + (s.vigil.dusk * 4 | 0) + '.' + Math.round(s.vigil.gaze) : 0, s.boss?.mode || level.solids.some(o => (o.kind === 'ferry' || o.kind === 'gear' || o.kind === 'shutter' || o.kind === 'hill' || o.kind === 'drift' || o.kind === 'whirl') && Math.abs(o.x - s.x) < 14) || level.winds.some(o => o.period && Math.abs(o.x - s.x) < 14) || level.waters.some(o => (o.period || o.rain) && Math.abs(o.x - s.x) < 16) || level.fade || (airy() || tall() || noon() || night() || first()) && airyClock(s) || cold() && coldClock(s) || level.world && busy(s) || s.enemies.some((e, i) => e.alive && !isAiryKind(level.spawns[i]) && !isColdKind(level.spawns[i]) && !isReed(level.spawns[i]) && !isDuskKind(level.spawns[i]) && !isRoly(level.spawns[i]) && !isSeaFolk(level.spawns[i]) && !isGlint(level.spawns[i]) && !isVisitor(level.spawns[i]) && Math.abs(e.x - s.x) < 6) ? n >> 1 : 0, ...awakened(s), ...hoisting(s), ...noonish(s), ...(airy() || tall() ? [airyKey(s)] : []), ...(piped() || tall() ? [reedKey(s)] : []), ...(dusk() || tall() ? [duskKey(s)] : []), ...(airy() ? [coldKey(s), rolyKey(s), seaFolkKey(s), glintKey(s), visitorKey(s), s.tumbles?.map(q => (Math.abs(q.x - s.x) < 12 ? `${Math.round(q.x)}${q.lit ? 'L' + Math.round(q.lit * 2) : ''}` : '')).join() ?? ''] : []), ...(tall() ? [coldKey(s), rolyKey(s)] : []), ...(noon() || first() ? [airyKey(s), duskKey(s), coldKey(s), rolyKey(s), glintKey(s), s.tumbles?.map(q => (Math.abs(q.x - s.x) < 12 ? `${Math.round(q.x)}${q.lit ? 'L' + Math.round(q.lit * 2) : ''}` : '')).join() ?? ''] : []), ...(night() ? [airyKey(s), coldKey(s), rolyKey(s), seaFolkKey(s)] : []), ...(cold() ? [coldKey(s), +s.duck, level.solids.map((o, i) => ((o.kind === 'frost' || o.kind === 'unseen') && s.brambles[i] ? i : '')).join('')] : [])].join();
      if (seen.has(key)) continue; seen.add(key); next.push(child);
    }
    if (!next.length) return null;
    // Keep the best, plus a random-looking spread so waiting for a ferry stays possible.
    for (const n of next) n.v = rate(n.s);
    next.sort((a, b) => a.v - b.v);
    front = next.slice(0, beam).concat(next.slice(beam).filter((_, i) => i % 9 === 0).slice(0, w.spread ?? 120));
  }
  return null;
}
const routes: Record<string, () => Way[]> = { orchard, downs, sorting, fall, glasshouse, harbor, nest, hauler, reef, flats, legs, hours, stare, sheep, folds, stones, toes, town, beds, ferry, doors, upstairs, pears, letters, market, gorge, cloaks, stairs, fathom, ...TALL_ROUTES, ...AIRY_ROUTES, ...COLD_ROUTES, ...PIPED_ROUTES, ...DUSK_ROUTES };
export function playthrough(id = 'orchard', log = false) {
  if (NIGHT_IDS.includes(id)) nightPlaces(true); if (TALL_IDS.includes(id)) tallPlaces(true); if (AIRY_IDS.includes(id)) airyPlaces(true); if (COLD_IDS.includes(id)) coldPlaces(true); if (PIPED_IDS.includes(id)) pipedPlaces(true); if (DUSK_IDS.includes(id)) duskPlaces(true);
  useLevel(levels.findIndex(l => l.id === id));
  let s = create(); const inputs: Input[] = []; const marks: { name: string; frame: number }[] = []; let from: { s: State; w: Way } | null = null;
  for (const w of routes[id]()) {
    let r = solve(s, w);
    // He may have got to the last place in such a hurry that nothing can be done from there: then he gets there some other way.
    for (const skip of [40, 160, 500]) { if (r || !from) break; const again = solve(from.s, from.w, undefined, undefined, skip); if (!again) continue; r = solve(again.state, w); if (r) { inputs.length = marks.length > 1 ? marks[marks.length - 2].frame : 0; inputs.push(...again.inputs); marks[marks.length - 1].frame = inputs.length; s = again.state; } }
    if (!r) { if (log) console.log('STUCK', w.name, s.x.toFixed(1), s.y.toFixed(1)); return { state: s, inputs, marks, stuck: w.name }; }
    from = { s, w }; s = r.state; inputs.push(...r.inputs); marks.push({ name: w.name, frame: inputs.length });
    if (log) console.log(w.name.padEnd(14), (inputs.length / 120).toFixed(1) + 's', s.x.toFixed(1), s.y.toFixed(1), 'hp', s.hp);
  }
  return { state: s, inputs, marks, stuck: null as string | null };
}
