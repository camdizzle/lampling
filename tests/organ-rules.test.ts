import { afterEach, expect, it } from 'vitest';
import { level, levels, pipedPlaces, useLevel } from '../src/level';
import { create, step, type Input, type State } from '../src/sim';
pipedPlaces(true);
const at = (id: string) => { useLevel(levels.findIndex(l => l.id === id)); return create(); };
const nth = (kind: string, n = 0) => level.solids.flatMap((o, i) => (o.kind === kind ? [i] : []))[n];
const go = (s: State, n: number, inp: Partial<Input> = {}) => { const seen: string[] = []; for (let i = 0; i < n; i++) { step(s, { x: 0, jump: false, dash: false, ...inp }); seen.push(...s.events.map(e => e.type)); } return seen; };
let undo: (() => void) | null = null; afterEach(() => { undo?.(); undo = null; });

it('a second stop starts the time again, though the first is still running; standing on one does not', () => {
  const s = at('windchest'), q = s.noon!.organ!, [a, b] = level.stops!;
  Object.assign(s, { x: a.x, y: a.y }); go(s, 120); expect(q.stop).toBeCloseTo(7, 0);
  Object.assign(s, { x: b.x, y: b.y }); go(s, 2); expect(q.stop).toBeGreaterThan(7.9);
  go(s, 120); expect(q.stop).toBeLessThan(7.1);
});
it('a dash onto a key ends in one throw, not in a rattle', () => {
  const s = at('maze'), o = level.solids[nth('key')]; Object.assign(s, { x: o.x - 1.6, y: o.y + o.h, grounded: true, hasDash: true, canDash: true, face: 1, safe: 9 });
  const seen = go(s, 40, { dash: true }); expect(seen).toContain('dash'); expect(seen.filter(e => e === 'organ-key').length).toBe(1); expect(s.y).toBeGreaterThan(o.y + o.h + 0.3);
});
it('a vane stops under a ceiling and does not squeeze him out sideways', () => {
  const s = at('contrary'), i = nth('vane'), o = level.solids[i], n = s.noon!; s.enemies.forEach(e => (e.alive = false));
  Object.assign(s, { x: o.x + 1.7, y: o.y + o.h, grounded: true, ride: i, safe: 99 }); const x = s.x, roof = 9.5;
  go(s, 600); expect(n.organ!.turn[i]).toBe(0); expect(s.x).toBeCloseTo(x, 1); expect(s.ride).toBe(i); expect(s.y).toBeLessThan(roof - 1); expect(s.y).toBeGreaterThan(roof - 1.6);
});
it('a vane that goes home does not snatch up whoever is under it', () => {
  const s = at('contrary'), i = nth('vane'), o = level.solids[i], n = s.noon!; const ground = level.solids.find(g => g.kind === 'ground' && g.x < o.x + 1.7 && g.x + g.w > o.x + 1.7 && g.y + g.h <= o.y)!;
  const old = o.y; o.y += 3; undo = () => { o.y = old; }; n.y[i] = n.py[i] = -4; n.organ!.idle[i] = 4.499;
  Object.assign(s, { x: o.x + 1.7, y: ground.y + ground.h, grounded: true, safe: 9 }); expect(go(s, 3)).toContain('vane-home'); expect(s.y).toBeCloseTo(ground.y + ground.h, 1);
});
it('being hurt off a vane does not turn it; jumping off does', () => {
  const run = (hurt: boolean) => { const s = at('contrary'), i = nth('vane'), o = level.solids[i]; Object.assign(s, { x: o.x + 1.7, y: o.y + o.h, grounded: true, ride: i }); go(s, 30); if (hurt) { Object.assign(s, { vy: 8, stun: 0.22, ride: -1, grounded: false, safe: 1.5 }); go(s, 3); } else go(s, 4, { jump: true }); return s.noon!.organ!.turn[i]; };
  expect([run(true), run(false)]).toEqual([0, 1]);
});
it('a bright light puts out a reed at its full height', () => {
  const s = at('bright'), i = level.spawns.findIndex(p => p.kind === 'reed'), p = level.spawns[i], e = s.enemies[i];
  Object.assign(s, { x: p.x, y: p.y, grounded: true }); e.clock = 0.6 * (p.every ?? 4.2); s.safe = 9; go(s, 2); expect(e.y).toBeGreaterThan(p.y + 1.6); s.noon!.organ!.bright = 5; go(s, 4); expect(e.alive).toBe(false); expect(s.hp).toBe(3);
});
