import { describe, expect, it } from 'vitest';
import { levels, useHouse, useLevel, type LevelData, type Solid } from '../src/level';
import { DT, create, step, type Input, type State } from '../src/sim';
import { ALARM, BAG, blast, indoors, ringing } from '../src/sim-sea-folk';

const none: Input = { x: 0, jump: false, dash: false };
type Sp = LevelData['spawns'][number];
function plain(more: Partial<LevelData> = {}): State {
  useLevel(0); useHouse({ ...levels[0], solids: [{ kind: 'ground', x: -40, y: -3, w: 440, h: 3 } as Solid], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], waters: [], drums: [], signs: [], boss: undefined, dashFromStart: true, goal: { x: 390, y: 0 }, start: { x: 0, y: 0 }, floor: -8, ...more } as unknown as LevelData); return create(false);
}
const run = (s: State, inp: Partial<Input>, seconds: number) => { const seen: string[] = []; for (let i = 0; i < Math.round(seconds / DT); i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => e.type)); } return seen; };
const pool = { waters: [{ x: -6, y: 0, w: 60, h: 9 }] } as unknown as Partial<LevelData>;

describe('gamp', () => {
  const gamp = { kind: 'gamp', x: 12, y: 3, range: 14 } as Sp;
  it('comes after somebody in the water in lunges, and hurts', () => { const s = plain({ ...pool, spawns: [gamp], start: { x: 6, y: 1 } as never }); const seen = run(s, {}, 9); expect(seen.filter(e => e === 'gamp-lunge').length).toBeGreaterThan(1); expect(seen).toContain('hurt'); });
  it('leaves somebody alone who is not in the water, and never leaves it itself', () => { const s = plain({ waters: [{ x: 4, y: 0, w: 30, h: 5 }], spawns: [gamp] } as never); let top = 0; for (let i = 0; i < 1200; i++) { step(s, none); top = Math.max(top, s.enemies[0].y); } expect(top).toBeLessThan(5); expect(s.hp).toBe(3); });
  it('is put out by a dash', () => { const s = plain({ ...pool, spawns: [{ ...gamp, x: 9, y: 0.4 }], start: { x: 6.5, y: 0.2 } as never }); run(s, { x: 1, dash: true }, 0.4); expect(s.enemies[0].alive).toBe(false); expect(s.hp).toBe(3); });
});
describe('bag', () => {
  const bag = { kind: 'bag', x: 12, y: 2, range: 12 } as Sp, over = (x: number): Partial<LevelData> => ({ waters: [{ x: 0, y: -8, w: 26, h: 10 }], solids: [{ kind: 'ground', x: -40, y: -3, w: 40, h: 5.4 }, { kind: 'ground', x: x - 1.5, y: 2, w: 3, h: 0.35 }] as Solid[], start: { x, y: 2.35 } as never, posts: [], floor: -20 });
  it('swells before it leaps, and takes whoever stays where he is', () => { const s = plain({ ...over(12), spawns: [bag] }); const at: Record<string, number> = {}; for (let i = 0; i < 1200 && !at['caught']; i++) { step(s, none); for (const e of s.events) at[e.type] ??= i * DT; } expect(at['bag-leap'] - at['bag-swell']).toBeGreaterThan(BAG.aim - 0.05); expect(at['caught']).toBeGreaterThan(at['bag-leap']); expect(s.hp).toBe(2); });
  it('costs no light in gentle flame, and is not put out by a dash', () => { const s = plain({ ...over(12), spawns: [bag] }); s.gentle = true; expect(run(s, {}, 8)).toContain('caught'); expect(s.hp).toBe(3); expect(s.enemies[0].alive).toBe(true); });
  it('misses whoever walks on while it swells', () => { const s = plain({ ...over(12), solids: [{ kind: 'ground', x: 0, y: 2, w: 26, h: 0.35 }] as Solid[], spawns: [bag] }); const seen: string[] = []; for (let i = 0; i < 900; i++) { const on = s.enemies[0].held === 1 || s.enemies[0].held === 2; step(s, { ...none, x: on ? (s.x < 24 ? 1 : 0) : 0 }); seen.push(...s.events.map(e => e.type)); if (s.x > 20) break; } expect(seen).toContain('bag-leap'); expect(seen).not.toContain('caught'); });
});
describe('alarm', () => {
  const alarm = { kind: 'alarm', x: 6, y: 0, range: 1 } as Sp;
  it('bruises whoever walks into it', () => { expect(run(plain({ spawns: [alarm] }), { x: 1 }, 1.4)).toContain('hurt'); });
  it('landed on, rings and then goes off: whoever is far enough away is not hurt', () => {
    const s = plain({ spawns: [alarm, { kind: 'snuffer', x: 7.6, y: 0, range: 0.1 } as Sp] }); s.x = 6; s.y = 3; s.vy = -1; expect(run(s, {}, 0.5)).toContain('alarm-ring'); expect(ringing(s.enemies[0])).toBeGreaterThan(0); s.x = -2; s.y = 0; s.vy = 0; const seen = run(s, {}, ALARM.fuse); expect(seen).toContain('alarm-bang'); expect(seen).toContain('stomp'); expect(seen).not.toContain('hurt'); expect(s.enemies[1].alive).toBe(false);
  });
  it('hurts whoever stays beside it', () => { const s = plain({ spawns: [alarm] }); s.x = 6; s.y = 3; s.vy = -1; run(s, {}, 0.5); s.x = s.enemies[0].x - 1.4; s.y = 0; s.vy = 0; expect(run(s, {}, ALARM.fuse)).toContain('hurt'); });
  it('a dash knocks it along, and its bang tears brambles', () => { const s = plain({ spawns: [{ ...alarm, x: 5 }], solids: [{ kind: 'ground', x: -40, y: -3, w: 440, h: 3 }, { kind: 'bramble', x: 13, y: 0, w: 1, h: 6 }] as Solid[] }); s.x = 2.5; run(s, { x: 1, dash: true }, 0.3); const seen = run(s, {}, 3); expect(s.enemies[0].x).toBeGreaterThan(8); expect(seen).toContain('burst'); expect(seen).not.toContain('hurt'); });
  it('comes out of its cuckoo clock again and again, one at a time', () => { const s = plain({ spawns: [{ ...alarm, x: 14, y: 3, range: 8, way: 1, every: 3 }] }); expect(indoors(s.enemies[0], { ...alarm, every: 3 })).toBe(false); const seen = run(s, {}, 26); expect(seen.filter(e => e === 'alarm-toss').length).toBeGreaterThan(1); expect(seen.filter(e => e === 'alarm-bang').length).toBeGreaterThan(1); expect(blast(s.enemies[0])).toBeLessThanOrEqual(1); });
});
