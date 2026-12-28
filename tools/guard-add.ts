// Writes the hashes of levels that were changed on purpose: npx tsx tools/guard-add.ts <id,id>. Copy their run to tests/runs first.
import { readFileSync, writeFileSync } from 'node:fs';
import { trace } from '../tests/guard';
const f = 'tests/guard.json', all = JSON.parse(readFileSync(f, 'utf8'));
for (const id of (process.argv[2] ?? '').split(',').filter(Boolean)) { all[id] = trace(id); console.log(id, JSON.stringify(all[id])); }
writeFileSync(f, JSON.stringify(all, null, 1) + '\n');
