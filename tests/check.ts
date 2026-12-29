import { expect, it } from 'vitest';
import { levels } from '../src/level';
import { playthrough } from '../tools/bot';

/** What every level must satisfy. */
export function checkLevel(id: string) {
  const l = levels.find(x => x.id === id)!;
  it(`${id}: every flower, post and mote sits in open space, inside the coloured world`, () => {
    for (const p of [...l.motes, ...l.relics, ...[...l.blooms, ...l.posts].map(b => ({ x: b.x, y: b.y + 0.5 }))]) {
      expect(l.solids.filter(o => (o.side === undefined || o.side === ((p as { side?: number }).side ?? 0)) && (o.kind === 'ground' || o.kind === 'leaf' || o.kind === 'crumble') && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h), JSON.stringify(p)).toEqual([]);
      expect(l.solids.filter(o => o.kind === 'hill' && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h + ([...l.motes, ...l.relics].includes(p) ? o.my! : 0)), JSON.stringify(p)).toEqual([]);
      expect(p.x).toBeGreaterThan(-20); expect(p.x).toBeLessThan(255); expect(p.y).toBeGreaterThan(-14); // the map of colour ends at -12 and holds its last row below that
      expect(p.y).toBeLessThan(45);
    }
  });
  it(`${id}: flowers, posts and the lamp stand on something`, () => {
    for (const p of [...l.blooms, ...l.posts, l.goal]) expect(l.solids.some(o => (o.kind === 'ground' || o.kind === 'hill' || o.kind === 'leaf') && p.x >= o.x && p.x <= o.x + o.w && Math.abs(o.y + o.h - p.y) < 0.01), JSON.stringify(p)).toBe(true);
  });
  it(`${id}: sleepwalkers doze on a floor that stays, with nobody coming back to life beside them`, () => {
    for (const w of l.spawns.filter(x => x.roams)) {
      expect(['squint', 'peep', 'snuffer', 'stamper', 'cup', 'bolster'], JSON.stringify(w)).toContain(w.kind);
      expect(l.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && o.wake === undefined && o.side !== 1 && w.x > o.x + 0.3 && w.x < o.x + o.w - 0.3 && Math.abs(o.y + o.h - w.y) < 0.01), JSON.stringify(w)).toBe(true);
      for (const p of [l.start, ...l.posts]) expect(Math.abs(p.x - w.x) > 3 || Math.abs(p.y - w.y) > 2, `${JSON.stringify(w)} is on top of ${JSON.stringify(p)}`).toBe(true);
    }
  });
  it(`${id}: can be finished unhurt with every Old Flame`, () => {
    const r = playthrough(id); expect(r.stuck).toBeNull(); expect(r.state.won).toBe(true); expect(r.state.hp).toBe(3); expect(r.state.relics.every(Boolean)).toBe(true); expect(r.state.falls).toBe(0);
  }, 900000); // a minute or so for the longest ones; more on a busy machine
}
