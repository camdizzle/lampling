import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { level, levels, useLevel } from '../src/level';
import { VIGIL, carry, create, step, type State } from '../src/sim';
import { isOpen, loadSave } from '../src/save';
import { nearFirst } from '../src/sorting';

const LEGS = levels.findIndex(l => l.id === 'legs'), go = (s: State, to: number, near = 0.15) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x));
/** Tends the flowers, steps out from under the bill, and in a yawn goes to `seat` (null: stays away). Returns the seconds it took, or 0. */
function fight(s: State, seat: number | null, limit = 90) {
  const fl = level.boss!.flowers!;
  for (let n = 0; n < limit * 120; n++) {
    const v = s.vigil!; if (v.mode === 'calm') return n / 120;
    const dark = fl.filter(i => s.glow[i] <= 0).sort((a, b) => Math.abs(level.blooms[a].x - s.x) - Math.abs(level.blooms[b].x - s.x))[0];
    const x = v.mode === 'yawn' ? go(s, seat ?? 152) : v.mode === 'tilt' && Math.abs(s.x - v.px) < 1.8 ? Math.sign(s.x - v.px) || 1 : dark === undefined ? 0 : go(s, level.blooms[dark].x);
    step(s, { x, jump: false, dash: false });
  }
  return 0;
}
const arena = (gentle = false) => Object.assign(create(gentle), { x: 153, y: 34, post: level.posts.length - 1 });

describe('Old Vigil', () => {
  beforeEach(() => useLevel(LEGS));
  it.each([160, 161, 163, 164.5, 166, 167.5])('is put to bed by whoever sits with him at x %f, bell or head', x => { const t = fight(arena(), x); expect(t).toBeGreaterThan(0); expect(t).toBeLessThan(75); });
  it('is not put to bed from the far side of the arena', () => { expect(fight(arena(), null, 60)).toBe(0); });
  it('in gentle mode keeps yawning until somebody comes', () => {
    const s = arena(true); for (let n = 0; n < 240; n++) step(s, { x: 0, jump: false, dash: false }); Object.assign(s.vigil!, { mode: 'yawn', t: 0 }); s.x = 152;
    for (let n = 0; n < 120 * 20; n++) step(s, { x: 0, jump: false, dash: false }); expect(s.vigil!.mode).toBe('yawn'); expect(s.vigil!.t).toBeLessThan(VIGIL.yawn);
    for (let n = 0; n < 120 * 3; n++) step(s, { x: go(s, 160.5), jump: false, dash: false }); expect(s.vigil!.hp).toBe(2);
  });
  it.each([[true, 1], [false, 3]])('gentle %s: after the last flame goes out, %i suns are up', (gentle, hp) => {
    const s = arena(gentle); s.vigil!.hp = 1; let back = false; for (let n = 0; n < 120 * 60 && !back; n++) { step(s, { x: 0, jump: false, dash: false }); back = s.events.some(e => e.type === 'respawn'); }
    expect(back).toBe(true); expect(s.vigil!.hp).toBe(hp); expect(s.vigil!.mode).toBe('sleep');
  });
});

describe('rules both worlds share', () => {
  it('a floor may lie higher in one place', () => {
    levels.push({ ...levels[0], solids: [], spawns: [], floors: [{ x0: 10, x1: 20, y: 17 }] }); useLevel(levels.length - 1); levels.pop();
    const drop = (x: number) => { const s = Object.assign(create(), { x, y: 28, grounded: false }); for (let n = 0; n < 1200; n++) { step(s, { x: 0, jump: false, dash: false }); if (s.events.some(e => e.type === 'fall')) return s.t; } return 99; };
    expect(drop(15)).toBeLessThan(1); expect(drop(25)).toBeGreaterThan(1.5);
  });
  it('whoever is carried past the Ember Dash has it', () => { useLevel(0); const s = create(true); for (let i = 0; i < 3; i++) { carry(s); expect(s.hasDash).toBe(false); } carry(s); expect(s.x).toBeGreaterThan(level.dash!.x); expect(s.hasDash).toBe(true); expect(s.events.map(e => e.type)).toContain('power'); });
});

describe('a damaged save', () => {
  const OLD = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs'];
  const open = (at: unknown, done: number) => { const d = { at, records: Object.fromEntries(OLD.slice(0, done).map(id => [id, { done: true }])) }; vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(d) }); const s = loadSave(); vi.unstubAllGlobals(); return s; };
  it.each([[1.5, 4, 'glasshouse'], [99, 1, 'orchard'], [99, 7, 'legs'], [-3, 2, 'orchard'], ['x', 2, 'orchard'], [null, 0, 'orchard'], [5.9, 0, 'orchard']])('at %s with %i levels done opens at %s', (at, done, want) => { const s = open(at, done); expect(levels[s.at].id).toBe(want); expect(isOpen(s, s.at)).toBe(true); });
});

it('triangles are put in order, nearest first, and none is lost', () => {
  const g = new THREE.TorusKnotGeometry(3, 1, 60, 12), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()), flat = new THREE.Mesh(g.toNonIndexed(), m.material); m.rotation.y = 0.7; m.updateMatrixWorld(true);
  const p = new THREE.Vector3(), tris = (o: THREE.Mesh) => { const a = o.geometry, n = a.index!.count / 3, z: number[] = [], key: string[] = []; for (let t = 0; t < n; t++) { let s = 0; const k: number[] = []; for (let c = 0; c < 3; c++) { const i = a.index!.getX(t * 3 + c); s += p.fromBufferAttribute(a.attributes.position, i).applyMatrix4(o.matrixWorld).z / 3; k.push(i); } z.push(s); key.push(k.join()); } return { z, key: key.sort().join(' ') }; };
  const before = tris(m); nearFirst([m, flat]); const after = tris(m); expect(after.key).toBe(before.key); expect(flat.geometry.index!.count).toBe(flat.geometry.attributes.position.count);
  for (const o of [m, flat]) { const { z } = tris(o), bin = 8 / 1000; for (let i = 1; i < z.length; i++) expect(z[i]).toBeLessThanOrEqual(z[i - 1] + bin * 2); }
});
