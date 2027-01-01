import { beforeEach, describe, expect, it } from 'vitest';
import { levels, useLevel, type Solid } from '../src/level';
import { HERO, HILL, aloft, clone, create, hillPhase, hillRise, solidOffset, step, type State } from '../src/sim';
import { solve } from '../tools/bot';
import { hill } from '../tools/routes/ways';
import { checkLevel } from './check';

checkLevel('downs');

const index = levels.findIndex(l => l.id === 'downs'), L = levels[index];
const HILLS = L.solids.filter(o => o.kind === 'hill'), LINES = L.solids.filter(o => o.kind === 'leaf' && o.y > 0), walkable = (o: Solid) => o.kind === 'ground' || o.kind === 'hill';
const top = (o: Solid, t = 0) => o.y + o.h + solidOffset(o, t)[1];
/** The road from left to right. */
const ROAD = L.solids.filter(walkable).sort((a, b) => a.x - b.x);
const GAPS = ROAD.slice(1).map((b, i) => [ROAD[i], b] as const).filter(([a, b]) => b.x - a.x - a.w > 0.1 && a.x > 104);
const still = { x: 0, jump: false, dash: false };
const put = (x: number, y: number, t = 0, o: Partial<State> = {}) => Object.assign(create(), { x, y, t, post: 2, ...o });
const on = (o: Solid, t: number, x = o.x + o.w / 2) => put(x, top(o, t), t, { ride: L.solids.indexOf(o), hill: L.solids.indexOf(o) });
beforeEach(() => useLevel(index));

describe('downs: the data', () => {
  it('has what the level needs', () => {
    expect(L.own).toBe(true); expect([L.world, L.dashFromStart, L.relics.length, L.posts.length]).toEqual([undefined, true, 3, 4]); expect(L.spawns.filter(s => s.kind === 'snuffer')).toHaveLength(9); expect(L.spawns.filter(s => s.kind === 'moth')).toHaveLength(2);
    expect(L.signs.length).toBeLessThanOrEqual(4); for (const s of [...L.signs.map(k => k.text), L.line]) { expect(s.length).toBeLessThanOrEqual(70); expect(s).not.toMatch(/[\u2013\u2014]/); }
    expect(L.goal.x - L.start.x).toBeLessThan(255);
  });
  it('breathes in 4 seconds, and once in 6, always on a whole second', () => { for (const o of HILLS) { expect([4, 6]).toContain(o.period); expect(o.phase! * o.period! % 1).toBe(0); expect(o.my).toBe(o.period === 6 ? 3.5 : 2); } });
  it('has nothing above a hill to be thrown against, and no hill that leaves a hole beneath it', () => { for (const o of HILLS) { for (const q of L.solids) if (q !== o && walkable(q)) expect(q.x < o.x + o.w && q.x + q.w > o.x && top(q) > top(o)).toBe(false); expect(o.y + o.my!).toBeLessThan(L.floor + 2); } });
  it('colours the whole road: a flower within 13 units of every place', () => { for (let x = 0; x < L.goal.x; x++) expect(Math.min(...L.blooms.map(b => Math.abs(b.x - x))), `${x}`).toBeLessThan(13); });
  it('has no creature within 24 units after a post or the start, on the road', () => { for (const p of [L.start, ...L.posts]) for (const s of L.spawns) if (s.y < 5 && s.y > -0.5) expect(s.x < p.x || s.x - p.x > 24, `${s.x} after ${p.x}`).toBe(true); });
});

describe('downs: the throw', () => {
  /** How high a full jump from the middle of a hill comes, at every moment of a breath. */
  const jumps = (o: Solid) => Array.from({ length: 80 }, (_, k) => { const s = on(o, 12 + (k / 80) * o.period!); let m = 0, thrown = false; for (let n = 0; n < 170; n++) { step(s, { ...still, jump: n < 70 }); thrown ||= s.events.some(e => e.type === 'thrown'); m = Math.max(m, s.y - o.y - o.h); if (n > 20 && s.grounded) break; } return { m, thrown }; });
  it.each(HILLS.map(o => [o.x, o] as const))('hill at %d: a wide moment for the big jump, and without it no washing line is in reach', (_, o) => {
    const line = Math.min(...LINES.filter(l => l.x < o.x + o.w && l.x + l.w > o.x && l.x > o.x).map(l => top(l) - o.y - o.h), o.period === 6 ? 7.3 : 5.7), all = jumps(o), good = all.filter(j => j.m >= line).length / 80 * o.period!;
    expect(good).toBeGreaterThan(1.3); for (const j of all) if (!j.thrown) expect(j.m).toBeLessThan(line - 0.1);
  });
  it('whoever jumps at any time in that moment, a late 0.4 s after seeing it rise, stands on the first line', () => { const o = HILLS[1]; let ok = 0; for (const wait of [0.4, 0.6, 0.8, 1, 1.2, 1.4]) { const s = on(o, 4 * (4 - o.phase!) + wait, 43); for (let n = 0; n < 170; n++) { step(s, { ...still, jump: n < 70 }); if (n > 20 && s.grounded) break; } ok += +(Math.abs(s.y - 6.2) < 0.01); } expect(ok).toBe(6); });
});

describe('downs: fair to people', () => {
  it('nobody finishes by only holding right', () => { const s = create(); for (let n = 0; n < 120 * 60; n++) step(s, { ...still, x: 1 }); expect(s.won).toBe(false); });
  it('standing at any post is safe', () => { for (let p = -1; p < L.posts.length; p++) for (const t of [0, 1.3, 2.9, 5]) { const q = p < 0 ? L.start : L.posts[p], s = put(q.x, q.y, t, { post: p }); for (let n = 0; n < 1700; n++) step(s, still); expect(s.hp).toBe(3); } });
  it('standing on a hill for a minute is safe and smooth, and lifts to its full height', () => { for (const o of HILLS) { const s = on(o, 0, o.x + 1); s.enemies.forEach(e => { e.alive = false; }); let y = s.y, hi = 0; for (let n = 0; n < 7200; n++) { step(s, still); expect(Math.abs(s.y - y)).toBeLessThan(0.02); y = s.y; hi = Math.max(hi, y); expect(s.grounded).toBe(true); } expect(hi).toBeCloseTo(o.y + o.h + o.my!, 2); expect(s.hp).toBe(3); } });
  // No timing on the main road: a running jump without the dash lands, whenever, even if pressed 1.3 units early or just off the edge.
  it.each(GAPS.map(([a, b]) => [a.x + a.w, b.x, a, b] as const))('from %d to %d a plain jump always does', (x0, x1, a, b) => {
    for (let t = 0; t < 4; t += 0.1) for (const early of [-0.2, 0.3, 0.8, 1.3]) { const s = on(a, 12 + t, Math.max(a.x + 0.4, x0 - 3.5)); s.enemies.forEach(e => { e.alive = false; }); let j = 0; for (let n = 0; n < 300; n++) { if (!j && s.x > x0 - early) j = 1; step(s, { x: s.x < x1 + 2 ? 1 : 0, jump: j > 0 && j++ < 60, dash: false }); if (s.grounded && s.x > x1 - HERO.w / 2) break; } expect(s.hp, `at ${t.toFixed(1)} s, ${early} early`).toBe(3); expect(s.x).toBeGreaterThan(x1 - HERO.w / 2); expect(s.grounded).toBe(true); }
    expect(b.x - a.x - a.w).toBeLessThan(5.6);
  });
  // Every place one can drop to leads on, and every washing line can be left.
  it.each([[72.8, -1, 77], [81.9, -1, 86.5], [95, -1, 106], [134.5, -2.4, 140], [134.5, -2.4, 128]])('from %d, %d there is a way to %d without the dash', (x, y, to) => {
    for (const t of [0, 1.5, 3]) { const s = put(x, y, t); s.hasDash = false; s.enemies.forEach(e => { e.alive = false; }); const r = solve(s, { ...hill(to), beam: 60 }); expect(r).not.toBeNull(); expect(r!.state.hp).toBe(3); }
  }, 60000);
  it('in the breath of the hill in front of him he is never crushed, pushed or shut in', () => { for (const x of [72.8, 82, 102]) { const s = put(x, -1, 0, { post: 0 }); s.enemies.forEach(e => { e.alive = false; }); for (let n = 0; n < 960; n++) { step(s, { ...still, x: n % 240 < 120 ? 1 : -1 }); expect(s.hp).toBe(3); } } });
  // The dustmoth beside the climb is there to be seen, not to knock down everybody who simply jumps.
  it('the leap from the second line to the third is free of the moth most of the time, however long the button is held', () => { for (const hold of [26, 34, 44, 60]) { let hit = 0, all = 0; for (let t = 0; t < 12; t += 0.35) for (const early of [0.1, 0.6, 1.1, 1.6]) { all++; const s = put(94, 7.2, t); let j = 0; for (let n = 0; n < 200 && s.hp > 2; n++) { if (!j && s.x > 97.35 - early) j = 1; step(s, { x: 1, jump: j > 0 && j++ <= hold, dash: false }); if (j && s.grounded && s.x > 99) break; } hit += +(s.hp < 3); if (s.hp > 2) expect(s.y).toBeCloseTo(8.7); } expect(hit / all, `held for ${hold} steps`).toBeLessThan(0.2); } });
  // The terraces: the only place where the breath is needed, and there nothing can go wrong.
  it.each([[201.5, 205, 4.5], [213.5, 217, 7.5]])('the hill at %d carries him up the step at %d, and only awake', (x, edge, y) => {
    const o = HILLS.find(h => x > h.x && x < h.x + h.w)!; expect(y - o.y - o.h).toBeGreaterThan(3.6); let ok = 0;
    for (let t = 0; t < 4; t += 0.1) { const s = on(o, 12 + t, edge - 2); s.enemies.forEach(e => { e.alive = false; }); let hold = 0, rest = 0; for (let n = 0; n < 120 * 8 && !(s.grounded && s.x > edge); n++) { if (hold) { if (!--hold) rest = 14; } else if (rest) rest--; else if (s.grounded) hold = 40; step(s, { x: s.x > edge ? 0 : 1, jump: hold > 0 && s.x <= edge, dash: false }); } expect(s.hp).toBe(3); expect(s.y).toBeCloseTo(y); ok++; }
    expect(ok).toBeGreaterThanOrEqual(40);
  });
  it('whoever steps off a line lands on the road', () => { for (const l of LINES) for (const dir of [-1, 1]) for (const t of [0, 1.7, 3.1]) { const s = put(l.x + l.w / 2, top(l), t); s.enemies.forEach(e => { e.alive = false; }); for (let n = 0; n < 300; n++) step(s, { ...still, x: s.y > top(l) - 0.1 || s.y > 3.6 ? dir : 0 }); expect(s.hp).toBe(3); expect(s.grounded).toBe(true); } });
});

/** Plays by rule of thumb, never dashes and never waits for a good moment. He knows where he is, but sees hills and creatures `late` seconds late.
 * looks: stops a second before every new hill. curious: reads the signs, and on every hill tries one jump when he sees it rise, three under a line. sloppy: a quarter of the jumps are too short, others 2 units too early. */
interface Person { late: number; seed: number; looks?: boolean; curious?: boolean; sloppy?: boolean }
function person(k: Person, limit = 260) {
  let r = k.seed * 7919 + 13; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648, s = create(); s.t = rnd() * 12;
  const seen: State[] = [], hits: { x: number; post: number }[] = [], met = new Set<unknown>(), tries = new Map<number, number>(); let falls = 0, hold = 0, rest = 0, pause = 0, back = -99, margin = 0.6, aim = 0, air = 0, up = false;
  const press = (len = 40) => { if (hold <= 0 && rest <= 0) { hold = k.sloppy && rnd() < 0.25 ? 14 : len; margin = 0.2 + rnd() * (k.sloppy ? 1.9 : 0.9); } };
  for (let n = 0; n < limit * 120 && !s.won; n++) {
    seen.push(clone(s)); if (seen.length > k.late * 120) seen.shift(); const old = seen[0]; let x = 1;
    if (hold > 0) { if (!--hold) rest = 14; } else if (rest > 0) rest--;
    if (s.grounded) {
      aim = air = 0; const ahead = s.x + margin - 0.1;
      const wall = L.solids.filter(o => walkable(o) && o.x >= s.x + 0.3 && o.x < s.x + 2.2 && top(o, old.t) > s.y + 0.2).sort((a, b) => a.x - b.x)[0], deep = !L.solids.some(o => (walkable(o) || o.kind === 'slope') && ahead > o.x && ahead < o.x + o.w && top(o, s.t) > s.y - 3.2);
      const fresh = k.looks && L.solids.find(o => o.kind === 'hill' && o.x > s.x && o.x - s.x < 2.4 && !met.has(o)); if (fresh) { met.add(fresh); pause = 60 + rnd() * 120; }
      if (wall) { const h = top(wall, old.t) - s.y, d = wall.x - s.x - 0.35; if (h > 2.9) x = d < 0.6 ? 0 : 1; else if (d < 0.5 + margin) press(); }
      else if (deep) { const next = L.solids.filter(o => walkable(o) && o.x > s.x + 0.5).sort((a, b) => a.x - b.x)[0]; press(); aim = Math.min(next.x + 1.6, next.x + next.w / 2); }
      const foe = old.enemies.filter(e => e.alive && Math.abs(e.y - s.y) < 1.2 && e.x > s.x - 0.5 && e.x - s.x < 4.2).sort((a, b) => a.x - b.x)[0]; if (foe && foe.x - s.x < 2.6 + margin) press(28);
      const H = L.solids[s.hill];
      if (k.curious && H && !foe && s.x > H.x + H.w * 0.45 && s.x < H.x + H.w * 0.75) { const c = tries.get(s.hill) ?? 0; if (c < (LINES.some(o => o.x > H.x - 2 && o.x < H.x + H.w) ? 3 : 1)) { x = 0; const p = hillPhase(H, old.t); if (p > 0.03 && p < 0.3) { press(60); tries.set(s.hill, c + 1); up = true; } } }
      const sign = k.curious && L.signs.find(g => g.x > s.x - 1 && g.x < s.x && !met.has(g)); if (sign) { met.add(sign); pause = 240; }
      if (pause > 0) { pause--; if (!foe) x = 0; }
    } else {
      air++; if (up) { x = 0; if (s.vy < 0 && air > 60) up = false; } else if (aim) { if (s.x > aim) x = s.vx > 2 ? -1 : 0; }
      else { const foe = old.enemies.find(e => e.alive && e.y < s.y && s.y - e.y < 4 && Math.abs(e.x - s.x) < 2.5); if (foe && s.vy < 0) x = Math.abs(foe.x - s.x) < 0.3 ? 0 : Math.sign(foe.x - s.x); }
    }
    // Whoever has read how to slide does it.
    const down = !!k.curious && s.grounded && s.foot >= 0 && L.solids[s.foot].kind === 'slope'; step(s, { x: down ? 0 : x, jump: !down && hold > 0, dash: false, duck: down });
    for (const e of s.events) { if (e.type === 'post' || e.type === 'respawn') back = s.t; if (e.type === 'hurt') hits.push({ x: s.x, post: s.t - back }); if (e.type === 'fall') falls++; }
  }
  return { won: s.won, time: s.playTime, falls, hits, blooms: s.blooms.filter(Boolean).length };
}
describe('downs: for people who are late, and never dash or use the breath', () => {
  const many = (k: Omit<Person, 'seed'>, n = 16) => { const all = Array.from({ length: n }, (_, i) => person({ ...k, seed: i + 1 })), mean = (f: (p: (typeof all)[0]) => number) => all.reduce((a, p) => a + f(p), 0) / n; return { all, time: all.map(p => p.time).sort((a, b) => a - b)[n >> 1], hits: mean(p => p.hits.length), falls: mean(p => p.falls), blooms: mean(p => p.blooms) }; };
  it.each([
    ['who runs on, 0.25 s late', { late: 0.25 }, 32, 42], ['who runs on, 0.4 s late', { late: 0.4 }, 32, 42], ['who stops and looks, 0.25 s late', { late: 0.25, looks: true }, 42, 54], ['who stops and looks, 0.4 s late', { late: 0.4, looks: true }, 42, 54],
    ['who tries every hill and reads', { late: 0.4, looks: true, curious: true }, 55, 80], ['who is clumsy', { late: 0.4, sloppy: true }, 30, 80],
  ] as const)('%s: all finish, and hardly get hurt', (_, k, lo, hi) => {
    const r = many(k); expect(r.all.every(p => p.won)).toBe(true); expect(r.time).toBeGreaterThan(lo); expect(r.time).toBeLessThan(hi); expect(r.hits).toBeLessThan(0.5); expect(r.falls).toBeLessThan('sloppy' in k ? 6 : 1); expect(r.blooms).toBeGreaterThan(15.5);
    for (const p of r.all) for (const h of p.hits) expect(h.post, `hit at ${h.x.toFixed(1)}`).toBeGreaterThan(3);
  }, 120000);
});

it('downs: what stands on a hill rides it', () => { const b = L.blooms[1], o = HILLS[0]; expect(aloft(b, 4 * (1 - o.phase! + HILL.in))).toBeCloseTo(hillRise(o, 4 * (1 - o.phase! + HILL.in))); expect(L.posts.every(p => HILLS.every(h => p.x < h.x || p.x > h.x + h.w))).toBe(true); });
