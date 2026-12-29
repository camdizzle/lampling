import { writeFileSync } from 'node:fs';
import { playthrough } from './bot';
// npx tsx tools/run-bot.ts <level id>
const id = process.argv[2] ?? 'orchard', r = playthrough(id, true);
writeFileSync(`tools/run-${id}.json`, JSON.stringify({ marks: r.marks, inputs: r.inputs.map(i => (i.x + 1) + (i.jump ? 3 : 0) + (i.dash ? 6 : 0) + (i.duck ? 12 : 0)).reduce<[number, number][]>((a, c) => { const l = a[a.length - 1]; if (l && l[0] === c) l[1]++; else a.push([c, 1]); return a; }, []) }));
console.log(r.stuck ?? 'FINISHED', r.state.blooms.filter(Boolean).length, 'blooms', r.state.motes.filter(Boolean).length + '/' + r.state.motes.length);
