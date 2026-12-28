import { writeFileSync } from 'node:fs';
import { play } from '../tests/house-players';
import type { Input } from '../src/sim';
// npx tsx tools/run-house.ts: one visit to each bonus house, for tools/shots.sh (level ids shadow, shadow-1, shadow-2, moths, drums)
for (const [id, stop, turn] of [['shadow', 'A', 0], ['shadow-1', 'A', 1], ['shadow-2', 'A', 2], ['moths', 'B', 0], ['drums', 'C', 0]] as const) {
  const run: Input[] = [], marks: Record<string, number> = {}, r = play(stop, 'late', 3, { turn, stay: 6, record: i => run.push(i), watch: s => { for (const e of s.events) marks[e.type + (e.i ?? '')] ??= +(run.length / 120).toFixed(1); } });
  writeFileSync(`tools/run-${id}.json`, JSON.stringify({ marks, inputs: run.map(i => i.x + 1 + (i.jump ? 3 : 0) + (i.dash ? 6 : 0)).reduce<[number, number][]>((a, c) => { const l = a[a.length - 1]; if (l && l[0] === c) l[1]++; else a.push([c, 1]); return a; }, []) }));
  console.log(id, r.t.toFixed(1), JSON.stringify(marks));
}
