import { writeFileSync } from 'node:fs';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { create, step } from '../src/sim';
import { ROOMS_SEVEN, visitor } from '../tests/house-players-seven';
// npx tsx tools/run-house-seven.ts: one visit to each house of World 7, for tools/shoot.cjs (level ids tangle, practice)
for (const id of ROOMS_SEVEN) {
  useHouse(houseRoom(id)!); const s = create(), f = visitor('late', 3, id), run: number[] = [], marks: Record<string, number> = {}; let after = 0;
  while (run.length < 90 * 120 && after < 5 * 120) { const i = f(s); step(s, i); run.push(i.x + 1 + (i.jump ? 3 : 0) + (i.dash ? 6 : 0)); for (const e of s.events) marks[e.type + (e.n ?? '')] ??= +(run.length / 120).toFixed(1); if (s.house!.gift) after++; }
  writeFileSync(`tools/run-${id}.json`, JSON.stringify({ marks, inputs: run.reduce<[number, number][]>((a, c) => { const l = a[a.length - 1]; if (l && l[0] === c) l[1]++; else a.push([c, 1]); return a; }, []) })); console.log(id, JSON.stringify(marks));
}
