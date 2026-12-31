/** What the noon of World 2 leaves lying about (src/sim-glint.ts), each tried in a small room of its own. */
import { describe, expect, it } from 'vitest';
import { addLevels, levels, useLevel, type LevelData, type Solid, type Spawn } from '../src/level';
import { create, step, type GameEvent, type Input, type State } from '../src/sim';
import { CURL, TWIST, curlUp, inNight, moonAt } from '../src/sim-glint';

const still = { x: 0, jump: false, dash: false };
const ground = (x0: number, x1: number, top = 0): Solid => ({ kind: 'ground', x: x0, y: top - 6, w: x1 - x0, h: 6 }), one = (kind: Spawn['kind'], x: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y: 0, range, ...more });
const room = (more: Partial<LevelData>): LevelData => ({ id: 'glint-trial', name: '', line: '', world: 2, dashFromStart: true, start: { x: 0, y: 0 }, floor: -30, solids: [ground(-30, 60)], blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: -99, y: 0 }, spawns: [], signs: [], waters: [], bubbles: [], winds: [], ...more });
const play = (more: Partial<LevelData>): State => { const l = room(more), at = levels.findIndex(x => x.id === l.id); if (at < 0) addLevels([l]); else levels[at] = l; useLevel(at < 0 ? levels.length - 1 : at); return create(); };
const run = (s: State, secs: number, inp: Input = still, each?: () => void) => { const said: GameEvent[] = []; for (let i = 0; i < Math.round(secs * 120); i++) { step(s, inp); said.push(...s.events); each?.(); } return said; };
const types = (e: GameEvent[]) => e.map(q => q.type), sp = () => levels.find(l => l.id === 'glint-trial')!.spawns[0];
/** A flower that is open, so that its pool lies round it. */
const pool = (x: number) => ({ blooms: [{ x, y: 0 }] }), open = (s: State) => { s.blooms[0] = true; s.glow[0] = 99; step(s, still); };

describe('a stray sunbeam', () => {
  it('sleeps until he is near, then hops after him, every third hop high, and stays in its place', () => {
    const s = play({ spawns: [one('ray', 14, 4)] }), e = s.enemies[0]; expect(types(run(s, 3))).toEqual([]); expect(e.x).toBe(14);
    s.x = 8.5; const tops: number[] = []; let top = 0; run(s, 12, still, () => { s.x = 8.5; s.hp = 3; if (e.y > top) top = e.y; else if (e.y === 0 && top) { tops.push(top); top = 0; } expect(e.x).toBeGreaterThanOrEqual(10); });
    const high = tops.filter(t => t > 2), low = tops.filter(t => t <= 2); expect(high.length).toBeGreaterThan(1); expect(low.length).toBeGreaterThanOrEqual(2 * high.length - 1); expect(Math.min(...high)).toBeGreaterThan(1.9); // his height, with room to spare
  });
  it('is not for landing on, but a dash puts it out', () => {
    const s = play({ spawns: [one('ray', 5, 2)] }); Object.assign(s, { x: 5, y: 1.6, vy: -4, grounded: false }); expect(types(run(s, 0.4))).toContain('hurt'); expect(s.enemies[0].alive).toBe(true);
    const t = play({ spawns: [one('ray', 5, 2)] }); t.x = 5; t.dashT = 0.1; step(t, still); expect(t.enemies[0].alive).toBe(false); expect(t.hp).toBe(3);
  });
  it('curls up in a pool of night and harms nobody', () => {
    const s = play({ ...pool(6), spawns: [one('ray', 6, 2)] }); open(s); expect(inNight(s, 6, 0.3)).toBe(true); s.x = 6; const said = types(run(s, 4)); expect(said).not.toContain('hurt'); expect(said).not.toContain('ray-hop'); expect(s.enemies[0].dark).toBe(true);
  });
});
describe('a mooncutter', () => {
  it('winds up, and his paper moon goes out high and comes home low', () => {
    const s = play({ spawns: [one('curler', 9, 0)] }), e = s.enemies[0]; let up = 0, far = 9, first = 0, last = 0; const said = types(run(s, CURL.every + CURL.secs + 0.3, still, () => { up = Math.max(up, curlUp(e, sp())); const m = moonAt(e); if (m) { first ||= m.y; last = m.y; far = Math.min(far, m.x); } }));
    expect(said.filter(q => q.startsWith('moon'))).toEqual(['moon-off', 'moon-back']); expect(up).toBeGreaterThan(0.9); expect(first).toBeCloseTo(CURL.high, 1); expect(last).toBeCloseTo(CURL.low, 1); expect(9 - far).toBeGreaterThan(CURL.reach - 1); expect(s.hp).toBe(3);
  });
  it('hurts with the moon; a dash tears it', () => {
    const at = (dash: boolean) => { const s = play({ spawns: [one('curler', 9, 0)] }); s.enemies[0].shot = [8.7, 0, -1, CURL.secs * 0.8, 0, 9]; const m = moonAt(s.enemies[0])!; Object.assign(s, { x: m.x, y: 0 }); if (dash) s.dashT = 0.1; step(s, still); return s; };
    expect(types(at(false).events)).toContain('hurt'); const t = at(true); expect(types(t.events)).toContain('moon-pop'); expect(t.hp).toBe(3); expect(t.enemies[0].shot).toBeUndefined();
  });
  it('is landed on like anybody', () => { const s = play({ spawns: [one('curler', 5, 0)] }); Object.assign(s, { x: 5, y: 1.4, vy: -4, grounded: false }); expect(types(run(s, 0.4))).toContain('stomp'); expect(s.enemies[0].alive).toBe(false); expect(s.hp).toBe(3); });
});
describe('a dust devil', () => {
  it('throws him the way it is going, and hurts nobody', () => {
    const s = play({ spawns: [one('twister', 6, 3)] }); s.x = 9; let top = 0; const said = types(run(s, 3, still, () => { top = Math.max(top, s.y); })); expect(said).toContain('twist'); expect(top).toBeGreaterThan(2); expect(s.hp).toBe(3); expect(TWIST.calm).toBeGreaterThan(TWIST.stun);
  });
  it('is dashed through, and lies down in the night', () => {
    const s = play({ spawns: [one('twister', 6, 3)] }); s.x = s.enemies[0].x; s.dashT = 0.1; step(s, still); expect(types(s.events)).not.toContain('twist'); expect(s.enemies[0].alive).toBe(true);
    const t = play({ ...pool(6), spawns: [one('twister', 6, 1)] }); open(t); t.x = 6; expect(types(run(t, 3))).not.toContain('twist');
  });
});
describe('a sun that can lose him', () => {
  it('cannot touch him or aim at him in the night, and can outside it', () => {
    const at = (x: number) => { const s = play({ ...pool(10), scowl: { x0: 2, x1: 50, y: 9, hides: true } }); open(s); s.x = x; run(s, 0.5); return s; };
    const s = at(10); expect(types(run(s, 9))).not.toContain('hurt'); const t = at(25); expect(types(run(t, 9))).toContain('hurt');
  });
});
describe('all of them', () => {
  it('are back in their places when he is set down at a post', () => {
    const s = play({ spawns: [one('ray', 6, 3), one('curler', 9, 2), one('twister', 14, 3)] }); s.x = 5; run(s, 4); s.y = -40; step(s, still); expect(types(s.events)).toContain('respawn'); s.enemies.forEach((e, i) => { expect(e.shot).toBeUndefined(); if (e.alive) expect(Math.abs(e.x - room({}).start.x - [6, 9, 14][i])).toBeLessThan(0.1); });
  });
  it('stand in the levels on ground that is level as far as they go', () => {
    let n = 0; for (const l of levels.filter(q => q.id !== 'glint-trial')) for (const p of l.spawns.filter(q => ['ray', 'curler', 'twister'].includes(q.kind))) for (let x = p.x - p.range; x <= p.x + p.range; x += 0.25) {
      n++; expect(l.solids.some(o => x >= o.x - 0.01 && x <= o.x + o.w + 0.01 && Math.abs(o.y + o.h - p.y) < 0.06), `${l.id} ${JSON.stringify(p)} at ${x}`).toBe(true);
    } expect(n).toBeGreaterThan(50);
  });
});
