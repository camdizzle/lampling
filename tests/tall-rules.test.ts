import { describe, expect, it } from 'vitest';
import { levels, useHouse, useLevel, type LevelData, type Solid } from '../src/level';
import { LOADS, tobias } from '../src/levels/tobias';
import { DT, create, step, type Input, type State } from '../src/sim';
import { sizeOf } from '../src/sim-kit';
import { ROLY } from '../src/sim-roly';
import { SWEEP, sweepFloor } from '../src/sim-sweep';

const none: Input = { x: 0, jump: false, dash: false };
function plain(more: Partial<LevelData> = {}): State {
  useLevel(0); useHouse({ ...levels[0], solids: [{ kind: 'ground', x: -40, y: -3, w: 440, h: 3 } as Solid], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], drums: [], signs: [], boss: undefined, dashFromStart: true, goal: { x: 390, y: 0 }, start: { x: 0, y: 0 }, floor: -8, ...more } as unknown as LevelData); return create(false);
}
const run = (s: State, inp: Partial<Input>, seconds: number) => { const seen: string[] = []; for (let i = 0; i < Math.round(seconds / DT); i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => e.type)); } return seen; };
const roly = { kind: 'roly', x: 6, y: 0, range: 0.3 } as LevelData['spawns'][number];

describe('little wooden men', () => {
  it('hurts whoever walks into him', () => { expect(run(plain({ spawns: [roly] }), { x: 1 }, 1.2)).toContain('hurt'); });
  it('falls over when landed on, harms nobody while he lies, and is always up again', () => {
    const s = plain({ spawns: [roly] }); s.x = 6; s.y = 3; s.vy = -1; expect(run(s, {}, 0.6)).toContain('roly-down'); expect(s.enemies[0].alive).toBe(true);
    s.x = s.enemies[0].x; s.y = 0; s.vy = 0; expect(run(s, {}, 0.5)).not.toContain('hurt'); s.x = -8; expect(run(s, {}, ROLY.lies + 0.5)).toContain('roly-up'); expect(s.enemies[0].down).toBeFalsy(); expect(s.enemies[0].alive).toBe(true);
  });
  it('is knocked over by a dash, and put out for good by a lamp that is alight', () => {
    const s = plain({ spawns: [roly] }); s.x = 4; run(s, {}, 0.05); const seen = run(s, { x: 1, dash: true }, 0.4); expect(seen).toContain('roly-down'); expect(seen).not.toContain('hurt');
    const l = plain({ spawns: [{ ...roly, x: 12 }], tumbles: [{ x: 3, y: 0 }] } as Partial<LevelData>); run(l, {}, 0.05); run(l, { x: 1, dash: true }, 0.4); run(l, {}, 2); expect(l.enemies[0].alive).toBe(false);
  });
});
it('a giant is as small as the others while its flower is awake', () => {
  const big = { kind: 'snuffer', x: 30, y: 0, range: 1, big: 2, shrinks: 0 } as LevelData['spawns'][number], s = plain({ spawns: [big], blooms: [{ x: 10, y: 0 }] } as Partial<LevelData>);
  expect(sizeOf(s, big)).toBe(2); s.glow[0] = 5; expect(sizeOf(s, big)).toBe(1); s.glow[0] = 0; expect(sizeOf(s, big)).toBe(2);
});
it("the ride up Tobias's leg: every load can be seen and stood on while the picture passes", () => {
  useLevel(0); useHouse(tobias); create(false); const w = tobias.sweep!;
  for (const i of LOADS) { const o = tobias.solids[i], top = o.y + o.h, mid = o.x + o.w / 2; for (const e of [mid - SWEEP.wide * 0.75, mid - SWEEP.wide * 0.35]) { const x = Math.min(w.x1 - SWEEP.wide, Math.max(w.x0, e)), h = top - sweepFloor(x); expect(h, `load ${i} from ${x}`).toBeGreaterThan(-1.5); expect(h, `load ${i} from ${x}`).toBeLessThan(7.5); } }
});
