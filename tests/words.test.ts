import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { LevelRecord, SaveData } from '../src/contracts';
import { SEATED, WORLDS, indexOfLevel, levels, useLevel, worldOf } from '../src/level';
import { PLAYED, node } from '../src/boards/one/web';
import { TWO } from '../src/boards/two/web';
import { seeDrafts, webOf } from '../src/boards/webs';
import { isOpen, loadSave, progressOf, record, store } from '../src/save';
import { create } from '../src/sim';
import { duskNews, endWords, ended, greeting, heardNews, unlit } from '../src/world-words';

// Many whole plays in one test: on a busy machine that takes longer than the usual five seconds.
vi.setConfig({ testTimeout: 120000 });

const KEY = 'lampling.world1', FIRST = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs'], SECOND = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'hours', 'flats', 'legs'], ONE = PLAYED.map(k => node(k).level!);
let kept: Record<string, string> = {};
const box = (d: unknown) => { kept = d ? { [KEY]: JSON.stringify(d) } : {}; vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, removeItem: (k: string) => { delete kept[k]; } }); };
const rec = (): LevelRecord => ({ done: true, time: 50, blooms: 1, motes: 1, relics: [true, false, false] }), recs = (ids: string[]) => Object.fromEntries(ids.map(k => [k, rec()]));
const from = (d: unknown) => { box(d); return loadSave(); }, now = (ids: string[], open: string[] = []) => from({ v: 3, place: 'orchard', spot: '1', open, records: recs(ids) });
/** Finishes a level and returns the card's words, as main.ts asks for them. */
const card = (d: SaveData, k: string) => {
  const i = indexOfLevel(k), w = worldOf(i); useLevel(i); const r = record(d, i, create());
  return endWords(d, { level: k, first: r.first, best: r.best, newBest: r.newBest, opened: r.opened.filter(o => worldOf(o) === w).map(o => levels[o].name), gates: r.gates, last: i === WORLDS[w][1], world: w, untimed: false });
};
afterEach(() => vi.unstubAllGlobals());


describe('the news of the dusk', () => {
  const FOUR = 'The dusk has crept back over four places you have never seen.';
  it.each([['the old World 1', undefined, FIRST.slice(0, 4)], ['everything there was, first order', undefined, FIRST], ['everything there was, second order', 2, SECOND], ['the old World 1 and the reef', 2, SECOND.slice(0, 5)]] as const)('%s: said once, four places', (_, v, ids) => {
    const d = from({ v, at: 0, records: recs([...ids]) }); expect(greeting(d)).toBe(FOUR); expect(isOpen(d, WORLDS[1][0])).toBe(true); for (const k of ['downs', 'sorting', 'fall', 'hauler']) expect(isOpen(d, indexOfLevel(k)), k).toBe(true);
    expect(heardNews(d)).toBe(true); store(d); const t = loadSave(); expect(heardNews(t)).toBe(false); expect(greeting(t)).not.toBe(FOUR); expect(greeting(t)).toBe(ids.includes('legs' as never) ? 'Old Vigil is asleep, but a ship still tows the dusk.' : 'Welcome back. The lamps you lit are still burning.');
  });
  it('not for somebody new, nor for half of the old World 1, nor after the ship', () => {
    expect(duskNews(from(null))).toBeNull(); for (let n = 1; n < 4; n++) expect(duskNews(from({ at: 0, records: recs(FIRST.slice(0, n)) })), `${n}`).toBeNull(); expect(duskNews(now(ONE.slice(0, 7), ['bridge']))).toBeNull(); expect(duskNews(now([...ONE.filter(k => k !== 'fall')], ['reef']))).toBeNull();
  });
  it('counts only places he has never been to', () => {
    expect(duskNews(now(['orchard', 'downs', 'nest', 'glasshouse', 'harbor'], ['reef']))).toMatch(/over three places/); expect(duskNews(now(ONE.slice(0, 7), ['reef']))).toMatch(/over a place you/);
    const d = now(ONE.slice(0, 7), ['reef']); d.records.hauler = { ...rec(), done: false }; expect(duskNews(d)).toBeNull();
  });
});

describe('no line is wrong at any stage', () => {
  /** What a sentence claims, against the save. */
  const truth = (s: string, d: SaveData, first: boolean) => {
    const dark = unlit(d, 0).length, bright = unlit(d, 1).length;
    if (/Eight Great Lamps/.test(s)) expect(dark, s).toBe(0);
    if (/Every lamp is lit|The lamps are lit/.test(s)) expect(dark, s).toBe(0);
    if (/last dark place/.test(s)) expect([dark, first], s).toEqual([0, true]);
    if (/last bright place|whole land is asleep/.test(s)) expect(bright, s).toBe(0);
    if (/Good night/.test(s)) expect(bright, s).toBe(0);
    const awake = /(one|two|three|four|five) places? (are|is) still (wide awake|in daylight)/i.exec(s); if (awake) expect(['', 'one', 'two', 'three', 'four', 'five'][bright], s).toBe(awake[1].toLowerCase());
    if (/ship still tows|Dusk Hauler is waiting/.test(s)) expect([ended(d, 0), isOpen(d, indexOfLevel('hauler'))], s).toEqual([false, true]);
    if (/ship is home|eighth lamp burns/.test(s)) expect(ended(d, 0), s).toBe(true);
    if (/Old Vigil is asleep/.test(s)) expect(ended(d, 1), s).toBe(true);
    if (/the sea is not/.test(s)) expect(ended(d, 2), s).toBe(false);
    if (/small door stands open/.test(s)) expect(TWO.reached(progressOf(d, 1)).has('B'), s).toBe(true);
    if (/still noon/.test(s)) expect(ended(d, 1), s).toBe(false);
    if (/Both lanterns/.test(s)) expect(!!d.records.glasshouse?.done && !!d.records.harbor?.done, s).toBe(true);
    if (/One of the two lanterns/.test(s)) expect([d.records.glasshouse, d.records.harbor].filter(r => r?.done).length, s).toBe(1);
    if (/still curled/.test(s)) expect(d.records.nest?.done, s).toBeFalsy();
    const n = / (?:in the (?:garden|sky|snow|organ)|on the last road)/.test(s) ? null : /(One|Two|Three) places?.* still dark/.exec(s); if (n) expect(['', 'One', 'Two', 'Three'][dark], s).toBe(n[1]);
    const asleep = /(One|Two|Three) houses? still (has its lamp|have their lamps) on/.exec(s); if (asleep) expect([ended(d, 2), ['', 'One', 'Two', 'Three'][unlit(d, 2).length]], s).toEqual([true, asleep[1]]);
    if (/sitting where she always sat|everybody is home/.test(s)) expect([ended(d, 2), unlit(d, 2).length], s).toEqual([true, 0]);
    if (/The sky is dry/.test(s)) expect([ended(d, 4), unlit(d, 4).length], s).toEqual([true, 0]); const sky = /(One|Two|Three) places?.* still dark in the sky/.exec(s); if (sky) expect([ended(d, 4), ['', 'One', 'Two', 'Three'][unlit(d, 4).length]], s).toEqual([true, sky[1]]);
    if (/It is Wednesday/.test(s)) expect([ended(d, 5), unlit(d, 5).length], s).toEqual([true, 0]); const snow = /(One|Two|Three) places?.* still dark in the snow/.exec(s); if (snow) expect([ended(d, 5), ['', 'One', 'Two', 'Three'][unlit(d, 5).length]], s).toEqual([true, snow[1]]);
    if (/The organ is playing\. Some/.test(s)) expect([ended(d, 6), unlit(d, 6).length], s).toEqual([true, 0]); const organ = /(One|Two|Three) places?.* still dark in the organ/.exec(s); if (organ) expect([ended(d, 6), ['', 'One', 'Two', 'Three'][unlit(d, 6).length]], s).toEqual([true, organ[1]]);
    if (/Father Douse is asleep/.test(s)) expect(ended(d, 7), s).toBe(true); if (/lamp in all eight worlds is lit|last dark lamp there was/.test(s)) expect(WORLDS.map((_, w) => unlit(d, w).length), s).toEqual(WORLDS.map(() => 0)); const road = /(One|Two|Three) places?.* still dark on the last road/.exec(s); if (road) expect([ended(d, 7), ['', 'One', 'Two', 'Three'][unlit(d, 7).length]], s).toEqual([true, road[1]]);
    if (/watching where he puts/.test(s)) expect([ended(d, 3), unlit(d, 3).length], s).toEqual([true, 0]); const garden = /(One|Two|Three) places?.* still dark in the garden/.exec(s); if (garden) expect([ended(d, 3), ['', 'One', 'Two', 'Three'][unlit(d, 3).length]], s).toEqual([true, garden[1]]);
    expect(s).not.toMatch(/[\u2014]|undefined|\s$|Four (?!Million|places are still wide)|World 2/);
  };
  let seed = 7; const pick = (n: number) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  const starts: [string, () => SaveData][] = [['a new save', () => from(null)], ...[1, 2, 3, 4, 5, 7].map(n => [`an old save with ${n} done`, () => from({ at: 0, records: recs(FIRST.slice(0, n)) })] as [string, () => SaveData]), ['an old save with all eight done', () => from({ v: 2, at: 0, records: recs(SECOND) })]];
  const play = (make: () => SaveData) => {
    for (let run = 0; run < 20; run++) {
      let d = make(); for (let n = 0; n < 170; n++) {
        const can = levels.map((_, i) => i).filter(i => isOpen(d, i)), fresh = can.filter(i => !d.records[levels[i].id]?.done); if (!fresh.length) break; const from = pick(5) ? fresh : can, k = levels[from[pick(from.length)]].id, first = !d.records[k]?.done;
        const c = card(d, k); truth(c.head, d, first); truth(c.line, d, first); if (k === 'hauler') expect(c.line).toMatch(/rolled up/); d = loadSave(); truth(greeting(d), d, false);
      }
      expect(unlit(d, 0).length + unlit(d, 1).length).toBe(0); expect(greeting(d)).toBe(webOf(7) ? 'Good night. Father Douse is asleep, and you are the night light.' : webOf(6) ? 'The organ is playing. Some of it is even right.' : webOf(5) ? 'It is Wednesday. The snow has been let go.' : webOf(4) ? 'The sky is dry. It has been put back.' : webOf(3) ? 'Good morning. He is watching where he puts his feet.' : webOf(2) ? 'Good morning. She is sitting where she always sat.' : 'The lamps are lit and Old Vigil is asleep. Come in quietly.');
    }
  };
  it.each(starts)('%s, played on in many orders', (_, make) => play(make));
  describe('and on through World 3', () => { beforeAll(() => seeDrafts()); it.each(starts)('%s', (_, make) => play(make)); });
});

describe('the cards on the way through World 1', () => {
  it('a new game, one place after the other', () => {
    const d = from(null), say = (k: string) => { const c = card(d, k); return [c.head, c.line]; };
    expect(say('orchard')).toEqual(['Dawn breaks', 'A new path is open: The Snoring Downs.']);
    expect(say('downs')[1]).toBe('A new path is open: The Old Sorting House. Beyond the hills, a small house has its lamp on.'); expect(say('sorting')).toEqual(['Dawn breaks', 'A new path is open: The Falling Wood.']);
    expect(say('fall')[1]).toBe('A new path is open: The Clockwork Nest. Behind the tree, somebody has left a door open.');
    expect(say('nest')[1]).toMatch(/lets go of the great wheel, and down below a bridge begins to turn\.$/); expect(say('nest')[1]).toBe('');
    expect(say('glasshouse')[1]).toBe('One of the two lanterns at Tallow Keep is burning now.'); expect(say('harbor')[1]).toBe('Both lanterns burn at Tallow Keep. The Dusk Hauler is waiting.');
    expect(isOpen(d, WORLDS[1][0])).toBe(false); expect(say('hauler')).toEqual(['Every lamp is lit', 'The eighth lamp burns again, and the dusk is rolled up and tied with a bow.']); expect(isOpen(d, WORLDS[1][0])).toBe(true);
  });
  it('somebody who walked past two dark places before the levels opened in their order lights them at the end', () => {
    const d = now(['orchard', 'sorting', 'nest', 'glasshouse', 'harbor', 'hauler']), say = (k: string) => { const c = card(d, k); return [c.head, c.line]; };
    expect(greeting(d)).toBe('The ship is home. Two places you walked past are still dark.'); expect(say('downs')[1]).toBe('One place is still dark.'); expect(say('fall')[1]).toBe('That was the last dark place. Eight Great Lamps, all burning.'); expect(say('hauler')[0]).toBe('Every lamp is lit');
  });
  it('a road to a house is news too, once, and only when it opens now', () => {
    const d = now(['orchard']); expect(card(d, 'downs').line).toBe('A new path is open: The Old Sorting House. Beyond the hills, a small house has its lamp on.'); expect(card(d, 'sorting').line).toBe('A new path is open: The Falling Wood.'); expect(card(d, 'fall').line).toBe('A new path is open: The Clockwork Nest. Behind the tree, somebody has left a door open.'); expect(card(d, 'fall').line).toBe('');
    expect(card(now(['orchard', 'sorting']), 'downs').line).toBe(''); expect(card(now(['orchard', 'downs', 'sorting'], ['house:B']), 'fall').line).toBe('A new path is open: The Clockwork Nest.');
  });
  it('an old save whose bridge has turned long ago: the Nest is not told as if it turned now', () => { const d = from({ at: 3, records: recs(FIRST.slice(0, 3)) }), c = card(d, 'nest'); expect(c.line).toBe('Mother Hush was never angry, only cold. Now the Keep is open, and the Dusk Hauler is waiting.'); });
  it('whoever came to World 8 by a lantern is not told that every lamp burns', () => { const eight = levels.filter((_, i) => worldOf(i) === 7).map(l => l.id), some = now(['orchard', ...eight.slice(0, -1)], ['engines']); expect(card(some, 'darkhouse').line).toMatch(/One small lamp stands beside his bed/); const whole = now(levels.map(l => l.id).slice(0, -1), ['reef']); expect(card(whole, 'darkhouse').line).toMatch(/Every lamp in all eight worlds is lit/); });
  it('World 2 ends as it did', () => { const all = levels.slice(WORLDS[1][0]).map(l => l.id), d = now([...ONE, ...all.slice(0, -1)], ['reef']); expect(card(d, 'legs')).toEqual({ head: 'Good night', line: 'Old Vigil has closed both eyes. When morning comes, it will come by itself.' }); const o = now(all.filter(k => k !== 'hours'), ['reef', 'hours', 'flats']); expect(card(o, 'hours').line).toBe('That was the last bright place. Now the whole land is asleep.'); });
});

it('the last scene of World 2 keeps its 24 seats', () => { expect(SEATED).toHaveLength(8); expect(SEATED.flatMap(id => levels[indexOfLevel(id)].relics)).toHaveLength(24); for (const id of ['downs', 'sorting', 'fall', 'hauler']) expect(SEATED).not.toContain(id); });
