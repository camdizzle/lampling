import { afterEach, describe, expect, it, vi } from 'vitest';
import { HOUSE_DRUMS, HOUSE_TUNE } from '../src/audio-map';
import { forgetGifts, found, gifts, nextShadow, readGifts, wear, bringCrumb } from '../src/gifts';
import { CREATURES } from '../src/house-creatures';
import { level, levelIndex, levels, useHouse, useLevel } from '../src/level';
import { HOUSES } from '../src/houses';
import { BEDS, COLD, DRUM_AT, DRUM_WIDE, houseRoom as roomOf } from '../src/levels/houses';
import { NODES, node } from '../src/boards/one/web';
import { eraseData, isOpen, loadSave, progressOf, store, visit, visited } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { CRUMB, DOOR, PHRASES, SCREEN, SPOTS, cast, findsOf, flameOf, hang, misfit, nextDrum, reach, shadowsNow, showNext } from '../src/sim-house';
import { play, type Who } from './house-players';

const no: Input = { x: 0, jump: false, dash: false }, rooms: [string, number][] = [['A', 0], ['A', 1], ['A', 2], ['B', 0], ['B', 1], ['B', 2], ['C', 0]];
const HOUSE_STOPS = ['A', 'B', 'C'], houseRoom = (stop: string, turn = 0) => roomOf(node(stop).house, turn);
const enter = (stop: string, turn = 0) => { useHouse(houseRoom(stop, turn)!); return create(); };
const run = (s: State, sec: number, f: (s: State) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s)); seen.push(...s.events); } return seen; };
/** Lets go of nothing but himself: puts him down on a spot, standing. */
const stand = (s: State, x: number, y = 0) => Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true });

describe('the rooms', () => {
  it('are not in the list of levels, so nothing counts them', () => { for (const [stop, turn] of rooms) { const l = houseRoom(stop, turn)!; expect(levels).not.toContain(l); expect(levels.some(o => o.id === l.id)).toBe(false); } expect(levels.some(l => l.house)).toBe(false); enter('B'); expect(levelIndex).toBe(-1); useLevel(0); expect(level).toBe(levels[0]); });
  it('stand behind the three house stops of the board, under the same names', () => { expect(NODES.filter(n => n.kind === 'house').map(n => n.id)).toEqual(HOUSE_STOPS); for (const k of HOUSE_STOPS) expect(houseRoom(k)).toMatchObject({ name: node(k).name, line: node(k).line }); expect(houseRoom('1')).toBeNull(); });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const [stop, turn] of rooms) { const l = houseRoom(stop, turn)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('a level has no house in it', () => { useLevel(0); expect(create().house).toBeNull(); });
});

describe('everybody gets the gift', () => {
  // Late, clumsy, a child that does half of it wrong, and somebody who only ever fidgets. Nobody plays on purpose badly for longer than this.
  const most: [string, number, Who, number, number][] = rooms.flatMap(([stop, turn]) => ([['steady', 45, 30], ['late', 150, 70], ['clumsy', 90, 60], ['child', 130, 75], ['aimless', 170, 90]] as const).map(([w, all, half]) => [stop, turn, w, all, half] as [string, number, Who, number, number]));
  it.each(most)('house %s, creature %i: %s, all within %i s, half within %i s', (stop, turn, who, all, half) => {
    const t = Array.from({ length: 12 }, (_, i) => play(stop, who, i * 131 + 3, { turn }).t).sort((a, b) => a - b); expect(t[0]).toBeGreaterThan(4); expect(t[11]).toBeLessThan(all); expect(t[6]).toBeLessThan(half);
  });
  it('most ordinary visits take 10 to 45 seconds', () => { const t = rooms.flatMap(([stop, turn]) => (['late', 'clumsy'] as const).flatMap(w => [1, 2, 3, 4, 5, 6].map(k => play(stop, w, k * 17, { turn }).t))); expect(t.filter(v => v >= 10 && v <= 45).length / t.length).toBeGreaterThan(0.7); });
  it('and can walk out again', () => { for (const [stop, turn] of rooms) { const { s, seen } = play(stop, 'steady', 5, { turn, leave: true }); expect(s.house!.left, stop).toBe(true); expect(seen.filter(e => e.type === 'gift')).toHaveLength(1); expect(seen.filter(e => e.type === 'leave')).toHaveLength(1); } });
  it('the same visit twice is the same visit', () => { for (const [stop, turn] of rooms) { const a = play(stop, 'clumsy', 8, { turn }), b = play(stop, 'clumsy', 8, { turn }); expect(b.t).toBe(a.t); expect(b.s.house).toEqual(a.s.house); } });
  it('a copy goes its own way', () => { for (const [stop, turn] of rooms) { const s = enter(stop, turn); run(s, 1); const c = clone(s), before = JSON.stringify(s.house); run(c, 3, () => ({ x: 1, jump: true, dash: false })); expect(JSON.stringify(s.house)).toBe(before); expect(JSON.stringify(c.house)).not.toBe(before); } });
});

describe('the door', () => {
  it('lets him go at any time, but not by brushing past it', () => {
    const s = enter('C'); stand(s, 0.5); run(s, DOOR.shy * 0.6, () => ({ x: -1, jump: false, dash: false })); expect(s.house!.left).toBe(false); run(s, 0.2); run(s, DOOR.shy * 0.6, () => ({ x: -1, jump: false, dash: false })); expect(s.house!.left).toBe(false);
    const seen = run(s, 2, () => ({ x: -1, jump: false, dash: false })); expect(seen.filter(e => e.type === 'leave')).toHaveLength(1); expect(seen.some(e => e.type === 'gift')).toBe(false);
  });
  it('is quick once the house has given its gift', () => { const s = enter('C'); s.house!.gift = 1; stand(s, 0.5); expect(run(s, 0.3, () => ({ x: -1, jump: false, dash: false })).some(e => e.type === 'leave')).toBe(true); });
});

describe('A, the Shadow House', () => {
  it('a shadow falls on the line from his flame through the scrap', () => {
    const f = { x: 3, y: 1 }, p = { x: 4, y: 2, z: SCREEN.z / 2 }; expect(cast(f, p)).toEqual({ x: 5, y: 3 }); expect(cast(f, { ...p, z: SCREEN.z })).toEqual({ x: 4, y: 2 });
  });
  it.each([0, 1, 2])('creature %i: from the right place all fits perfectly, and only from round there', turn => SPOTS[turn].forEach((at, n) => {
    const h = hang(turn, n), c = CREATURES[turn]; expect(misfit(flameOf(at), h, c)).toBeLessThan(1e-9); h.forEach((p, i) => { const q = cast(flameOf(at), p); expect(q.x).toBeCloseTo(at.to.x + c.parts[i].at[0]); expect(q.y).toBeCloseTo(at.to.y + c.parts[i].at[1]); });
    for (const d of [-0.9, 0.9]) expect(misfit(flameOf({ x: at.x + d, y: at.y }), h, c)).toBeLessThan(SCREEN.fits); for (const d of [-3, 3]) expect(misfit(flameOf({ x: at.x + d, y: at.y }), h, c)).toBeGreaterThan(SCREEN.fits + SCREEN.eased * 0.2); expect(misfit(flameOf({ x: at.x, y: at.y + (at.y > 1 ? -1.7 : 1.7) }), h, c)).toBeGreaterThan(SCREEN.fits);
    // Scraps hang between him and the screen, and the creature is on the screen.
    for (const p of h) { expect(p.z).toBeLessThan(-1); expect(p.z).toBeGreaterThan(SCREEN.z); expect(p.y).toBeGreaterThan(0.3); expect(p.y).toBeLessThan(8.6); }
    for (const p of c.parts) for (const r of p.rings) for (const [x, y] of r) { const X = at.to.x + p.at[0] + x, Y = at.to.y + p.at[1] + y; expect(X).toBeGreaterThan(SCREEN.x0); expect(X).toBeLessThan(SCREEN.x1); expect(Y).toBeGreaterThan(SCREEN.y0); expect(Y).toBeLessThan(SCREEN.y1); }
  }));
  it('comes alive only when he stands still, and is drawn whole then', () => {
    const s = enter('A'); stand(s, 6.4); run(s, 0.2); expect(s.house!.shadow!.found).toBe(0); const seen = run(s, 0.5); expect(seen.filter(e => e.type === 'alive')).toHaveLength(1); const q = s.house!.shadow!, now = shadowsNow(q, flameOf(s)); expect(now.whole).toBe(1); CREATURES[0].parts.forEach((p, i) => { expect(now.at[i].x - now.mid.x).toBeCloseTo(p.at[0]); expect(now.at[i].y - now.mid.y).toBeCloseTo(p.at[1]); });
  });
  it('whoever never stops, or only hops, is met too', () => { for (const turn of [0, 1, 2]) for (const jump of [false, true]) { const s = enter('A', turn); let d = 1; run(s, 85, s => { if (s.x > 11.5) d = -1; if (s.x < 1.6) d = 1; return { x: d, jump: jump && s.t % 0.8 < 0.3, dash: false }; }); expect(s.house!.gift, `creature ${turn}`).toBeGreaterThan(0); } });
  it('running past does not wake it', () => { const s = enter('A'); run(s, 1.4, () => ({ x: 1, jump: false, dash: false })); expect(s.house!.shadow!.found).toBe(0); });
  it('gets warmer on the way, each step told once', () => { const s = enter('A'), seen = run(s, 0.55, () => ({ x: 1, jump: false, dash: false })).filter(e => e.type === 'warmer'); expect(seen.length).toBeGreaterThan(0); expect(seen.map(e => e.n)).toEqual([...new Set(seen.map(e => e.n))].sort()); });
  it('whoever has looked for very long is met wherever he stands', () => { for (const turn of [0, 1, 2]) { const s = enter('A', turn); for (let n = 0; n < findsOf(turn); n++) run(s, 75); expect(s.house!.gift, `creature ${turn}`).toBeGreaterThan(0); } expect(reach({ found: 0, awake: -1, misfit: 9, warm: 0, step: 0, still: 0, search: 0 })).toBe(SCREEN.fits); });
  it('its creatures are what the scarf knows', () => { expect(CREATURES.map(c => c.id)).toEqual(['hare', 'snail', 'whale']); expect(SPOTS).toHaveLength(CREATURES.length); });
});

describe('B, the Moth Nursery', () => {
  it('a cold child follows once it is warm, and is lost if he runs off, where it can be fetched', () => {
    const s = enter('B'), c = s.house!.moths![0]; stand(s, c.x); expect(run(s, 0.3).some(e => e.type === 'join')).toBe(false); expect(run(s, 0.4).filter(e => e.type === 'join').length).toBeGreaterThan(0); expect(c.mode).toBe('follow');
    stand(s, 20, 2.7); expect(run(s, 0.1).some(e => e.type === 'lost')).toBe(true); expect(c.mode).toBe('wait'); run(s, 2); expect(c.x).toBeLessThan(12); stand(s, c.x); run(s, 1); expect(c.mode).toBe('follow');
  });
  it('a child left alone for long comes by itself', () => { const s = enter('B'); stand(s, 1); run(s, 30); expect(s.house!.moths!.every(c => c.mode === 'follow')).toBe(true); });
  it('all five are tucked in one after the other, and then Crumb gets up', () => {
    const { s, seen } = play('B', 'steady', 2, { stay: 2 }); expect(seen.filter(e => e.type === 'tucked').map(e => e.i).sort()).toEqual([0, 1, 2, 3, 4]); const all = s.house!.moths!; expect(all.map(c => c.mode)).toEqual(all.map((_, i) => (i === CRUMB ? 'yours' : 'asleep'))); expect(Math.hypot(all[CRUMB].x - s.x, all[CRUMB].y - s.y)).toBeLessThan(3);
  });
  it('comes to pass again: with him already she stays up, and if she lives at home she sleeps like the others', () => {
    for (const [turn, beds, last] of [[1, [0, 1, 2, 3], 'yours'], [2, [0, 1, 2, 3, 4], 'asleep']] as const) {
      const s = enter('B', turn); expect(s.house!.moths![CRUMB].mode).toBe(turn === 1 ? 'yours' : 'wait'); if (turn === 1) { run(s, 1); expect(Math.hypot(s.house!.moths![CRUMB].x - s.x, s.house!.moths![CRUMB].y - s.y)).toBeLessThan(3); }
      const r = play('B', 'steady', 2, { turn, stay: 2 }); expect(r.seen.filter(e => e.type === 'tucked').map(e => e.i).sort()).toEqual(beds); expect(r.seen.filter(e => e.type === 'gift')).toHaveLength(1); expect(r.s.house!.moths!.map(c => c.mode)).toEqual([0, 1, 2, 3].map(() => 'asleep').concat(last));
    }
  });
  it('every bed stands on a step he can walk up to, and every child where he can reach it', () => { enter('B'); const top = (x: number) => Math.max(...level.solids.filter(o => x > o.x && x < o.x + o.w && o.y + o.h < 9).map(o => o.y + o.h)); for (const b of BEDS) expect(b.y - top(b.x)).toBeCloseTo(0.85); for (const c of COLD) expect(c.y - top(c.x)).toBeLessThan(1.4); expect(BEDS).toHaveLength(COLD.length); });
});

describe('C, the Drum House', () => {
  /** Puts him down on a drum from just above it. */
  const hit = (s: State, i: number) => { Object.assign(s, { x: DRUM_AT[i].x, y: DRUM_AT[i].y + 0.6, vx: 0, vy: -7, grounded: false }); return run(s, 0.12); };
  it('the phrases grow and are together the tune that joins the map', () => { expect(PHRASES[PHRASES.length - 1][1]).toBe(HOUSE_TUNE.length); expect(PHRASES[0]).toEqual([0, 2]); let to = 0; for (const [a, b] of PHRASES) { expect(a).toBeLessThanOrEqual(to); expect(b).toBeGreaterThan(to); to = b; } expect(DRUM_AT).toHaveLength(HOUSE_DRUMS.length); });
  it('the right drums play it through, a wrong one is only funny and the tune waits', () => {
    const s = enter('C'), d = s.house!.drums!, notes: number[] = [];
    PHRASES.forEach(([from, to], n) => { for (let k = from; k < to; k++) { const i = HOUSE_TUNE[k][1]; expect(nextDrum(d)).toBe(i); const wrong = [0, 1, 2, 3, 4].find(w => w !== i && w !== d.last)!, got = hit(s, wrong).find(e => e.type === 'note')!; expect(got).toMatchObject({ i: wrong, n: 0 }); expect(d.at).toBe(k - from); const e = hit(s, i).find(e => e.type === 'note')!; expect(e).toMatchObject({ i, n: 1 }); notes.push(i); } expect(d.phrase).toBe(n + 1); });
    expect(notes).toHaveLength(PHRASES.reduce((a, [x, y]) => a + y - x, 0)); expect(s.house!.gift).toBeGreaterThan(0); expect(nextDrum(d)).toBe(-1);
  });
  it('hums what is still to be played, and shows the drum to those who wait', () => { const s = enter('C'), d = s.house!.drums!; expect(run(s, 3).filter(e => e.type === 'hum').map(e => e.i)).toEqual([0, 2]); expect(showNext(d)).toBeGreaterThan(0); run(s, 1.5); expect(showNext(d)).toBe(1); hit(s, 0); run(s, 0.1); expect(run(s, 9, () => no).filter(e => e.type === 'hum').map(e => e.i)[0]).toBe(2); });
  it('one bounce carries him to the next drum, and a second landing on the same one lets him stand', () => {
    const s = enter('C'); hit(s, 1); expect(s.vy).toBeGreaterThan(0); run(s, 0.5, s => ({ x: Math.sign(DRUM_AT[2].x - s.x), jump: false, dash: false })); expect(Math.abs(s.x - DRUM_AT[2].x)).toBeLessThan(DRUM_WIDE); const t = enter('C'); hit(t, 4); run(t, 4); expect(t.grounded).toBe(true); expect(t.y).toBeCloseTo(DRUM_AT[4].y);
  });
});

describe('what is kept', () => {
  const box = (first: Record<string, string> = {}) => { const m = new Map(Object.entries(first)); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, String(v)), removeItem: (k: string) => void m.delete(k) }); return m; };
  afterEach(() => { forgetGifts(); vi.unstubAllGlobals(); });
  it('a visit is kept at once, counts on the board, and only the first is news', () => {
    box(); const s = loadSave(); expect(visited(s, 'B')).toBe(false); expect(visit(s, 'B')).toBe(true); expect(visit(s, 'B')).toBe(false); const again = loadSave(); expect(visited(again, 'B')).toBe(true); expect(progressOf(again).done.has('B')).toBe(true); expect(again.records).toEqual({});
  });
  it('a house opens nothing and shuts nothing', () => { box(); const s = loadSave(), open = levels.map((_, i) => isOpen(s, i)); for (const k of HOUSE_STOPS) visit(s, k); expect(levels.map((_, i) => isOpen(s, i))).toEqual(open); });
  it('two tabs do not take each other\u2019s gifts', () => { box(); const a = loadSave(), b = loadSave(); visit(a, 'A', 'hare'); visit(b, 'A', 'snail'); visit(b, 'C'); store(a); const s = loadSave(); expect(found(s)).toEqual(['hare', 'snail']); expect(['A', 'B', 'C'].map(k => visited(s, k))).toEqual([true, false, true]); });
  it('an older page that forgets them does not lose them', () => { const m = box(); visit(loadSave(), 'A', 'whale'); const d = JSON.parse(m.get('lampling.world1')!); m.set('lampling.world1', JSON.stringify({ ...d, open: [] })); expect(found(loadSave())).toEqual(['whale']); m.delete('lampling.world1'); expect(visited(loadSave(), 'A')).toBe(false); });
  it.each(['', '{', '7', '"x"', '{"a":1}', '[1,null,"house:Z","house:","shadow:9","orchard","pass:3"]'])('a damaged copy does no harm: %s', text => { box({ 'lampling.world1': '{"v":3,"open":["house:C"]}', 'lampling.world1.houses': text, 'lampling.scarf': text, 'lampling.crumb': text }); const s = loadSave(); expect(s.open).toEqual(['house:C']); readGifts(s); expect(gifts).toMatchObject({ scarf: '', crumb: false }); visit(s, 'B'); readGifts(s); expect(gifts.crumb).toBe(true); });
  it('the first creature is the hare, then each he has not found, then the one after the one he wears', () => {
    box(); const s = loadSave(); readGifts(s); for (const want of [0, 1, 2]) { expect(nextShadow(s)).toBe(want); visit(s, 'A', CREATURES[want].id); wear(s, CREATURES[want].id); expect(gifts.scarf).toBe(CREATURES[want].id); } expect(nextShadow(s)).toBe(0); wear(s, 'hare'); expect(nextShadow(s)).toBe(1); wear(s, ''); expect(gifts.scarf).toBe(''); expect(nextShadow(s)).toBe(0);
  });
  it('what he chose survives a reload, and what is not his is not worn', () => { box(); let s = loadSave(); visit(s, 'A', 'hare'); visit(s, 'B'); readGifts(s); expect(gifts).toMatchObject({ scarf: 'hare', crumb: true }); wear(s, ''); bringCrumb(s, false); s = loadSave(); Object.assign(gifts, { scarf: 'x', crumb: true }); readGifts(s); expect(gifts).toMatchObject({ scarf: '', crumb: false }); wear(s, 'whale'); expect(gifts.scarf).toBe('hare'); bringCrumb(s, true); expect(gifts.crumb).toBe(true); });
  it('the Nursery knows who is up: nobody yet, Crumb with him, Crumb at home', () => { box(); const s = loadSave(); readGifts(s); expect(HOUSES.moths.turn!(s, 'B')).toBe(0); visit(s, 'B'); readGifts(s); expect(HOUSES.moths.turn!(s, 'B')).toBe(1); bringCrumb(s, false); expect(HOUSES.moths.turn!(s, 'B')).toBe(2); expect(HOUSES.shadow.turn!(s, 'A')).toBe(nextShadow(s)); expect(new Set([0, 1, 2].map(k => houseRoom('B', k))).size).toBe(3); });
  it('a choice counts at once, also where an older one can be read but nothing written', () => { const m = box(); const s = loadSave(); visit(s, 'B'); visit(s, 'A', 'hare'); m.set('lampling.crumb', 'home'); m.set('lampling.scarf', 'plain'); readGifts(s); expect(gifts).toMatchObject({ scarf: '', crumb: false }); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem() { throw new Error('full'); }, removeItem() {} }); bringCrumb(s, true); wear(s, 'hare'); expect(gifts).toMatchObject({ scarf: 'hare', crumb: true }); });
  it('starting over forgets all of it', () => { const m = box(); let s = loadSave(); visit(s, 'A', 'hare'); visit(s, 'B'); wear(s, 'hare'); bringCrumb(s, false); s = eraseData(); forgetGifts(); expect([...m.keys()]).toEqual([]); expect(gifts).toMatchObject({ scarf: '', crumb: false }); s = loadSave(); expect(HOUSE_STOPS.some(k => visited(s, k))).toBe(false); });
  it('works where nothing may be kept', () => { vi.stubGlobal('localStorage', { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } }); const s = loadSave(); expect(visit(s, 'B')).toBe(true); expect(visit(s, 'A', 'hare')).toBe(true); bringCrumb(s, false); wear(s, 'hare'); expect(gifts).toMatchObject({ scarf: 'hare', crumb: false }); });
});
