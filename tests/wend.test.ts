import { beforeAll, describe, expect, it, vi } from 'vitest';
import { addLevels, levels, useLevel } from '../src/level';
import { clone, create, step, type State } from '../src/sim';
import { WEND as W, doorOf, filled, knocks, matAt, placeOf, wendView, wide, type WendState } from '../src/sim-wend';
import { solve } from '../tools/bot';
import { meetWend } from '../tools/routes/wend';
import { win } from '../tools/routes/ways';
import { ROOM, WIDE, X, many, meet, type Window } from './wend-player';

// Many whole plays in one test: on a busy machine that takes longer than the usual five seconds.
vi.setConfig({ testTimeout: 30000 });

const still = { x: 0, jump: false, dash: false };
beforeAll(() => { addLevels([ROOM]); useLevel(levels.indexOf(ROOM)); });
const wend = (s: State) => s.noon!.wend as WendState, last = (w: WendState) => w.legs[w.legs.length - 1];
/** In his room, on the floor or up on a landing. */
const room = (x = 9.5, y = 0, gentle = false) => { const s = create(gentle); Object.assign(s, { x: X + x, y, grounded: true, post: 0 }); return s; };
/** Steps with him held where he is, out of everybody's way unless `loose`, and hands back what happened. */
const run = (s: State, n: number, keep = true) => { const got: { type: string; i?: number; n?: number; t: number }[] = [], { x, y } = s; for (let k = 0; k < n; k++) { if (keep) Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true, safe: 9, hp: 3 }); step(s, still); got.push(...s.events.map(e => ({ type: e.type, i: e.i, n: e.n, t: s.t }))); } return got; };
const until = (s: State, ok: () => boolean, most = 6000) => { const got: ReturnType<typeof run> = []; let n = 0; while (!ok()) { got.push(...run(s, 1)); if (++n > most) throw new Error('it never came to that'); } return got; };
const stand = (s: State, door: number) => Object.assign(s, { ...matAt(door), vx: 0, vy: 0, grounded: true });

describe('Mr. Wend', () => {
  it('comes when somebody is well inside his room, and not before', () => { const s = room(3); run(s, 400); expect(wend(s).mode).toBe('sleep'); s.x = X + W.wake + 0.2; expect(run(s, 2).map(e => e.type)).toContain('wend-light'); expect(wend(s).mode).toBe('go'); });
  it('comes out of the door whose mat was rung last, one second after its light goes on', () => {
    for (const door of [1, 2, 3]) { const s = room(); until(s, () => wend(s).d > 4); stand(s, door); run(s, 5); expect(wend(s).next).toBe(door); s.x = X + 9.5; const got = until(s, () => wend(s).legs.length > 1), light = got.find(e => e.type === 'wend-light')!, pass = got.filter(e => e.type === 'wend-pass').pop()!; expect(light.i).toBe(door); expect(pass.i).toBe(door); expect(pass.t - light.t).toBeGreaterThan(0.93); expect(pass.t - light.t).toBeLessThan(1.08); }
  });
  it('is not to be changed any more once the light is on', () => { const s = room(); until(s, () => wend(s).d > 4); stand(s, 0); run(s, 5); s.x = X + 9.5; until(s, () => wend(s).lit === 0); stand(s, 3); run(s, 20); s.x = X + 9.5; until(s, () => wend(s).legs.length > 1); const l = last(wend(s)); expect(doorOf(l.y, l.dir)).toBe(0); });
  it('does not hear the bell of the door his own back is going in at', () => { const s = room(); until(s, () => wend(s).d > 6); const l = last(wend(s)), into = doorOf(l.y, -l.dir); stand(s, into); run(s, 30); expect(wend(s).on).toBe(into); expect(wend(s).next).toBe(-1); });
  it('takes the other floor if nobody rings, and after four vain ways comes out behind himself unasked', () => {
    const s = room(); let floors: number[] = [], legs = 0; until(s, () => { const w = wend(s), l = last(w); if (l && w.miss + 1 > legs && w.mode === 'go') { legs = w.miss + 1; floors.push(l.y); } return w.mode === 'meet'; }, 9000); for (let i = 1; i < floors.length; i++) expect(floors[i]).toBe(1 - floors[i - 1]); expect(floors.length).toBe(W.lost);
  });
  it('comes out so close behind his own end that both are in one picture, on every phone, and stops', () => {
    for (let door = 0, s = room(); door < 1; door++) { until(s, () => wend(s).d > 3 && wend(s).mode === 'go'); const back = doorOf(last(wend(s)).y, last(wend(s)).dir); stand(s, back); run(s, 3); s.x = X + 9.5; const got = until(s, () => wend(s).mode === 'see'), w = wend(s); expect(got.find(e => e.type === 'wend-meets')).toMatchObject({ i: back, n: 1 }); const nose = placeOf(w, 0)!, tail = placeOf(w, w.long)!; expect(tail.y).toBe(nose.y); expect((tail.x - nose.x) * nose.dir).toBeGreaterThan(1.8); expect((tail.x - nose.x) * nose.dir).toBeLessThan(6); }
  });
  it('is short enough in every round and in the slow set for his end to be out before his nose, and long enough to still be there', () => { const L = 19; for (const set of [W.speed, W.slow]) set.forEach((v, r) => { const ahead = L + v * (set === W.slow ? W.longer : W.inside) - W.long[r]; expect(ahead).toBeGreaterThan(1.5); expect(ahead).toBeLessThan(7); }); });
  it('knocks with his head only, only while he hurries, and never with his back', () => {
    const s = room(); until(s, () => wend(s).d > 14); const w = wend(s), h = placeOf(w, 0)!; expect(knocks(w)).toBe(true);
    const put = (x: number, up = 0, vy = 0) => { const q = clone(s); Object.assign(q, { x, y: h.y + up, vx: 0, vy, grounded: !up, safe: 0, hp: 3 }); step(q, still); return q; }; expect(put(h.x + 0.4 * h.dir).hp).toBe(2); expect(put(h.x - 3 * h.dir).hp).toBe(3); expect(put(h.x - 8 * h.dir).hp).toBe(3);
    const cap = put(h.x, 1.2, -4); expect(cap.hp).toBe(3); expect(cap.vy).toBeGreaterThan(8); expect(cap.events.map(e => e.type)).toContain('spring');
    until(s, () => wend(s).mode === 'meet', 9000); const m = clone(s), n = placeOf(wend(m), 0)!; Object.assign(m, { x: n.x + 0.3, y: n.y, safe: 0 }); step(m, still); expect(m.hp).toBe(3);
  });
  it('lets a dash through under his chin', () => { const s = room(); until(s, () => wend(s).d > 8); const h = placeOf(wend(s), 0)!, q = clone(s); Object.assign(q, { x: h.x + 2 * h.dir, y: h.y, safe: 0, hp: 3, face: -h.dir, canDash: true, dashCool: 0, grounded: true, prevDash: false }); for (let n = 0; n < 24; n++) step(q, { x: -h.dir, jump: false, dash: n < 3 }); expect(q.hp).toBe(3); expect((q.x - placeOf(wend(q), 0)!.x) * h.dir).toBeLessThan(0); });
  it('only pushes after two knocks, and goes more slowly from the next round on', () => {
    const s = room(); let hurts = 0, pushed = 0; for (let n = 0; n < 12000 && pushed < 1; n++) { const w = wend(s), h = placeOf(w, 0); Object.assign(s, h && knocks(w) && w.d > 5 && w.d < 12 ? { x: h.x + 0.2 * h.dir, y: h.y, safe: 0, hp: 3, vy: 0 } : { x: X + 9.5, y: 0, hp: 3 }); step(s, still); if (s.events.some(e => e.type === 'hurt')) hurts++; if (s.events.some(e => e.type === 'spring')) pushed++; } expect(hurts).toBe(2); expect(pushed).toBe(1);
  });
  it('three meetings, then he looks along himself, goes home, lies round the bell, and only then it rings', () => {
    const s = room(), got: string[] = []; for (let n = 0; n < 20000 && wend(s).mode !== 'calm'; n++) { const w = wend(s); if (w.mode === 'go' && w.legs.length) stand(s, doorOf(last(w).y, last(w).dir)); else Object.assign(s, matAt(0), { x: ROOM.goal.x, y: ROOM.goal.y }); Object.assign(s, { safe: 9, hp: 3, grounded: true }); step(s, still); expect(s.won).toBe(false); got.push(...s.events.filter(e => e.type.startsWith('wend')).map(e => e.type + (e.n ?? ''))); }
    expect(got.filter(e => e.startsWith('wend-meets'))).toEqual(['wend-meets1', 'wend-meets2', 'wend-meets3']); expect(got.slice(-2)).toEqual(['wend-looks', 'wend-done']); expect(wend(s).d).toBe(W.rug); expect(filled(wend(s))).toEqual([false, false, false, false]); Object.assign(s, ROOM.goal, { vx: 0, vy: 0 }); let n = 0; while (!s.won && n++ < 400) step(s, still); expect(s.won).toBe(true); expect(n / 120).toBeGreaterThan(W.rest - 0.1);
  });
  it('nobody gets past him to the bell', () => { const s = room(9.5); for (let n = 0; n < 1200; n++) { s.hp = 3; step(s, { x: n % 200 < 100 ? 0.3 : -0.3, jump: false, dash: false }); } expect(s.won).toBe(false); });
  it('with the last heart gone the meetings that have been stay, and he takes it easy', () => { const s = room(); until(s, () => wend(s).mode === 'part', 9000); expect(wend(s).got).toBe(1); until(s, () => wend(s).mode === 'go'); let back = false; for (let n = 0; n < 9000 && !back; n++) { const h = placeOf(wend(s), 0); if (h) Object.assign(s, { x: h.x + 0.2 * h.dir, y: h.y, safe: 0, hp: 1 }); step(s, still); back = s.events.some(e => e.type === 'respawn'); } expect(back).toBe(true); expect(wend(s)).toMatchObject({ mode: 'sleep', got: 1, hurt: W.after }); });
  it('a copy goes on exactly like the first', () => { const s = room(); run(s, 900); const q = clone(s), keys = (n: number) => ({ x: n % 90 < 45 ? 1 : -1, jump: n % 60 < 20, dash: n % 70 === 0 }); for (let n = 0; n < 3000; n++) { step(s, keys(n)); step(q, keys(n)); } expect(q.noon!.wend).toEqual(s.noon!.wend); expect([q.x, q.y, q.hp]).toEqual([s.x, s.y, s.hp]); });
  it('takes the length of the room from the level', () => { expect(wide()).toBe(19); expect(filled({ ...wend(room()) })).toEqual([false, false, false, false]); });
});

describe('people who react only to what is in their picture, 30 meetings each', () => {
  for (const window of Object.keys(WIDE) as Window[]) it.each([0.25, 0.35, 0.45])(`${window}, %s s late`, late => { const r = many({ late, window }, 30); expect(r.won).toBe(30); expect(r.half).toBeLessThan(60); expect(r.hurts).toBeLessThanOrEqual(1); });
  it('somebody who rings anywhere, somebody who only jumps about, and somebody who only stands there all see it through', () => { for (const head of ['any', 'none', 'still'] as const) { const r = many({ late: 0.35, window: 'phone', head }, 12); expect(r.won, head).toBe(12); expect(r.half, head).toBeLessThan(120); } });
  it('clumsy thumbs, and gentle mode', () => { expect(many({ late: 0.45, window: 'phone', clumsy: 1 }, 12).won).toBe(12); const g = many({ late: 0.45, window: 'phone', head: 'none', gentle: true }, 12); expect(g.won).toBe(12); });
  it('plays the same twice', () => { const p = { late: 0.35, window: 'phone', seed: 5 } as const, a = meet(p), b = meet(p); expect(a.inputs).toEqual(b.inputs); expect(a.s.t).toBe(b.s.t); });
});

describe('for the others', () => {
  it('the search player gets through by tools/routes/wend.ts, unhurt, and its way replays', () => { let s = create(); const all: { x: number; jump: boolean; dash: boolean }[] = []; for (const w of [meetWend(1), meetWend(2), meetWend(3), win()]) { const r = solve(s, w); expect(r, w.name).not.toBeNull(); s = r!.state; all.push(...r!.inputs); } expect(s.won).toBe(true); expect(s.hp).toBe(3); const q = create(); for (const i of all) step(q, i); expect(q.won).toBe(true); expect(q.t).toBe(s.t); }, 240000);
  it('the picture looks towards the middle of his room, and at both ends of him when he meets himself; elsewhere as always', () => { const s = room(18); expect(wendView(s)).toBeLessThan(X + 13); s.x = X - 6; expect(wendView(s)).toBeNull(); s.x = X + 9.5; until(s, () => wend(s).mode === 'see', 9000); const n = placeOf(wend(s), 0)!, e = placeOf(wend(s), wend(s).long)!, v = wendView(s)!; for (const x of [n.x, e.x]) expect(Math.abs(x - v)).toBeLessThan(5.56); });
});
