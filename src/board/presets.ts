/** Saves made up for the preview page, the tools and the tests: a board at some moment of its story. Pure. */
import type { SaveData } from '../contracts';
import { WORLDS } from '../level';
import { keepMarks, keepSea, setSpot } from '../save';
import { webOf } from '../boards/webs';
import { played, type Progress, type Web } from './web';

export interface Preset { name: string; done: string[]; /** roads by name */ walked: string[]; at: string; relics: Record<string, number>; /** the board's own marks, gates that opened by one, and places he has without a road */ marks?: string[]; gates?: string[]; known?: string[]; /** how the board's sea lies, if it has one; without it as the lamps have left it */ sea?: 0 | 1 }

/** Moments that every board has, for a world that has not written any of its own: he takes the places in their order and visits each house as soon as he can. */
export function presets(web: Web): Record<string, Preset> {
  const p: Progress = { done: new Set(), walked: new Set(), marks: new Set(), gates: new Set() }, relics: Record<string, number> = {}; let at = 'start';
  const snap = (name: string): Preset => ({ name, done: [...p.done], walked: [...p.walked].map(web.roadName), at, relics: { ...relics }, marks: [...p.marks!], gates: [...p.gates!], ...(web.tide ? { sea: p.sea ?? 0 } : {}) });
  // Where there is a sea he may call it or send it away on any stop he comes to.
  const find = (id: string) => { const by = (sea: 0 | 1, from: string, to: string) => { p.sea = sea; return web.route(p, from, to); }, now = p.sea ?? 0, then = now ? 0 : 1, straight = by(now, at, id) ?? by(then, at, id); if (straight) return straight; for (const sea of [now, then] as const) for (const n of web.nodes) { const a = by(sea, at, n.id), b = a && by(sea ? 0 : 1, n.id, id); if (b) return [...a, ...b]; } return null; };
  const go = (id: string) => { const way = find(id); if (!way) return false; for (const w of way) p.walked.add(w.road); at = id; p.done.add(id); return true; };
  const out: Record<string, Preset> = { new: snap('New game') }, half = Math.ceil(web.played.length / 2);
  web.played.forEach((id, i) => {
    if (id === web.last) { out.last = snap('One to go'); } if (!go(id)) throw new Error(`${web.id}: no way to ${id} when the places before it are lit`); if (web.tide) p.sea = web.seaAfter(id, p.sea); relics[id] = 1 + (i % 3);
    // With the last lamp, whatever opens by a mark is open too, and the board has told all it has to tell.
    if (id === web.last) { for (const g in web.gates) if (web.gates[g].mark) p.gates!.add(g); for (const k of web.marks ?? []) p.marks!.add(k); }
    for (const n of web.nodes) if (n.kind === 'house' && !p.done.has(n.id)) { const from = at; if (go(n.id)) { const back = web.route(p, at, from); for (const w of back ?? []) p.walked.add(w.road); at = from; } }
    if (i === 0) out.first = snap('First lamp'); if (i + 1 === half) out.halfway = snap('Halfway');
  });
  out.done = snap('All lit'); return out;
}

/** A save that holds just this: what is lit, the roads he knows and where he stands on the board of world `w`. */
export function saveOf(w: number, s: Pick<Preset, 'done' | 'walked' | 'at' | 'relics' | 'marks' | 'gates' | 'known' | 'sea'>): SaveData {
  const web = webOf(w)!, lit = s.done.map(web.node);
  const d: SaveData = { records: Object.fromEntries(lit.filter(n => played(n) && n.level).map(n => [n.level!, { done: true, time: 0, blooms: 0, motes: 0, relics: [0, 1, 2].map(i => i < (s.relics[n.id] ?? 0)) }])), at: WORLDS[w][0], v: 3, open: lit.filter(n => n.kind === 'house').map(n => `house:${web.kept(n.id)}`) };
  for (const k of s.known ?? []) d.open!.push(`known:${web.kept(k)}`); keepMarks(d, w, s.marks ?? [], s.gates ?? []); setSpot(d, w, s.at, s.walked); if (s.sea !== undefined) keepSea(d, w, s.sea); return d;
}
