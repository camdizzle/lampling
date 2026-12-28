import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DREAMS, follow, forgetGifts, gifts, keepSky, readGifts, wearCap } from '../src/gifts';
import { HOUSES, choose } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { TWO } from '../src/boards/two/web';
import { eraseData, loadSave, visit } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { BELL, RIDE, RIDES, wayOf } from '../src/sim-dreams';
import { NAPS, SLEEPERS } from '../src/sim-drowsy';
import { DOOR } from '../src/sim-house-kit';
import { SPARES, besides } from '../src/sim-spare';
import { STARS, THINGS, nameOf, type Star } from '../src/sky-names';
import { dreamBody } from '../src/worlds/house-dreams-three';
import { PEOPLE, random, type Who } from './house-players';

const no: Input = { x: 0, jump: false, dash: false }, right: Input = { x: 1, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const ROOMS = [['drowsy', 0], ['dreams', 0], ['dreams', 1], ['dreams', 2], ['dreams', 3], ['spare', 0]] as const;
const enter = (house: string, turn = 0) => { useHouse(houseRoom(house, turn)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
/** Seconds until the gift; 999 if it was never given. */
const until = (s: State, f: (s: State, n: number) => Input, limit = 200) => { for (let n = 0; n < limit * 120; n++) { step(s, f(s, n)); if (s.house!.gift) return n / 120; } return 999; };
const to = (s: State, x: number, near = 0.3) => (Math.abs(s.x - x) < near ? 0 : Math.sign(x - s.x));
/** Rings, gets on, and lets himself be carried. */
const rider = (s: State): Input => { const p = s.house!.dreams!; return { ...no, x: p.on ? 0 : p.mode === 'none' ? (p.near ? 1 : to(s, BELL.x)) : p.mode === 'wait' ? to(s, p.x) : 0 }; };
/** The players of World 1's houses, let loose in these: they do the right thing late, beside the mark, or not at all. */
function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = []; let think = 0, odd = 0, oddly = no, plan = no, walk = 1;
  return (s: State): Input => {
    if ((think -= 1 / 120) < 0) {
      think = p.think * (0.6 + r()); if (odd <= 0 && r() * 100 < p.wild) { odd = 0.3 + r() * 0.9; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.4, dash: r() < 0.1 }; } odd -= think; if (r() < 0.2) walk = r() < 0.5 ? -1 : 1; if (s.x < 1.5) walk = 1; if (s.x > 12) walk = -1;
      plan = odd > 0 ? oddly : house === 'drowsy' ? no : house === 'spare' ? { x: r() < 0.7 ? walk : 0, jump: s.grounded ? !s.prevJump && r() < 0.6 : r() < 0.8, dash: false } : rider({ ...s, x: s.x + (r() - 0.5) * p.off });
    }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}

describe('the rooms of World 2', () => {
  it('stand behind the three house stops of the board, under the same names', () => { const all = TWO.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['dreams', 'drowsy', 'spare']); for (const n of all) expect(houseRoom(n.house)).toMatchObject({ name: n.name, line: n.line }); });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const [h, turn] of ROOMS) { const l = houseRoom(h, turn)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('the door lets him go at any time, but not by brushing past it', () => { for (const [h, turn] of ROOMS) { const s = enter(h, turn), seen = run(s, 0.3 + DOOR.shy * 0.6, () => left); expect(seen.some(e => e.type === 'leave')).toBe(false); expect(run(s, 2, () => left).filter(e => e.type === 'leave')).toHaveLength(1); expect(s.house!.gift).toBe(0); } });
  it('a copy goes its own way', () => { for (const [h, turn] of ROOMS) { const s = enter(h, turn); run(s, 2.5, (_s, n) => ({ x: n < 60 ? 1 : 0, jump: n % 90 > 60, dash: false })); const c = clone(s), was = JSON.stringify(s.house); run(c, 5, (_s, n) => ({ x: 1, jump: n % 80 > 50, dash: false })); expect(JSON.stringify(s.house)).toBe(was); expect(JSON.stringify(c.house)).not.toBe(was); } });
});
describe('everybody gets the gift', () => {
  const all = ROOMS.flatMap(([h, turn]) => (['steady', 'late', 'clumsy', 'child'] as const).map(w => [h, turn, w] as const));
  it.each(all)('%s %i: %s', (h, turn, who) => {
    const t = Array.from({ length: 10 }, (_, i) => { const s = enter(h, turn), f = visitor(who, i * 77 + 5, h), v = until(s, f); expect(s.hp).toBe(3); return v; }).sort((a, b) => a - b); expect(t[0]).toBeGreaterThan(5); expect(t[5]).toBeLessThan(75); expect(t[9]).toBeLessThan(150);
  });
});
describe('A, the Drowsy House', () => {
  it('he stands still: seven things in 21 s, then a sigh and the gift', () => { const s = enter('drowsy'), seen = run(s, 26), naps = seen.filter(e => e.type === 'nod-off'); expect(naps.map(e => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7]); expect(naps.map(e => [e.x, e.y])).toEqual(SLEEPERS.map(p => [p.x, p.y])); expect(seen.some(e => e.type === 'stir-up')).toBe(false); expect(seen.filter(e => e.type === 'gift')).toHaveLength(1); const t = until(enter('drowsy'), () => no); expect(t).toBeGreaterThan(22); expect(t).toBeLessThan(24.5); });
  it('moving wakes only the last one, and that one only once', () => { const s = enter('drowsy'); run(s, 9.5); expect(s.house!.drowsy!.asleep).toBe(3); const seen = run(s, 2, (_s, n) => ({ x: n % 60 < 30 ? 1 : -1, jump: false, dash: false })); expect(seen.filter(e => e.type === 'stir-up').map(e => e.n)).toEqual([3]); expect(s.house!.drowsy!.asleep).toBe(2); expect(run(s, NAPS.again + 0.5).filter(e => e.type === 'nod-off').map(e => e.n)).toEqual([3]); });
  it('somebody who moves every 2 s gets there too, only later', () => { const t = until(enter('drowsy'), (_s, n) => ({ ...no, x: n % 240 < 18 ? (n % 480 < 240 ? 1 : -1) : 0 })); expect(t).toBeGreaterThan(30); expect(t).toBeLessThan(75); });
  it('somebody who never stops wakes nobody for good, and can always leave', () => { const s = enter('drowsy'); run(s, 40, (_s, n) => ({ x: n % 160 < 80 ? 1 : -1, jump: n % 100 > 70, dash: false })); expect(s.house!.gift).toBe(0); expect(run(s, 6, () => left).some(e => e.type === 'leave')).toBe(true); });
  it('once the house itself sleeps, nothing wakes it', () => { const s = enter('drowsy'); run(s, 21.2); expect(s.house!.drowsy!.asleep).toBe(7); expect(run(s, 4, () => right).some(e => e.type === 'stir-up')).toBe(false); expect(s.house!.gift).toBeGreaterThan(0); });
});
describe('B, the Waiting Room', () => {
  it('three rings, three dreams, 8 s each, and the last one is his', () => { const s = enter('dreams'), seen: GameEvent[] = []; for (let n = 0; n < 60 * 120 && !s.house!.gift; n++) { step(s, rider(s)); seen.push(...s.events.map(e => ({ ...e }))); } expect(s.house!.dreams).toMatchObject({ ridden: 3, last: 2 }); expect(seen.filter(e => e.type === 'dream').map(e => e.i)).toEqual([0, 1, 2]); expect(seen.filter(e => e.type === 'aboard')).toHaveLength(3); expect(s.t).toBeGreaterThan(3 * RIDE.round); expect(s.t).toBeLessThan(45); });
  it('each carries him all the way round and sets him down on the floor', () => { for (let i = 0; i < 3; i++) { const s = enter('dreams', i + 1); let high = 0, far = 0, near = 99; until(s, q => { if (q.house!.dreams!.on) { high = Math.max(high, q.y); far = Math.max(far, q.x); near = Math.min(near, q.x); expect(q.grounded).toBe(true); expect(Math.abs(q.x - q.house!.dreams!.x)).toBeLessThan(RIDES[i].half + 0.2); } return rider(q); }); expect(s.house!.dreams).toMatchObject({ ridden: 1, last: i }); expect(high).toBeGreaterThan(4); expect(far).toBeGreaterThan(13.5); expect(near).toBeLessThan(4.6); expect(s.y).toBe(0); expect(s.grounded).toBe(true); } });
  it('he jumps off halfway and lands safely, and the ride counts', () => { for (let i = 0; i < 3; i++) for (const at of [1, 2.5, 4, 5.5, 7]) { const s = enter('dreams', i + 1), t = until(s, q => { const p = q.house!.dreams!; return p.mode === 'round' && p.t > at && p.on ? { x: 1, jump: !q.prevJump, dash: false } : rider(q); }); expect(t).toBeLessThan(30); expect(s.hp).toBe(3); run(s, 1); expect(s.y).toBe(0); } });
  it('comes to somebody who only stands there', () => { const s = enter('dreams', 1), t = until(s, q => { const p = q.house!.dreams!; return p.mode === 'none' ? rider(q) : no; }); expect(t).toBeLessThan(25); });
  it('no way touches the floor, the walls or the ceiling', () => { for (const d of RIDES) for (let u = 0; u <= 1; u += 0.002) { const [x, y] = wayOf(d, u); expect(x).toBeGreaterThan(2.2); expect(x).toBeLessThan(16.2); expect(y).toBeGreaterThan(0.2); expect(y).toBeLessThan(6.2); } });
  it('he can ring again afterwards, and the dream he rode last is his', () => { const s = enter('dreams', 2); until(s, rider); expect(s.house!.dreams!.last).toBe(1); const seen: GameEvent[] = []; for (let n = 0; n < 20 * 120 && !seen.some(e => e.type === 'gift'); n++) { step(s, rider(s)); seen.push(...s.events); } expect(seen.filter(e => e.type === 'gift')).toHaveLength(1); expect(s.house!.dreams).toMatchObject({ last: 2, ridden: 2 }); });
  it('a dream has at most 6,000 triangles', () => { for (const id of DREAMS) { let n = 0; dreamBody(id, new THREE.MeshBasicMaterial()).group.traverse(o => { const g = (o as THREE.Mesh).geometry; if (g) n += (g.index?.count ?? g.attributes.position.count) / 3; }); expect(n, id).toBeLessThanOrEqual(6000); } });
});
describe('C, the House of Spare Stars', () => {
  const jumps = (s: State, f: (n: number) => number) => until(s, (q, n) => ({ x: f(n), jump: q.grounded ? !q.prevJump && q.house!.t > SPARES.wakes : q.vy > 0, dash: false }), 60);
  it('seven jumps leave seven stars, each where he was highest', () => { const s = enter('spare'); let high = 0; const seen: GameEvent[] = [], stars: number[] = []; for (let n = 0; n < 40 * 120 && !s.house!.gift; n++) { step(s, { x: s.x < 12 && s.house!.spare!.stars.length < 4 ? 1 : -1, jump: s.grounded ? !s.prevJump && s.house!.t > SPARES.wakes : s.vy > 0, dash: false }); high = s.grounded ? 0 : Math.max(high, s.y); for (const e of s.events) { seen.push({ ...e }); if (e.type === 'star-left') stars.push(high); } } const left = seen.filter(e => e.type === 'star-left'); expect(left.map(e => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7]); expect(left[0].y).toBeCloseTo(stars[0] + SPARES.above, 1); expect(seen.filter(e => e.type === 'drawn')).toHaveLength(1); expect(s.house!.spare!.stars).toHaveLength(STARS); });
  it('jumping on one spot fills the sky too: no two stars lie on each other', () => { const s = enter('spare'); expect(jumps(s, () => 0)).toBeLessThan(30); const all = s.house!.spare!.stars; for (let i = 0; i < 7; i++) for (let j = 0; j < i; j++) expect(Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y)).toBeGreaterThan(SPARES.apart - 1e-6); });
  it('a star slides aside inside the room only', () => { const r = random(4); for (let k = 0; k < 60; k++) { const all: Star[] = []; for (let i = 0; i < 7; i++) all.push(besides({ x: r() * 14, y: r() * 9 }, all)); for (const p of all) { expect(p.x).toBeGreaterThanOrEqual(SPARES.x0); expect(p.x).toBeLessThanOrEqual(SPARES.x1); expect(p.y).toBeGreaterThanOrEqual(SPARES.y0); expect(p.y).toBeLessThanOrEqual(SPARES.y1); } } });
  it('each of the eight things is called by its own name, also mirrored, backwards, and drawn larger', () => { for (const t of THINGS) { const line = t.line.map(p => (Array.isArray(p) ? { x: p[0], y: p[1] } : p) as Star); for (const all of [line, line.map(p => ({ x: -p.x, y: p.y })), [...line].reverse(), line.map(p => ({ x: 3 + p.x * 1.7, y: 1 + p.y * 1.7 }))]) expect(nameOf(all)).toBe(t.name); } expect(new Set(THINGS.map(t => t.name)).size).toBe(8); expect(nameOf([])).toBe(''); });
  it('ordinary jumping about draws more than one kind of thing', () => { const names = new Set<string>(); for (let k = 0; k < 40; k++) { const s = enter('spare'); until(s, visitor('clumsy', k * 13 + 1, 'spare'), 120); names.add(nameOf(s.house!.spare!.stars)); } expect(names.size).toBeGreaterThan(4); });
});
describe('what they give', () => {
  const kept = new Map<string, string>(); const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  const stop = (h: string) => TWO.kept(TWO.nodes.find(n => n.house === h)!.id), SKY: Star[] = [[1, 2], [2, 4], [4, 5], [6, 6], [8, 5], [10, 4], [12, 2]].map(([x, y]) => ({ x, y }));
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('nothing before the visit, and then the cap, the dream and the drawing', () => {
    vi.stubGlobal('localStorage', storage); const d = loadSave(); readGifts(d); expect(gifts).toMatchObject({ cap: false, dream: '', sky: [] });
    expect(HOUSES.drowsy.give(d, stop('drowsy'), 0).first).toBe(true); expect(gifts).toMatchObject({ cap: true, dream: '', sky: [] });
    const s = enter('dreams', 2); s.house!.dreams!.last = 1; expect(HOUSES.dreams.give(d, stop('dreams'), 2, s.house).says).toContain('The house is yours'); expect(gifts.dream).toBe('house');
    const q = enter('spare'); q.house!.spare!.stars = SKY; expect(HOUSES.spare.give(d, stop('spare'), 0, q.house).says).toContain(nameOf(SKY)); expect(gifts.sky).toEqual(SKY); expect(HOUSES.spare.line!()).toContain(nameOf(SKY)); expect(d.open!.some(k => k.includes('sky'))).toBe(false);
    Object.assign(gifts, { cap: false, dream: '', sky: [] }); readGifts(d); expect(gifts).toMatchObject({ cap: true, dream: 'house', sky: SKY }); expect(HOUSES.drowsy.give(d, stop('drowsy'), 0).first).toBe(false);
  });
  it('the choices go round, and are kept', () => { vi.stubGlobal('localStorage', storage); const d = loadSave(); visit(d, stop('drowsy')); visit(d, stop('dreams')); readGifts(d); choose(d, 'cap'); expect(gifts.cap).toBe(false); readGifts(d); expect(gifts.cap).toBe(false); choose(d, 'cap'); expect(gifts.cap).toBe(true); follow(d, 'bath'); const seen: string[] = []; for (let i = 0; i < 4; i++) { choose(d, 'dream'); readGifts(d); seen.push(gifts.dream); } expect(seen).toEqual(['house', 'whale', '', 'bath']); expect(HOUSES.dreams.turn!(d, stop('dreams'))).toBe(2); });
  it('damaged choices do no harm', () => { vi.stubGlobal('localStorage', storage); const d = loadSave(); for (const h of ['drowsy', 'dreams', 'spare']) visit(d, stop(h)); for (const bad of ['', 'x', '[1,2]', '{"a":1}', '[[1,2],[1,2],[1,2],[1,2],[1,2],[1,2],["a",2]]', '[[1,2],[1,2],[1,2],[1,2],[1,2],[1,2],[99,2]]', '[null,null,null,null,null,null,null]']) { kept.set('lampling.sky', bad); kept.set('lampling.dream', bad); kept.set('lampling.cap', bad); readGifts(d); expect(gifts.sky).toEqual([]); expect(gifts.cap).toBe(true); expect(DREAMS).toContain(gifts.dream); } });
  it('erased saves take them back, and a page that may keep nothing still has them for this visit', () => { vi.stubGlobal('localStorage', { getItem() { throw 0; }, setItem() { throw 0; }, removeItem() { throw 0; } }); const d = loadSave(); for (const h of ['drowsy', 'spare']) visit(d, stop(h)); wearCap(d, false); keepSky(d, SKY); expect(gifts).toMatchObject({ cap: false, sky: SKY }); eraseData(); forgetGifts(); expect(gifts).toMatchObject({ cap: false, dream: '', sky: [] }); });
});
