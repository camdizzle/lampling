import { describe, expect, it } from 'vitest';
import { levels, useHouse, useLevel, type LevelData, type Solid } from '../src/level';
import { tumbling } from '../src/levels/tumbling';
import { DT, clone, create, step, type Input, type State } from '../src/sim';
import { ROLL_ON, SLIDE, slopeTop } from '../src/sim-roll';

const none: Input = { x: 0, jump: false, dash: false };
const flat = { kind: 'ground', x: -40, y: -3, w: 440, h: 3 } as Solid;
/** Level ground with whatever a test wants on it. */
function plain(more: Partial<LevelData> = {}, solids: Partial<Solid>[] = [], gentle = false): State {
  useLevel(0); useHouse({ ...levels[0], solids: [flat, ...solids], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], drums: [], signs: [], boss: undefined, dashFromStart: true, goal: { x: 390, y: 0 }, start: { x: 0, y: 0 }, floor: -8, ...more } as unknown as LevelData); return create(gentle);
}
const run = (s: State, inp: Partial<Input>, seconds: number, each?: (s: State) => void) => { const seen: string[] = []; for (let i = 0; i < Math.round(seconds / DT); i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => e.type)); each?.(s); } return seen; };
const snuffer = (x: number, y = 0) => ({ kind: 'snuffer', x, y, range: 0.2 }) as LevelData['spawns'][number];
const hill: Partial<Solid>[] = [{ kind: 'slope', x: 10, y: 0, w: 10, h: 5, up: 1 }, { kind: 'ground', x: 20, y: -3, w: 10, h: 8 }, { kind: 'slope', x: 30, y: 0, w: 10, h: 5, up: -1 }];

describe('slopes', () => {
  it('he walks up, over and down without leaving the ground or stopping', () => {
    const s = plain({}, hill); let off = 0, top = 0, jolt = 0, y = s.y; run(s, { x: 1 }, 6.5, s => { if (!s.grounded) off++; top = Math.max(top, s.y); jolt = Math.max(jolt, Math.abs(s.y - y)); y = s.y; }); expect(off).toBe(0); expect(top).toBe(5); expect(jolt).toBeLessThan(0.07); expect(s.x).toBeGreaterThan(41);
    run(s, { x: -1 }, 6.5, s => { if (!s.grounded) off++; jolt = Math.max(jolt, Math.abs(s.y - y)); y = s.y; }); expect(off).toBe(0); expect(jolt).toBeLessThan(0.07); expect(s.x).toBeLessThan(9);
  });
  it('is slower up than down, and he stands still on it', () => {
    const s = plain({}, hill); s.x = 12; s.y = 1; run(s, { x: 1 }, 0.5); const up = s.vx; expect(up).toBeLessThan(7); run(s, {}, 1); const x = s.x; run(s, {}, 1); expect(s.x).toBe(x); expect(s.y).toBeCloseTo(slopeTop(hill[0] as Solid, x), 6); run(s, { x: -1 }, 0.4); expect(-s.vx).toBeGreaterThan(up);
  });
  it('he can jump off it, dash up it, and land on it', () => {
    const s = plain({}, hill); s.x = 12; s.y = 1; run(s, {}, 0.1); let high = 0; run(s, { x: 1, jump: true }, 0.4, s => { high = Math.max(high, s.y); }); expect(high).toBeGreaterThan(3.5); run(s, { x: 1 }, 0.7); expect(s.grounded).toBe(true);
    const d = plain({}, hill); d.x = 9; run(d, {}, 0.1); run(d, { x: 1, dash: true }, 0.2); expect(d.x).toBeGreaterThan(12); expect(d.y).toBeGreaterThan(0.9); expect(d.y).toBeGreaterThanOrEqual(slopeTop(hill[0] as Solid, d.x) - 1e-6);
  });
  it('small on it he slides, faster than he runs, and puts out whoever is in the way', () => {
    const s = plain({ spawns: [snuffer(35, 2.5), snuffer(43), snuffer(46)] }, hill); s.x = 31; s.y = 4.5; run(s, {}, 0.05); let v = 0; const seen = run(s, { duck: true }, 2.5, s => { v = Math.max(v, s.vx); }); expect(seen).toContain('slide'); expect(seen).not.toContain('hurt'); expect(v).toBeGreaterThan(9); expect(v).toBeLessThanOrEqual(SLIDE.most); expect(s.enemies.every(e => !e.alive)).toBe(true); run(s, { duck: true }, 4); expect(s.slide).toBe(false); expect(s.vx).toBe(0);
  });
  it('on the flat, making himself small does what it always did', () => { const s = plain({}, hill); expect(run(s, { duck: true, x: 1 }, 1)).not.toContain('slide'); expect(s.x).toBe(0); });
  it('a walker keeps to the face of it', () => { const s = plain({ spawns: [{ ...snuffer(35, 2.5), range: 3 }] }, hill); s.x = 25; s.y = 5; run(s, {}, 6, s => { const e = s.enemies[0]; expect(e.y).toBeCloseTo(slopeTop(hill[2] as Solid, e.x), 1); }); });
});
describe('tumblelamps', () => {
  const at = (x: number, more: Partial<LevelData> = {}, solids: Partial<Solid>[] = [], gentle = false) => plain({ tumbles: [{ x, y: 0 }], ...more }, solids, gentle);
  it('walked into, it rolls ahead of him and comes to rest', () => { const s = at(3); const seen = run(s, { x: 1 }, 2); expect(seen).not.toContain('hurt'); expect(s.tumbles![0].x).toBeGreaterThan(s.x); expect(s.vx).toBeCloseTo(ROLL_ON.push, 1); run(s, {}, 2); expect(s.tumbles![0].vx).toBe(0); expect(s.tumbles![0].lit).toBe(0); });
  it('against a wall it stops, and so does he', () => { const s = at(3, {}, [{ kind: 'ground', x: 6, y: 0, w: 2, h: 5 }]); run(s, { x: 1 }, 3); expect(s.tumbles![0].x).toBeLessThan(5.56); expect(s.x).toBeLessThan(s.tumbles![0].x - 0.7); });
  const dash = (s: State) => [...run(s, { x: 1 }, 0.15), ...run(s, { x: 1, dash: true }, 0.12)];
  it('dashed into, it takes his light, puts out a whole row, burns brambles and wakes a flower', () => {
    const s = at(2.5, { spawns: [snuffer(8), snuffer(11), snuffer(14)], blooms: [{ x: 26, y: 0 }] }, [{ kind: 'bramble', x: 18, y: 0, w: 1, h: 4 }]); expect(dash(s)).toContain('tumble-lit'); let n = 0; run(s, {}, 2.5, s => { for (const e of s.events) if (e.type === 'stomp') n = Math.max(n, e.n!); });
    expect(n).toBe(3); expect(s.enemies.some(e => e.alive)).toBe(false); expect(s.brambles[1]).toBe(true); expect(s.blooms[0]).toBe(true); expect(s.x).toBeLessThan(4);
  });
  it('asleep it does none of that', () => { const s = at(3, { blooms: [{ x: 9, y: 0 }] }); s.tumbles![0].vx = 14; run(s, {}, 2); expect(s.tumbles![0].x).toBeGreaterThan(9); expect(s.blooms[0]).toBe(false); });
  it('turns round at a wall and bowls him over, without taking a flame; not in gentle mode', () => {
    for (const gentle of [false, true]) { const s = at(2.5, {}, [{ kind: 'ground', x: 10, y: 0, w: 2, h: 5 }], gentle), seen = [...dash(s), ...run(s, {}, 2.5)]; expect(seen).toContain('tumble-bump'); expect(seen.includes('tumble-bowl')).toBe(!gentle); expect(s.hp).toBe(3); expect(seen).not.toContain('hurt'); }
  });
  it('its light lasts a while, then it sleeps again', () => { const s = at(2.5); dash(s); const seen = run(s, {}, ROLL_ON.burn); expect(seen).toContain('tumble-out'); run(s, {}, 3); expect(s.tumbles![0].vx).toBe(0); });
  it('landed on, it throws him higher than he jumps, and one that is alight comes to rest', () => {
    const high = (ball: boolean) => { const s = at(ball ? 0 : 50); s.y = 3; s.grounded = false; if (ball) Object.assign(s.tumbles![0], { lit: 2 }); let h = 0, hop = false; run(s, { jump: true }, 0.1); run(s, { jump: true }, 1.6, s => { hop ||= s.events.some(e => e.type === 'tumble-hop'); if (hop || !ball) h = Math.max(h, s.vy > 0 ? s.y : 0); }); if (ball) { expect(hop).toBe(true); expect(s.tumbles![0].lit).toBe(0); } return h; }; expect(high(true)).toBeGreaterThan(4.6);
    const j = at(50); let h = 0; run(j, { jump: true }, 0.8, s => { h = Math.max(h, s.y); }); expect(h).toBeLessThan(4.4);
  });
  it('rolls down a slope by itself, and up one when it is alight', () => {
    const s = plain({ tumbles: [{ x: 32, y: 4 }] }, hill); s.x = 25; s.y = 5; let v = 0; run(s, {}, 3, s => { v = Math.max(v, s.tumbles![0].vx); }); expect(v).toBeGreaterThan(8); expect(s.tumbles![0].y).toBe(0); expect(s.tumbles![0].x).toBeGreaterThan(41);
    const u = plain({ tumbles: [{ x: 2.5, y: 0 }] }, hill); dash(u); let x = 0; run(u, {}, 4, s => { x = Math.max(x, s.tumbles![0].x); }); expect(x).toBeGreaterThan(41);
  });
  it('comes back when it is lost, and when he is set down again', () => {
    const s = at(3, { solids: [{ ...flat, w: 50 }] } as Partial<LevelData>); s.tumbles![0].x = 11; s.tumbles![0].vy = -3; s.tumbles![0].on = false; s.tumbles![0].y = -20; expect(run(s, {}, 2)).toContain('tumble-back'); expect(s.tumbles![0]).toMatchObject({ x: 3, y: 0, lost: false });
    s.tumbles![0].x = 9; s.y = -20; run(s, {}, 0.1); expect(s.tumbles![0].x).toBe(3);
  });
  it('a spark lights it', () => { const s = at(6); useHouse({ ...tumbling, solids: [flat], spawns: [], blooms: [], motes: [], tumbles: [{ x: 6, y: 0 }] }); const k = create(false, { shade: 'spark', wicks: 4, purse: 0 }); expect(run(k, { act: true }, 1.2)).toContain('tumble-lit'); void s; });
  it('a clone does not share it', () => { const s = at(3), c = clone(s); run(c, { x: 1 }, 1); expect(s.tumbles![0].x).toBe(3); expect(c.tumbles![0].x).toBeGreaterThan(3); });
});
describe('the Tumbling Meadow', () => {
  it('slopes lie on ground, and their high ends meet something as high', () => {
    for (const o of tumbling.solids.filter(o => o.kind === 'slope')) { const end = o.up! > 0 ? o.x + o.w : o.x, high = o.y + o.h; expect(tumbling.solids.some(q => q !== o && Math.abs(q.y + q.h - high) < 0.01 && (Math.abs(q.x - end) < 0.01 || Math.abs(q.x + q.w - end) < 0.01)), JSON.stringify(o)).toBe(true); expect(tumbling.solids.some(q => q.kind === 'ground' && q.x <= o.x && q.x + q.w >= o.x + o.w && Math.abs(q.y + q.h - o.y) < 0.01), JSON.stringify(o)).toBe(true); }
  });
  it('can be played to its bell, unhurt, the way its signs say', () => {
    useHouse(tumbling); const s = create(), log: string[] = []; const go = (inp: Partial<Input>, until: (s: State) => boolean, most = 8) => { let i = 0; for (; i < most / DT && !until(s); i++) { step(s, { ...none, ...inp }); log.push(...s.events.map(e => e.type)); } expect(until(s), `stuck at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBe(true); }, wait = (t: number) => { const end = s.t + t; go({}, s => s.t >= end, t + 1); };
    go({ x: 1 }, s => s.x > 11); go({ x: 1, dash: true }, s => s.tumbles![0].lit > 0); wait(1.6); expect(s.enemies.slice(0, 3).some(e => e.alive)).toBe(false); expect(s.brambles.some(Boolean)).toBe(true);
    // The second lamp goes to the stone, and he up from its back.
    s.tumbles![0].lit = 0; s.tumbles![0].vx = 0; go({ x: 1 }, s => s.tumbles![1].x > 46.3); go({ x: -1 }, s => s.x < 44); wait(0.2); go({ x: 1, jump: true }, s => log.includes('tumble-hop')); go({ x: 1, jump: true }, s => s.grounded && s.x > 47); expect(s.y).toBe(4.6);
    go({ x: 1 }, s => s.x > 62.3); go({ duck: true }, s => !s.enemies[4].alive && !s.enemies[3].alive); go({ x: 1 }, s => s.x > 79);
    expect(s.noon!.y.some(y => y < -1)).toBe(false); go({ x: 1, dash: true }, s => s.tumbles![2].lit > 0); wait(2.4); expect(s.blooms[2]).toBe(true); wait(ROLL_ON.burn);
    const over = () => { if (Math.abs(s.tumbles![2].x - s.x) < 3 && s.tumbles![2].x > s.x) go({ x: 1 }, s => s.tumbles![2].x > 84.6 || s.x > 83.4); }; over(); go({ x: 1 }, s => s.x > 82.5); go({ x: 1, jump: true }, s => s.grounded && s.y > 3); go({ x: 1 }, s => s.x > 105); wait(0.1); go({ x: 1, jump: true }, s => s.grounded && s.y > 2.5); wait(0.1); go({ x: 1 }, s => s.x > 109); wait(0.1); go({ x: 1, jump: true }, s => s.grounded && s.y > 5);
    go({ x: 1 }, s => s.x > 114.5); go({ x: 1, dash: true }, s => s.tumbles![3].lit > 0); wait(2.6); expect(s.enemies.slice(5).some(e => e.alive)).toBe(false); go({ x: 1 }, s => s.won, 14); expect(s.hp).toBe(3); expect(log).not.toContain('hurt'); expect(log).not.toContain('fall');
  });
});
