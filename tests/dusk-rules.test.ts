/** What is about in World 8 (src/sim-dusk.ts), each tried in a small room of its own. */
import { describe, expect, it } from 'vitest';
import { addLevels, levels, useLevel, type LevelData, type Solid } from '../src/level';
import { glare, hotfoot, leaper, rocket } from '../src/levels/dusk-kit';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { GLARE, ROCKET, SCOWL, SOOT, duskKey, glareBeam, glareReach, hotfootOf, leaperAt, rocketAim, rocketAt, sootDepth } from '../src/sim-dusk';

const still = { x: 0, jump: false, dash: false }, right = { ...still, x: 1 }, left = { ...still, x: -1 }, hop = { ...still, jump: true };
const ground = (x0: number, x1: number, top = 0): Solid => ({ kind: 'ground', x: x0, y: top - 6, w: x1 - x0, h: 6 }), soot = (x0: number, x1: number, h = 2): Solid => ({ kind: 'soot', x: x0, y: -h, w: x1 - x0, h });
const room = (more: Partial<LevelData>): LevelData => ({ id: 'dusk-trial', name: '', line: '', world: 8, dashFromStart: true, start: { x: 0, y: 0 }, floor: -30, solids: [ground(-30, 60)], blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: -99, y: 0 }, spawns: [], signs: [], waters: [], bubbles: [], winds: [], ...more });
const play = (more: Partial<LevelData>): State => { const l = room(more), at = levels.findIndex(x => x.id === l.id); if (at < 0) addLevels([l]); else levels[at] = l; useLevel(at < 0 ? levels.length - 1 : at); return create(); };
const run = (s: State, secs: number, inp: Input = still, each?: () => void) => { const said: GameEvent[] = []; for (let i = 0; i < Math.round(secs * 120); i++) { step(s, inp); said.push(...s.events); each?.(); } return said; };
const until = (s: State, ok: () => boolean, inp: Input = still, most = 12) => { for (let i = 0; i < most * 120; i++) { if (ok()) return; step(s, inp); } throw new Error('it never happened'); };
const types = (e: GameEvent[]) => e.map(q => q.type);

describe('the stone face', () => {
  it('draws breath, then sends its bolt slantwise down as far as the ground', () => {
    const s = play({ spawns: [glare(6, 5, -1)] }), sp = levels.at(-1)!.spawns[0], e = s.enemies[0]; expect(glareReach(sp)).toBeCloseTo(5 * Math.SQRT2, 5);
    s.x = -12; const said: [number, string][] = []; let low = 9; run(s, 5, still, () => { for (const q of s.events) said.push([s.t, q.type]); const b = glareBeam(e, sp); if (b && !b.aim) { low = Math.min(low, b.y1); expect(b.x1).toBeLessThanOrEqual(b.x0); expect(6 - b.x1).toBeCloseTo(5 - b.y1, 5); } });
    expect(said.map(q => q[1])).toEqual(['glare-aim', 'glare']); expect(said[1][0] - said[0][0]).toBeCloseTo(GLARE.aim, 1); expect(low).toBeCloseTo(0, 1); expect(s.hp).toBe(3);
  });
  it('hurts whoever is in its line, dash or no dash, and cannot be beaten', () => {
    const s = play({ spawns: [glare(6, 5, -1)] }); s.x = 1.6; expect(types(run(s, 4.5))).toContain('hurt'); expect(s.hp).toBe(2);
    const t = play({ spawns: [glare(6, 5, -1)] }); t.x = 6; t.y = 4.6; t.dashT = 0.1; step(t, still); expect(t.enemies[0].alive).toBe(true); expect(t.hp).toBe(3);
  });
  it('is stopped by a block, not by the one it is set into', () => {
    play({ solids: [ground(-30, 60), ground(5, 7, 5.5), { kind: 'ground', x: 2, y: 2, w: 1.5, h: 1 }], spawns: [glare(6, 5, -1), glare(6, 5, 1)] }); const sp = levels.at(-1)!.spawns;
    expect(glareReach(sp[0])).toBeCloseTo(2.5 * Math.SQRT2, 5); expect(glareReach(sp[1])).toBeCloseTo(5 * Math.SQRT2, 5);
  });
});
describe('the flame on two feet', () => {
  it('walks only behind his back, and not beyond its range', () => {
    const s = play({ spawns: [hotfoot(6, 0, 4)] }), e = s.enemies[0]; s.face = 1; run(s, 1); expect(e.x).toBe(6); expect(hotfootOf(e).still).toBe(1);
    s.face = -1; const said = types(run(s, 1)); expect(e.x).toBeCloseTo(3.6, 1); expect(said).toContain('hotfoot-step'); expect(hotfootOf(e)).toMatchObject({ way: -1, walks: true }); run(s, 2); expect(e.x).toBeGreaterThan(1.95); expect(s.hp).toBe(3);
  });
  it('stays on its floor, and before a wall', () => {
    for (const solids of [[ground(-30, 2), ground(4, 60)], [ground(-30, 60), ground(3, 3.8, 2)]]) { const s = play({ solids, spawns: [hotfoot(6, 0, 9)] }); s.face = -1; run(s, 4); expect(s.enemies[0].x).toBeGreaterThan(3.8); expect(s.enemies[0].x).toBeLessThan(5); }
  });
  it('burns whoever lands on it, and a dash puts it out', () => {
    const s = play({ spawns: [hotfoot(3, 0)] }); s.x = 3; s.y = 3; s.grounded = false; run(s, 0.6); expect(s.hp).toBe(2); expect(s.enemies[0].alive).toBe(true);
    const t = play({ spawns: [hotfoot(2, 0)] }); expect(types(run(t, 0.3, { ...right, dash: true }))).toContain('stomp'); expect(t.enemies[0].alive).toBe(false); expect(t.hp).toBe(3);
  });
});
describe('the gun', () => {
  it('shoots to its side, and the shot turns after him, but not for ever', () => {
    const s = play({ spawns: [rocket(12, 1, -1)] }), e = s.enemies[0], sp = levels.at(-1)!.spawns[0]; until(s, () => rocketAim(e, sp) > 0.5); until(s, () => !!e.shot); expect(s.t).toBeCloseTo(ROCKET.every, 1); s.y = 8; let was = rocketAt(e)!.angle, most = 0;
    for (let i = 0; i < 1.4 * 120 && e.shot; i++) { s.y = 8; s.vy = 0; s.x = 9; step(s, still); if (!e.shot) break; const a = rocketAt(e)!.angle, d = Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was))); most = Math.max(most, d); was = a; }
    expect(most).toBeGreaterThan(0); expect(most).toBeLessThanOrEqual(ROCKET.turn / 120 + 1e-9);
    e.shot = [5, 6, -3, 0, ROCKET.steers]; run(s, 0.5); expect(rocketAt(e)!.angle).toBe(Math.PI);
  });
  it('bursts at a wall', () => { const s = play({ solids: [ground(-30, 60), ground(6, 7, 4)], spawns: [rocket(12, 1, -1)] }); expect(types(run(s, 5))).toEqual(expect.arrayContaining(['rocket-off', 'rocket-pop'])); expect(s.hp).toBe(3); expect(s.enemies[0].shot).toBeUndefined(); });
  it('its shot hurts, can be landed on and dashed', () => {
    const shot = (f: (s: State) => void) => { const s = play({ spawns: [rocket(12, 1, -1)] }); s.enemies[0].shot = [1.2, 0.5, -5, 0, 3]; f(s); const said = run(s, 0.3); return { s, said }; };
    const a = shot(() => {}); expect(a.s.hp).toBe(2); const b = shot(s => { s.y = 1.6; s.vy = -6; s.grounded = false; }); expect(b.s.hp).toBe(3); expect(b.s.vy).toBeGreaterThan(0); expect(b.said.find(q => q.type === 'rocket-pop')!.n).toBe(1);
    const c = shot(s => { s.dashT = 0.15; }); expect(c.s.hp).toBe(3); expect(types(c.said)).toContain('rocket-pop'); expect(c.s.enemies[0].alive).toBe(true);
  });
});
describe('the leaper', () => {
  it('leaps over and back again, through floors', () => {
    const s = play({ solids: [ground(-30, 2), { kind: 'leaf', x: 2, y: -0.4, w: 12, h: 0.4 }], spawns: [leaper(8, -4, 7, 3)] }), e = s.enemies[0], sp = levels.at(-1)!.spawns[0]; let high = -9; const xs: number[] = [], said = run(s, 5.4, still, () => { const a = leaperAt(e, sp); if (a) { high = Math.max(high, a.y); xs.push(a.x); } });
    expect(types(said)).toEqual(['leap', 'leap-back', 'leap', 'leap-back']); expect(high).toBeCloseTo(3, 1); expect(said[1].x).toBeLessThan(5.2); expect(said[2].x).toBeCloseTo(said[1].x, 0); expect(said[3].x).toBeGreaterThan(10.8); expect(Math.max(...xs)).toBeLessThanOrEqual(11); expect(s.hp).toBe(3);
  });
  it('can be landed on, and hurts otherwise', () => {
    const s = play({ solids: [ground(-30, 60)], spawns: [leaper(0, -4, 7, 0.01)] }); expect(types(run(s, 3))).toContain('hurt');
    const t = play({ solids: [ground(-30, 60)], spawns: [leaper(8, -4, 7, 0.01)] }), e = t.enemies[0]; until(t, () => e.y > 2.9); t.x = 8; t.y = e.y + 0.8; t.vy = -5; t.grounded = false; expect(types(run(t, 0.1))).toContain('stomp'); expect(e.alive).toBe(false); expect(t.vy).toBeGreaterThan(5); expect(t.hp).toBe(3);
  });
});
describe('soft soot', () => {
  const bank = (h = 2, more: Solid[] = []) => play({ solids: [ground(-30, -4), soot(-4, 8, h), ...more, ground(8, 60)] });
  it('lets him sink, and a jump frees him from any depth', () => {
    const s = bank(3); const said = types(run(s, 1.5)); expect(said).toEqual(['soot-in']); expect(s.y).toBeCloseTo(-1.5 * SOOT.sink, 1); expect(sootDepth(s, 1)).toBeCloseTo(-s.y, 1); expect(s.grounded).toBe(true); run(s, 1);
    let top = -9; expect(types(run(s, 0.5, hop, () => { top = Math.max(top, s.y); }))).toContain('soot-out'); expect(top).toBeGreaterThan(0.3); run(s, 0.4); expect(sootDepth(s, 1)).toBeLessThan(0.6);
  });
  it('lets him through at the bottom, and is whole again afterwards', () => { const s = bank(2); run(s, 2.6); expect(s.y).toBeLessThan(-4); expect(s.grounded).toBe(false); run(s, 0.6); expect(sootDepth(s, 1)).toBe(0); });
  it('sets him down on what lies right under it, and does not lift him', () => { const s = bank(1, [ground(-4, 8, -1)]); run(s, 3); expect(s.y).toBeCloseTo(-1, 2); expect(s.grounded).toBe(true); run(s, 0.6, hop); run(s, 0.5); expect(s.y).toBeGreaterThan(-1.1); });
  it('can be walked across at his usual speed, also over a seam', () => { const s = play({ solids: [ground(-30, -4), soot(-4, 3, 3), soot(3, 8, 3), ground(8, 60)] }); s.x = -1; run(s, 0.9, right); expect(s.x).toBeGreaterThan(5.5); expect(s.grounded).toBe(true); expect(s.y).toBeCloseTo(-0.9 * SOOT.sink, 1); });
  it('bears him only from above', () => { const s = bank(1); s.x = 4; s.y = -3; s.vy = 17; s.grounded = false; run(s, 0.35); expect(s.y).toBeGreaterThan(0); });
});
describe('the black sun', () => {
  const sky = () => play({ scowl: { x0: 2, x1: 40, y: 9 } });
  it('wakes, dives through where he stood, and is left behind', () => {
    const s = sky(); expect(types(run(s, 1))).toEqual([]); const said = types(run(s, 0.5, right)); expect(said).toContain('scowl-wake'); const q = s.noon!.scowl!; until(s, () => q.mode === 'dive'); const x = s.x, side = q.side; expect(q.to[0]).toBeCloseTo(x, 1); let low = 9;
    s.x = x + 12; until(s, () => { low = Math.min(low, q.y); return q.mode === 'hang'; }); expect(low).toBeCloseTo(0.55, 1); expect(Math.sign(q.x - x)).toBe(-side); expect(s.hp).toBe(3); s.x = 41; expect(types(run(s, 0.1))).toEqual(['scowl-end']); expect(q.mode).toBe('gone'); run(s, 3); expect(q.mode).toBe('gone');
  });
  it('hurts whoever stays, but not a dash', () => {
    const s = sky(); s.x = 10; expect(types(run(s, 6))).toContain('hurt'); const t = sky(); t.x = 10; step(t, still); Object.assign(t.noon!.scowl!, { x: 10, y: 0.5 }); t.dashT = 0.1; step(t, still); expect(t.hp).toBe(3);
  });
  it('sleeps again when he is set down at a post', () => { const s = sky(); s.x = 10; run(s, 3); s.y = -40; step(s, still); expect(s.noon!.scowl!.mode).toBe('sleep'); });
});
describe('all of them', () => {
  const all = () => play({ solids: [ground(-30, 4), soot(4, 9), ground(9, 60)], scowl: { x0: 1, x1: 40, y: 9 }, spawns: [glare(14, 6, -1, 0.3), hotfoot(12, 0), rocket(20, 1, -1), leaper(7, -4, 7)] });
  it('do the same again from a copy', () => { const s = all(); run(s, 2.7, right); s.safe = 0; const c = clone(s); run(s, 2.5, left); run(c, 2.5, left); expect({ ...c, events: [] }).toEqual({ ...s, events: [] }); expect(duskKey(c)).toBe(duskKey(s)); });
  it('are back in their places when he is', () => { const s = all(); run(s, 4.2); s.y = -40; step(s, still); step(s, still); const e = s.enemies; expect(e[2].shot).toBeUndefined(); expect(e[1].x).toBeCloseTo(12, 0); expect(e[0].clock).toBeCloseTo(0.3 * GLARE.every, 1); expect(SCOWL.r).toBeGreaterThan(0); });
});
