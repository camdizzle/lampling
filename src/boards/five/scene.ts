/** World 5's board: a quilt, and over it the clouds, which somebody has washed and hung up and forgotten. */
import * as THREE from 'three';
import type { BoardDef, BoardScene } from '../../board/def';
import { paged } from '../../board/frame';
import type { BoardKit } from '../../board/space';
import { Troupe } from '../../board/troupe';
import { smoothstep } from '../../scenery-kit';
import { EMBLEMS } from './emblems';
import { B, FOOT, Kit, PUFFS, SLOT, SPACE, V, X, Z, ball, base, land, lit, rod, st } from './kit';
import { buildLand } from './land';
import { arms, buildPlaces, goose, iron, type Bag } from './places';
import { BASKET, DAWN_AT, END, HISS, PUFF, UP, ends } from './states';
import { FIVE } from './web';

function framing() {
  const whole: [number, number, number][] = []; for (let i = 0; i <= 16; i++) { const c = -1.4 + (i / 16) * 18.2; whole.push([X(c), base(10.3) - 0.35, Z(10.4)]); } for (const [c, r, q] of PUFFS) whole.push([X(c - q), base(r), Z(r)], [X(c + q), base(r), Z(r)]); for (const [id, h] of [['K', 1.5], ['9', 2.0], ['8', 1.7], ['4', 1.9]] as const) whole.push([X(FOOT[id][0]), land(...FOOT[id]) + h, Z(FOOT[id][1])]); return paged(SPACE, whole, [5.0, 11.2], 0.9);
}
const ROPE = 14;
export const BOARD_FIVE: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0xe0b48c, lampColour: { '5': [0.75, 0.85, 1.0], C: [1.0, 0.42, 0.18] },
  look: { key: [0xffe6c4, 0xffd49a], keyPower: [2.3, 2.5], back: [0xa8c0ff, 0xffc890], backPower: [0.9, 1.0], sky: [0x9ab8f0, 0xffe0c0], ground: [0x5a6a90, 0xb08a70], hemiPower: [1.25, 1.1], fog: [200, 600], bloom: 0.32, exposure: 0.98, bloomAt: 1.45, corners: 0.78 },
  paint: { ink: 'vec3(0.10, 0.05, 0.09)', band: 'vec3(1.12, 0.94, 0.70)', step: ['vec3(0.26, 0.32, 0.52)', 'vec3(1.42, 1.22, 0.90)', 'vec3(1.42, 0.46, 0.20)'], rim: ['vec3(0.12, 0.17, 0.36)', 'vec3(0.30, 0.58, 1.05)', 'vec3(1.28, 0.36, 0.14)'], face: ['vec3(0.30, 0.38, 0.62)', 'vec3(0.86, 1.10, 1.36)', 'vec3(1.50, 1.18, 0.74)'], knob: ['vec3(0.12, 0.17, 0.36)', 'vec3(1.05, 0.40, 0.18)', 'vec3(1.22, 0.36, 0.14)'], paper: ['vec3(0.26, 0.34, 0.56)', 'vec3(0.80, 1.04, 1.30)'], sign: 'vec3(0.86, 1.0, 1.22)' },
  airPaint: { light: 'vec3(1.8, 1.25, 0.5)', other: 'vec3(1.2, 1.3, 1.7)' },
  build({ group, L, t, low, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value, bag: Bag = { t: t as Kit, glass: glass as Kit, L }; buildLand(t as Kit, low as Kit, group); buildPlaces(bag);
    const at = (id: string, x: number, y: number, z: number) => { const [c, r] = FOOT[id]; return V(X(c) + x, Math.max(land(c, r), base(r) - 0.02) + y, Z(r) + z); }, own = (id: string, f: (k: Kit) => void) => { const k = new Kit(), g = new THREE.Group(); k.slot = st(id); k.glowSlot = lit(id); f(k); put(k, solid, g, `part of ${id}`); group.add(g); return g; };
    const airer = own('4', k => arms(k, 0, 0, 0, 0.82, 1, 2)); airer.position.copy(at('4', -0.15, 1.62, -0.1)); const ship = own('K', k => iron(bag, k)); L.halo(at('K', 0.2, 0.8, 0.5), 1.1, 0xffa850, 0.6, lit('K'));
    // Everything small that moves is one mesh: the thread and its steps, five geese with their wings up and down, puffs of steam, and the basket.
    const troupe = new Troupe(new Kit()), of = (id: string, f: (k: BoardKit) => void) => troupe.add(k => { k.slot = st(id); k.glowSlot = lit(id); f(k); }), gate = [15, 9], N = ROPE;
    const rope = Array.from({ length: N }, () => of('T', k => { rod(k, 0xd9523c, V(-0.07, 0, 0.2), V(-0.07, 0, -0.2), 0.035, 6); rod(k, 0xe4683e, V(0.07, 0, 0.2), V(0.07, 0, -0.2), 0.035, 6); })), steps = [0, 1, 2, 3].map(i => of('T', k => { k.add(new THREE.CylinderGeometry(0.30, 0.31, 0.08, 26), [0xf3bd48, 0x4f82bd, 0xfff4e2, 0x6aa79a][i]); k.add(new THREE.TorusGeometry(0.26, 0.03, 6, 26).rotateX(Math.PI / 2).translate(0, 0.045, 0), [0xffd98a, 0x7fb0e0, 0xffffff, 0x9ad0c0][i]); for (const [x, z] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) k.add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 8).translate(x, 0.05, z), 0x4a2a30); }));
    const flock = [0, 1, 2, 3, 4].map(() => [of('6', k => goose(k as Kit, 1)), of('6', k => goose(k as Kit, -0.5))]), steam = [0, 1, 2, 3, 4, 5, 6, 7].map(i => of(i < 5 ? 'C' : 'K', k => { ball(k, 0xffffff, 0.16, 0, 0, 0, 0.85, 2); ball(k, 0xe8e4f4, 0.11, 0.13, -0.03, 0.03, 0.85, 1); }));
    const basket = of('K', k => { k.add(new THREE.CylinderGeometry(0.30, 0.24, 0.3, 20, 3), (x, y, z, o) => { o.set((Math.round(Math.atan2(z, x) * 5) + Math.round(y * 10)) & 1 ? 0xd9a45c : 0xa86e34); }); k.add(new THREE.TorusGeometry(0.31, 0.03, 6, 22).rotateX(Math.PI / 2).translate(0, 0.15, 0), 0xe0b070); for (const e of [-1, 1]) rod(k, 0xf6e4bc, V(e * 0.3, 0.15, 0), V(0, 0.95, 0), 0.012, 4); k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14).rotateX(Math.PI / 2).translate(0, 1.0, 0), 0xe0a94a); rod(k, 0xf6e4bc, V(-0.9, 0.93, 0), V(5.2, 1.7, -1.2), 0.012, 4); });
    troupe.build({ put, solid, group }, 'small things', false); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = V(1, 1, 1), stand = (i: number, p: THREE.Vector3, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => troupe.set(i, sx < 0.01 || sy < 0.01 ? null : M.compose(p, Q.setFromEuler(E.set(rx, ry, rz)), G.set(sx, sy, sz)));
    return {
      frame: framing(), wayOut: () => S[SLOT.basket] === 1,
      goals(p, set) { const all = ends(p); for (const k in all) set(SLOT[k as keyof typeof all], all[k as keyof typeof all]); },
      finish(n) {
        if (n.id === 'T') { n.wait(SLOT.thread, 1.1); n.cue(1.1, 'thread'); n.gate('thread', 2.3); } if (n.id === 'C') { n.wait(SLOT.cool, 0.9); n.cue(0.9, 'hiss'); } if (!n.last) return;
        n.wait(SLOT.rest, HISS); n.wait(SLOT.sky, UP); n.wait(SLOT.day, DAWN_AT); n.wait(SLOT.puff, PUFF); n.wait(SLOT.basket, BASKET);
        n.cue(HISS, 'hiss'); n.cue(UP, 'hoist'); n.cue(DAWN_AT, 'dawn'); n.cue(PUFF, 'puff'); n.cue(BASKET, 'basket'); n.tell('dawn'); n.ends(END);
      },
      update({ time }) {
        const go = calm ? 0 : time, rest = smoothstep(S[SLOT.rest], 0, 1); airer.rotation.y = go * 0.5; ship.position.copy(at('K', 0, 0.42 - 0.5 * rest + (calm ? 0 : 0.045 * Math.sin(time * 0.8) * (1 - rest)), 0.1)); ship.rotation.set(0, -0.32, 0.06 * (1 - rest) - 0.05 * rest);
        const h = S[SLOT.thread]; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, r = gate[1] - 0.55 - u * 3.95, e = smoothstep(h * 1.5 - u * 0.5, 0, 0.5); stand(rope[i], V(X(gate[0]), base(r) - 0.05 + (1 - e) * 1.6, Z(r)), 0.055, 0, 0, e, e, e * 0.78); } steps.forEach((k, i) => { const e = smoothstep(h * 1.6 - i * 0.2, 0, 0.6); stand(k, V(X(gate[0]), base(8 - i) + (1 - e) * 0.8 - 0.03, Z(8 - i)), 0.05, i * 0.7 + (1 - e) * 4, 0, e); });
        flock.forEach(([up, down], i) => { const side = i % 2 ? 1 : -1, n = (i + 1) >> 1, w = calm ? 1 : Math.sin(time * 5 + i * 1.3), p = at('6', -0.78 + n * 0.42 + 0.12 * Math.sin(go * 0.7 + i), 0.82 + n * 0.06 + 0.08 * Math.sin(go * 1.1 + i * 2), side * n * 0.36 + 0.2); stand(up, p, 0, 0, 0, w > 0 ? 0.66 : 0); stand(down, p, 0, 0, 0, w > 0 ? 0 : 0.66); });
        steam.forEach((k, i) => { const c = i < 5, u = calm ? 0.2 + i * 0.13 : (time * 0.22 + i * (c ? 0.2 : 0.333)) % 1, s = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (c ? 1 - 0.75 * S[SLOT.cool] : 1 - rest) * (0.5 + u); const p = c ? at('C', 0.25 * Math.sin(i * 2 + u * 2), 1.35 + u * 1.3, 0) : at('K', 0.92 + 0.5 * u, 1.55 + u * 1.0, -0.2); stand(k, p, 0, i, 0, s); });
        const b = S[SLOT.basket], e = smoothstep(b, 0, 1), k = FIVE.node('K'); stand(basket, V(X(k.x + 1.3) + (1 - e) * 5, base(k.y) + 0.3 + (1 - e) * 1.2 + (calm ? 0 : 0.03 * Math.sin(time * 1.3)), /* behind the arrow that points to it */ Z(k.y - 0.75)), 0, 0, calm ? 0 : 0.04 * Math.sin(time * 1.1), b > 0 ? 1 : 0);
      },
      lamps({ light }, set) { for (const [i, id] of (['A', 'B'] as const).entries()) { const p = at(id, 0.1, 0.8, 0.6); set(i, p.x, p.y, p.z, 0.65 * S[lit(id)] * (1 - 0.5 * light)); } },
    };
  },
};
