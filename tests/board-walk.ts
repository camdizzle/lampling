/** Every state a board can get into from the first minute, or from another stand: which lamps burn, how its sea lies, and where he stands. Found by doing everything he could do at each step: walk an open road, light the lamp where he stands, ring for the sea. Houses are left out, they change nothing. */
import type { Progress, Web } from '../src/board/web';

export interface Stand { done: Set<string>; sea: 0 | 1 | undefined; at: string }
export const nameOf = (s: Stand) => `${[...s.done].sort()}|${s.sea ?? ''}|${s.at}`;
export function everyState(web: Web, first: Stand = { done: new Set(), sea: web.tide ? 0 : undefined, at: 'start' }) {
  const all = new Map<string, { s: Stand; back: string[] }>(), todo = [first], gates = new Set(Object.keys(web.gates).filter(g => web.gates[g].mark)); all.set(nameOf(first), { s: first, back: [] });
  while (todo.length) {
    const s = todo.pop()!, p: Progress = { done: s.done, walked: new Set(), gates, sea: s.sea }, next: Stand[] = [], seen = web.reached(p);
    for (const w of web.ways(s.at)) if (web.roadOpen(p, web.roads[w.road], seen)) next.push({ ...s, at: w.to });
    if (web.played.includes(s.at) && !s.done.has(s.at)) next.push({ done: new Set([...s.done, s.at]), sea: web.tide && web.seaAfter(s.at, s.sea), at: s.at });
    if (web.bell(p, s.at) === 'here') next.push({ ...s, sea: s.sea ? 0 : 1 });
    for (const t of next) { const k = nameOf(t), had = all.get(k); if (had) had.back.push(nameOf(s)); else { all.set(k, { s: t, back: [nameOf(s)] }); todo.push(t); } }
  }
  return all;
}
/** The states from which nothing he does ever leads to one like that. */
export function cannotReach(all: ReturnType<typeof everyState>, goal: (s: Stand) => boolean) {
  const can = new Set([...all].filter(([, v]) => goal(v.s)).map(([k]) => k)), todo = [...can]; while (todo.length) for (const b of all.get(todo.pop()!)!.back) if (!can.has(b)) { can.add(b); todo.push(b); } return new Set([...all.keys()].filter(k => !can.has(k)));
}
