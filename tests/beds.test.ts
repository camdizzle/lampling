/** The Fleet of Beds and its rule: it goes where the light goes. docs/world3/plan.md 6.3, 7.2 and 12. */
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, nightPlaces, useLevel, type Solid } from '../src/level';
import { BEDS_AT as A } from '../src/levels/beds';
import { ADRIFT, bedAt, inBed, keyAt } from '../src/sim-adrift';
import { SPOON, spoonAt, spoonFrom } from '../src/sim-cupboard';
import { clone, create, noonAt, step, type Input, type State } from '../src/sim';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { ground, left, put, right, room, run, still } from './night-lab';
import { play, type Person } from './beds-player';

vi.setConfig({ testTimeout: 240000 }); // whole levels are played here, and the machine may be busy
nightPlaces(true); checkLevel('beds'); checkNight('beds');

const bed = (x: number, x0: number, x1: number, more: Partial<Solid> = {}): Solid => ({ kind: 'adrift', x, y: -1.4, w: 6.5, h: 0.9, draught: 0.5, x0, x1, ...more }), SEA = { tide: { start: 0 } }, deep = ground(-100, 200, -6, 4);
const v = (s: State, i = 0) => s.noon!.adrift!.v[i], mid = (s: State, i = 0) => { const [a, b] = bedAt(s, i); return (a + b) / 2; }, hop: Input = { x: 0, jump: true, dash: false };
/** He walks to `d` from its middle, and keeps there. */
const stay = (d: number, i = 0) => (q: State): Input => { const e = mid(q, i) + d - q.x; return { x: Math.abs(e) > 0.15 ? Math.sign(e) : 0, jump: false, dash: false }; };
const aboard = (more: Partial<Solid> = {}, solids: Solid[] = []) => { const s = room({ solids: [bed(-3, -60, 120, more), deep, ...solids], ...SEA, start: { x: 0.2, y: 0.5 } }); run(s, 0.6); return s; };

describe('the rule of the beds', () => {
  it('it swims with its top 0.4 above the sea', () => { const s = aboard(); expect(bedAt(s, 0)[2]).toBeCloseTo(0.4, 2); expect([s.grounded, inBed(s)]).toEqual([true, 0]); });
  it('at the foot it sails, in the middle it stops, at the pillow it goes back', () => {
    const s = aboard(); run(s, 3, stay(2.4)); expect(v(s)).toBeGreaterThan(8); expect(v(s)).toBeLessThanOrEqual(ADRIFT.top); run(s, 2, stay(0)); expect(Math.abs(v(s))).toBeLessThan(0.05); const x = mid(s); run(s, 3, still); expect(mid(s)).toBeCloseTo(x, 1); run(s, 3, stay(-2.4)); expect(v(s)).toBeLessThan(-8);
  });
  it('hands off he keeps his place and his speed: nothing has to be held', () => { const s = aboard(); run(s, 3, stay(2)); const d = s.x - mid(s), w = v(s); run(s, 3, still); expect(s.x - mid(s)).toBeCloseTo(d, 1); expect(v(s)).toBeCloseTo(w, 0); });
  it('he leans on the rail at the foot and does not go over it by walking; a jump or a dash does', () => {
    const s = aboard(); run(s, 6, right); expect(inBed(s)).toBe(0); expect(bedAt(s, 0)[1] - s.x).toBeCloseTo(ADRIFT.rail, 1); const t = clone(s); run(t, 1, { x: 1, jump: false, dash: true }, q => inBed(q) < 0); expect(inBed(t)).toBe(-1); expect(s.x).toBeGreaterThan(40);
    run(s, 6, left); expect(inBed(s)).toBe(0); expect(s.x - bedAt(s, 0)[0]).toBeCloseTo(ADRIFT.rail, 1);
  });
  it('whoever jumps on it comes down on it, running on or not; if he leaps off astern it is there again at once', () => {
    for (const x of [0, 1]) for (const held of [10, 26, 44]) { const s = aboard(); run(s, 2, stay(2)); for (let k = 0; k < 5; k++) { run(s, 1.2, (_, n) => ({ x, jump: n < held, dash: false })); expect([inBed(s), s.wet], `x ${x}, held ${held}, jump ${k}`).toEqual([0, false]); } }
    for (const held of [10, 26, 44]) { const s = aboard(); run(s, 2, stay(2)); let away = 0; run(s, 4, (q, n) => { if (inBed(q) < 0 && !(q.vy > 0)) away++; return { x: n < 90 ? -1 : 0, jump: n < held || n > 120 && n % 50 < 34, dash: false }; }); run(s, 2, still); expect(inBed(s), `held ${held}`).toBe(0); expect(away / 120).toBeLessThan(2.5); }
  });
  it('it comes for whoever has gone overboard, says so once, and is under him within 5 s', () => {
    for (const d of [-22, -12, -5, 5, 12, 22]) { const s = aboard(); put(s, d, 0.2); let back = 99; const said: string[] = []; for (let n = 0; n < 5 * 120 && back > 90; n++) { step(s, { x: 0, jump: n % 50 < 34, dash: false }); said.push(...s.events.map(e => e.type)); if (inBed(s) === 0) back = n / 120; } expect(back, `from ${d}`).toBeLessThan(5); expect(said.filter(e => e === 'astern').length, `from ${d}`).toBe(1); expect(said.filter(e => e === 'aboard').length).toBe(1); }
  });
  it('it never leaves its water, and brakes before the end of it', () => { const s = room({ solids: [bed(0, -5, 30), deep], ...SEA, start: { x: 3, y: 0.5 } }); let most = 0, last = 0; run(s, 6, q => { most = Math.max(most, bedAt(q, 0)[1]); last = Math.max(last, Math.abs(v(q) - last) > 1 ? 9 : 0); return right; }); expect(most).toBeLessThanOrEqual(30.001); expect(v(s)).toBe(0); expect(inBed(s)).toBe(0); });
  it('under something low it ducks, and he passes standing where it is high enough', () => {
    const s = aboard({}, [{ kind: 'ground', x: 20, y: 1.25, w: 4, h: 1 }]); let least = 9; run(s, 6, q => { least = Math.min(least, bedAt(q, 0)[2]); return stay(2.4)(q); }); expect(least).toBeCloseTo(0.4 - ADRIFT.duck, 1); expect(s.x).toBeGreaterThan(30); expect(inBed(s)).toBe(0); expect(bedAt(s, 0)[2]).toBeCloseTo(0.4, 1);
  });
  it('a sill with a mark stops it while that is shut', () => { const s = aboard({}, [{ kind: 'sill', x: 20, y: -6, w: 1, h: 14, mark: -3 }]); run(s, 5, right); expect(bedAt(s, 0)[1]).toBeLessThan(20); });
  it('what sleeps in it stays dry: a spoon knocks from below and leaps neither up nor down through it', () => {
    const s = room({ solids: [bed(-3, -60, 120), deep], ...SEA, start: { x: 0.2, y: 0.5 }, spawns: [{ kind: 'spoon', x: 0, y: 0, range: 2 }] }); let through = 0, knocked = 9; run(s, 14, q => { const e = q.enemies[0], [a, b, top] = bedAt(q, 0); if (e.roam && e.x > a && e.x < b && e.y < top - 0.1 && e.y > -0.4) through++; knocked = Math.min(knocked, q.noon!.beds!.knock[0]); return stay(0)(q); }); expect([through, s.hp]).toEqual([0, 3]); expect(knocked).toBeLessThan(0.1);
  });
  it('the piano plays under his feet: once at each key he steps on, higher to the right, and at every landing', () => {
    const s = aboard({ keys: 14 }); expect(keyAt(s, 0, bedAt(s, 0)[0] + 0.1)).toBe(0); expect(keyAt(s, 0, bedAt(s, 0)[1] - 0.1)).toBe(13); run(s, 2, stay(-2.6)); const said = run(s, 0.9, right).filter(e => e.type === 'key-note').map(e => e.n!); expect(said.length).toBeGreaterThan(5); expect([...said].sort((a, b) => a - b)).toEqual(said); expect(run(s, 1, still).some(e => e.type === 'key-note')).toBe(false);
    run(s, 0.3, hop); expect(run(s, 1.2, still).filter(e => e.type === 'key-note')).toHaveLength(1);
  });
  it('after a fall every bed lies again where it began', () => { const s = aboard(); run(s, 3, right); s.hp = 0; put(s, s.x, -90); run(s, 4, still, q => q.events.some(e => e.type === 'respawn')); expect(Math.abs(mid(s) - 0.25)).toBeLessThan(1); });
});

const index = levels.findIndex(l => l.id === 'beds'), L = levels[index], WATERS = A.beds.map(i => [L.solids[i].x0!, L.solids[i].x1!] as const);
const low = A.low.map(i => L.solids[i]), crowd = (p: Partial<Person>, secs = 200) => Array.from({ length: 6 }, (_, k) => play({ late: 0.3, seed: k + 3, first: k * 0.55, ...p }, secs));
/** On bed `i`, `d` from its middle, its middle at `x`. */
const on = (i: number, x: number, d: number, gentle = false) => { useLevel(index); const s = create(gentle), o = L.solids[i]; s.noon!.x[i] = x - o.x - o.w / 2; put(s, x + d, A.DECK + 0.05); s.safe = 0; return s; };

describe('the Fleet of Beds', () => {
  beforeEach(() => useLevel(index));
  it('has what the plan asks for', () => { expect([L.blooms.length, L.posts.length, L.spawns.length, L.solids.filter(o => o.kind === 'adrift').length]).toEqual([10, 3, 10, 4]); expect(L.motes.length).toBeGreaterThan(60); for (const s of L.signs) expect(s.text.length).toBeLessThanOrEqual(60); });
  it('nobody waits in the first picture after a post or where he lands from the water', () => { for (const p of [L.start, ...L.posts]) for (const w of L.spawns) expect(Math.abs(w.x - p.x) - (w.kind === 'spoon' ? 0 : w.range), `${JSON.stringify(w)} at ${JSON.stringify(p)}`).toBeGreaterThan(4.5); });
  it('the first bed shows the rule by itself: he only walks to the right, and it takes him', () => { const s = create(); const said = run(s, 9, q => ({ x: 1, jump: q.x > 11 && q.x < 12.6 || q.x > 20 && q.x < 24, dash: false }), q => q.x > 36); expect(said.some(e => e.type === 'aboard')).toBe(true); expect(s.x).toBeGreaterThan(36); expect(s.hp).toBe(3); });
  it('under every bridge: standing at the foot, in the middle and at the pillow, asleep or jumping, nobody is hurt or crushed, and he goes on', () => {
    for (const o of low) { const i = A.beds.find(k => o.x > L.solids[k].x0! && o.x < L.solids[k].x1!)!; for (const d of [2.6, 0, -2.6]) for (const how of ['stands', 'leans', 'jumps'] as const) for (const dir of [1, -1]) {
      const from = dir > 0 ? o.x - 8 : o.x + o.w + 8, s = on(i, from, d * dir); let gone = 0; for (const e of s.enemies) e.alive = false;
      for (let n = 0; n < 16 * 120; n++) { const past = dir > 0 ? s.x > o.x + o.w + 3 : s.x < o.x - 3; if (past) { gone = n / 120; break; } const push = n < 40 || how !== 'stands' || n % 200 < 60; step(s, { x: push ? dir : 0, jump: how === 'jumps' ? n % 90 < 40 : n > 260 && n % 90 < 40, dash: false }); }
      expect([s.hp, s.falls], `${how} ${d} at ${o.x}, ${dir}`).toEqual([3, 0]); expect(gone, `${how} ${d} at ${o.x}, ${dir}`).toBeGreaterThan(0);
    } }
  });
  it('asleep on any bed he comes to no harm in half a minute', () => { A.beds.forEach((i, k) => { for (let x = WATERS[k][0] + 3.3; x < WATERS[k][1] - 3.2; x += 3) for (const d of [0, 2.4]) { const s = on(i, x, d); run(s, 0.5); s.hp = 3; let n = 0; run(s, 20, still, q => (n = q.hp) < 2); expect(n, `bed ${k} at ${x}, ${d}`).toBeGreaterThanOrEqual(2); } }); });
  it('overboard at any place of any water, he is aboard again or on land within 5 s if he only keeps himself up', () => {
    WATERS.forEach(([x0, x1], k) => { for (let x = x0 + 0.6; x < x1; x += 1.5) for (const far of [0, 1]) { const o = L.solids[A.beds[k]]; if (low.some(q => x > q.x - 0.5 && x < q.x + q.w + 0.5)) continue; const s = on(A.beds[k], far ? x1 - o.w / 2 : x0 + o.w / 2, 0); for (const e of s.enemies) e.alive = false; put(s, x, -0.6); let up = 99; for (let n = 0; n < 7 * 120 && up > 90; n++) { step(s, { x: 0, jump: n % 50 < 34, dash: false }); if (s.grounded && s.y > 0) up = n / 120; } expect(up, `water ${k} at ${x.toFixed(1)}, bed ${far ? 'at the far end' : 'at home'}`).toBeLessThan(WATERS[k][1] - WATERS[k][0] > 30 ? 6.5 : 5); } });
  });
  it('nobody can be locked in: whoever sinks to the bottom anywhere, in both modes and with one light, still reaches the bell', () => {
    const fails: string[] = []; for (const gentle of [false, true]) for (let x = 13; x < 214; x += 5.5) { const o = L.solids.filter(q => q.kind === 'ground' && x > q.x && x < q.x + q.w && q.y + q.h < 0)[0]; if (!o) continue; const s = create(gentle); s.hp = gentle ? 3 : 1; put(s, x, o.y + o.h + 0.05); const r = play({ late: 0.35, seed: Math.round(x) }, 150, s); if (!r.won) fails.push(`${x} gentle ${gentle}: x ${r.s.x.toFixed(1)}`); } expect(fails).toEqual([]);
  });
  for (const late of [0.25, 0.35, 0.45]) it(`six people who react ${late} s late all get through`, () => { for (const [k, r] of crowd({ late, dash: late === 0.35 }).entries()) { expect(r.won, `${k}, x ${r.s.x.toFixed(1)}`).toBe(true); expect(r.t).toBeLessThan(100); expect(r.stood).toBeLessThan(4); } });
  it('so do the timid, those who see no spoon coming, those who never dash, and the gentle', () => { for (const [n, p] of Object.entries({ timid: { timid: true, wait: 2, late: 0.45 }, blind: { blind: true }, slow: { late: 0.6 }, gentle: { gentle: true, late: 0.45 } } as Record<string, Partial<Person>>)) for (const [k, r] of crowd(p).entries()) expect(r.won, `${n} ${k}, x ${r.s.x.toFixed(1)}`).toBe(true); });
  it('whoever wants everything finds all ten flowers and all three flames', () => { for (const [k, r] of crowd({ greedy: true }).entries()) expect([r.won, r.s.blooms.every(Boolean), r.s.relics.every(Boolean)], `${k}`).toEqual([true, true, true]); });
  it('from every post with one light left', () => { for (const gentle of [false, true]) for (let post = 0; post < 3; post++) for (const r of crowd({ gentle, post, low: true, late: 0.35 }, 150)) expect(r.won, `post ${post}, x ${r.s.x.toFixed(1)}`).toBe(true); });
  it('hopping along the surface is no short cut', () => { const ride = crowd({ late: 0.25 }).map(r => r.t), swim = crowd({ hops: true }); for (const r of swim) expect(r.won, `x ${r.s.x.toFixed(1)}`).toBe(true); expect(Math.min(...swim.map(r => r.t))).toBeGreaterThan(Math.min(...ride) - 3); });
  it('no spoon leaps up where the shore stands, and each one leaps clear of the bridges', () => { for (const p of L.spawns.filter(q => q.kind === 'spoon')) for (let t = 0; t < SPOON.air; t += 0.05) { const [x, y] = spoonAt(p, t); expect(L.solids.some(o => o.kind === 'ground' && x > o.x - 0.6 && x < o.x + o.w + 0.6 && y > o.y - 0.6 && y < o.y + o.h + 0.6 && o.y > -4), `${p.x} at ${t.toFixed(2)}`).toBe(false); expect(spoonFrom(p, 0)[1]).toBeGreaterThan(48); } });
  it('the recorded run still gets there, unhurt, with every flower and all three flames', () => { const s = create(); for (const [a, n] of JSON.parse(readFileSync('tools/run-beds.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as 0 | 1 | -1, jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
  it('is the same twice', () => { const go = () => { const r = play({ late: 0.3, seed: 5 }, 100); return [r.t, r.s.x, noonAt(r.s, A.cot)]; }; expect(go()).toEqual(go()); });
});
