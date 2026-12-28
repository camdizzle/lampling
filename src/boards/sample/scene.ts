/** The scene of the sample board: one round island, a hut or a post for every place, a sluice that lifts, and a flag that goes up at the end. About as little as a board can have. */
import * as THREE from 'three';
import type { BoardDef } from '../../board/def';
import { outline, paged } from '../../board/frame';
import { BoardKit, V, ball, box, clamp, createSpace, lerp, rod, smoothstep, turn } from '../../board/space';
import { SCENES } from '../scenes';
import { SAMPLE, enlist } from './index';

const FOOT: Record<string, [number, number]> = { start: [0, 3], '1': [2, 3], '2': [3, 1.6], H: [6, 3.1], K: [7.1, 0.6] };
/** 1 in the middle of the island, 0 at its edge. */
const inside = (c: number, r: number) => 1 - Math.max(Math.abs(c - 4) / 5.2, Math.abs(r - 2.6) / 3.6);
export const SPACE = createSpace(SAMPLE, { own: { sluice: { takes: 1.2 } }, foot: FOOT, land: (_, r) => 0.055 * (5 - r) + 0.05, day: { from: FOOT.K, far: 12, wide: 3, takes: 3 } });
const { SLOT, st, X, Z, base, land } = SPACE;
class Kit extends BoardKit { constructor(uv = false) { super(SPACE, uv); } }
const near = (c: number, r: number) => ['1', '2', 'H', 'K'].reduce((a, b) => (Math.hypot(c - FOOT[a][0], r - FOOT[a][1]) <= Math.hypot(c - FOOT[b][0], r - FOOT[b][1]) ? a : b));

export const BOARD_SAMPLE: BoardDef = {
  ground: SPACE, kit: Kit, horizon: 0x6a5a8c, look: { fog: [200, 600], bloom: 0.42, bloomAt: 1.5 },
  build({ group, L, t, low, solid, put }) {
    // The land: small tiles, each in the state of the place it lies nearest to.
    for (let c = -1; c <= 9; c += 0.5) for (let r = -0.75; r <= 6; r += 0.5) { const k = inside(c, r); if (k <= 0) continue; low.free(); low.slot = st(near(c, r)); box(low, k < 0.12 ? 0xd8b98a : 0x6f9a5a, 0.51, 0.3, 0.51, X(c), land(c, r) - 0.16, Z(r)); }
    for (const id of ['1', '2', 'H', 'K']) { t.place(id); box(t, 0xb9785a, 0.6, 0.5, 0.5, 0, 0.25, 0); turn(t, 0x7a4a6a, [[0.5, 0], [0, 0.45]], 0, 0.5, 0, 4); t.lit(1.4, () => ball(t, 0xffb04a, 0.08, 0, 0.3, 0.27)); L.halo(V(X(FOOT[id][0]), land(...FOOT[id]) + 0.4, Z(FOOT[id][1]) + 0.3), 0.7, 0xff9a40, 0.5, SPACE.lit(id)); }
    const moving = (id: string, c: number, r: number, f: (k: Kit) => void) => { const g = new THREE.Group(), k = new Kit(); f(k); put(k, solid, g, id); g.position.set(X(c), base(r), Z(r)); group.add(g); return g; };
    const sluice = moving('sluice', 7, 3.6, k => box(k, 0x8a6a4a, 0.8, 0.42, 0.08, 0, 0.21, 0)), flag = moving('flag', 8.1, 0.3, k => { rod(k, 0x7a5a4a, V(0, 0, 0), V(0, 1.1, 0), 0.03); box(k, 0xe0603a, 0.4, 0.24, 0.02, 0.2, 0.95, 0); });
    const S = SPACE.B.uS.value;
    return {
      frame: paged(SPACE, outline(SPACE, { c: 4, r: 2.6, half: [5.2, 3.6] }), [4.4]),
      goals(p, set) { set(SLOT.sluice, p.done.has('2') ? 1 : 0); },
      finish(n) { if (n.opened.includes('sluice')) { n.gate('sluice', 2.6); n.wait(SLOT.sluice, 1.4); n.cue(1.4, 'square'); n.tell('square'); } },
      update({ light, time, calm }) { sluice.scale.y = lerp(1, 0.12, smoothstep(clamp(S[SLOT.sluice], 0, 1), 0, 1)); flag.scale.y = Math.max(0.05, light); flag.rotation.y = calm ? 0 : 0.2 * Math.sin(time); },
    };
  },
};
/** For the preview page: the board and its scene. */
export function show() { SCENES.sample = BOARD_SAMPLE; return enlist(); }
