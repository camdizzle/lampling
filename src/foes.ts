/** The road snuffers: they walk the roads of the first six boards, one place on whenever something has been played, and whoever meets one has to get past him. What they guard goes into his pocket (kit.ts). */
import type { Foe, Kits } from './kit';
import type { Prize } from './level';
import type { Progress, Web } from './board/web';

/** How many walk on each board, and what they guard. Worlds 7 and 8 have none: there the board's own places lie in wait. */
export const PATROLS: Prize[][] = [['bright'], ['lullaby', 'moth', 'spark'], ['carp', 'stone'], ['tinker', 'bright', 'moth'], ['kite', 'moth', 'spark'], ['tinker', 'stone', 'bright']];
/** Moves for which they sleep once the music box has played. */
export const NAP = 3;
const stands = (web: Web, id: string) => { const n = web.node(id); return n.kind !== 'start' && n.kind !== 'house' && !n.hidden && id !== web.last; };
/** Those who walk on this board. The first time he sees it they are spread over its levels, never on the first one. */
export function foesOn(k: Kits, web: Web, w: number): Foe[] {
  const had = k.foes[web.id]; if (had) return had; const all = web.nodes.filter(n => n.kind === 'level' && stands(web, n.id)).slice(1), prizes = PATROLS[w] ?? [];
  return (k.foes[web.id] = prizes.map((prize, i) => ({ at: all[Math.min(all.length - 1, Math.floor(((i + 0.5) / prizes.length) * all.length))].id, prize, naps: 0 })));
}
/** World by world, the level whose motes the Pale House counts: it comes to whoever has left hardly one of them. */
export const PALE = ['sorting', 'reef', 'market', 'clocks', 'chute', 'rink', 'maze'];
const PALE_GIVES: Prize[] = ['wind', 'stone', 'wind', 'stone', 'wind', 'stone', 'wind'], BARGE_GIVES: Prize[] = ['tinker', 'kite', 'bright', 'carp', 'stone', 'lullaby'];
/** He has finished level `id` at `stop` with `got` of its `all` motes, and his purse holds `purse`. Who comes to see him there, if anybody: each only once in a world, and one at a time. */
export function visitor(k: Kits, web: Web, w: number, stop: string, id: string, got: number, all: number, purse: number): Foe | null {
  const foes = foesOn(k, web, w), gift = PALE[w] === id && all > 0 && got >= 0.9 * all && !k.given.includes(`pale:${w}`) ? 'pale' : w < 6 && purse > 0 && purse % 11 === 0 && !k.given.includes(`barge:${w}`) ? 'barge' : null; if (!gift || foes.some(f => f.at === stop)) return null;
  k.given.push(`${gift}:${w}`); const f: Foe = { at: stop, prize: (gift === 'pale' ? PALE_GIVES : BARGE_GIVES)[w], naps: 0, gift }; foes.push(f); return f;
}
export const awakeAt = (foes: Foe[], id: string) => foes.find(f => f.at === id && !f.naps);
/** Something has been played: each goes one stop on, along a road that is open if he stands on one, and never to where the lantern is. */
export function walkOn(foes: Foe[], web: Web, p: Progress, spot: string, random = Math.random) {
  const seen = web.reached(p); for (const f of foes) {
    if (f.gift) continue; if (f.naps) { f.naps--; continue; } const ways = web.ways(f.at).filter(e => stands(web, e.to) && e.to !== spot && !foes.some(o => o !== f && o.at === e.to) && (!seen.has(f.at) || seen.has(e.to) && web.roadOpen(p, web.roads[e.road], seen))); if (ways.length) f.at = ways[Math.floor(random() * ways.length)].to;
  }
}
