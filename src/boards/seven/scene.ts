/** World 7's board: islands that an organ has grown through, in the evening, after rain. */
import * as THREE from 'three';
import type { BoardDef, BoardScene } from '../../board/def';
import { paged } from '../../board/frame';
import type { BoardKit } from '../../board/space';
import { Troupe } from '../../board/troupe';
import { smoothstep } from '../../scenery-kit';
import { EMBLEMS } from './emblems';
import { B, FOOT, Kit, LAKE, ORGAN, SLOT, SPACE, V, X, Z, ball, base, land, limb, lit, rod, st } from './kit';
import { buildLand } from './land';
import { LINES, MOUTH, R, RANKS_AT, buildOrgan, buildPipes, spot, wheel } from './pipes';
import { bag as leather, buildPlaces, ship, type Bag } from './places';
import { BOAT, DAWN_AT, END, LAST, LETGO, RANK, RANKS, STEP, ends } from './states';
import { SEVEN } from './web';

function framing() {
  const whole: [number, number, number][] = []; for (let i = 0; i <= 16; i++) { const c = -1.4 + (i / 16) * 17.9; whole.push([X(c), LAKE, Z(10.2)], [X(c), base(-1.2), Z(-1.1)]); } for (const [id, h] of [['K', 2.1], ['F', 1.7], ['Q', 1.5], ['9', 1.5]] as const) whole.push([X(FOOT[id][0]), land(...FOOT[id]) + h, Z(FOOT[id][1])]); return paged(SPACE, whole, [5.0, 11.2], 0.9);
}
export const BOARD_SEVEN: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0x4a2a52, lampColour: { '3': [1.0, 0.86, 0.6], '4': [0.6, 0.9, 1.0], '7': [1.0, 0.86, 0.6], F: [1.0, 0.45, 0.2] },
  look: { key: [0xffc8a0, 0xffd8a0], keyPower: [1.9, 2.5], back: [0x7a8aff, 0xff9a90], backPower: [1.0, 1.0], sky: [0xc890b0, 0xffe0c0], ground: [0x5a3a5e, 0x9a7a70], hemiPower: [1.1, 1.1], fog: [200, 600], bloom: 0.38, exposure: 0.98, bloomAt: 1.4, corners: 0.7 },
  paint: { ink: 'vec3(0.10, 0.025, 0.08)', band: 'vec3(1.22, 1.00, 0.76)', step: ['vec3(0.36, 0.20, 0.42)', 'vec3(1.40, 1.06, 0.60)', 'vec3(1.42, 0.44, 0.20)'], rim: ['vec3(0.24, 0.10, 0.28)', 'vec3(0.16, 0.62, 0.66)', 'vec3(1.28, 0.38, 0.14)'], face: ['vec3(0.42, 0.26, 0.50)', 'vec3(0.92, 1.12, 1.06)', 'vec3(1.50, 1.18, 0.74)'], knob: ['vec3(0.24, 0.10, 0.28)', 'vec3(1.05, 0.34, 0.24)', 'vec3(1.22, 0.36, 0.14)'], paper: ['vec3(0.40, 0.24, 0.48)', 'vec3(0.96, 1.08, 1.02)'], sign: 'vec3(1.10, 0.92, 1.06)' },
  airPaint: { light: 'vec3(1.9, 1.3, 0.5)', other: 'vec3(1.6, 0.8, 1.1)' },
  build({ group, L, t, low, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value, bag: Bag = { t: t as Kit, glass: glass as Kit, L }; buildLand(t as Kit, low as Kit, group); buildPipes(t as Kit); buildOrgan(t as Kit); buildPlaces(bag); RANKS_AT.forEach(([x, h], i) => L.halo(V(X(ORGAN[0]) + x, base(ORGAN[1]) + 0.9, Z(ORGAN[1]) + 0.3), 0.7 + 0.25 * h, 0xffc060, 0.6, SLOT.rank + i));
    const own = (id: string, f: (k: Kit) => void, slot = lit(id)) => { const k = new Kit(), g = new THREE.Group(); k.slot = st(id); k.glowSlot = slot; f(k); put(k, solid, g, `part of ${id}`); group.add(g); return g; };
    const boat = own('K', k => ship(bag, k)), lung = own('K', k => leather(k)); boat.scale.setScalar(0.98); boat.add(lung); lung.position.set(-0.165, 0.47, 0); L.halo(V(X(FOOT.K[0]) + 0.6, base(0) + 0.8, Z(FOOT.K[1]) + 0.5), 1.3, 0xffa850, 0.6, lit('K'));
    const VALVE = spot(LINES[SEVEN.roads.findIndex(r => r.gate === 'valve')], 5.0).p, tap = own('W', k => { wheel(k); rod(k, 0xc88a34, V(0, 0, 0), V(0, -0.42, 0), 0.05, 8); }, SLOT.valve); tap.rotation.x = 0.42; tap.position.copy(VALVE).add(V(0, 0.52, 0.12));
    // Everything small that moves is one mesh: the lump in the pipe, notes from the organ and from two houses, puffs from the ship, gulls and the boat.
    const troupe = new Troupe(new Kit()), of = (id: string, f: (k: BoardKit) => void) => troupe.add(k => { k.slot = st(id); k.glowSlot = lit(id); f(k); });
    const lump = troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; k.lit(-1, () => { for (const z of [-0.14, 0.14]) k.add(new THREE.TorusGeometry(R + 0.075, 0.028, 7, 20), 0xf6ca70, new THREE.Matrix4().makeTranslation(0, 0, z)); }); k.lit(0.9, () => k.add(new THREE.CylinderGeometry(R + 0.07, R + 0.07, 0.24, 20, 1, true).rotateX(Math.PI / 2), 0xffb450)); });
    // In a pipe that is open, but leads to a lamp still dark, sparks run ahead: that is the way on.
    const ahead = Array.from({ length: 4 }, () => troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; k.lit(1.7, () => ball(k, 0xffe0a0, 0.062, 0, 0, 0, 0.8, 1)); })), ways = SEVEN.roads.flatMap((r, i) => (r.bare ? [{ a: r.a, b: r.b, l: LINES[i] }] : []));
    const note = (c: number) => (k: BoardKit) => { k.lit(0.35, () => { ball(k, c, 0.085, 0, 0, 0, 0.74, 2); rod(k, c, V(0.075, 0.01, 0), V(0.075, 0.30, 0), 0.016, 5); limb(k as Kit, [V(0.075, 0.30, 0), V(0.17, 0.22, 0), V(0.15, 0.12, 0)], 0.022, 0.010, 5, 5, c, 0); }); };
    const notes = Array.from({ length: 14 }, (_, i) => troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; note([0xffd070, 0xff8a70, 0xfff0d8, 0x8ae0cc][i % 4])(k); })), small = [0, 1, 2].map(i => of(i < 2 ? 'B' : 'A', note(i % 2 ? 0xff8a70 : 0xffd070)));
    const puffs = Array.from({ length: 6 }, () => of('K', k => { ball(k, 0xfff0e4, 0.14, 0, 0, 0, 0.85, 2); ball(k, 0xe8cfe0, 0.09, 0.12, -0.02, 0.03, 0.85, 1); }));
    const gulls = [0, 1, 2].map(() => troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; for (const e of [-1, 1]) limb(k as Kit, [V(0, 0, 0), V(0, 0.05, e * 0.12), V(-0.05, 0.02, e * 0.25)], 0.028, 0.006, 5, 5, 0xfff4ea, 0); ball(k, 0xfff4ea, 0.036, 0.02, 0, 0, 0.8, 1); }));
    const ferry = of('K', k => { k.add(new THREE.SphereGeometry(1, 22, 10, 0, 6.3, Math.PI / 2, Math.PI / 2).scale(0.62, 0.26, 0.28), (_x, y, _z, o) => { o.set(y > -0.07 ? 0xf3bd48 : Math.sin(y * 60) > 0 ? 0x2f7470 : 0x3f8f8c); }); k.add(new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2).scale(0.6, 1, 0.26), 0x6a3a34); for (const x of [-0.2, 0.18]) k.add(new THREE.BoxGeometry(0.12, 0.03, 0.46).translate(x, 0.02, 0), 0xc08a5e); rod(k, 0x7a4a34, V(-0.42, 0, 0), V(-0.42, 0.62, 0), 0.02, 5); limb(k as Kit, [V(-0.42, 0.62, 0), V(-0.5, 0.68, 0), V(-0.58, 0.62, 0)], 0.014, 0.014, 6, 5, 0x7a4a34, 0); k.lit(1.8, () => ball(k, 0xffb040, 0.065, -0.58, 0.52, 0, 1.15, 1)); for (const e of [-1, 1]) rod(k, 0xc08a5e, V(0, 0.05, e * 0.2), V(0.2, -0.16, e * 0.62), 0.016, 5); });
    troupe.build({ put, solid, group }, 'small things', false); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = V(1, 1, 1), stand = (i: number, p: THREE.Vector3, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => troupe.set(i, sx < 0.01 || sy < 0.01 ? null : M.compose(p, Q.setFromEuler(E.set(rx, ry, rz)), G.set(sx, sy, sz)));
    const inside = (m: { way: { road: string; k: number; back: boolean } | null }) => { if (!m.way) return null; const i = SEVEN.roads.findIndex(r => `${r.a}-${r.b}` === m.way!.road); if (i < 0 || !SEVEN.roads[i].bare) return null; const l = LINES[i], s = m.way.k * l.len; return { l, s, deep: Math.min(s, l.len - s) }; };
    return {
      frame: framing(), wayOut: () => S[SLOT.boat] === 1,
      goals(p, set) { const all = ends(p); for (const k in all) if (k === 'rank') for (let i = 0; i < RANKS; i++) set(SLOT.rank + i, all.rank); else set(SLOT[k as keyof typeof all], all[k as keyof typeof all]); },
      finish(n) {
        if (n.id === 'W') { n.wait(SLOT.valve, 1.1); n.cue(1.1, 'valve'); n.gate('valve', 2.6); } if (!n.last) return;
        n.wait(SLOT.rest, LETGO); n.cue(LETGO, 'letgo'); for (let i = 0; i < RANKS; i++) { n.wait(SLOT.rank + i, RANK + i * STEP); n.cue(RANK + i * STEP, 'pipes', i); }
        n.wait(SLOT.day, DAWN_AT); n.cue(DAWN_AT, 'dawn'); n.wait(SLOT.last, LAST); n.cue(LAST, 'last'); n.wait(SLOT.boat, BOAT); n.cue(BOAT, 'boat'); n.tell('dawn'); n.ends(END);
      },
      update(m) {
        const { time } = m, go = calm ? 0 : time, gone = smoothstep(S[SLOT.rest], 0, 1);
        boat.position.set(X(FOOT.K[0]) + 0.15, LAKE + 0.10 + 0.03 * Math.sin(go * 1.1), Z(FOOT.K[1]) + 0.05); boat.rotation.set(0.02 * Math.sin(go * 0.9), 0.12, 0.018 * Math.sin(go * 1.3)); lung.scale.set(1, (0.98 + 0.05 * Math.sin(go * 1.4)) * (1 - 0.66 * gone), 1); tap.rotation.y = 5.4 * smoothstep(S[SLOT.valve], 0, 1);
        const q = inside(m); if (q && q.deep > MOUTH + 0.05) { const { p, h } = spot(q.l, q.s), s = Math.min(1, (q.deep - MOUTH) * 6); stand(lump, p, 0, Math.atan2(h.x, h.z), 0, 0.86 + 0.14 * s + (calm ? 0 : 0.03 * Math.sin(time * 26))); } else stand(lump, V(0, -9, 0), 0, 0, 0, 0);
        const next = m.finale < 0 || m.finale > 90 ? ways.find(w => m.p.done.has(w.a) && !m.p.done.has(w.b)) : undefined; ahead.forEach((k, i) => { if (!next || q) return stand(k, V(0, -9, 0), 0, 0, 0, 0); const u = calm ? (i + 0.5) / 4 : (time * 0.24 + i / 4) % 1, { p } = spot(next.l, MOUTH + 0.1 + u * (next.l.len - 2 * MOUTH - 0.2)); stand(k, V(p.x, p.y + R * 0.95, p.z + R * 0.62), 0, 0, 0, Math.min(1, Math.sin(Math.PI * u) * 3) * (0.9 + (calm ? 0 : 0.2 * Math.sin(time * 9 + i)))); });
        notes.forEach((k, i) => { const r = (i * 3) % RANKS, on = S[SLOT.rank + r], u = calm ? 0.2 + (i % 5) * 0.14 : (time * 0.17 + i * 0.317) % 1, s = Math.sin(Math.PI * Math.min(1, u * 1.05)) * on; stand(k, V(X(ORGAN[0]) + RANKS_AT[r][0] + 0.9 * u * Math.sin(i * 2.4) + 0.12 * Math.sin(go * 1.6 + i), base(ORGAN[1]) + 0.7 + RANKS_AT[r][1] + u * 1.5, Z(ORGAN[1]) + 0.5 * u), 0, 0, 0.25 * Math.sin(go * 1.9 + i), s * 1.1); });
        small.forEach((k, i) => { const id = i < 2 ? 'B' : 'A', u = calm ? 0.45 : (time * 0.22 + i * 0.5) % 1, s = Math.sin(Math.PI * u) * S[lit(id)]; stand(k, V(X(FOOT[id][0]) + (i < 2 ? 0.27 : 0) + 0.2 * Math.sin(u * 5 + i), base(FOOT[id][1]) + (i < 2 ? 1.02 : 1.35) + u * 0.6, Z(FOOT[id][1]) - 0.1), 0, 0, 0.2 * Math.sin(go * 2 + i), s * 0.75); });
        puffs.forEach((k, i) => { const u = calm ? 0.4 : (time * 0.5 + i / 6) % 1, s = S[SLOT.rest] > 0 && S[SLOT.rest] < 1 ? Math.sin(Math.PI * u) * (0.6 + 1.5 * u) : 0; stand(k, V(X(FOOT.K[0]) - 1.75 - u * 1.3, LAKE + 1.15 + u * 0.7 + 0.1 * Math.sin(i * 2), Z(FOOT.K[1]) + 0.25 + 0.3 * Math.sin(i * 1.7) * u), 0, i, 0, s); });
        gulls.forEach((k, i) => { const a = (calm ? 1 : time * 0.16) + i * 2.3, x = [4.6, 11.6, 14.2][i], z = [7.0, 6.4, 0.6][i], w = [1.3, 1.7, 1.1][i]; stand(k, V(X(x) + Math.cos(a) * w, 1.75 + 0.12 * Math.sin(go * 0.9 + i), Z(z) + Math.sin(a) * w * 0.5), 0.5 * Math.sin(go * 5 + i) * Math.max(0, Math.sin(go * 0.7 + i * 2)), -a - Math.PI / 2, 0, 0.8); });
        const b = S[SLOT.boat], e = smoothstep(b, 0, 1), k = SEVEN.node('K'); stand(ferry, V(X(k.x - 1.75) - (1 - e) * 4, LAKE + 0.2 + (calm ? 0 : 0.03 * Math.sin(time * 1.3)), Z(k.y) + 0.35 + (1 - e) * 1.2), 0, -0.25 * (1 - e), calm ? 0 : 0.05 * Math.sin(time * 1.1), b > 0 ? 1 : 0);
      },
      // He makes himself small, goes in at the mouth, and is only a light until he comes out.
      person(m, who) { const q = inside(m); if (!q) return; const k = 1 - smoothstep(q.deep, MOUTH - 0.34, MOUTH + 0.04); who.hero.scale.multiplyScalar(Math.max(0.001, k)); who.crumb.visible = k > 0.5; who.hero.visible = k > 0.02; who.shadow.visible = k > 0.4; who.hero.position.y += (1 - k) * 0.06; },
      lamps({ light }, set) { for (const [i, id] of (['A', 'B'] as const).entries()) { const [c, r] = FOOT[id]; set(i, X(c) + 0.05, base(r) + 0.6, Z(r) + 0.6, 0.7 * S[lit(id)] * (1 - 0.5 * light)); } },
    };
  },
};
