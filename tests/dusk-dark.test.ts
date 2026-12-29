import { beforeEach, describe, expect, it } from 'vitest';
import { duskPlaces, level, levels, useLevel } from '../src/level';
import { create, step, type Input, type State } from '../src/sim';
import { bedX } from '../src/sim-douse';
import { checkLevel } from './check';

duskPlaces(true);
for (const id of ['darkhouse']) checkLevel(id);

describe('Father Douse', () => {
  let s: State; const still: Input = { x: 0, jump: false, dash: false }, seen: string[] = [];
  const run = (n: number, i: Input = still) => { for (let k = 0; k < n; k++) { step(s, i); seen.push(...s.events.map(e => e.type)); } }, d = () => s.noon!.douse!;
  const row = (y: number) => level.solids.flatMap((o, i) => (o.kind === 'tile' && Math.abs(o.y + o.h - y) < 0.1 ? [i] : [])), put = (x: number, y: number) => Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true, safe: 0 });
  /** He is just about to come down at x. */
  const lands = (x: number) => Object.assign(d(), { mode: 'jump', t: 0, x, y: level.douse!.floors[3 - d().hp] + 0.5, vx: 0, vy: -5, puffs: [] });
  beforeEach(() => { useLevel(levels.findIndex(l => l.id === 'darkhouse')); s = create(); s.post = level.posts.length - 1; seen.length = 0; });

  it('wakes when somebody comes in; his floor cracks the first time and breaks the second, and he falls a storey', () => {
    put(205.5, 10); run(3); expect(d().mode).toBe('wake'); s.x = 218.6; expect(row(10).length).toBe(9);
    put(218.6, 10); lands(207); run(20); const i = row(10)[2]; expect(d().tiles[i]).toBe(1); expect(d().hp).toBe(3); expect(seen).toContain('douse-crack');
    put(218.6, 10); lands(207); run(20); expect(d().tiles[i]).toBe(2); expect(d().hp).toBe(2); expect(seen).toContain('douse-break'); run(140); expect(d().y).toBe(3);
  });
  it('waits below, harmless, until his guest has come down through the hole unhurt', () => {
    put(205.5, 10); run(3); for (let k = 0; k < 2; k++) { put(218.6, 10); lands(207); run(20); } run(600); expect(d().mode).toBe('wake');
    put(207, 10.2); s.grounded = false; run(120); expect(s.y).toBeLessThan(3.1); expect(s.hp).toBe(3); run(240); expect(d().mode).not.toBe('wake');
  });
  it('is sharp on top', () => { put(205.5, 10); run(3); Object.assign(d(), { mode: 'land', t: 0, x: 207 }); put(207, 10 + 2.6); s.vy = -4; s.grounded = false; run(2); expect(s.hp).toBe(2); });
  it('ends in his bed, and only then is the way out open', () => {
    put(205.5, 10); run(3); for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) { put(218.6, level.douse!.floors[f]); s.hp = 3; lands(207); run(k ? 200 : 20); }
    expect(d().mode).toBe('done'); expect(d().x).toBe(bedX()); expect(seen).toContain('douse-done'); put(level.goal.x, level.goal.y); run(2); expect(s.won).toBe(true);
  });
  for (const gentle of [false, true]) it(`out of hearts, ${gentle ? 'in gentle mode what is done stays done' : 'the house is mended'}`, () => {
    s = create(gentle); s.post = level.posts.length - 1; put(205.5, 10); run(3); for (let k = 0; k < 2; k++) { put(218.6, 10); lands(207); run(200); }
    expect(d().hp).toBe(2); Object.assign(d(), { mode: 'land', t: 0 }); s.hp = 1; put(d().x, 3); run(2); expect(s.hp).toBe(3); expect(s.x).toBeLessThan(200);
    expect(d().mode).toBe('sleep'); expect(d().hp).toBe(gentle ? 2 : 3); expect(d().tiles[row(10)[2]]).toBe(gentle ? 2 : 0); expect(d().y).toBe(gentle ? 3 : 10);
  });
});
it('the lower duct of the dark house only leads back into its own room', () => {
  useLevel(levels.findIndex(l => l.id === 'darkhouse')); const s = create(); Object.assign(s, { x: 101.4, y: 8, post: 1 });
  for (let k = 0; k < 400; k++) step(s, { x: k < 100 ? 1 : 0, jump: false, dash: false }); expect(s.x).toBeGreaterThan(66); expect(s.x).toBeLessThan(73); expect(s.y).toBe(8);
});
