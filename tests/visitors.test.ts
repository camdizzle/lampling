import { describe, expect, it } from 'vitest';
import { levels, useHouse, useLevel, type LevelData, type Solid } from '../src/level';
import { DT, create, step, type Input, type State } from '../src/sim';
import { NUT } from '../src/sim-nut';
import { CLING, TOOT, inMouth } from '../src/sim-visitors';

const none: Input = { x: 0, jump: false, dash: false };
type Sp = LevelData['spawns'][number];
const floor = { kind: 'ground', x: -40, y: -3, w: 440, h: 3 } as Solid;
function plain(more: Partial<LevelData> = {}): State {
  useLevel(0); useHouse({ ...levels[0], solids: [floor], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], waters: [], drums: [], signs: [], boss: undefined, dashFromStart: true, goal: { x: 390, y: 0 }, start: { x: 0, y: 0 }, floor: -8, ...more } as unknown as LevelData); return create(false);
}
const run = (s: State, inp: Partial<Input>, seconds: number) => { const seen: string[] = []; for (let i = 0; i < Math.round(seconds / DT); i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => e.type)); } return seen; };
const height = (s: State) => { let top = s.y; for (let i = 0; i < 120; i++) { step(s, { ...none, jump: true }); top = Math.max(top, s.y); } return top; };

describe('puffer', () => {
  const puffer = { kind: 'puffer', x: 0, y: 5, range: 0 } as Sp;
  it('drops fluff that sticks, harms nobody, and falls off again', () => { const s = plain({ spawns: [puffer] }), seen: string[] = []; for (let i = 0; i < 1800 && !s.lint.length; i++) { step(s, none); seen.push(...s.events.map(e => e.type)); } expect(seen).toContain('fluff'); expect(seen).toContain('cling'); expect(s.hp).toBe(3); s.enemies[0].alive = false; s.enemies[0].shots = []; expect(run(s, {}, CLING.secs + 0.1)).toContain('shed'); expect(s.lint).toHaveLength(0); });
  it('makes his jumps lower, never so low that he cannot get up a step of two', () => { const free = height(plain()); const s = plain(); s.lint = Array(CLING.most).fill(9); const low = height(s); expect(low).toBeLessThan(free - 1); expect(low).toBeGreaterThan(1.3); });
  it('is shaken off by a dash', () => { const s = plain(); s.lint = [9, 9]; expect(run(s, { x: 1, dash: true }, 0.1)).toContain('shed'); expect(s.lint).toHaveLength(0); });
});
describe('toot', () => {
  const toot = { kind: 'toot', x: 10, y: 0, range: 8, way: -1 } as Sp;
  it('comes out again and again, one at a time, and bruises', () => { const s = plain({ spawns: [toot], start: { x: -14, y: 0 } }); const seen = run(s, {}, 20); expect(seen.filter(e => e === 'toot').length).toBeGreaterThan(1); s.x = 4; expect(run(s, {}, 8)).toContain('hurt'); });
  it('stays indoors while somebody stands in front of the mouth', () => { const s = plain({ spawns: [toot], start: { x: 10 - TOOT.near + 0.6, y: 0 } }); expect(run(s, {}, 9)).not.toContain('toot'); expect(inMouth(s.enemies[0])).toBe(true); });
  it('is landed on like anybody, and the next one still comes', () => { const s = plain({ spawns: [toot], start: { x: -14, y: 0 } }); while (!s.events.some(e => e.type === 'toot')) step(s, none); run(s, {}, 1); s.x = s.enemies[0].x; s.y = 2.4; s.vy = -2; s.grounded = false; expect(run(s, {}, 0.5)).toContain('stomp'); s.x = -14; expect(run(s, {}, 8)).toContain('toot'); });
});
describe('lotus', () => {
  const lotus = { kind: 'lotus', x: 6, y: 0, range: 0 } as Sp;
  it('opens before it breathes its sparks', () => { const s = plain({ spawns: [lotus] }); const at: Record<string, number> = {}; for (let i = 0; i < 900; i++) { step(s, none); for (const e of s.events) at[e.type] ??= i * DT; } expect(at.lotus - at['lotus-open']).toBeGreaterThan(0.5); });
  it('hurts whoever touches it, and a dash puts it out', () => { expect(run(plain({ spawns: [lotus] }), { x: 1 }, 1.2)).toContain('hurt'); const s = plain({ spawns: [lotus], start: { x: 3.6, y: 0 } }); run(s, { x: 1, dash: true }, 0.3); expect(s.enemies[0].alive).toBe(false); expect(s.hp).toBe(3); });
});
describe('nut', () => {
  const nut = { kind: 'nut', x: 0, y: 0, w: 2, h: 0.4, mx: 6 } as Solid, place = { solids: [nut, { ...floor, y: -12 }] as Solid[], start: { x: 1, y: 0.4 }, floor: -20 } as Partial<LevelData>;
  const hop = (s: State, n: number) => { const seen: string[] = []; for (let k = 0; k < n; k++) { seen.push(...run(s, { jump: true }, 0.2), ...run(s, {}, 0.9)); } return seen; };
  it('goes on a turn with every landing, carries him, and stops at its end', () => { const s = plain(place); expect(hop(s, 1)).toContain('nut'); const one = s.noon!.x[0]; expect(one).toBeGreaterThan(NUT.step - 0.1); hop(s, 5); expect(s.noon!.x[0]).toBeCloseTo(6, 1); expect(s.ride).toBe(0); expect(s.x).toBeGreaterThan(6); });
  it('unscrews itself when he has been gone for a while', () => { const s = plain(place); hop(s, 2); s.x = 40; s.y = -9; s.ride = -1; s.grounded = false; run(s, {}, NUT.wait + 6); expect(s.noon!.x[0]).toBeLessThan(0.5); });
});
describe('a reed out of a wall', () => {
  const reed = { kind: 'reed', x: 10, y: 1.05, range: 0, over: 1.6, way: -1 } as Sp;
  it('hurts in front of its mouth, not behind it, and stays in while he stands there', () => {
    const far = plain({ spawns: [reed], start: { x: 4, y: 0 } }); let out = 9; for (let i = 0; i < 900; i++) { step(far, none); out = Math.min(out, far.enemies[0].x); } expect(out).toBeLessThan(8.6); expect(far.hp).toBe(3);
    while (far.enemies[0].x > 8.5) step(far, none); far.x = 9; expect(run(far, {}, 0.1)).toContain('hurt');
    const near = plain({ spawns: [reed], start: { x: 8.8, y: 0 } }); expect(run(near, {}, 8)).not.toContain('hurt');
  });
});
