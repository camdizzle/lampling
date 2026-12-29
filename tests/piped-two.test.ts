import { expect, it } from 'vitest';
import { PIPED_IDS, levels, pipedPlaces, useLevel } from '../src/level';
import { create, step } from '../src/sim';
import { checkLevel } from './check';
pipedPlaces(true);
for (const id of PIPED_IDS.slice(4, 7)) checkLevel(id);
it('bellows: the pipe lets him into the wind room even before the picture has come to its end', () => {
  useLevel(levels.findIndex(l => l.id === 'bellows')); const s = create(); s.x = 16; s.y = 1; for (let i = 0; i < 60; i++) step(s, { x: 0, jump: false, dash: false }); const q = s.noon!.sweep!; expect([q.on, q.done]).toEqual([true, false]);
  s.x = 188; s.y = 5; for (let i = 0; i < 120; i++) step(s, { x: 0, jump: false, dash: false }); expect(q.done).toBe(true); expect(s.x).toBeCloseTo(188, 0);
});
