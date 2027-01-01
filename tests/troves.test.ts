import { describe, expect, it } from 'vitest';
import { levels } from '../src/level';
import { TROVES } from '../src/levels/troves';
import { findsOf } from '../src/sim-kit';
import { planOf } from '../src/sim-trove';
import { replay } from './trove-run';

describe('what is hidden in the levels', () => {
  it('every level has something, and nothing is written for a level that is not there', () => { expect(Object.keys(TROVES).sort()).toEqual(levels.map(l => l.id).sort()); for (const l of levels) { const t = TROVES[l.id]; expect((t.boxes?.length ?? 0) + (t.tucks?.length ?? 0) + (t.lamps?.length ?? 0), l.id).toBeGreaterThan(0); } });
  it('hidden rooms are in each of the first six worlds', () => { for (let w = 1; w <= 6; w++) expect(levels.filter(l => (l.world ?? 1) === w && planOf(l).rooms.length).length, `world ${w}`).toBeGreaterThanOrEqual(3); });
  it('boxes hold shades that there are, and tucks are creatures that walk', () => { for (const l of levels) { const p = planOf(l); for (const b of p.boxes) if (b.holds.startsWith('shade')) expect(findsOf(l)[+b.holds[5]], l.id).toBeDefined(); for (const [i] of p.tucks) expect(['snuffer', 'squint', 'peep', 'skater', 'bolster', 'cup', 'ticker'], l.id).toContain(l.spawns[i].kind); for (const a of p.boxes) for (const b of p.boxes) if (a !== b && a.room === b.room) expect(Math.abs(a.x - b.x) < 0.99 && Math.abs(a.y - b.y) < 0.99, `${l.id} ${a.x}`).toBe(false); } });
  for (const l of levels) it(`${l.id} can be finished with all of it in place`, () => { const r = replay(l.id); expect(r.won, `${l.id} ${r.x.toFixed(1)} ${r.y.toFixed(1)}`).toBe(true); });
});
