import { readFileSync } from 'node:fs';
import { airyPlaces, coldPlaces, duskPlaces, levels, nightPlaces, pipedPlaces, tallPlaces, useLevel } from '../src/level';
import { create, step } from '../src/sim';

nightPlaces(true); tallPlaces(true); airyPlaces(true); coldPlaces(true); pipedPlaces(true); duskPlaces(true);

/** Replays a recorded run and folds every step's position, speed, health and events into one number. */
export function trace(id: string) {
  useLevel(levels.findIndex(l => l.id === id)); const s = create(), run = (JSON.parse(readFileSync(`tests/runs/run-${id}.json`, 'utf8')).inputs as [number, number][]).flatMap(([a, n]) => Array<number>(n).fill(a));
  const buf = new Float64Array(5), bytes = new Uint8Array(buf.buffer); let h = 2166136261;
  for (const a of run) {
    step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a % 12 >= 6, duck: a >= 12 }); buf.set([s.x, s.y, s.vx, s.vy, s.hp + s.events.length * 10]);
    for (const b of bytes) h = Math.imul(h ^ b, 16777619) >>> 0;
  }
  return { steps: run.length, hash: h, won: s.won, x: s.x, y: s.y };
}
