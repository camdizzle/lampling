import { expect, it } from 'vitest';
import want from './guard.json';
import { trace } from './guard';
// All thirty-eight places of the four worlds. World 1 and the first four of World 2 were played and praised: their recorded runs must replay exactly, step for step, whatever is added to the simulation. A run of the newer places is copied anew (tools/run-<id>.json to tests/runs, and its line here) when its level is changed on purpose.
for (const [id, w] of Object.entries(want)) it(`${id}: plays exactly as it did`, () => { expect(trace(id)).toEqual(w); });
