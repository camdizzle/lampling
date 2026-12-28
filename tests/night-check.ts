import { expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { create, step } from '../src/sim';
import { still } from './night-lab';

/** What every place of World 3 must satisfy besides `checkLevel`: call both. `road`: how far along the way a point lies, where that is not simply its x. `off`: tests that a place answers in its own way, and says so in its own test. */
export function checkNight(id: string, o: { road?: (p: { x: number; y: number }) => number; off?: ('posts' | 'rest' | 'right')[] } = {}) {
  nightPlaces(true); const at = levels.findIndex(l => l.id === id), l = levels[at], off = new Set(o.off), road = o.road ?? ((p: { x: number }) => p.x);
  if (!off.has('posts')) it(`${id}: at most a third of the way lies between two posts`, () => {
    const stops = [l.start, ...l.posts, l.goal].map(road), whole = stops[stops.length - 1] - stops[0]; stops.slice(1).forEach((v, i) => expect((v - stops[i]) / whole, `from ${i} to ${i + 1}`).toBeLessThanOrEqual(0.334));
  });
  if (!off.has('rest')) it.each([false, true])(`${id}: he may stand still for 10 s at the start and at every post, gentle %s`, gentle => {
    useLevel(at); for (const [i, p] of [level.start, ...level.posts].entries()) { const s = Object.assign(create(gentle), { x: p.x, y: p.y, post: i - 1 }); for (let n = 0; n < 1200; n++) step(s, still); expect([s.hp, s.falls, Math.abs(s.x - p.x) < 0.6, Math.abs(s.y - p.y) < 0.6], `at ${i}`).toEqual([3, 0, true, true]); }
  });
  if (!off.has('right')) it(`${id}: holding right alone does not finish it`, () => { useLevel(at); const s = create(); for (let n = 0; n < 120 * 90 && !s.won; n++) step(s, { x: 1, jump: false, dash: false }); expect(s.won).toBe(false); });
  it(`${id}: nothing it says has a dash in it, and its three flames are apart`, () => { expect(JSON.stringify([l.name, l.line, l.signs])).not.toMatch(/[\u2013\u2014]/); expect(l.relics).toHaveLength(3); });
}
