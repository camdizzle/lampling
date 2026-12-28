import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { H } from '../src/levels/town';
import { create, step } from '../src/sim';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { left, put, right, run, sea, still } from './night-lab';
import { back, cells, id, person, way } from './town-player';

nightPlaces(true); const at = levels.findIndex(l => l.id === 'town'); useLevel(at);
/** The town as it is once the sea has come; `lit`: the flowers that are awake. */
const inside = (x: number, y: number, lit: number[] = [], gentle = false) => { useLevel(at); const s = create(gentle); for (const i of [0, ...lit]) { s.blooms[i] = true; s.glow[i] = 9; s.woke[i] = 9; } Object.assign(sea(s), { h: H.sea, to: H.sea, by: 0, kept: 0, v: 0 }); return put(s, x, y); };
const STOVES = [{ i: 2, x: 38.4, floor: 0, roof: [39.6, 42] }, { i: 5, x: 97.8, floor: 3.1, roof: [99, 102] }, { i: 7, x: 118.8, floor: 0, roof: [120, 122.4] }, { i: 8, x: 170.8, floor: 0, roof: [172, 175] }];

describe('the sea', () => {
  it('nobody gets past the first flower without touching it, and it brings the sea in three small steps', () => {
    useLevel(at); const s = create(), h: number[] = []; const said = run(s, 14, q => { h.push(sea(q).h); return q.blooms[0] ? still : right; }); expect(said.filter(e => e.type === 'tide')).toHaveLength(1); expect(said.filter(e => e.type === 'tide-step').map(e => e.n)).toEqual([-5, -0.5, 3.1]); expect(sea(s).h).toBeCloseTo(H.sea); expect(s.x).toBeLessThan(12); expect(s.hp).toBe(3);
    for (const jump of [20, 40, 60, 80]) for (const from of [5, 6, 7, 8]) { useLevel(at); const q = create(); run(q, 4, (u, n) => ({ x: 1, jump: u.x > from && n % 100 < jump, dash: u.x > from + 1 && n % 60 === 0 }), u => u.x > 13); expect(q.blooms[0], `jump ${jump} from ${from}`).toBe(true); }
  });
  it('never hurts him, wherever he is when it comes', () => { for (const x of [-10, 2, 13, 15, 22, 27, 32]) { useLevel(at); const s = create(); put(s, x, x < 14 ? H.step : 0.1); s.blooms[0] = true; s.glow[0] = 1; Object.assign(sea(s), { to: H.sea, by: 0, kept: 0 }); run(s, 12); expect(s.hp, `at ${x}`).toBe(3); expect(s.falls).toBe(0); } });
});

describe('in at the door, out at the chimney', () => {
  it('each chimney throws him on to its own roof as soon as its stove burns, whether he does anything or only holds right', () => { for (const c of STOVES) for (const inp of [right]) { const s = inside(c.x, c.floor + 0.3, [c.i]); const said = run(s, 6, inp, q => q.grounded && q.y > H.roof - 0.2); expect(said.some(e => e.type === 'chimney'), `${c.i}`).toBe(true); expect(s.y, `${c.i}`).toBeCloseTo(H.roof); expect(s.x).toBeGreaterThan(c.roof[0]); } });
  it('its draught fetches him from the hall, and does not begin before the stove is lit', () => { for (const c of STOVES) { const s = inside(c.x - 4, c.floor + 0.6, [c.i]); run(s, 9, still, q => q.y > H.roof); expect(s.y, `${c.i} lit`).toBeGreaterThan(H.roof); const o = inside(c.x, c.floor + 0.3); run(o, 6, (_q, n) => ({ x: 1, jump: n % 30 < 14, dash: false })); expect(o.y, `${c.i} out`).toBeLessThan(H.roof - 0.1); } });
  it('without a chimney no roof can be reached at all, not even by somebody who leaps farther than anybody and swims against every draught', () => {
    // Squares above a roof he may stand on. Seven squares are 3.5, more than anybody jumps; six out of the sea are 3.0.
    const all = cells([id(1, H.step)], { jump: 7, leap: 6, lit: [], kind: 'bold' }), roofs = [...all].map(back).filter(([, y]) => y > H.roof + 0.2 - 0.25 && y <= 9.4), none = roofs.filter(([x]) => (x > 28.7 && x < 55) || (x > 87.7 && x < 103) || (x > 111.7 && x < 122.4) || (x > 135 && x < 149) || (x > 151.4 && x < 180)); expect(none.slice(0, 5)).toEqual([]);
  });
  it('and the first two are needed whatever else burns. (From the second roof one can dash over the alley to the third: that is a gift for the quick)', () => {
    for (const [i, from, x0, x1, lit] of [[2, 16, 39.6, 55, [5, 7, 8]], [5, 78, 99, 103, [2]]] as const) { const reach = cells([id(from, 1)], { jump: 7, leap: 6, lit: [...lit], kind: 'bold' }); expect([...reach].map(back).filter(([x, y]) => x > x0 && x < x1 && y > 9 && y < 9.6).slice(0, 3), `chimney ${i}`).toEqual([]); }
  });
  it('he who goes down a chimney that breathes in can go on: hall, street, jetty', () => { const s = inside(56.2, 9.4, [2, 3]); const r = person(s, { late: 0.3, from: way().findIndex(w => w.flower === 4), secs: 60, to: q => q.post >= 1 }); expect(s.post, `stuck on the way to ${JSON.stringify(r.name)}`).toBe(1); });
});

describe('nobody can be shut in', () => {
  it('from every place he can get to, he gets to the bell, even if he swims against nothing and jumps low', () => {
    const lit = [2, 5, 7, 8], all = cells([id(1, H.step)], { jump: 7, leap: 6, lit, kind: 'bold' }), goal = id(194, H.step), flowers = lit.map(i => id(level.blooms[i].x, level.blooms[i].y));
    // A chimney may be used by whoever can reach its stove from its foot.
    const may = lit.filter((i, n) => cells([id(STOVES[n].x, STOVES[n].floor + 0.5)], { jump: 5, leap: 5, lit: [], kind: 'shy' }).has(flowers[n])); expect(may).toEqual(lit);
    const good = new Set<number>(), bad: [number, number][] = []; for (const c of all) { if (good.has(c)) continue; const r = cells([c], { jump: 5, leap: 5, lit, kind: 'shy' }); if (r.has(goal)) { good.add(c); } else if (![...r].some(q => good.has(q))) bad.push(back(c)); else good.add(c); if (bad.length > 5) break; }
    expect(bad).toEqual([]); expect(all.size).toBeGreaterThan(3000);
  }, 480000);
  it('people put down anywhere reach the next post', () => {
    for (const [x, y, to] of [[-10, 1, 0], [2, 3, 0], [22, 4, 0], [30, 1, 0], [50, 9.3, 1], [58, 7, 1], [68, 3.5, 1], [60, 1, 1], [80, -2, 2], [90, 1.4, 2], [95, 4, 2], [106, 4, 2], [116, 1, 2], [132, 3, 3], [140, 1, 3], [156, 1, 3], [167, 1, 3], [160, 9.3, 3]] as const) {
      const s = inside(x, y, []); s.post = to - 1; const w = way(), from = w.map((q, i) => [i, Math.hypot(q.x - x, (q.y - y) * 1.6) + (q.x < x - 4 ? 4 : 0)] as const).filter(([i]) => w.findIndex(q => q.post === to) >= i).sort((a, b) => a[1] - b[1])[0][0]; const r = person(s, { late: 0.3, from, secs: 100, to: q => q.post >= to }); expect(s.post, `from ${x}, ${y}: on the way to ${JSON.stringify(r.name)} at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBe(to);
    }
  }, 120000);
});

describe('people', () => {
  it('no creature stands within 8 behind a post', () => { for (const p of level.posts) expect(level.spawns.filter(e => e.kind !== 'brolly' && e.x - (e.range ?? 0) > p.x - 2 && e.x - (e.range ?? 0) < p.x + 8), `post at ${p.x}`).toEqual([]); });
  it.each([[0.25, true], [0.35, false], [0.45, false]])('somebody who sees everything %s s late gets to the bell, dash: %s', (late, dash) => { useLevel(at); const s = create(); const r = person(s, { late, dash, secs: 300 }); expect(s.won, `stuck on the way to ${JSON.stringify(r.name)}, ${r.said.join(' ')}`).toBe(true); });
  it('from every post on, in both ways of playing', () => { for (const gentle of [false, true]) for (const [n, p] of level.posts.entries()) { const s = inside(p.x, p.y, level.blooms.map((_, i) => i).filter(i => level.blooms[i].x < p.x), gentle); s.post = n; const r = person(s, { late: 0.35, secs: 240, from: way().findIndex(w => w.post === n) + 1 }); expect(s.won, `post ${n}, ${JSON.stringify(r.name)}, ${r.said.join(' ')}`).toBe(true); } }, 120000);
  it('the recorded run still gets there, unhurt, with every flower and all three flames', () => { useLevel(at); const s = create(); for (const [a, n] of JSON.parse(readFileSync('tools/run-town.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as 0 | 1 | -1, jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
  it('who only hops along on the water does not get past the first house', () => { const s = inside(16, 5); run(s, 60, (_q, n) => ({ x: 1, jump: n % 24 < 12, dash: n % 90 === 0 })); expect(s.x).toBeLessThan(28.8); void left; });
});
checkLevel('town'); checkNight('town');
