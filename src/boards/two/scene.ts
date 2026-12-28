/** World 2's board: a white land of layered paper at noon, and the round pools of night that he leaves on it. What the land is and how it stands is here; the scenes that play on it (docs/world2-board.md 4.6 and 4.9) each bring `build(bench)` and hooks of the same names, and are entered in `PARTS` below. */
import * as THREE from 'three';
import type { Bench, BoardDef, BoardScene, Framing, Moment } from '../../board/def';
import { outline, paged } from '../../board/frame';
import { EMBLEMS } from './emblems';
import { B, C, FOOT, INK, Kit, SLOT, SPACE, V, X, Z, base, clamp, feather, flat, inkLine, land, lerp, lit, nightfall, openPools, shadeOf, st } from './kit';
import { buildLand } from './land';
import { FAR_AT, NEAR_AT, farLeg, nearLeg } from './leg';
import { buildDrawn } from './drawn';
import { type Bag, DIAL, HEAD, STONES, buildPlaces, flowerHead, nightWheel, stoneAt } from './places';
import { buildScenes } from './scenes';
import { ASPECT, buildSky } from './sky';
import type { Own } from './states';
import { arrive, following, waiting } from './story';
import { TWO } from './web';

/** What the land lends to the scenes that play on it. */
export interface Land { bench: Bench; group: THREE.Group; /** the leg he stands on, its foot at 0; the other one; the sky's sheet */ near: THREE.Group; far: THREE.Group; sky: THREE.Mesh; /** a thing's own ink edge: put it beside its mesh */ line: THREE.Material; /** the whole land with all that stands on it, for the climb */ calm: boolean }
/** One scene of the board. All of it is optional; the hooks are those of `BoardScene`, called in the order of `PARTS`. Of `leave` the longest counts. `goals` need not be repeated: what every slot comes to is said below for all of them. */
export type Part = Partial<Pick<BoardScene, 'goals' | 'rest' | 'finish' | 'update' | 'lamps' | 'leave' | 'person' | 'eye' | 'window' | 'fine'>>;
/** Carpet, rope, corner, going in and up, late shadow, finale: enter each one's `build` here. */
export const PARTS: ((l: Land) => Part)[] = [buildScenes, buildDrawn];

function framing(): Framing {
  const whole = outline(SPACE, { c: 8, r: 3.95, half: [9.0, 5.0], drop: r => (r > 7 ? 0.75 : 0) }); whole.push([X(11), base(0.3) + 1.95, Z(0.3)]); return paged(SPACE, whole, [8.5]);
}
/** How big a place's model stands: the same as in the shader of the paper, for parts that move by themselves. */
export function grown(id: string) { const s = B.uS.value[st(id)], k = clamp(s, 0, 1), w = clamp(s - 1, 0, 1); return 0.85 + 0.15 * k + 0.10 * Math.sin(k * Math.PI) * k + 0.07 * Math.sin(w * Math.PI); }

export const BOARD_TWO: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0xf4c890,
  look: { key: [0xfff0d6, 0xaebcff], keyPower: [3.9, 2.3], back: [0xffe2b8, 0x8f9cff], backPower: [0.35, 0.5], sky: [0x8fa8ff, 0x5a6ce0], ground: [0xf2d9b8, 0x4a3a80], hemiPower: [1.25, 0.9], fog: [200, 600], bloom: 0.34, exposure: 0.98, bloomAt: 1.55, corners: 0.86 },
  lampColour: { '2': [0.72, 0.84, 1.15], H: [0.55, 1.05, 0.85], R: [0.45, 0.95, 1.1] },
  build(bench): BoardScene {
    const { group, L, t, low, solid, put, calm } = bench as Bench<Kit>, S = B.uS.value, line = inkLine(), shade = shadeOf(); openPools(); buildLand(low, t, group); const icons = new Kit(), bag: Bag = { t: icons, low, L }; buildPlaces(bag);
    const lined = (k: Kit, into: THREE.Object3D, name: string, shadow = true) => { const o = put(k, solid, into, name, shadow); o.customDepthMaterial = shade; const q = new THREE.Mesh(o.geometry, line); into.add(q); return o; }; lined(icons, group, 'places');
    const sky = buildSky(), near = new THREE.Group(), far = new THREE.Group(); group.add(sky, near, far); { const k = new Kit(); nearLeg(k); lined(k, near, 'near leg').receiveShadow = false; near.position.copy(NEAR_AT); } { const k = new Kit(); farLeg(k); lined(k, far, 'far leg').receiveShadow = false; far.position.copy(FAR_AT); }

    // what moves by itself: the flower's head, the wheel of night, the stones
    const part = (id: string, make: (k: Kit) => void, name: string) => { const g = new THREE.Group(), k = new Kit(), [c, r] = FOOT[id]; make(k); lined(k, g, name); g.position.set(X(c), Math.max(land(c, r), base(r) - 0.02), Z(r)); group.add(g); return g; };
    const head = part('1', flowerHead, 'flower'), wheel = part('H', nightWheel, 'wheel of night'), homes = { '1': head.position.clone(), H: wheel.position.clone() };
    const heap = (() => { const k = new Kit(); k.free().loose(); k.glowSlot = lit('3'); k.day = 0.8; k.lit(0.55, () => k.add(flat(new THREE.IcosahedronGeometry(1, 1)), 0xffffff)); const o = new THREE.InstancedMesh(k.build(), solid, STONES), q = new THREE.Color(); for (let i = 0; i < STONES; i++) o.setColorAt(i, q.set([0x98a2cc, 0xb4bade, 0x7c88b8, 0xc8cce4][i % 4])); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const [c, r] = FOOT['3']; o.position.set(X(c), land(c, r), Z(r)); group.add(o); return o; })();
    const P = V(0, 0, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), K = V(0, 0, 0), look = V(0, 1, 0), want = V(0, 1, 0), UP = V(0, 1, 0), cool = new THREE.Color(), gold = new THREE.Color(0xffd768);
    let stones = -1; function arrange(time: number) { const k = clamp(S[st('3')] - 1, 0, 1), sz = grown('3'); if (k === 0 && stones === sz) return; stones = k === 0 ? sz : -1; for (let i = 0; i < STONES; i++) { const s = stoneAt(i, k, calm ? 0 : time, P) * sz; M.compose(P.multiplyScalar(sz), Q.setFromEuler(E.set(i * 1.7, i * 2.9, i)), K.set(s * 1.12, s * 0.9, s)); heap.setMatrixAt(i, M); heap.setColorAt(i, cool.set([0x98a2cc, 0xb4bade, 0x7c88b8, 0xc8cce4][i % 4]).lerp(gold, k * (i % 3 ? 0.55 : 0.9))); } heap.instanceMatrix.needsUpdate = true; heap.instanceColor!.needsUpdate = true; }

    // for every place that is lit, one feather of the sun lets go and drifts down behind the land
    const plume = new THREE.Group(); { const k = new Kit(); k.free().loose(); k.day = 1; k.lit(1.3, () => feather(k, V(0, -1.1, 0), V(0, 1, 0), V(0, 0.3, 1), 2.2, 0.8, 0.35, C(0xffe9a8), C(0xe08a2c), 7)); lined(k, plume, 'feather', false).receiveShadow = false; plume.visible = false; group.add(plume); } let bare = false, falls = -1, from = 0; const DOWN = 5.2;

    const parts = PARTS.map(p => p({ bench, group, near, far, sky, line, calm }));
    return {
      frame: framing(), fine: parts.flatMap(p => p.fine ?? []),
      window(w, h) { ASPECT.value = w / h; INK.value.set(2 / w, 2 / h).multiplyScalar(Math.max(0.8, Math.min(1.25, h / 720))); parts.forEach(q => q.window?.(w, h)); },
      arrive, wayOut: () => S[SLOT.hole] > 0.98,
      goals(p, set, onward) {
        const open = (gate: string) => TWO.gateOpen(p, TWO.roads.find(q => q.gate === gate)!), mark = (m: string) => !!p.marks?.has(m), over = TWO.over(p), all = (on: boolean, ...names: Own[]) => names.forEach(q => set(SLOT[q], on ? 1 : 0));
        all(open('carpet'), 'shutter', 'carpet', 'peg', 'peep', 'sill'); all(open('ladder'), 'trot', 'rope'); all(waiting(p) || mark('sheep'), 'first'); all(following(p), 'brass'); all(mark('asleep'), 'lain', 'yawn', 'stone'); all(open('corner'), 'curl');
        all(p.done.has('5'), 'shadow'); all(over, 'fold', 'bird', 'tilt', 'tuck', 'hole'); for (let i = 0; i < 3; i++) set(SLOT.tail + i, over ? 1 : 0); all(over && TWO.played.some(id => !p.done.has(id)), 'toe');
        parts.forEach(q => q.goals?.(p, set, onward));
      },
      rest(p) { falls = -1; plume.visible = false; parts.forEach(q => q.rest?.(p)); },
      finish(n) { if (n.lit && !n.last && !calm) { falls = 0; n.cue(0.9, 'feather'); from = clamp(FOOT[n.id][0], 2.5, 13.5); } parts.forEach(q => q.finish?.(n)); },
      update(m: Moment) {
        if (!bare) { bare = true; group.traverse(o => { const g = (o as THREE.Mesh).geometry; if (g?.attributes.position?.count === 0) o.visible = false; }); } // kits that stayed empty cost nothing
        nightfall(); const { dt, time } = m, slow = calm ? 0 : time, h = B.uHero.value;
        // she looks at the sun, or at him when he stands there
        const g1 = grown('1'); head.scale.setScalar(g1); head.position.copy(homes['1']).addScaledVector(HEAD, g1); want.set(-0.22, 1, 0.42); const n = TWO.node('1'), at = Math.hypot(h.x - X(n.x), h.z - Z(n.y)) < 0.9; if (at) want.set(h.x - head.position.x, h.y + 0.4 - head.position.y, h.z - head.position.z); want.normalize(); look.lerp(want, calm ? 1 : 1 - Math.exp(-4 * dt)).normalize(); head.quaternion.setFromUnitVectors(UP, look); if (!at) { head.rotateX(0.03 * Math.sin(slow * 0.7)); head.rotateZ(0.025 * Math.sin(slow * 0.9)); }
        // the round hole rocks on its dial, and rolls once in nine seconds when it is night
        const gH = grown('H'), won = clamp(S[st('H')] - 1, 0, 1), a = won > 0 ? (slow / 9) * 6.283 : 0, x = won * Math.cos(a) * 0.30 + (1 - won) * 0.10 * Math.sin(slow * 0.9) + 0.06, z = 0.10 + won * Math.sin(a) * 0.12; wheel.scale.setScalar(gH); wheel.position.copy(homes.H).add(P.set(x, DIAL.y + DIAL.wheel, z).multiplyScalar(gH)); wheel.rotation.set(-0.42, 0.10, -x / DIAL.wheel);
        arrange(time);
        // once a minute he shifts his weight
        const w = calm ? 0 : clamp(1 - Math.abs((time % 60) - 30) / 1.6, 0, 1), e = w * w * (3 - 2 * w); near.rotation.z = 0.004 * Math.sin(slow * 0.33) + 0.012 * e; far.rotation.z = -0.005 * Math.sin(slow * 0.29 + 1);
        if (falls >= 0) { falls += dt; const q = falls / DOWN; plume.visible = q < 1; if (q >= 1) falls = -1; else { const sway = Math.sin(falls * 2.1); plume.position.set(X(from) + sway * 0.9, lerp(4.4, -1.7, q), Z(-2.4)); plume.rotation.set(-0.5 + 0.25 * Math.cos(falls * 2.1), falls * 0.5, 1.1 + sway * 0.7); } }
        parts.forEach(q => q.update?.(m));
      },
      lamps(m, set) { const s = B.uS.value; for (const [k, id] of [[0, 'A'], [1, 'B']] as const) { const [c, r] = FOOT[id]; set(k, X(c), land(c, r) + 0.8, Z(r) + 0.6, 0.7 * s[lit(id)]); } parts.forEach(q => q.lamps?.(m, set)); },
      leaveSound: { R: 'mouth', K: 'climb' }, leave: (stop, first, calm) => Math.max(0, ...parts.map(q => q.leave?.(stop, first, calm) ?? 0)), person(m, who) { parts.forEach(q => q.person?.(m, who)); }, eye(m, e) { parts.forEach(q => q.eye?.(m, e)); },
    };
  },
};
