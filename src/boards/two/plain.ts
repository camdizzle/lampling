/** World 2's board with nothing on it but boxes: for trying out the web, the story and the scenes by themselves (`preview/board.html?board=two&plain`). The game never loads it. It shows every hook that this board uses, in its simplest form. */
import * as THREE from 'three';
import type { BoardDef } from '../../board/def';
import { outline, paged } from '../../board/frame';
import { BoardKit, V, ball, box, clamp, createSpace, lerp, rod, smoothstep } from '../../board/space';
import { arrive, waiting } from './story';
import { TWO } from './web';

export const PLAIN = createSpace(TWO, {
  own: { carpet: { takes: 2 }, ladder: { takes: 1 }, corner: { takes: 1.2 } },
  foot: { '1': [13.1, 7.3], '2': [13.6, 3.1], N: [11, 0.35], A: [10.25, 3.8], '3': [9.15, 2.9], H: [9.4, 8], '4': [7, 3.75], '5': [1, 3.75], B: [5, -0.2], R: [5, 3.55], K: [2.82, 3.25], C: [16.5, 6.35] },
  land: (_c, r) => 0.055 * (TWO.rows - 1 - r) + 0.05, day: { from: [2, 4], far: 20, wide: 5, takes: 4 },
  sleep: 'vec3 asleep(vec3 c){ return mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.4) * 0.75 + vec3(0.16, 0.15, 0.13); }',
});
const { SLOT, st, X, Z, base, land } = PLAIN;
class Kit extends BoardKit { constructor(uv = false) { super(PLAIN, uv); } }
/** Seconds of the carpet unrolling, of the yawn, and of the two ways in. */
const UNROLL = [2, 2], YAWN = 1.4, IN = 1.2, CLIMB = 2.6;

export const BOARD_PLAIN: BoardDef = {
  ground: PLAIN, kit: Kit, horizon: 0xe8dcc4, look: { fog: [200, 600], bloom: 0.3, bloomAt: 1.6 },
  paint: { step: ['vec3(0.16, 0.20, 0.48)', 'vec3(1.30, 1.16, 0.88)', 'vec3(1.45, 0.66, 0.14)'] },
  build({ group, L, t, low, solid, put }) {
    const foot = Object.entries(PLAIN.FOOT).filter(([id]) => id !== 'C'), near = (c: number, r: number) => foot.reduce((a, b) => (Math.hypot(c - a[1][0], r - a[1][1]) <= Math.hypot(c - b[1][0], r - b[1][1]) ? a : b))[0];
    const gap = (c: number, r: number) => Math.abs(c - 11.4) < 1.3 && r > 1.7 && r < 7.3 && Math.hypot(c - 11, r - 4) > 1, corner = (c: number, r: number) => (c - 14.3) * 4.2 + (r - 8.9) * 2.8 > 0;
    for (let c = -1; c <= 17; c += 0.5) for (let r = -1; r <= 9; r += 0.5) { if (gap(c, r) || corner(c, r)) continue; low.free(); low.slot = st(near(c, r)); box(low, 0xe9dfca, 0.51, 0.3, 0.51, X(c), land(c, r) - 0.16, Z(r)); }
    for (const [id, [c, r]] of foot) { const h = id === 'N' ? 1.6 : id === 'R' ? 1.2 : 0.5; t.place(id); box(t, 0xb8b0d8, 0.6, h, 0.5, 0, h / 2, 0); L.halo(V(X(c), land(c, r) + 0.5, Z(r) + 0.3), 0.7, 0x9fb4ff, 0.5, PLAIN.lit(id)); }
    t.free(); t.slot = SLOT.awake; rod(t, 0xb98a4a, V(X(11.5), base(7.6), Z(7.6)), V(X(11.5), base(7.6) + 0.5, Z(7.6)), 0.05);
    const moving = (name: string, f: (k: Kit) => void) => { const g = new THREE.Group(), k = new Kit(); f(k); put(k, solid, g, name); group.add(g); return g; };
    const strip = moving('carpet', k => { for (let r = 1.5; r < 7.5; r += 0.25) box(k, 0x241a52, 0.8, 0.05, 0.26, X(11), base(r) + 0.02, Z(r)); }), leaf = moving('corner', k => { for (let c = 14; c <= 17; c += 0.5) for (let r = 4.5; r <= 9; r += 0.5) if (corner(c, r)) box(k, 0xfdf9f0, 0.51, 0.06, 0.51, X(c), base(r) + 0.03, Z(r)); });
    const under = moving('under', k => { for (const [c, r] of [[15, 8], [16, 8], [16, 7]]) box(k, 0x241a52, 0.9, 0.05, 0.9, X(c), base(r), Z(r)); k.free(); box(k, 0x8a6ad0, 0.5, 0.5, 0.4, X(16.5), base(6.35) + 0.25, Z(6.35)); });
    const stone = moving('stone', k => { ball(k, 0x9a9db0, 0.34, 0, 0.4, 0, 1.25); for (const x of [-0.12, 0.12]) ball(k, 0x1d2a5e, 0.05, x, 0.55, 0.3); }), sheep = moving('sheep', k => { ball(k, 0xffffff, 0.2, 0, 0.25, 0, 0.8); ball(k, 0x3a3350, 0.09, 0.2, 0.32, 0.05); box(k, 0xd8a040, 0.05, 0.1, 0.05, 0.2, 0.43, 0.05); }), rope = moving('rope', k => rod(k, 0x241a52, V(X(2.6), base(3.6), Z(3.6)), V(X(2.6), base(3.6) + 3, Z(3.6)), 0.05));
    const S = PLAIN.B.uS.value, spots = new Map(TWO.nodes.map(n => [n.id, V(X(n.x), base(n.y) + 0.1, Z(n.y))])), stood = V(0, 0, 0); let fresh = true;
    return {
      frame: paged(PLAIN, outline(PLAIN, { c: 8, r: 3.95, half: [9.1, 5.1] }), [8.5]), arrive,
      goals(p, set) { const open = (g: string) => (TWO.gateOpen(p, TWO.roads.find(r => r.gate === g)!) ? 1 : 0); set(SLOT.carpet, open('carpet')); set(SLOT.ladder, open('ladder')); set(SLOT.corner, open('corner')); },
      rest() { fresh = true; },
      finish(n) {
        if (n.opened.includes('carpet')) { n.wait(SLOT.carpet, UNROLL[0]); n.road('N-A', UNROLL[0], 1); n.road('A-start', UNROLL[0] + 1, 1); n.road('N-3', 4.6); for (let i = 0; i < 7; i++) n.cue(UNROLL[0] + ((i + 0.5) * UNROLL[1]) / 7, 'unroll', i); n.cue(4.2, 'peg'); n.tell('unroll'); }
        if (n.opened.includes('ladder')) { n.wait(SLOT.ladder, 1.6); n.gate('ladder', 2.6); n.cue(1.6, 'rope'); n.tell('rope'); }
        if (n.marks.includes('asleep')) { n.cue(0.4, 'yawn', 0); n.cue(YAWN, 'yawn', 1); n.wait(SLOT.corner, YAWN + 0.8); n.gate('corner', YAWN + 2); n.cue(YAWN + 0.8, 'curl'); n.tell('yawn'); }
        if (n.last) { n.wait(SLOT.day, 3.4); [2.2, 2.7, 3.2].forEach((at, i) => n.cue(at, 'tail', i)); n.cue(3.4, 'flow'); n.cue(7.8, 'tuck'); n.tell('flow'); n.ends(9.6); }
      },
      leave: (stop, first, calm) => (!first || calm ? 0 : stop === 'R' ? IN : stop === 'K' ? CLIMB : 0),
      update({ p, spot, from, walking, at, dt }) {
        const curl = smoothstep(S[SLOT.corner], 0, 1); strip.visible = S[SLOT.carpet] > 0.01; strip.scale.z = Math.max(0.01, S[SLOT.carpet]); strip.position.z = Z(1.4) * (1 - strip.scale.z); rope.visible = S[SLOT.ladder] > 0.01; rope.scale.y = Math.max(0.01, S[SLOT.ladder]); leaf.visible = curl < 0.99; leaf.position.y = curl * 0.9; under.visible = curl > 0.01;
        const slept = curl > 0.5; stone.position.set(X(slept ? 15 : 15.5), base(slept ? 7.15 : 7.55), Z(slept ? 7.15 : 7.55)); stone.rotation.z = slept ? 1.4 : 0; stone.rotation.y = slept ? 0 : Math.atan2(at.x - stone.position.x, at.z - stone.position.z);
        // Number One: beside H, then one step behind him, then asleep at 1.
        sheep.visible = waiting(p) || !!p.marks?.has('sheep'); const lies = p.marks?.has('asleep'), to = lies ? spots.get('1')! : waiting(p) ? spots.get('H')! : walking ? at : spots.get(spot)!; stood.set(to.x - (waiting(p) ? 0.7 : 0.55), to.y, to.z - (lies ? 0.5 : 0.35)); if (fresh || !from) sheep.position.copy(stood); else sheep.position.lerp(stood, 1 - Math.exp(-6 * dt)); sheep.scale.y = lies ? 0.6 : 1; fresh = false;
      },
      person({ leaving, spot }, { hero, crumb, shadow }) { if (leaving < 0) return; if (spot === 'R') hero.scale.multiplyScalar(lerp(1, 0.3, clamp(leaving / IN, 0, 1))); else { hero.position.y += leaving * leaving * 1.4; crumb.position.y = leaving * leaving * 1.4; shadow.visible = false; } },
      eye({ leaving, spot }, e) { if (leaving < 0) return; if (spot === 'R') { const k = smoothstep(leaving, 0, IN); e.x = lerp(e.x, X(4.6), k); e.z = lerp(e.z, Z(3.8), k); e.far = lerp(e.far, 5, k); } else e.y += leaving * leaving * 1.1; },
    };
  },
};
