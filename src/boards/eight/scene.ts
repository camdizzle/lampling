/** World 8's board: a wide land at night, where every lamp is out until he has been there. */
import * as THREE from 'three';
import type { BoardDef, BoardScene } from '../../board/def';
import { paged } from '../../board/frame';
import type { BoardKit } from '../../board/space';
import { Troupe } from '../../board/troupe';
import { EMBLEMS } from './emblems';
import { HANDS, REACH, addHands, pose } from './hands';
import { B, FOOT, Kit, SLOT, SPACE, V, X, Z, ball, base, box, clamp, land, lerp, lit, rod, smoothstep, st } from './kit';
import { buildLand } from './land';
import { TIED, WINDOW_AT, balloon, buildPlaces, type Bag } from './places';
import { END, NEXT, NIGHT_AT, SEVEN, STEP, STREET, STREETS, WINDOW, WORLDS_AT, ends } from './states';

/** The seven worlds before this one, each a light of its own colour on the horizon, from the west to the east. */
const WORLDS = [0xffa040, 0xfff0a0, 0x58e0d0, 0x9ae870, 0xff9ac0, 0xc8e8ff, 0xff6a58], FAR = -11.4;
const farAt = (i: number) => V(-6.6 + i * 2.75, base(0) + 1.95 + 0.30 * Math.sin(i * 1.9), Z(FAR) + 0.5 * Math.cos(i * 2.3));
function framing() {
  const whole: [number, number, number][] = []; for (let i = 0; i <= 16; i++) { const c = -1.5 + (i / 16) * 18.0; whole.push([X(c), base(10.3), Z(10.3)], [X(c), base(-1.2), Z(-1.2)]); } for (const [id, h] of [['K', 2.5], ['S', 1.9]] as const) whole.push([X(FOOT[id][0]), land(...FOOT[id]) + h, Z(FOOT[id][1])]); return paged(SPACE, whole, [5.0, 10.6], 0.9);
}
export const BOARD_EIGHT: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0x06050f, lampColour: { F: [1.0, 0.5, 0.26], '2': [1.0, 0.5, 0.2] },
  look: { key: [0x9aa8e8, 0x8c96e0], keyPower: [1.5, 0.75], back: [0xff7a58, 0xff9a70], backPower: [0.9, 1.0], sky: [0x7078b8, 0x7470b8], ground: [0x3a2c48, 0x6a4048], hemiPower: [1.0, 0.72], fog: [200, 600], bloom: 0.46, exposure: 1.0, bloomAt: 1.2, corners: 0.8 },
  paint: { ink: 'vec3(0.030, 0.022, 0.075)', band: 'vec3(1.05, 0.86, 0.68)', step: ['vec3(0.17, 0.18, 0.40)', 'vec3(1.30, 1.06, 0.80)', 'vec3(1.45, 0.72, 0.18)'], rim: ['vec3(0.11, 0.12, 0.30)', 'vec3(0.58, 0.46, 0.92)', 'vec3(1.32, 0.50, 0.10)'], face: ['vec3(0.26, 0.28, 0.54)', 'vec3(0.98, 0.94, 1.36)', 'vec3(1.52, 1.20, 0.70)'], paper: ['vec3(0.24, 0.26, 0.52)', 'vec3(0.90, 0.88, 1.28)'] },
  airPaint: { light: 'vec3(1.9, 1.1, 0.4)', other: 'vec3(0.6, 1.4, 1.3)' },
  build({ group, L, t, low, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value, bag: Bag = { t: t as Kit, glass: glass as Kit, L }, T = t as Kit; buildLand(T, low as Kit, group, L); buildPlaces(bag);
    HANDS.forEach(id => L.halo(V(X(FOOT[id][0]), base(9) + 0.25, Z(FOOT[id][1]) - 0.1), 0.95, 0xffa850, 0.6, lit(id)));
    // The one window. Before the end somebody stands in it, dark against a little cold light; then it is warm, and nobody has to.
    T.place('K'); T.slot = SLOT.awake; { const [x, y, z] = WINDOW_AT; T.glowSlot = SLOT.one; box(T, 0x9aa0c8, 0.36, 0.40, 0.03, x, y, z - 0.01); T.lit(0.30, () => box(T, 0x7a94d8, 0.29, 0.33, 0.02, x, y, z + 0.012)); for (const e of [0, 1]) box(T, 0x9aa0c8, e ? 0.30 : 0.018, e ? 0.018 : 0.34, 0.02, x, y, z + 0.035); L.halo(T.world(x, y, z + 0.2), 1.7, 0xffa040, 0.8, SLOT.window); L.halo(T.world(x, y, z + 0.1), 0.5, 0x6a88e0, 0.35, SLOT.one); }
    // the far worlds: a low dark hill for each, and its light
    WORLDS.forEach((c, i) => { const p = farAt(i), s = SLOT.far + i; T.free(); T.slot = s; T.glowSlot = s; T.lit(2.2, () => ball(T, c, 0.13, p.x, p.y, p.z, 1, 2)); L.halo(p, 2.0, c, 0.9, s); L.halo(p, 4.6, c, 0.22, s); });
    // Everything small that moves is one mesh: the hands, the balloons, whoever stands at the window, smoke, and a night cap's worth of sleep over the chimney.
    const troupe = new Troupe(new Kit()), of = (id: string, f: (k: BoardKit) => void) => troupe.add(k => { k.slot = st(id); k.glowSlot = lit(id); f(k); });
    const hands = addHands(troupe), kites = TIED.map((_, i) => of('A', k => balloon(k as Kit, i))), ropes = TIED.map(() => of('A', k => rod(k, 0xc0a080, V(0, 0, 0), V(0, 1, 0), 0.009, 4)));
    const father = troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; ball(k, 0x0c0a18, 0.062, 0, 0.03, 0, 1.1, 2); box(k, 0x0c0a18, 0.15, 0.13, 0.012, 0, -0.10, 0); k.add(new THREE.ConeGeometry(0.055, 0.12, 8), 0x0c0a18, new THREE.Matrix4().makeTranslation(0.012, 0.12, 0)); });
    const glow = troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.window; k.lit(1.9, () => box(k, 0xffa840, 0.29, 0.33, 0.004, 0, 0, 0)); });
    const puff = (id: string, c: number) => of(id, k => { ball(k, c, 0.12, 0, 0, 0, 0.85, 2); ball(k, c, 0.08, 0.1, -0.02, 0.03, 0.85, 1); }), smoke = [0, 1, 2, 3, 4, 5].map(i => puff(i < 3 ? 'T' : 'S', 0x5a5470)), sleep = [0, 1, 2].map(i => troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; const s = 0.10 + i * 0.03; k.lit(0.9, () => { for (const y of [-s, s]) box(k, 0xffe8c0, s * 2, 0.035, 0.02, 0, y, 0); rod(k, 0xffe8c0, V(-s * 0.9, -s, 0), V(s * 0.9, s, 0), 0.018, 4); }); }));
    troupe.build({ put, solid, group }, 'small things', false); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = V(1, 1, 1), stand = (i: number, p: THREE.Vector3, rz = 0, s = 1, sy = s) => troupe.set(i, s < 0.01 ? null : M.compose(p, Q.setFromEuler(E.set(0, 0, rz)), G.set(s, sy, s)));
    const grabbed = (m: { leaving: number; spot: string }, id: string) => (m.leaving >= 0 && m.spot === id ? clamp(m.leaving / (REACH - 0.25), 0, 1) : 0);
    return {
      frame: framing(),
      goals(p, set) { const all = ends(p); set(SLOT.window, all.window); for (let i = 0; i < STREETS; i++) set(SLOT.street + i, all.street); for (let i = 0; i < SEVEN; i++) set(SLOT.far + i, all.far); },
      finish(n) {
        if (!n.last) return; n.wait(SLOT.window, WINDOW); n.cue(WINDOW, 'window'); n.wait(SLOT.day, NIGHT_AT); n.cue(NIGHT_AT, 'dawn'); for (let i = 0; i < STREETS; i++) { n.wait(SLOT.street + i, STREET + i * STEP); n.cue(STREET + i * STEP, 'street', i); }
        for (let i = 0; i < SEVEN; i++) { n.wait(SLOT.far + i, WORLDS_AT + i * NEXT); n.cue(WORLDS_AT + i * NEXT, 'world', i); } n.tell('dawn'); n.ends(END);
      },
      // The hand is quick only when it does not know him yet.
      leave: (stop, _first, still) => (!still && (HANDS as readonly string[]).includes(stop) && S[lit(stop)] < 0.5 ? REACH : 0), leaveSound: { H: 'hand', I: 'hand', J: 'hand' },
      update(m) {
        const { time } = m, go = calm ? 0 : time, warm = smoothstep(S[SLOT.window], 0, 1); for (const h of hands) pose(troupe, h, S, go, grabbed(m, h.id), m.light);
        TIED.forEach(([x, y, z], i) => { const a = smoothstep(S[lit('A')], 0, 1), px = X(FOOT.A[0]) + x + 0.05 * Math.sin(go * 0.7 + i * 2), py = base(FOOT.A[1]) + y - 0.1 * (1 - a) + 0.04 * Math.sin(go * 1.1 + i * 1.7), pz = Z(FOOT.A[1]) + z, lean = 0.07 * Math.sin(go * 0.8 + i); stand(kites[i], V(px, py, pz), lean); const from = V(X(FOOT.A[0]) + x, base(FOOT.A[1]) + 0.08, pz + 0.12), d = V(px, py - 0.72, pz).sub(from), l = d.length(); troupe.set(ropes[i], M.compose(from, Q.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), G.set(1, l, 1))); });
        const [kx, ky] = FOOT.K, wy = Math.max(land(kx, ky), base(ky) - 0.02), [wx, h, wz] = WINDOW_AT; stand(father, V(X(kx) + wx + 0.02 + 0.035 * Math.sin(go * 0.35), wy + h - 0.03 - 0.25 * warm, Z(ky) + wz + 0.028), 0.03 * Math.sin(go * 0.5), warm > 0.6 ? 0 : 1 - 0.5 * warm);
        stand(glow, V(X(kx) + wx, wy + h, Z(ky) + wz + 0.025), 0, warm > 0 ? 1 : 0, Math.max(0.02, Math.min(1, warm * 1.4)));
        smoke.forEach((k, i) => { const id = i < 3 ? 'T' : 'S', u = calm ? 0.3 + 0.2 * (i % 3) : (time * 0.24 + i / 3) % 1, on = Math.sin(Math.PI * u) * (1 - S[lit(id)]) * Math.min(1, S[st(id)]), [c, r] = FOOT[id], x = i < 3 ? [-0.63, 0.14, 0.92][i] : [-0.62, -0.24, -0.62][i - 3]; stand(k, V(X(c) + x + 0.35 * u, base(r) + (i < 3 ? 0.85 : 1.6) + 0.7 * u, Z(r) - 0.02), 0, on * (0.6 + 0.7 * u)); });
        sleep.forEach((k, i) => { const u = calm ? 0.25 + i * 0.25 : (time * 0.16 + i / 3) % 1; stand(k, V(X(kx) + 0.62 + 0.55 * u + 0.05 * Math.sin(go * 1.4 + i), wy + 2.05 + 0.75 * u, Z(ky) + 0.1), 0.12 * Math.sin(go + i), Math.sin(Math.PI * u) * smoothstep(m.light, 0.7, 1) * (0.7 + 0.5 * u)); });
      },
      // It takes him from above and he is gone: only as long as the level needs to begin.
      person(m, who) { const k = grabbed(m, m.spot); if (k <= 0) return; const gone = smoothstep(k, 0.62, 0.95); who.hero.scale.multiplyScalar(Math.max(0.001, 1 - gone)); who.hero.visible = gone < 0.98; who.crumb.visible = gone < 0.5; who.shadow.visible = gone < 0.6; },
      // Near the end the eye is lifted, for the seven lights are farther away than any road; then it comes back to him.
      eye(m, e) { if (m.finale < 0 || m.finale >= END || calm) return; const k = smoothstep(m.finale, WORLDS_AT - 1.6, WORLDS_AT + 0.6) * (1 - smoothstep(m.finale, END - 1.5, END - 0.1)); e.tip = lerp(e.tip, 0.40, k); e.z = lerp(e.z, Z(-3.4), k); e.x = lerp(e.x, 1.6, k); e.y = lerp(e.y, 1.0, k); e.far = lerp(e.far, Math.max(e.far * 0.96, 30), k); },
    };
  },
};
