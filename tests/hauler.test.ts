import { beforeEach, describe, expect, it } from 'vitest';
import { level, levels, useLevel, worldOf, type Solid } from '../src/level';
import { DT, HERO, TALLOW, bellDown, carry, clone, create, hoisted, isGone, solidOffset, step, waxHot, waxSet, windOn, type State } from '../src/sim';
import { newTallow } from '../src/sim-tallow';
import { checkLevel } from './check';
import { find, play, type Kind, type Tale } from './hauler-player';
checkLevel('hauler');
const at = levels.findIndex(l => l.id === 'hauler'), L = levels[at], B = L.boss!, W = B.wax!, T = TALLOW, top = (o: Solid) => o.y + o.h, still = { x: 0, jump: false, dash: false }, hoists = L.solids.filter(o => o.kind === 'hoist');
beforeEach(() => useLevel(at));
const lit = (s: State, before: number) => L.blooms.forEach((b, i) => { if (b.x < before) { s.blooms[i] = true; s.glow[i] = 1; s.woke[i] = 60; } });
const put = (x: number, y: number, o: Partial<State> = {}) => { const s = Object.assign(create(), { x, y }, o); lit(s, x - 1); return s; };
/** In the arena, `left` lightings from the end, the steps of the rounds before already there. */
const arena = (x: number, left = 3, y = B.y) => { const s = put(x, y, { post: 2 }); s.tallow = newTallow(left); return s; };
const run = (s: State, n: number, i = {}) => { const out: string[] = []; for (let k = 0; k < n; k++) { step(s, { ...still, ...i }); out.push(...s.events.map(e => e.type)); } return out; };

describe('hauler: the data', () => {
  it('is the last level of the first world', () => { expect(worldOf(at)).toBe(0); expect(worldOf(at + 1)).toBe(1); expect(L.own).toBe(true); });
  it('has what a level needs', () => {
    expect(L.posts).toHaveLength(3); expect(L.relics).toHaveLength(3); expect(L.motes.length).toBeGreaterThanOrEqual(45); expect(L.motes.length).toBeLessThanOrEqual(75); expect(L.spawns.length).toBeGreaterThanOrEqual(10);
    expect(L.signs.length).toBeLessThanOrEqual(5); for (const s of L.signs) { expect(s.text.length, s.text).toBeLessThanOrEqual(60); expect(s.text).not.toMatch(/[\u2013\u2014]/); }
  });
  it('three sails: two lamps stand on their own yard, the third stands a short run before it, and rungs come down on the way on', () => {
    expect(hoists.map(o => o.lamp)).toEqual([0, 1, 2]);
    for (const o of hoists) {
      const b = L.blooms[o.lamp!]; if (o.lamp === 2) { expect(o.x - b.x).toBeGreaterThan(1); expect(o.x - b.x).toBeLessThan(2); } else { expect(b.x - o.x).toBeGreaterThan(2); expect(o.x + o.w - b.x).toBeGreaterThan(2); } expect(top(o)).toBe(b.y); expect(L.solids.some(r => r.wake === o.lamp && r.kind === 'leaf')).toBe(true);
      // Nothing solid hangs over it on its way up.
      expect(L.solids.filter(g => g.kind === 'ground' && g.x < o.x + o.w && g.x + g.w > o.x && g.y > top(o) - 0.01 && g.y < top(o) + o.my! + 4)).toEqual([]);
    }
  });
  it('each wax of the captain has its step, in two stairs that grow to the middle', () => {
    for (const [k, w] of W.entries()) expect(L.solids.filter(o => o.wax === k).map(o => [o.kind, o.x, o.x + o.w, top(o)])).toEqual([['leaf', w.x0, w.x1, w.top]]);
    expect(W.map(w => w.round)).toEqual([0, 0, 1, 1]); for (const w of W) expect(w.top - 0.3 - B.y).toBeGreaterThan(HERO.h + 0.2);
  });
  it('all gusts keep one beat, and blow above the feet of whoever stands', () => { for (const w of L.winds) { expect([w.period, w.on, w.phase ?? 0]).toEqual([4, 0.55, 0]); for (const o of L.solids) if (o.x < w.x + w.w && o.x + o.w > w.x && top(o) < w.y + w.h) expect(top(o) + 0.5, `${o.x}`).toBeLessThan(w.y); } });
});

describe('hauler: a yard that rises', () => {
  const [o] = hoists, x = o.x + o.w / 2, ready = () => { const s = put(x - 4, 0); s.x = x - 0.6; return s; };
  it('lies still until its lamp wakes, rises once and smoothly, and stays', () => {
    const s = create(); expect(solidOffset(o, 99, 0, 0)[1]).toBe(0); let was = 0, v = 0; for (let t = 0; t < 4; t += DT) { const h = hoisted(o, t), u = (h - was) / DT; expect(h).toBeGreaterThanOrEqual(was); expect(u).toBeLessThan(6); expect(Math.abs(u - v)).toBeLessThan(0.2); was = h; v = u; } expect(was).toBeCloseTo(o.my!); expect(hoisted(o, 1e4)).toBeCloseTo(o.my!); void s;
  });
  it('carries whoever stands on it, and nobody is ever pressed against anything', () => {
    for (const h of hoists) for (let d = -2.8; d <= 2.8; d += 0.4) for (const how of [0, 1, -1]) {
      const s = put(h.x + h.w / 2 + d, 0), i = h.lamp!; s.blooms[i] = true; s.glow[i] = 1; s.woke[i] = 0; s.enemies.forEach(e => { e.alive = false; }); let y = 0; for (let n = 0; n < 300; n++) { step(s, { x: n % 90 < 45 ? how : -how, jump: false, dash: false }); y = Math.max(y, s.y); expect(s.y).toBeGreaterThan(-0.01); s.safe = 1; }
      expect(s.hp).toBe(3); if (!how) expect(s.y).toBeCloseTo(h.my!, 2);
    }
  });
  it('a hop at any moment of the ride comes down on it again', () => { for (let t = 0; t < 2; t += 0.05) for (const hold of [2, 12, 60]) { const s = ready(); let j = 0; for (let n = 0; n < 420; n++) { const on = s.woke[0] >= t && j < hold; if (on) j++; step(s, { x: 0, jump: on, dash: false }); } expect(s.y, `${t} ${hold}`).toBeCloseTo(o.my!, 2); } });
});

describe('hauler: Captain Tallow', () => {
  const until = (s: State, ok: () => boolean, max = 1200, i = {}) => { for (let n = 0; n < max; n++) { if (ok()) return true; step(s, { ...still, ...i }); s.safe = 0; } return ok(); };
  /** Stands somewhere quiet until he pulls at his hat. */
  const tug = (left = 3) => { const s = arena(B.x0 + 4, left); until(s, () => { s.safe = 1; s.hp = 3; return s.tallow!.mode === 'tug'; }, 3000); s.hp = 3; return s; };
  it('wakes when the hero comes, not before', () => { const s = arena(B.x0 - 4); run(s, 600); expect(s.tallow!.mode).toBe('sleep'); s.x = B.x0 + 3.2; expect(run(s, 2)).toContain('boss-wake'); });
  it('his shadow stops before the bell falls, once, three times, four times a round', () => {
    for (const left of [3, 2, 1]) { const s = arena(B.x0 + 4, left); let slams = 0; for (let n = 0; n < 2400 && s.tallow!.mode !== 'tug'; n++) { const x = s.tallow!.bx, a = s.tallow!.mode; step(s, still); s.hp = 3; s.safe = 1; if (s.events.some(e => e.type === 'boss-land')) slams++; if (a === 'slam' && s.tallow!.mode === 'slam') expect(s.tallow!.bx).toBe(x); } expect(slams).toBe(T.slams[3 - left]); }
  });
  it.each([[3, 0.4], [2, 0.4], [1, 0.4]])('with %i lightings to go, whoever starts to run %f s after the hat goes up gets clear, wherever he stands', (left, late) => {
    for (let x = B.x0 + 0.5; x <= B.x1 - 0.5; x += 0.5) for (const y of new Set([B.y, ...W.filter(w => w.round < 3 - left && x > w.x0 && x < w.x1).map(w => w.top)])) {
      const ok = [-1, 1].some(dir => { const s = arena(x, left, y), b = s.tallow!; Object.assign(b, { mode: 'aim', t: 0, bx: x, by: y, left: 1 }); for (let n = 0; n < 240 && b.mode !== 'tug'; n++) step(s, { x: n > late * 120 ? dir : 0, jump: false, dash: false }); return s.hp === 3; }); expect(ok, `${x} ${y}`).toBe(true);
    }
  });
  it('the bell always comes to rest whole, in the arena, on the deck or in the middle of a step', () => { for (const left of [3, 2, 1]) for (let x = B.x0 + 0.5; x <= B.x1 - 0.5; x += 0.25) { const s = arena(x, left), b = s.tallow!; Object.assign(b, { mode: 'aim', t: 0, bx: x, left: 1 }); run(s, 200); s.hp = 3; expect(b.bx - T.r).toBeGreaterThanOrEqual(B.x0); expect(b.bx + T.r).toBeLessThanOrEqual(B.x1); const on = W.find((w, k) => waxSet(b, k) && b.by === w.top && b.bx > w.x0 && b.bx < w.x1); if (on) expect(Math.abs(b.bx - (on.x0 + on.x1) / 2)).toBeLessThan(0.001); else { expect(b.by).toBe(B.y); W.forEach((w, k) => { if (waxSet(b, k)) expect(b.bx + T.r <= w.x0 + 0.01 || b.bx - T.r >= w.x1 - 0.01).toBe(true); }); } } });
  it('a step is a roof', () => { const s = arena(B.x0 + 4.6, 2), b = s.tallow!; Object.assign(b, { mode: 'aim', t: 0, bx: s.x, left: 1 }); run(s, 240); expect(b.by).toBe(W[0].top); expect(s.hp).toBe(3); });
  it('his hands guard the wick until he pulls; then only a dash lights it, and landing on him does nothing', () => {
    for (const left of [3, 2, 1]) {
      const s = tug(left), b = s.tallow!, wick = b.y + b.tall, hit = (mode: 'lift' | 'tug', dash: boolean) => { const q = clone(s); q.tallow!.mode = mode; Object.assign(q, { x: b.x - 1.6, y: wick - 0.3, vx: 0, vy: 0, grounded: false, face: 1, canDash: true, dashCool: 0, dashT: 0, prevDash: false, safe: 0 }); if (!dash) Object.assign(q, { x: b.x, y: wick + 1 }); for (let n = 0; n < 30; n++) step(q, { x: dash ? 1 : 0, jump: false, dash }); return q; };
      expect(hit('tug', true).tallow!.hp).toBe(left - 1); expect(hit('lift', true).tallow!.hp).toBe(left); const land = hit('tug', false); expect(land.tallow!.hp).toBe(left); expect(land.hp).toBe(3); expect(land.vy).toBeLessThanOrEqual(0);
    }
  });
  it('the first wick is out of reach from the deck, and within reach from the bell', () => {
    const best = (from: number, x: number) => { let got = false; for (let wait = 4; wait < 100; wait += 4) { const q = clone(tug()), b = q.tallow!, side = Math.sign(b.bx - b.x); Object.assign(q, { x: from === B.y ? b.x + side * 1.6 : b.bx + x, y: from, vy: 0, vx: 0, grounded: true, face: -side, safe: 9 }); for (let n = 0; n < 160; n++) step(q, { x: n < 2 ? -side : 0, jump: n > 2 && n < 70, dash: n >= wait && n < wait + 6 }); got ||= b.hp < 3; } return got; };
    expect(best(B.y, 0)).toBe(false); expect(best(B.y + T.top, 0)).toBe(true);
  });
  it('whoever stands on the bell keeps it stuck, for as long as he likes', () => { const s = tug(), b = s.tallow!; Object.assign(s, { x: b.bx, y: b.by + T.top + 0.1, vy: -1, grounded: false }); run(s, 120 * 60); expect(b.on).toBe(true); expect(s.grounded).toBe(true); expect(b.mode).toBe('tug'); expect(s.hp).toBe(3); });
  it('a missed chance costs nothing: his hat sticks for longer each time', () => { const s = tug(), b = s.tallow!, long: number[] = []; for (let k = 0; k < 4; k++) { let t = 0; while (b.mode === 'tug') { step(s, still); t += DT; } long.push(t); until(s, () => { s.safe = 1; s.hp = 3; return b.mode === 'tug'; }, 3000); } for (let k = 1; k < 4; k++) expect(long[k]).toBeGreaterThan(long[k - 1] + 1); expect(b.hp).toBe(3); });
  it('taking his hat back throws nobody anywhere bad', () => { const s = tug(), b = s.tallow!; b.t = 99; step(s, still); Object.assign(s, { x: b.bx, y: b.by + T.top + 0.05, vy: -1, grounded: false }); run(s, 200); expect(s.hp).toBe(3); expect(s.grounded).toBe(true); });
  it('wax is harmless while it drips, hot for a moment, then a step that stays and lets him through', () => {
    for (const [k, w] of W.entries()) { const left = w.round ? 2 : 3, mid = (w.x0 + w.x1) / 2, s = tug(left), b = s.tallow!; b.hp--; b.mode = 'lit'; b.t = 0; b.way = [w.x0 - 1, w.x1 + 1]; until(s, () => b.wax[k] > 0); Object.assign(s, { x: mid, y: B.y, hp: 3, safe: 0 });
      const q = clone(s); run(q, Math.floor((T.hot - 0.1) * 120)); expect(q.hp).toBe(3); run(q, 30); expect(q.hp).toBe(2);
      Object.assign(s, { x: B.x0 + 1 }); until(s, () => waxSet(b, k), 600); expect(waxHot(b, k)).toBe(false); Object.assign(s, { x: mid, y: w.top + 0.5, grounded: false, vy: 0 }); s.hp = 3; run(s, 60); expect(s.y).toBeCloseTo(w.top); const i = L.solids.findIndex(o => o.wax === k); expect(isGone(s, i)).toBe(false);
      // From below he walks in front of it and jumps up through it.
      const u = clone(s); u.tallow!.mode = 'stop'; Object.assign(u, { x: w.x0 - 2, y: B.y, vx: 0, vy: 0 }); run(u, 90, { x: 1 }); expect(u.x).toBeGreaterThan(w.x1); }
  });
  it('the third time he walks to his place and is the lamp; before that there is no winning', () => { const s = tug(1), b = s.tallow!; Object.assign(s, { x: L.goal.x, y: B.y, vy: 0 }); s.safe = 9; run(s, 60); expect(s.won).toBe(false); s.x = B.x0 + 2; b.hp = 0; b.mode = 'stop'; b.t = 0; expect(until(s, () => b.mode === 'calm', 600)).toBe(true); expect(b.x).toBeCloseTo(L.goal.x, 1); expect(s.won).toBe(false); until(s, () => s.won, 600, { x: 1 }); expect(s.won).toBe(true); expect(bellDown(b)).toBe(true); });
  it.each([[false, 3], [true, 1]])('gentle %s: after the last flame goes out, %i lightings are left', (gentle, hp) => { const s = Object.assign(create(gentle), { x: B.x0 + 11, y: B.y, post: 2 }); s.tallow = newTallow(1); let back = false; for (let n = 0; n < 120 * 120 && !back; n++) { if (!s.safe) s.x = B.x0 + 11; step(s, still); back = s.events.some(e => e.type === 'respawn'); } expect(back).toBe(true); expect(s.tallow!.hp).toBe(hp); expect(s.tallow!.mode).toBe('sleep'); expect(s.tallow!.wax.filter(w => w > 0)).toHaveLength(gentle ? 4 : 0); expect(s.x).toBe(L.posts[2].x); });
});

describe('hauler: fair to people', () => {
  const folk: [string, Kind][] = [['0.25 s late, never dashes unless he must', { late: 0.25, walks: true }], ['0.4 s late, never dashes unless he must', { late: 0.4, walks: true }], ['stops and looks at everything', { late: 0.25, look: 1.2, wait: 1, walks: true }], ['stops for long, and is late', { late: 0.4, look: 2, wait: 2, walks: true }], ['goes at once and dashes when short', { late: 0.25, hasty: true }], ['goes at once, and is late', { late: 0.4, hasty: true }], ['slips one time in seven', { late: 0.25, walks: true, slips: 0.15, wait: 0.7 }], ['slips one time in three', { late: 0.3, slips: 0.35, wait: 1.2, look: 0.5 }]];
  const early = (r: Tale) => r.hurts.filter(h => h.why !== 'fall' && h.since < 2), under = (r: Tale) => r.hurts.filter(h => h.why === 'folk' && h.landed < 0.8 && h.drop > 4);
  it.each(folk)('who %s finishes from the start and from every post, and is never caught within 2 s of a post or under a long landing', (_, kind) => {
    for (const post of [-1, 0, 1, 2]) { const secs: number[] = []; for (let k = 0; k < 5; k++) { const r = play({ ...kind, post, t: k * 0.8, seed: 31 + k * 77 }), name = `post ${post + 1}, try ${k}`; expect(r.s.won, name).toBe(true); expect(early(r), name).toEqual([]); expect(under(r), name).toEqual([]); if (!kind.slips) expect(r.s.falls, name).toBe(0); secs.push(r.secs); } if (post < 0) { secs.sort((a, b) => a - b); expect(secs[2]).toBeGreaterThan(50); expect(secs[2]).toBeLessThan(130); } }
  }, 60000);
  it.each([0, 0.5, 1, 1.5, 2, 2.5, 3])('Captain Tallow is relit 40 times out of 40 by whoever hesitates %f s before every errand', wait => { const t: number[] = []; for (let k = 0; k < 40; k++) { const r = play({ late: k % 2 ? 0.4 : 0.25, wait, walks: true, post: 2, t: k * 0.3, seed: k * 77 + 5 }); expect(r.s.won, `${k}`).toBe(true); expect(r.s.falls, `${k}`).toBe(0); t.push(r.fight); } t.sort((a, b) => a - b); expect(t[0]).toBeGreaterThan(18); expect(t[20]).toBeLessThan(wait > 2 ? 75 : 45); }, 60000);
  it('standing on any floor is safe for as long as the picture does not come after him, whenever one comes', () => { for (const o of L.solids) { if (o.kind === 'bramble' || o.wax !== undefined || o.x > B.x0 - 9) continue; const spots = o.w > 20 ? L.posts.filter(p => p.x > o.x && p.x < o.x + o.w).map(p => p.x) : [o.x + 0.4, o.x + o.w / 2, o.x + o.w - 0.4]; for (const x of spots) for (const t of [0, 1.7]) { const s = create(); lit(s, 300); s.noon!.sweep!.done = true; s.enemies.forEach(e => { if (e.y < 0.5) e.alive = e.alive && o.w > 20; }); Object.assign(s, { t, x, y: top(o) + (o.my ?? 0) }); run(s, 120 * 14); expect([s.hp, Math.abs(s.x - x) < 0.01], `${o.kind} at ${x}`).toEqual([3, true]); } } });
  it('nobody finishes by only holding right', () => { const s = create(); run(s, 120 * 60, { x: 1 }); expect(s.won).toBe(false); expect(s.x).toBeLessThan(30); });
  it('no place without a way on: from every floor, with its sail up or down, he goes on to the end', () => {
    for (const [i, o] of L.solids.entries()) for (const x of o.w > 12 ? Array.from({ length: Math.floor(o.w / 4) }, (_, k) => o.x + 2 + k * 4) : [o.x + 0.2, o.x + o.w - 0.2]) {
      if (o.kind === 'bramble' || o.wax !== undefined || x < -12 || x > B.x1 - 1 || L.solids.some(g => g.kind === 'ground' && g !== o && x > g.x - 0.3 && x < g.x + g.w + 0.3 && top(g) > top(o) && g.y <= top(o))) continue;
      for (const up of [false, true]) { if (!up && (o.wake !== undefined)) continue; const s = create(); lit(s, up ? x + 14 : x - 4); Object.assign(s, { x, y: top(o) + (o.kind === 'hoist' && up ? o.my! : 0), post: L.posts.filter(p => p.x < x).length - 1 }); const r = play({ late: 0.25, from: s, seed: i + 3, limit: 200 }); expect(r.s.won, `${o.kind} at ${x}, sail ${up ? 'up' : 'down'}: ended at ${r.s.x}, ${r.s.y}`).toBe(true); }
    }
  }, 120000);
  it('whoever has wandered about at random still finds the way', () => {
    for (let seed = 1; seed <= 60; seed++) { let q = seed * 7919; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, p = L.posts[(seed % 4) - 1] ?? L.start, s = put(p.x, p.y, { post: (seed % 4) - 1 }); let x = 1, jump = 0, dash = false;
      for (let n = 120 * (8 + rnd() * 22), k = 0; k < n; k++) { if (k % 20 === 0) { x = rnd() < 0.62 ? 1 : rnd() < 0.6 ? -1 : 0; if (rnd() < 0.35) jump = 10 + rnd() * 50; dash = rnd() < 0.15; } step(s, { x, jump: jump-- > 0, dash }); } if (!s.won) expect(play({ late: 0.25, from: s, seed, limit: 200 }).s.won, `${seed} from ${s.x}, ${s.y}`).toBe(true); }
  }, 60000);
  it('the wind is needed once and offered often: every gap on the way is a plain jump, or a jump with the wind, or a dash', () => {
    const way = [find(23, 4.1), find(36, 4.4), -1, find(82, 5.2), find(92, 5.6), find(104, 5), -1, L.solids.indexOf(hoists[2]), find(156, 6.6), find(168, 6.8), find(177, 5.6), find(184, 2.5)].map(i => L.solids[i]);
    for (let k = 1; k < way.length; k++) { const a = way[k - 1], b = way[k]; if (!a || !b) continue; const gap = b.x - a.x - a.w; if (gap > 6.2) { expect(gap).toBeLessThan(8.5); expect(L.winds.some(w => w.x < a.x + a.w && w.x + w.w > b.x && windOn(w, 0)), `${b.x}`).toBe(true); expect(b.w).toBeGreaterThan(3.7); } }
  });
  it('whoever is carried on by the gentle flame stands before the captain', () => { const s = create(true); while (carry(s)); expect(s.x).toBe(L.posts[2].x); expect(level.boss!.x0 - s.x).toBeGreaterThan(3); });
});
