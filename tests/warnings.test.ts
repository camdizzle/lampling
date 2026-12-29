import { expect, it } from 'vitest';
import { coldPlaces, level, levels, useLevel } from '../src/level';
import { nearestSign } from '../src/lost';
import { create, step } from '../src/sim';
import { BOWL, JET } from '../src/sim-cold';
coldPlaces(true);
const at = (id: string) => { useLevel(levels.findIndex(l => l.id === id)); return create(); };
/** When, in seconds, each event is heard by somebody who stands at x and cannot be hurt. */
const hear = (id: string, x: number, y: number, secs: number, ...types: string[]) => { const s = at(id), out: [string, number][] = []; for (let i = 0; i < secs * 120; i++) { Object.assign(s, { x, y, vx: 0, vy: 0, safe: 9 }); step(s, { x: 0, jump: false, dash: false }); for (const e of s.events) if (types.includes(e.type)) out.push([e.type, i / 120]); } return out; };

it('an engine is heard before every flame', () => {
  const p = (at('works'), level.spawns.find(q => q.kind === 'jet')!), h = hear('works', p.x + 3, p.y + 3, 15, 'jet', 'jet-soon'), first = h.findIndex(e => e[0] === 'jet-soon'), from = h.slice(first);
  expect(from.length).toBeGreaterThan(5); from.forEach(([type, t], i) => { expect(type).toBe(i % 2 ? 'jet' : 'jet-soon'); if (i % 2) expect(t - from[i - 1][1]).toBeCloseTo(JET.warn, 1); });
});
it('a bowler is heard winding up before every ball', () => {
  const p = (at('knolls'), level.spawns.find(q => q.kind === 'bowler')!), h = hear('knolls', p.x - 7, p.y + 3, 15, 'bowl', 'bowl-soon');
  expect(h.length).toBeGreaterThan(5); expect(h[0][0]).toBe('bowl-soon'); h.forEach(([type, t], i) => { expect(type).toBe(i % 2 ? 'bowl' : 'bowl-soon'); if (i % 2) expect(t - h[i - 1][1]).toBeCloseTo(BOWL.wind, 1); });
});
it('in the mirror level only signs of his own side are said again', () => {
  const s = at('flats'), sided = level.signs.flatMap((h, i) => (h.side === undefined ? [] : [i])); expect(sided.length).toBeGreaterThan(0);
  for (const i of sided) { const h = level.signs[i]; Object.assign(s, { x: h.x, y: h.y, hasDash: true, side: h.side }); expect(nearestSign(s)).toBe(i); s.side = h.side ? 0 : 1; expect(nearestSign(s)).not.toBe(i); }
});
