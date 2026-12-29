/** World 6's board: an island that has been kept in winter, on a lake with the northern lights in it. */
import * as THREE from 'three';
import type { BoardDef, BoardScene } from '../../board/def';
import { paged } from '../../board/frame';
import type { BoardKit } from '../../board/space';
import { Troupe } from '../../board/troupe';
import { smoothstep } from '../../scenery-kit';
import { EMBLEMS } from './emblems';
import { B, FOOT, Kit, LAKE, SLOT, SPACE, V, X, Z, ball, base, land, limb, lit, rod, st } from './kit';
import { buildLand } from './land';
import { arms, buildPlaces, haunt, skater, sledge, type Bag } from './places';
import { BOAT, CRACK, DAWN_AT, END, SKID, SUPPER, ends } from './states';
import { SIX } from './web';

function framing() {
  const whole: [number, number, number][] = []; for (let i = 0; i <= 16; i++) { const c = -1.5 + (i / 16) * 18; whole.push([X(c), LAKE, Z(10.3)], [X(c), base(-1.2), Z(-1.2)]); } for (const [id, h] of [['K', 2.0], ['W', 2.0], ['10', 1.9], ['9', 1.6]] as const) whole.push([X(FOOT[id][0]), land(...FOOT[id]) + h, Z(FOOT[id][1])]); return paged(SPACE, whole, [5.0, 11.2], 0.9);
}
export const BOARD_SIX: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0x1a2450, lampColour: { '9': [0.55, 0.9, 1.0], '10': [0.72, 0.88, 1.0], C: [0.8, 0.7, 1.0] },
  look: { key: [0xb4c6ff, 0xffd8a0], keyPower: [1.7, 2.4], back: [0x6fb0ff, 0xffb890], backPower: [1.0, 1.0], sky: [0x7088d8, 0xffe4c8], ground: [0x35406e, 0x9a8a80], hemiPower: [1.15, 1.1], fog: [200, 600], bloom: 0.4, exposure: 0.98, bloomAt: 1.4, corners: 0.7 },
  paint: { ink: 'vec3(0.05, 0.05, 0.13)', band: 'vec3(0.86, 0.95, 1.16)', step: ['vec3(0.20, 0.27, 0.52)', 'vec3(1.42, 1.10, 0.66)', 'vec3(1.42, 0.46, 0.20)'], rim: ['vec3(0.10, 0.15, 0.36)', 'vec3(0.26, 0.52, 1.0)', 'vec3(1.28, 0.36, 0.14)'], face: ['vec3(0.26, 0.34, 0.62)', 'vec3(0.82, 1.06, 1.40)', 'vec3(1.50, 1.18, 0.74)'], knob: ['vec3(0.10, 0.15, 0.36)', 'vec3(1.05, 0.38, 0.20)', 'vec3(1.22, 0.36, 0.14)'], paper: ['vec3(0.22, 0.30, 0.56)', 'vec3(0.78, 1.0, 1.34)'], sign: 'vec3(0.84, 1.0, 1.26)' },
  airPaint: { light: 'vec3(1.9, 1.2, 0.45)', other: 'vec3(0.9, 1.4, 1.9)' },
  build({ group, L, t, low, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value, bag: Bag = { t: t as Kit, glass: glass as Kit, L }; buildLand(t as Kit, low as Kit, group); buildPlaces(bag);
    const at = (id: string, x: number, y: number, z: number) => { const [c, r] = FOOT[id]; return V(X(c) + x, Math.max(land(c, r), base(r) - 0.02) + y, Z(r) + z); }, own = (id: string, f: (k: Kit) => void) => { const k = new Kit(), g = new THREE.Group(); k.slot = st(id); k.glowSlot = lit(id); f(k); put(k, solid, g, `part of ${id}`); group.add(g); return g; };
    const fair = own('4', k => arms(bag, k)); fair.position.copy(at('4', 0, 1.5, 0)); const sled = own('K', k => sledge(bag, k)); L.halo(at('K', 0.6, 0.9, 0.5), 1.3, 0xffa850, 0.65, lit('K'));
    // Everything small that moves is one mesh: the drift before the Green Underneath, flakes from the works, smoke, bubbles of breath, and the boat.
    const troupe = new Troupe(new Kit()), of = (id: string, f: (k: BoardKit) => void) => troupe.add(k => { k.slot = st(id); k.glowSlot = lit(id); f(k); }), snow = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x93a8e6).lerp(new THREE.Color(0xf6f9ff), Math.min(1, Math.max(0, y * 1.6 + 0.35))); };
    const heap = [0, 1, 2, 3, 4].map(i => of('C', k => { const [r, h] = [[0.52, 0.62], [0.42, 0.44], [0.44, 0.4], [0.3, 0.3], [0.28, 0.26]][i]; k.add(new THREE.SphereGeometry(1, 18, 10, 0, 6.3, 0, 1.65).scale(r, h, r * 0.85), snow); }));
    const flakes = Array.from({ length: 9 }, () => of('W', k => { for (let j = 0; j < 3; j++) { const a = j * 1.047, d = V(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0); rod(k, 0xf2f8ff, d.clone().negate(), d, 0.012, 4); } })), smoke = Array.from({ length: 7 }, (_, i) => of(i < 3 ? 'A' : 'K', k => { ball(k, 0xe6e8f6, 0.12, 0, 0, 0, 0.85, 2); ball(k, 0xcfd4ee, 0.08, 0.1, -0.02, 0.03, 0.85, 1); }));
    const boat = of('K', k => { k.add(new THREE.SphereGeometry(1, 22, 10, 0, 6.3, Math.PI / 2, Math.PI / 2).scale(0.62, 0.26, 0.28), (x, y, _z, o) => { o.set(y > -0.07 ? 0xf3bd48 : Math.sin(y * 60) > 0 ? 0x9a4a3a : 0xb45a44); void x; }); k.add(new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2).scale(0.6, 1, 0.26), 0x6a3a34); for (const x of [-0.2, 0.18]) k.add(new THREE.BoxGeometry(0.12, 0.03, 0.46).translate(x, 0.02, 0), 0xc08a5e); rod(k, 0x7a4a34, V(0.42, 0, 0), V(0.42, 0.62, 0), 0.02, 5); limb(k as Kit, [V(0.42, 0.62, 0), V(0.5, 0.68, 0), V(0.58, 0.62, 0)], 0.014, 0.014, 6, 5, 0x7a4a34, 0); k.lit(1.8, () => ball(k, 0xffb040, 0.065, 0.58, 0.52, 0, 1.15, 1)); for (const e of [-1, 1]) rod(k, 0xc08a5e, V(0, 0.05, e * 0.2), V(-0.2, -0.16, e * 0.62), 0.016, 5); });
    const ghosts = [0.78 * 0.2, 0.78 * 0.17].map(s => of('C', k => haunt(k as Kit, s))), glide = of('1', k => skater(k as Kit));
    troupe.build({ put, solid, group }, 'small things', false); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = V(1, 1, 1), stand = (i: number, p: THREE.Vector3, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => troupe.set(i, sx < 0.01 || sy < 0.01 ? null : M.compose(p, Q.setFromEuler(E.set(rx, ry, rz)), G.set(sx, sy, sz)));
    const HEAP = [[2, 5, 0], [2.5, 5.06, 0.1], [1.5, 5.04, 0.05], [2.8, 5.16, 0], [1.25, 5.18, 0]];
    return {
      frame: framing(), wayOut: () => S[SLOT.boat] === 1,
      goals(p, set) { const all = ends(p); for (const k in all) set(SLOT[k as keyof typeof all], all[k as keyof typeof all]); },
      finish(n) {
        if (n.id === 'C') { n.wait(SLOT.drift, 1.1); n.cue(1.1, 'drift'); n.gate('drift', 2.3); } if (!n.last) return;
        n.wait(SLOT.rest, SKID); n.wait(SLOT.clear, SKID); n.wait(SLOT.day, DAWN_AT); n.wait(SLOT.thaw, CRACK); n.wait(SLOT.boat, BOAT);
        n.cue(SUPPER, 'supper'); n.cue(SKID, 'skid'); n.cue(DAWN_AT, 'dawn'); n.cue(CRACK, 'crack'); n.cue(BOAT, 'boat'); n.tell('dawn'); n.ends(END);
      },
      update({ time }) {
        const go = calm ? 0 : time, rest = smoothstep(S[SLOT.rest], 0, 1); fair.rotation.y = go * 0.6;
        sled.position.copy(at('K', 0.06 * Math.sin(go * 1.3) * (1 - rest), 0.02 + 0.025 * Math.abs(Math.sin(go * 5)) * (1 - rest), 0.1)); sled.rotation.set(0, -0.2, 0.035 * Math.sin(go * 1.9) * (1 - rest));
        const d = S[SLOT.drift]; heap.forEach((k, i) => { const e = smoothstep(d * 1.5 - i * 0.1, 0, 1), [c, r, y] = HEAP[i]; stand(k, V(X(c), base(r) - 0.05 - y - 0.2 * e, Z(r) + 0.9 * e), 0.5 * e, i, 0, 1 + 0.35 * e, 1 - e, 1 + 0.35 * e); });
        flakes.forEach((k, i) => { const u = calm ? 0.15 + i * 0.09 : (time * 0.16 + i / 9) % 1, s = Math.sin(Math.PI * u); stand(k, at('W', 0.70 + 0.35 * Math.sin(i * 2.1 + u * 3) * u, 1.7 + 0.95 * Math.sin(u * 2.2), -0.2 + 0.3 * u), 0, 0, i + go * 0.8, s * (1 - 0.6 * S[SLOT.clear])); });
        smoke.forEach((k, i) => { const a = i < 3, u = calm ? 0.2 + i * 0.2 : (time * 0.2 + i * (a ? 0.333 : 0.25)) % 1, s = Math.sin(Math.PI * Math.min(1, u * 1.1)) * (0.45 + u); stand(k, a ? at('A', 0.22 + 0.25 * u, 1.05 + u * 0.8, -0.07) : at('K', 0.86 + 0.5 * u, 1.92 + u * 0.8, 0.12), 0, i, 0, s * (a ? 0.75 : 1)); });
        ghosts.forEach((k, i) => stand(k, at('C', (i ? -0.741 : 0.671) + 0.07 * Math.sin(go * 0.7 + i * 2), (i ? 0.546 : 0.897) + 0.06 * Math.sin(go * 1.5 + i * 2.4), i ? 0.234 : 0.195), 0, 0.22 * Math.sin(go * 0.9 + i), 0.08 * Math.sin(go * 1.1 + i)));
        const g = 2.2 + go * 0.55; stand(glide, at('1', 0.66 * Math.cos(g), 0.074, 0.12 + 0.42 * Math.sin(g)), 0, -Math.atan2(0.42 * Math.cos(g), -0.66 * Math.sin(g)), 0.05 * Math.sin(go * 3));
        const b = S[SLOT.boat], e = smoothstep(b, 0, 1), k = SIX.node('K'); stand(boat, V(X(k.x + 1.95) + (1 - e) * 5, LAKE + 0.2 + (calm ? 0 : 0.03 * Math.sin(time * 1.3)), Z(k.y) + 0.1 + (1 - e) * 0.8), 0, 0.25 * (1 - e), calm ? 0 : 0.05 * Math.sin(time * 1.1), b > 0 ? 1 : 0);
      },
      lamps({ light }, set) { for (const [i, id] of (['A', 'B'] as const).entries()) { const p = at(id, 0.05, 0.6, 0.6); set(i, p.x, p.y, p.z, 0.7 * S[lit(id)] * (1 - 0.5 * light)); } },
    };
  },
};
