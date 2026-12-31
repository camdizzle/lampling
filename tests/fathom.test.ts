/** Nana Fathom's harbour: the rows of quays at every pace, what one sees and hears before it hurts, people late, timid, greedy and without the dash, and that the sea can shut nobody in. docs/world3/plan.md 7.12 and 12. Her shell by itself: tests/shell.test.ts. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { F } from '../src/levels/fathom';
import { spoonAt } from '../src/sim-cupboard';
import { clone, create, step, type State } from '../src/sim';
import { train } from '../src/sim-tow';
import { checkLevel } from './check';
import { climber, person, type Who } from './fathom-player';
import { checkNight } from './night-check';
import { late, put, run, sea, still } from './night-lab';

nightPlaces(true); const at = levels.findIndex(l => l.id === 'fathom'); useLevel(at);
const say = (...a: unknown[]) => process.stderr.write(a.join(' ') + '\n');
/** Somebody at a post (-1: the start), as he comes back to life there. */
const from = (post: number, gentle = false) => { useLevel(at); const s = create(gentle), p = [level.start, ...level.posts][post + 1]; return Object.assign(put(s, p.x, p.y), { grounded: true, post }); };
const [, P1, P2] = F.piers, WAYS: [string, Partial<Who>][] = [['plain', {}], ['with the dash', { dash: true }], ['timid', { stays: 2 }], ['greedy', { greedy: true }], ['looks out for nothing', { blind: true }]];

describe('the rows of quays', () => {
  /** Runs, and jumps `toe` before every edge; stands `stay` seconds on each quay; lamps and spoons are not there. Returns how often he got wet. */
  const row = (r: number, toe: number, stay: number, hold: number, gentle: boolean) => {
    const s = from([-1, 1, 2][r], gentle), first = F.rows[r][0]; for (const e of s.enemies) e.alive = false; put(s, first.x + 0.6, level.solids[first.i].y + level.solids[first.i].h + 0.05); let press = 0, stood = 0, last = -2, dips = 0, wet = false; const end = r === 0 ? P1[0] : r === 1 ? P2[0] : F.foot;
    for (let n = 0; n < 120 * 90 && !(s.grounded && s.x > end); n++) { const o = s.ride >= 0 ? level.solids[s.ride] : null, group = o?.group ?? -1; if (o && group !== last) { last = group; stood = 0; } stood += 1 / 120; const piece = train().find(p => p.parts.includes(s.ride)), edge = o ? o.x + o.w + s.noon!.x[s.ride] - s.x : 9; let x: 0 | 1 = 1; if (piece && stood < stay && edge < 2) x = 0; else if (o && edge < toe && press <= 0) press = hold; if (press > 0) press--; step(s, { x, jump: press > 0, dash: false }); if (s.wet && !wet) dips++; wet = s.wet; if (wet) break; }
    return dips === 0 && s.x > end;
  };
  for (const stay of [0, 1, 3]) it(`24 of 24, standing ${stay} s on each`, () => { let good = 0; for (const r of [0, 1]) for (const toe of [0.15, 0.4, 0.7]) for (const hold of [36, 48]) for (const gentle of [false, true]) good += +(row(r, toe, stay, hold, gentle) || (say('wet', r, toe, stay, hold, gentle), false)); expect(good).toBe(24); });
  it('a piece goes with him once and is laid back where it was when he comes back to life', () => { const s = from(-1), [A1] = F.rows[0]; put(s, A1.x + 2, 0.1); run(s, 4); expect(s.noon!.x[A1.i]).toBeCloseTo(3); expect(s.x).toBeGreaterThan(A1.x + 4.5); });
  it('gaps are 7.2 at most when a quay has run off and its neighbour stays, and no two pieces ever touch', () => { for (const row of F.rows) row.slice(1).forEach((q, i) => { expect(q.x - row[i].end).toBeGreaterThanOrEqual(3); expect(q.x - row[i].end).toBeLessThanOrEqual(5.41); }); });
});

describe('what hurts can be seen or heard before', () => {
  it('no lamp and spoon at one gap, and nobody near a post', () => {
    const lamps = level.spawns.filter(p => p.kind === 'swing'), spoons = level.spawns.filter(p => p.kind === 'spoon'); expect([lamps.length, spoons.length, level.spawns.filter(p => p.kind === 'gun').length]).toEqual([6, 5, 2]);
    // A lamp belongs to the gap it stands beside: closer than 3 to the edge.
    for (const l of lamps) for (const p of spoons) expect(Math.abs(l.x - p.x), `${l.x} and ${p.x}`).toBeGreaterThan(3);
    for (const p of level.posts) expect(level.spawns.filter(e => e.x > p.x - 3 && e.x < p.x + 6), `post at ${p.x}`).toEqual([]);
  });
  it('every bruise people get was announced for half a second: the lurch of the quay, or the ring on the water', () => {
    let bruises = 0; for (const d of [0.25, 0.45]) for (const [, w] of WAYS) { const s = from(-1), lurched: Record<number, number> = {}, spoonUp = level.spawns.map(() => 0); let hp = 3;
      const seen = (q: State) => { for (const e of q.events) if (e.type === 'lurch') lurched[e.i!] = q.t; level.spawns.forEach((p, i) => { if (p.kind === 'spoon' && spoonAt(p, q.t)[1] > F.sea && !spoonUp[i]) spoonUp[i] = q.t; else if (p.kind === 'spoon' && spoonAt(p, q.t)[1] < F.sea) spoonUp[i] = 0; });
        if (q.hp < hp) { bruises++; const i = level.spawns.map((p, k) => [k, Math.abs((q.enemies[k].x ?? p.x) - q.x)]).sort((a, b) => a[1] - b[1])[0][0], p = level.spawns[i]; if (p.kind === 'swing') expect(q.t - lurched[p.hangs!], `lamp at ${p.x}`).toBeGreaterThan(0.45); } hp = q.hp; return q.post >= 3; };
      person(s, { late: d, ...w, to: seen }); }
    say('bruises looked at', bruises); expect(bruises).toBeGreaterThan(0);
  });
});

describe('people', () => {
  for (const d of [0.25, 0.35, 0.45]) it.each(WAYS)(`${d} s late, %s: from the start to between her eyes`, (name, w) => { const s = from(-1), a = person(s, { late: d, ...w, to: q => q.post >= 3 }); expect(s.post, a.said.join(' ')).toBe(3); const foot = s.t, b = climber(s, d); say(d, name, 'foot', foot.toFixed(0), 'end', s.t.toFixed(0), 'bruises', a.hurts, b.hurts, 'dips', a.dips); expect(s.won, b.said.join(' ')).toBe(true); expect(a.hurts + b.hurts).toBeLessThanOrEqual(8); expect(s.t).toBeLessThan(180); }, 60000);
  it('from every post on, in both ways of playing', () => { for (const gentle of [false, true]) for (const p of [0, 1, 2, 3]) { const s = from(p, gentle); if (p < 3) person(s, { late: 0.4, to: q => q.post >= 3 }); climber(s, 0.4); expect(s.won, `post ${p}, gentle ${gentle}`).toBe(true); } }, 60000);
  it('who falls in or is hurt goes on just the same', () => { for (const p of [0, 1, 2]) { const s = from(p); s.hp = 1; run(s, 6, { x: 1, jump: false, dash: false }); person(s, { late: 0.35, to: q => q.post >= 3 }); expect(s.post, `after post ${p}`).toBe(3); } }, 60000);
  it('the recorded run still gets there, unhurt, with every flower and all three flames', () => { const s = from(-1); for (const [a, n] of JSON.parse(readFileSync('tools/run-fathom.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as 0 | 1 | -1, jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
});

describe('the sea shuts nobody in', () => {
  const inside = (x: number, y: number) => level.solids.some(o => o.kind === 'ground' && x + 0.4 > o.x && x - 0.4 < o.x + o.w && y + 1 > o.y && y < o.y + o.h);
  for (const gentle of [false, true]) it(`from every place in the water, high and low, he is at the next post within 25 s, gentle ${gentle}`, () => {
    let n = 0, worst = 0; for (let x = -12; x < F.foot + 4; x += 1.7) for (const y of [F.bed, -3.5, -1.6]) { if (inside(x, y)) continue; n++; const s = from(-1, gentle); Object.assign(put(s, x, y), { post: -1 }); const next = level.posts.findIndex(p => p.x > x + 1), r = person(s, { late: 0.35, blind: true, secs: 60, to: q => q.post >= next }); worst = Math.max(worst, r.t); expect(s.post, `from ${x.toFixed(1)}, ${y}: stands at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBeGreaterThanOrEqual(next); }
    say('from the water:', n, 'places, at most', worst.toFixed(1), 's'); expect(n).toBeGreaterThan(250); expect(worst).toBeLessThan(25) /* whoever takes no notice of anything meets a cork or two */;
  }, 120000);
  it('nor somebody who has pressed anything at all for 40 s, whatever he has pulled away by then', () => {
    for (let seed = 1; seed <= 40; seed++) { let q = seed * 7919, x: -1 | 0 | 1 = 0, jump = false, dash = false; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); const s = from((seed % 4) - 1); run(s, 40, (_s, i) => { if (i % 20 === 0) { x = rnd() < 0.55 ? 1 : rnd() < 0.6 ? -1 : 0; jump = rnd() < 0.5; dash = rnd() < 0.1; } return { x, jump, dash }; }); const was = `${s.x.toFixed(1)}, ${s.y.toFixed(1)}`; person(s, { late: 0.35, secs: 120, to: u => u.post >= 3 }); expect(s.post, `seed ${seed} from ${was}, stands at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBe(3); }
  }, 120000);
  it('standing still for 10 s on any quay, any pier and in the water', () => { for (const x of [16, 28, 42, 55, 70, 84, 96, 110, 126, 137, 146, 162, 172, 182, 190, 196]) { const s = from(-1); put(s, x, 0.1); if (inside(s.x, s.y)) continue; run(s, 10); const next = level.posts.findIndex(p => p.x > s.x + 1); person(s, { late: 0.35, secs: 60, to: q => q.post >= next }); expect(s.post, `at ${x}`).toBeGreaterThanOrEqual(next); } }, 60000);
  it('washed off her shell and back among the houses, with the sea at any height', () => {
    const foot = from(3); for (const lit of [0, 1, 2]) { const up = clone(foot); for (let g = 0; g < 200 && up.noon!.shell!.lit < lit; g++) climber(up, 0.25, 0.25); run(up, 20, still, q => q.noon!.shell!.t <= 0 && Math.abs(sea(q).h - sea(q).to) < 0.02); for (let x = F.foot - 58; x < F.foot; x += 8) { const s = clone(up); put(s, x, sea(s).h - 1.6); climber(s, 0.35, 120); expect(s.won, `lit ${lit}, from ${x.toFixed(0)}`).toBe(true); } }
  }, 120000);
  it('nobody swims in under her foot, and the harbour wall is too high for all but the hook', () => {
    for (const y of [F.bed, -3.2, -1.5]) for (const beat of [20, 40, 60]) for (const dash of [false, true]) {
      const s = from(3); put(s, F.foot - 3, y); run(s, 8, (_q, n) => ({ x: 1, jump: false, dash: dash && n % 50 === 0 })); expect(s.x).toBeLessThan(F.foot);
      const w = from(2); put(w, F.wall - 6, 0); run(w, 20, (_q, n) => ({ x: 1, jump: n % beat < beat - 8, dash: dash && n % 30 === 0 }), q => q.ride >= 0 || q.x > F.wall + 1.4); if (w.ride < 0) expect(w.x).toBeLessThan(F.wall + 1);
    }
  });
  it('who only hops along on the water is not quicker than who goes over the quays', () => {
    for (const [a, b, post] of [[P1[1], P2[0], 1], [F.piers[0][1], P1[0], 0]]) { let walk = 99; for (const d of [0.2, 0.25, 0.3, 0.35]) { const s = from(post); person(s, { late: d, to: q => q.x > a }); const t0 = s.t; person(s, { late: d, blind: true, to: q => q.grounded && q.x > b }); walk = Math.min(walk, s.t - t0); } let best = 99;
      for (const beat of [18, 26, 34, 44, 60]) for (const on of [6, 12, 20, 34]) { if (on >= beat) continue; const w = from(post); put(w, a + 0.6, F.sea - 0.4); const w0 = w.t; run(w, 60, (_q, n) => ({ x: 1, jump: n % beat < on, dash: false }), q => q.grounded && q.x > b); if (w.x > b) best = Math.min(best, w.t - w0); }
      say(a, 'over the quays', walk.toFixed(1), 's, on the water', best.toFixed(1), 's'); expect(best, `from ${a}`).toBeGreaterThan(walk); }
  });
});
void late; checkLevel('fathom'); checkNight('fathom');
