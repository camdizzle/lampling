import { readFileSync } from 'node:fs';
import { airyPlaces, coldPlaces, duskPlaces, levels, nightPlaces, pipedPlaces, tallPlaces, useLevel } from '../src/level';
import { create, step } from '../src/sim';
import { RUN } from '../src/sim-trove';

nightPlaces(true); tallPlaces(true); airyPlaces(true); coldPlaces(true); pipedPlaces(true); duskPlaces(true);
/** Plays a recorded run again with his kit on him and everything of levels/troves.ts in its place. The runs were recorded before a run could build up, so that is switched off; and he wears nothing. */
export function replay(id: string, also?: (s: ReturnType<typeof create>, duck: boolean) => void) {
  const { more, jump, grip } = RUN; Object.assign(RUN, { more: 0, jump: 0, grip: 1 }); useLevel(levels.findIndex(l => l.id === id)); const s = create(false, { shade: null, wicks: 90, purse: 0 }), seen = new Map<string, number>();
  const run = (JSON.parse(readFileSync(`tests/runs/run-${id}.json`, 'utf8')).inputs as [number, number][]).flatMap(([a, n]) => Array<number>(n).fill(a));
  for (const a of run) { s.kit!.shade = null; if (s.kit!.clock > 0) s.kit!.clock = 300; step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a % 12 >= 6, duck: a >= 12 }); for (const e of s.events) seen.set(e.type, (seen.get(e.type) ?? 0) + 1); also?.(s, a >= 12); if (s.won) break; }
  Object.assign(RUN, { more, jump, grip }); return { won: s.won, x: s.x, y: s.y, hurts: seen.get('hurt') ?? 0, falls: seen.get('fall') ?? 0, seen };
}
