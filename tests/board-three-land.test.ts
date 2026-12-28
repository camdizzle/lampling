// The land of World 3's board: it stands where the web says, the lanes are open water, and every slot has an end.
import { describe, expect, it } from 'vitest';
import { MOMENTS } from '../src/boards/three/moments';
import { along, ROUTES } from '../src/boards/three/guests';
import { FOOT, HIGH, LOW, SLOT, SPACE, base, land, shore } from '../src/boards/three/kit';
import { OWN, ends, type Own } from '../src/boards/three/states';
import { THREE as WEB } from '../src/boards/three/web';

describe('the land of the third board', () => {
  it('has a slot for everything, and fewer than 120', () => { expect(SPACE.size).toBeLessThan(120); expect(SLOT.tide).toBeGreaterThan(0); });
  it('says of every slot what it comes to, in every moment of the story', () => {
    for (const m of Object.values(MOMENTS)) { const e = ends({ done: new Set(m.done), sea: m.sea } as never, m.done.includes('K')); for (const k of Object.keys(OWN) as Own[]) { expect(e[k], `${k} at ${m.name}`).toBeGreaterThanOrEqual(0); expect(e[k]).toBeLessThanOrEqual(1); } }
  });
  it('carries every stop on dry ground at both heights of the sea', () => { for (const n of WEB.nodes) if (!n.hidden) expect(land(n.x, n.y), n.id).toBeGreaterThan(base(n.y) + HIGH); });
  it('leaves open water where he sails and where the beds lie', () => { for (const r of WEB.roads) if (r.bare && r.gate !== 'stones' && r.gate) for (const [x, y] of r.via) if (r.gate !== 'coats' && r.gate !== 'trail') expect(land(x, y), `${r.a}-${r.b} at ${x}, ${y}`).toBeLessThan(base(y) + HIGH - 0.05); });
  it('lets the ferry and Nana go over water only, until she comes home', () => { for (const [name, w] of Object.entries(ROUTES)) if (name !== 'home') for (let i = 0; i <= 60; i++) { const p = along(w, i / 60); expect(shore(p.x + 9, p.z + 5.5), `${name} at ${(p.x + 9).toFixed(1)}, ${(p.z + 5.5).toFixed(1)}`).toBeLessThan(0.05); } });
  it('shows ground when the sea is low that it hides when it is high', () => { let n = 0; for (let c = 0; c < 18; c += 0.25) for (let r = 0; r < 12; r += 0.25) { const y = land(c, r) - base(r); if (y < HIGH && y > LOW) n++; } expect(n).toBeGreaterThan(300); });
  it('has no rock under the hill, so that the low sea can show what it is, and dry ground beside it to stand on', () => { const [c, r] = FOOT.P; for (const [x, y] of [[0, 0.6], [-0.6, 0.3], [0, 0]]) expect(land(c + x, r + y)).toBeLessThan(base(r + y) + HIGH - 0.35); expect(land(2, 8)).toBeGreaterThan(base(8) + HIGH); });
  it('gives every place a foot of its own', () => { for (const n of WEB.nodes) if (n.kind !== 'square') expect(FOOT[n.id], n.id).toBeTruthy(); });
});
