import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, useLevel, type Solid } from '../src/level';
import { LETTERS_AT as A } from '../src/levels/letters';
import { create, isGone, noonAt, step, type State } from '../src/sim';
import { LETTERS, holdOf, letterThere } from '../src/sim-letter';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { ground, put, right, room, run, still } from './night-lab';
import { play, way, type Person } from './letters-player';

vi.setConfig({ testTimeout: 240000 }); // whole levels are played here, and the machine may be busy
checkNight('letters'); checkLevel('letters');

const paper = (x: number, y: number, more: Partial<Solid> = {}): Solid => ({ kind: 'letter', x, y: y - 0.3, w: 2.6, h: 0.3, ...more });
const lift = (s: State, i = 0) => noonAt(s, i)[1];

describe('the rule of the letters', () => {
  it('it hangs still until he lands on it, is posted a moment later, climbs with him, lets him go and is there again', () => {
    const s = room({ solids: [paper(0, 4), ground(-20, 20, 0)], start: { x: 1.3, y: 4 } }); put(s, -8, 0); run(s, 3); expect(lift(s)).toBe(0);
    put(s, 1.3, 4.1); const said: [string, number][] = []; let top = 0, gone = -1, back = -1; for (let n = 0; n < 120 * 9; n++) { step(s, still); for (const e of s.events) if (e.type === 'posted' || e.type === 'letter-gone') said.push([e.type, n / 120]); top = Math.max(top, s.y); if (gone < 0 && isGone(s, 0)) gone = n / 120; if (gone > 0 && back < 0 && !isGone(s, 0)) back = n / 120; }
    expect(said.map(e => e[0])).toEqual(['posted', 'letter-gone']); expect(Math.abs(said[0][1] - LETTERS.wait)).toBeLessThan(0.1); expect(Math.abs(said[1][1] - LETTERS.hold)).toBeLessThan(0.1); expect(top).toBeGreaterThan(7); expect(top).toBeLessThan(8.4); expect(back - gone).toBeCloseTo(LETTERS.back, 0); expect(lift(s)).toBe(0); expect(s.hp).toBe(3);
  });
  it('it does not wait for him: whoever jumps off sees it go on without him', () => {
    const s = room({ solids: [paper(0, 4), ground(-20, 20, 0)], start: { x: 1.3, y: 4.1 } }); run(s, 0.5); const y = lift(s); put(s, -8, 0); run(s, 0.6); expect(lift(s)).toBeGreaterThan(y + 1.4); run(s, 1); expect(isGone(s, 0)).toBe(true);
  });
  it('a stream comes round and round; one of it posted climbs on from where it is and never sinks, and is there again on its next turn', () => {
    const all = [0, 1, 2].map(k => paper(-1.3, -6, { mx: 0, my: 24, phase: k / 3 })), s = room({ solids: [...all, ground(-20, -4, 0)], start: { x: -10, y: 0 } }), at = () => [0, 1, 2].map(i => -6 + lift(s, i));
    const before = at(); run(s, 2); at().forEach((y, i) => { const d = y - before[i]; expect(d > 0 ? d : d + 24).toBeCloseTo(2 * LETTERS.stream, 1); });
    let i = -1; for (let n = 0; n < 120 * 20 && i < 0; n++) { step(s, still); i = at().findIndex((y, k) => y > 2 && y < 6 && letterThere(s, k) === 1); } put(s, 0, at()[i] + 0.02); let last = s.y; for (let n = 0; n < 120; n++) { step(s, still); expect(s.y).toBeGreaterThan(last - 0.02); last = s.y; } expect(s.ride).toBe(i); put(s, -10, 0); run(s, 1.2); expect(isGone(s, i)).toBe(true); run(s, 15); expect(isGone(s, i) && letterThere(s, i) === 0 && at()[i] > 0 && at()[i] < 15).toBe(false);
  });
  it('they hold longer in gentle mode, and for whoever has fallen three times from one post', () => {
    const solids = [paper(0, 4), ground(-20, 20, -30)], s = room({ solids, start: { x: 1.3, y: 4 } }); expect(holdOf(s, 0)).toBe(LETTERS.hold); expect(holdOf(room({ solids, start: { x: 1.3, y: 4 } }, true), 0)).toBeCloseTo(2.4); s.noon!.letter!.falls = 3; expect(holdOf(s, 0)).toBeCloseTo(2.4);
  });
  it('after he is set down again every letter lies in its place', () => {
    const s = room({ solids: [paper(6, 0), ground(-20, 4, 0)], start: { x: 0, y: 0 } }); put(s, 7.3, 0.1); run(s, 1); expect(lift(s)).toBeGreaterThan(1); put(s, 12, -90); run(s, 3); expect([s.hp, lift(s), isGone(s, 0)]).toEqual([2, 0, false]); expect(s.noon!.letter!.falls).toBe(1);
  });
});

const index = levels.findIndex(l => l.id === 'letters'), L = levels[index], stills = L.solids.flatMap((o, i) => (o.kind === 'letter' && o.my === undefined ? [i] : []));
describe('Dear Night', () => {
  beforeEach(() => useLevel(index));
  it('has what the plan asks for', () => {
    expect(L.posts).toHaveLength(4); expect(L.blooms.length).toBeGreaterThanOrEqual(6); expect(L.blooms.length).toBeLessThanOrEqual(10); expect(L.spawns).toHaveLength(7); expect(L.motes.length).toBeGreaterThan(30); expect(L.waters).toHaveLength(2); for (const s of L.signs) expect(s.text.length).toBeLessThanOrEqual(70);
    const n = (k: string) => L.spawns.filter(w => w.kind === k).length; expect([n('brolly'), n('spoon'), n('swing')]).toEqual([5, 1, 1]);
  });
  it('nobody hangs over a landing or in his way right after a post', () => { for (const p of [L.start, ...L.posts]) for (const w of L.spawns) expect(Math.abs(w.x - p.x) > 5 || Math.abs(w.y - p.y) > 3, `${JSON.stringify(w)} at ${JSON.stringify(p)}`).toBe(true); });
  it('the first letter is one more step: whoever only walks is lifted by it, sees what letters do, and falls no deeper than the pool', () => { const s = create(); let top = 0, posted = 0; for (let n = 0; n < 120 * 6; n++) { step(s, right); top = Math.max(top, s.y); posted += s.events.filter(e => e.type === 'posted').length; } expect(posted).toBeGreaterThan(0); expect(top).toBeGreaterThan(1); expect([s.hp, s.falls]).toEqual([3, 0]); });
  const crowd = (p: Partial<Person>, n = 6) => Array.from({ length: n }, (_, k) => play({ late: 0.25, seed: k + 3, first: k * 0.4, dash: k % 2 === 1, wait: 1, ...p }, 200));
  for (const late of [0.25, 0.35, 0.45]) it(`six people who react ${late} s late all get through`, () => { for (const [k, r] of crowd({ late }).entries()) { expect(r.won, `${k} at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); expect(r.t).toBeLessThan(110); } });
  it('so do those who never dash, those who ride every letter to its end, and those who want every flame', () => {
    for (const p of [{ dash: false }, { dash: false, stay: 0.8, wait: 2.5 }, { dash: false, stay: 1.2 }, /* timid: rides every letter, rests ten seconds at every stop */ { dash: false, late: 0.45, stay: 0.8, wait: 10 }, /* does nothing about whatever flies about */ { blind: true }, { greedy: true }, { gentle: true, late: 0.45 }] as Partial<Person>[]) for (const [k, r] of crowd({ late: 0.35, ...p }).entries()) { expect(r.won, `${JSON.stringify(p)} ${k} at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); expect(r.t).toBeLessThan(150); if (p.greedy) expect(r.s.relics[0]).toBe(true); }
  });
  it('from every post with one light left, in both modes', () => { for (const gentle of [false, true]) for (let post = 0; post < 4; post++) for (let k = 0; k < 4; k++) { const r = play({ late: 0.35, seed: k, first: k * 0.9, post, gentle, low: true }, 200); expect(r.won, `post ${post}, ${k}, gentle ${gentle}: at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); } });
  it('twenty of twenty get to the next letter from each, waiting 0.8 s on it', () => {
    const goals = way(), fails: string[] = []; for (const [k, q] of goals.entries()) { if (!q.on) continue; for (let n = 0; n < 20; n++) {
      const s = create(), i = q.on.find(j => letterThere(s, j) === 1 && Math.abs(L.solids[j].y + noonAt(s, j)[1] - 8) < 3) ?? q.on[0], o = L.solids[i], [x, y] = noonAt(s, i); Object.assign(s, { x: o.x + x + 0.5 + (n / 19) * (o.w - 1), y: o.y + y + o.h + 0.01, post: Math.max(-1, L.posts.filter(p => p.x < o.x).length - 1) }); s.enemies.forEach(e => { e.alive = false; });
      const from = k, r = play({ late: 0.3, seed: n, stay: 0.8 }, 12, s, from), to = goals[from + 1], ok = r.falls === 0 && r.wet === 0 && r.at > from + 1; if (!ok) fails.push(`letter ${i} try ${n}: at ${r.at} for ${from}, x ${r.s.x.toFixed(1)} ${to.x ?? to.on}`); } } expect(fails).toEqual([]);
  });
  it('the pool can never keep anybody: from every place in it he gets out again, whatever has been posted', () => {
    const fails: string[] = []; for (let k = 0; k < 14; k++) for (const used of [false, true]) { const s = create(), n = s.noon!.letter!; put(s, A.pool.x + 0.6 + (k / 13) * (A.pool.w - 1.2), k % 2 ? -1.1 : -2.9); if (used) A.row.forEach((i, j) => { n.t[i] = 0.3 + j * 0.2; }); const r = play({ late: 0.35, seed: k }, 60, s); if (r.s.x < A.pool.x + A.pool.w + 1 && !r.won) fails.push(`${k} ${used}: x ${r.s.x.toFixed(1)} y ${r.s.y.toFixed(1)}`); } expect(fails).toEqual([]);
    // And without a single letter he can still climb back on to the pier.
    for (const x of [13, 25, 38]) { const s = create(); put(s, x, -1.4); let hop = 0, out = false; for (let n = 0; n < 120 * 30 && !out; n++) { step(s, { x: -1, jump: ++hop % 60 < 30, dash: false }); s.noon!.letter!.t.fill(3); out = s.grounded && s.y > 0.9 && s.x < 12.3; } expect(out, `from ${x}`).toBe(true); }
  });
  it('whoever only hops along the surface does not get up to the first post by it', () => { const s = create(); put(s, 20, -1.3); let hop = 0; for (let n = 0; n < 120 * 40; n++) { step(s, { ...right, jump: ++hop % 30 < 16 }); s.noon!.letter!.t.fill(3); } expect(s.x).toBeLessThan(38.6); });
  it('every letter that hangs still can be missed only into something that brings him back', () => { for (const i of stills) { const o = L.solids[i], over = o.x > A.pool.x && o.x < A.pool.x + A.pool.w; if (over) continue; const p = Object.assign(create(), { x: o.x + 1, y: o.y - 3, post: L.posts.filter(q => q.x < o.x).length - 1 }); p.vy = -5; const e = run(p, 8, still, s => s.events.some(q => q.type === 'respawn')); expect(e.some(q => q.type === 'respawn') || p.grounded, `letter ${i}`).toBe(true); } });
});
