import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { CROWNS, H, PIPE } from '../src/levels/stairs';
import { create, step } from '../src/sim';
import { playthrough } from '../tools/bot';
import { checkNight } from './night-check';
import { left, put, run, sea, still } from './night-lab';
import { back, cells, homeward, id, lost, out, person, type Road } from './stairs-player';

nightPlaces(true); const at = levels.findIndex(l => l.id === 'stairs'); useLevel(at);
const fresh = (gentle = false) => { useLevel(at); return create(gentle); };
/** The hillside once the sea is in, with every tree open. */
const inside = (x: number, y: number, gentle = false, woke = 9) => { const s = fresh(gentle); s.blooms[0] = true; s.glow[0] = 9; s.woke[0] = woke; Object.assign(sea(s), { h: H.sea, to: H.sea, by: 0, kept: 0, v: 0 }); level.spawns.forEach((p, i) => { if (p.wake === 0) s.enemies[i].alive = false; }); s.post = 2; return put(s, x, y); };
const PEOPLE = [[0.25, true], [0.35, false], [0.45, false]] as const, ROADS: Road[] = ['high', 'surface', 'low'];
/** Out and home. */
const whole = (o: { late: number; dash?: boolean; timid?: boolean; all?: boolean; gentle?: boolean }, road: Road) => { const s = fresh(o.gentle), a = person(s, out(o.all), { ...o, secs: 240 }), t = s.t, b = s.blooms[0] ? homeward(s, road, { ...o, secs: 90 }) : { said: ['never touched it'], t: 0, tops: 0 }; return { s, a, t, b, words: `${JSON.stringify(a.want)} out ${t.toFixed(0)} s ${a.said.join(' ')} | home ${b.t.toFixed(0)} s, ${b.tops} tops ${b.said.join(' ')}` }; };

describe('the bell', () => {
  it('is in the first picture and cannot be reached before the flower, not even by somebody who leaps farther than anybody', () => {
    const all = cells([id(1, H.landing)], { sea: H.asleep, awake: false, jump: 7, leap: 7, kind: 'bold' }), high = [...all].map(back).filter(([x, y]) => x < 14 && y > H.jetty - 0.3); expect(high).toEqual([]); expect(all.has(id(100, 10))).toBe(true); expect(all.size).toBeGreaterThan(1500);
    // Nothing up there can be stood on either, and the wells are shut.
    expect([...all].map(back).filter(([x, y]) => y < -1.2 && x > 14 && x < 56)).toEqual([]);
  });
  it('nor off the back of a cup or a spoon: none of them ever comes near enough under it', () => { for (const x of [13, 16, 20]) { const s = fresh(); put(s, x, 1.3); s.hp = 3; let top = 0; for (let n = 0; n < 120 * 40; n++) { s.hp = 3; step(s, { x: (Math.sin(n / 90 + x) > 0 ? 1 : -1), jump: n % 60 < 40, dash: n % 170 === 0 }); if (s.x < 14) top = Math.max(top, s.y); } expect(top).toBeLessThan(H.jetty - 1); } });
});

describe('the sea', () => {
  it('comes once, in under five seconds, to his feet, and hurts nobody wherever he stands', () => {
    for (const p of [[100, 10], [90, 9.6], [80, 8.4], [66, 7.2], [66, 4.8], [50, 4.8], [30, 2.4], [18, 0], [1, 5.5]]) { const s = fresh(); put(s, p[0], p[1]); s.blooms[0] = true; s.glow[0] = 1; s.enemies.forEach(e => { e.alive = false; }); Object.assign(sea(s), { to: H.sea, by: 0, kept: 0 }); run(s, 5); expect(sea(s).h).toBeCloseTo(H.sea); run(s, 6); expect([s.hp, s.falls], `at ${p}`).toEqual([3, 0]); }
  });
  it('nobody can be shut in: from every place he can get to, he gets to the bell, even if he swims against nothing and jumps low', () => {
    const o = { sea: H.sea, awake: true }, all = cells([id(100, 10)], { ...o, jump: 7, leap: 6, kind: 'bold' }); expect(lost(all, id(level.goal.x, H.jetty), { ...o, jump: 5, leap: 4 })).toEqual([]); expect(all.size).toBeGreaterThan(3000);
  }, 480000);
  it('people put down anywhere under it come home, whichever way they like', () => {
    for (const [x, y] of [[103, 9.7], [88.5, 9], [79, 8.5], [70, 5], [66, 5], [60, 5], [57, 5], [54.5, 3], [54.5, -1], [48, -1.2], [41, -1.2], [36, -4], [29, -4], [20, -4], [15, -4], [15, 3], [13, 0.2], [24, 1.4], [44, 3.7], [35, 2.6], [9, 4], [-6, 5.6], [-6, 11.2]] as const) for (const road of ['surface', 'low'] as const) { const s = inside(x, y), r = homeward(s, road, { late: 0.3, secs: 80 }); expect(s.won, `from ${x}, ${y} ${road}: at ${s.x.toFixed(1)}, ${s.y.toFixed(1)} ${r.said.join(' ')}`).toBe(true); }
  }, 240000);
  it('nobody finds him at a post, however long he looks at the view', () => { for (const [n, p] of level.posts.slice(0, 3).entries()) { const s = fresh(); put(s, p.x, p.y); s.post = n; run(s, 45, still); expect([s.hp, s.falls], `post ${n}`).toEqual([3, 0]); }
    for (const n of [3, 4]) { const p = level.posts[n], s = inside(p.x, p.y); s.post = n; run(s, 45, still); expect([s.hp, s.falls, Math.abs(s.x - p.x) < 0.6, Math.abs(s.y - p.y) < 0.6], `post ${n}`).toEqual([3, 0, true, true]); } });
  it('standing still anywhere changes nothing: after 10 s of waiting he still gets home', () => { for (const [x, y] of [[100, 10], [54.5, 2], [30, -4], [43, 10.5], [66, 7.3]]) { const s = inside(x, y); run(s, 10, still); homeward(s, 'surface', { late: 0.3, secs: 80 }); expect(s.won, `from ${x}, ${y}`).toBe(true); } });
  it('fallen back to life at a post, he finds the sea as he left it', () => { for (const n of [3, 4]) { const s = inside(level.posts[n].x, level.posts[n].y); s.post = n; s.hp = 1; s.safe = 0; const e = s.enemies.findIndex((_, i) => level.spawns[i].kind === 'spoon'); void e; run(s, 1); expect(sea(s).h).toBeCloseTo(H.sea); homeward(s, 'surface', { late: 0.35, secs: 80 }); expect(s.won).toBe(true); } });
  it('its stream carries whoever does nothing at all through the culvert and up at the far end', () => { const s = inside(54.5, 8); let x0 = 99, high = 0; run(s, 30, q => ({ x: q.x > PIPE.last[1] - 0.8 ? -1 : 0, jump: false, dash: false }), q => { x0 = Math.min(x0, q.x); if (q.x < 17) high = Math.max(high, q.y); return high > H.sea; }); expect(x0).toBeLessThan(17); expect(high).toBeGreaterThan(H.sea - 0.2); void left; });
});

describe('people', () => {
  it('no creature waits in the first steps behind a post', () => { for (const [n, p] of level.posts.entries()) { const to = n < 3 ? 1 : -1; expect(level.spawns.filter(e => Math.abs(e.y - p.y) < 3 && (e.x - p.x) * to > -2 && (e.x - p.x) * to - e.range < 6 && e.kind !== 'brolly' && e.y !== H.sea), `post at ${p.x}`).toEqual([]); } });
  it.each(PEOPLE)('who sees everything %s s late gets out and home by each road, dash: %s', (late, dash) => { for (const road of ROADS) { const r = whole({ late, dash }, road); expect(r.s.won, r.words).toBe(true); } }, 240000);
  it('so do the timid, the greedy, and somebody in gentle mode', () => { for (const o of [{ late: 0.45, timid: true }, { late: 0.35, timid: true, all: true }, { late: 0.3, all: true, dash: true }, { late: 0.45, gentle: true }]) for (const road of ['high', 'surface'] as const) { const r = whole(o, road); expect(r.s.won, `${JSON.stringify(o)} ${r.words}`).toBe(true); } }, 240000);
  it('from every post on, in both ways of playing', () => { for (const gentle of [false, true]) for (const n of [0, 1, 2]) { const s = fresh(gentle), p = level.posts[n]; put(s, p.x, p.y); s.post = n; const w = out(), a = person(s, w.slice(w.findIndex(q => q.post === n) + 1), { late: 0.35, secs: 200 }), b = homeward(s, 'surface', { late: 0.35, secs: 80 }); expect(s.won, `post ${n} ${JSON.stringify(a.want)} ${a.said.join(' ')} | ${b.said.join(' ')}`).toBe(true); } }, 240000);
});

describe('what every level must satisfy', () => {
  // As `checkLevel` in check.ts, whose list of sleepwalkers does not know cups and bolsters yet.
  const l = levels[at];
  it('every flower, post and mote sits in open space and stands on something', () => {
    for (const p of [...l.motes, ...l.relics, ...[...l.blooms, ...l.posts].map(b => ({ x: b.x, y: b.y + 0.5 }))]) expect(l.solids.filter(o => (o.kind === 'ground' || o.kind === 'leaf') && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h), JSON.stringify(p)).toEqual([]);
    for (const p of [...l.blooms, ...l.posts, l.goal]) expect(l.solids.some(o => o.kind === 'ground' && p.x >= o.x && p.x <= o.x + o.w && Math.abs(o.y + o.h - p.y) < 0.01), JSON.stringify(p)).toBe(true);
  });
  it('sleepwalkers doze on a floor that stays, with nobody coming back to life beside them', () => { for (const w of l.spawns.filter(x => x.roams)) { expect(l.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && o.wake === undefined && w.x > o.x + 0.3 && w.x < o.x + o.w - 0.3 && Math.abs(o.y + o.h - w.y) < 0.01), JSON.stringify(w)).toBe(true); for (const p of [l.start, ...l.posts]) expect(Math.abs(p.x - w.x) > 3 || Math.abs(p.y - w.y) > 2, `${JSON.stringify(w)} is on top of ${JSON.stringify(p)}`).toBe(true); } });
  it.runIf(existsSync('tools/run-stairs.json'))('the recorded run still gets there, unhurt, with every flower and all three flames', () => { const s = fresh(); for (const [a, n] of JSON.parse(readFileSync('tools/run-stairs.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as 0 | 1 | -1, jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
  it('the search player finishes it unhurt with every Old Flame', () => { const r = playthrough('stairs'); expect(r.stuck).toBeNull(); expect([r.state.won, r.state.hp, r.state.relics.every(Boolean), r.state.falls]).toEqual([true, 3, true, 0]); }, 480000);
});
/** Out, then home: whatever lies above the sea or under the hill belongs to the way back. */
// Its own test is above: the two posts on the way home only stand in a place to rest once the sea is there.
checkNight('stairs', { off: ['rest'], road: p => (p.y > 10.2 || p.y < 0 ? 200 - p.x : p.x) }); void CROWNS;
