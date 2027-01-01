/** The common part of the moving things of Worlds 2 and 3: where each platform is now and was one step ago, who is carried, and which rule file says so. sim.ts calls only this. */
import { level, type Solid, type SolidKind } from './level';
import { HERO, type Emit, type NoonState, type Rule, type Touch } from './sim-base';
import { BOLT } from './sim-bolt';
import { FLOCK } from './sim-flock';
import { GAZER } from './sim-gazer';
import { HATCH } from './sim-hatch';
import { RUSH } from './sim-rush';
import { STAR } from './sim-star';
import { DRIFTER } from './sim-adrift';
import { AUNTS } from './sim-aunt';
import { BUTTONBYS } from './sim-buttonby';
import { CUFFS } from './sim-cuff';
import { STEAMER } from './sim-ferry';
import { GLOBES } from './sim-globe';
import { LETTER } from './sim-letter';
import { RATTLES } from './sim-rattle';
import { SHELLS } from './sim-shell';
import { FLOAT, SILL, TIDES } from './sim-tide';
import { TRAIN } from './sim-tow';
import { WENDS } from './sim-wend';
import { DANCES } from './sim-dance';
import { GROW } from './sim-grow';
import { NUTS } from './sim-nut';
import { PAN } from './sim-pan';
import { SEED } from './sim-seed';
import { SNEEZES } from './sim-sneeze';
import { WEATHERS } from './sim-weather';
import { FLATLIES } from './sim-flatly';
import { GEESE, SUD, WHIRLS } from './sim-loft';
import { PIPS } from './sim-pip';
import { BOMBARDS } from './sim-bombard';
import { SCOWLS, SOOTS } from './sim-dusk';
import { DOUSES, TILE } from './sim-douse';
import { KEYS, ORGANS, PLUG, TONE, VANES, hasOrgan } from './sim-organ';
import { STARCHES } from './sim-starch';
import { SWEEPS } from './sim-sweep';
import { THIMBLES, hasThimbles } from './sim-thimble';
import type { State } from './sim';
export type { NoonState } from './sim-base';

const RULES: Partial<Record<SolidKind, Rule>> = { float: FLOAT, sill: SILL, adrift: DRIFTER, letter: LETTER, tow: TRAIN, gazer: GAZER, flock: FLOCK, bolt: BOLT, star: STAR, pan: PAN, nut: NUTS, seed: SEED, grow: GROW, whirl: WHIRLS, suds: SUD, goose: GEESE, soot: SOOTS, tile: TILE, plug: PLUG, tone: TONE, key: KEYS, vane: VANES, /** last: it asks the bolts */ hatch: HATCH };
/** A ship lies among the beds but goes by rules of her own. */
const ruleOf = (o: Solid) => (o.kind === 'adrift' && o.bow ? STEAMER : RULES[o.kind]);
/** Rules that belong to the whole level, and when it has them. The sea is not among them: it comes before the platforms, which ask it. */
const WIDE: [rule: Rule, has: () => unknown][] = [
  [AUNTS, () => level.aunt], [GLOBES, () => level.globes?.length], [RATTLES, () => level.spawns.some(p => p.kind === 'cup')], [CUFFS, () => level.spawns.some(p => p.kind === 'sleeve')],
  [WENDS, () => level.wend], [BUTTONBYS, () => level.hands], [SHELLS, () => level.shell], [RUSH, () => level.rush], [DANCES, () => level.dance], [WEATHERS, () => level.weather], [SNEEZES, () => level.sneeze],
  [ORGANS, () => hasOrgan() || level.solids.some(o => o.kind === 'plug' || o.kind === 'tone' || o.kind === 'key' || o.kind === 'vane')], [SCOWLS, () => level.scowl], [DOUSES, () => level.douse], [THIMBLES, hasThimbles], [STARCHES, () => level.starch], [FLATLIES, () => level.flatly], [PIPS, () => level.pip], [BOMBARDS, () => level.bombard], /** last: it pushes him */ [SWEEPS, () => level.sweep],
];
/** What this level has of them: each rule once, with its platforms. Kept for the level being played. */
let known: Solid[] | null = null, all: { rule: Rule; at: number[] }[] = [], mine: (Rule | undefined)[] = [];
function survey() {
  if (known === level.solids) return all; known = level.solids; mine = known.map(ruleOf);
  all = [...Object.values(RULES), STEAMER].flatMap(rule => { const at = mine.flatMap((r, i) => (r === rule ? [i] : [])); return at.length ? [{ rule, at }] : []; });
  if (level.tide) all.unshift({ rule: TIDES, at: [-1] }); for (const [rule, has] of WIDE) if (has()) all.push({ rule, at: [-1] }); return all;
}
/** Whether this kind of platform follows one of these rules: it is then measured where it is now, not where the level data has it. */
export const isNoonKind = (o: Solid) => RULES[o.kind] !== undefined;
export function newNoon(): NoonState | null {
  if (!survey().length) return null;
  const zero = () => level.solids.map(() => 0), n: NoonState = { x: zero(), y: zero(), px: zero(), py: zero(), feet: level.start.y };
  for (const { rule } of all) rule.start(n); return n;
}
const copy = <T>(v: T): T => { if (Array.isArray(v)) return (v.some(q => typeof q === 'object') ? v.map(copy) : v.slice()) as T; if (!v || typeof v !== 'object') return v; const o = {} as Record<string, unknown>; for (const k in v) o[k] = copy(v[k]); return o as T; };
export const cloneNoon = (n: NoonState): NoonState => copy(n);
/** One step of all of them. Afterwards whoever stands on one is carried along: riding. */
export function stepNoon(s: State, dt: number, emit: Emit) {
  const n = s.noon!; survey(); if (s.grounded) n.feet = s.y;
  for (let i = 0; i < n.x.length; i++) { n.px[i] = n.x[i]; n.py[i] = n.y[i]; }
  for (const { rule, at } of all) { rule.tick?.(s, dt, emit); for (const i of at) rule.step(s, i, dt, emit); }
  const i = s.ride; if (i < 0 || !mine[i]) return;
  const a = noonAt(s, i, true), b = noonAt(s, i), dx = b[0] - a[0], dy = b[1] - a[1];
  if (noonGone(s, i) || Math.abs(dx) > 1 || Math.abs(dy) > 1) { s.ride = -1; return; }
  s.x += dx; s.y += dy;
}
/** How far platform `i` is from its place in the level data, now or one step ago. */
export const noonAt = (s: State, i: number, before = false): [number, number] => { survey(); const n = s.noon!; return mine[i]?.at?.(s, i, before) ?? (before ? [n.px[i], n.py[i]] : [n.x[i], n.y[i]]); };
export const noonGone = (s: State, i: number) => { survey(); return mine[i]?.gone?.(s, i) ?? false; };
export const noonLand = (s: State, i: number, emit: Emit) => mine[i]?.land?.(s, i, emit);
/** The first of them that hurts him where he is. */
export function noonTouch(s: State, emit: Emit): Touch | null {
  for (const { rule, at } of all) if (rule.touch) for (const i of at) { if (i >= 0 && Math.abs(level.solids[i].x + s.noon!.x[i] - s.x) > 18 + HERO.w + level.solids[i].w) continue; const t = rule.touch(s, i, emit); if (t !== null) return t; } return null;
}
/** He has been set down somewhere. */
export function noonBack(s: State, out = false) { s.noon!.feet = s.y; for (const { rule } of survey()) rule.back?.(s, out); }
/** Whether nobody holds the bell back any more. */
export const noonOver = (s: State) => survey().every(({ rule }) => rule.over?.(s) ?? true);
/** The encounters of Worlds 4 to 7: whether one is going on, and how many of its three parts are done. */
export function bout(s: State): { on: boolean; parts: number } | null { const n = s.noon, w = n?.starch ?? n?.flatly ?? n?.pip ?? n?.bombard ?? n?.douse; if (w) return { on: w.mode !== 'sleep' && w.mode !== 'done', parts: 3 - w.hp }; const q = n?.dance ?? n?.weather ?? n?.sneeze; if (!q) return null; return { on: q.mode !== 'sleep' && q.mode !== 'done', parts: q.mode === 'done' ? 3 : 'round' in q ? q.round : 'pot' in q ? q.pot : q.n }; }
/** For the test player. */
export const noonKey = (s: State) => { const n = s.noon; if (!n) return ''; survey(); return mine.map((r, i) => (r && Math.abs(level.solids[i].x + n.x[i] - s.x) < 14 + level.solids[i].w ? `${Math.round(n.x[i] * 2)}:${Math.round(n.y[i] * 2)}${noonGone(s, i) ? '-' : ''}` : '')).join('') + all.map(a => a.rule.key?.(s) ?? '').join('|'); };
