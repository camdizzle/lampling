/** World 4's board: a leaf on a pond, everything on it overgrown, and behind it a hill that has buttons. */
import * as THREE from 'three';
import type { BoardDef, BoardScene } from '../../board/def';
import { paged } from '../../board/frame';
import type { BoardKit } from '../../board/space';
import { Troupe } from '../../board/troupe';
import { smoothstep } from '../../scenery-kit';
import { EMBLEMS } from './emblems';
import { B, FOOT, Kit, MID, SLOT, SPACE, V, X, Z, base, half, land, lit, st } from './kit';
import { buildLand } from './land';
import { bee, buildPlaces, cloud, fern, seed } from './places';
import { CUP, DAWN_AT, END, EYES, HAT, OWN, PALM, SIP, ends, ferns } from './states';
import { Tobias } from './tobias';
import { FOUR } from './web';

function framing() {
  const whole: [number, number, number][] = []; for (let i = 0; i <= 26; i++) { const c = -0.94 + (i / 26) * 18.2; for (const s of [-1, 1]) { const r = MID + s * half(c); whole.push([X(c), land(c, r), Z(r)]); } } whole.push([-2.6, 1.7, -8.6], [2.6, 1.7, -8.6], [0, 2.7, -8.2]); return paged(SPACE, whole, [6.2, 11.2], 0.9);
}
/** When a lamp is lit, the ferns on what it opens roll up a little before the road is laid. */
const CLEARS = 1.0;

export const BOARD_FOUR: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0x9fc06a, lampColour: { '2': [0.45, 1.0, 0.85], '6': [1.0, 0.5, 0.62] },
  look: { key: [0xe4f4e4, 0xfff0c0], keyPower: [2.5, 2.35], back: [0xb8e8c8, 0xfff0a0], backPower: [0.9, 1.0], sky: [0x9fd0c8, 0xd8f0f0], ground: [0x587848, 0xa8b050], hemiPower: [1.3, 1.1], fog: [200, 600], bloom: 0.34, exposure: 1.0, bloomAt: 1.45, corners: 0.76 },
  paint: { ink: 'vec3(0.022, 0.075, 0.045)', band: 'vec3(1.16, 1.02, 0.66)', step: ['vec3(0.16, 0.36, 0.26)', 'vec3(1.42, 1.28, 0.92)', 'vec3(1.45, 0.52, 0.12)'], rim: ['vec3(0.07, 0.22, 0.17)', 'vec3(0.34, 0.80, 0.86)', 'vec3(1.30, 0.40, 0.08)'], face: ['vec3(0.20, 0.44, 0.33)', 'vec3(0.72, 1.24, 1.24)', 'vec3(1.52, 1.18, 0.62)'], knob: ['vec3(0.07, 0.22, 0.17)', 'vec3(0.95, 0.42, 0.12)', 'vec3(1.25, 0.40, 0.07)'], paper: ['vec3(0.16, 0.38, 0.30)', 'vec3(0.62, 1.14, 1.10)'], sign: 'vec3(0.72, 1.10, 0.92)' },
  airPaint: { light: 'vec3(1.7, 1.5, 0.45)', other: 'vec3(0.6, 1.7, 1.0)' },
  build({ group, L, t, low, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value; buildLand(t, low, glass, group); buildPlaces({ t, glass, L });
    const [sc, sr] = FOOT.start, tobias = new Tobias({ put, solid }, V(X(sc), land(sc, sr) + 0.32, Z(sr))); group.add(tobias.group);
    // Everything small that moves is one mesh: a rolled-up fern on every road that is still overgrown, three bees, a cloud and its rain, and four seeds.
    const troupe = new Troupe(new Kit()), of = (id: string, f: (k: BoardKit) => void) => troupe.add(k => { k.slot = st(id); k.glowSlot = lit(id); f(k); }), at = (id: string, x: number, y: number, z: number) => { const [c, r] = FOOT[id]; return V(X(c) + x, land(c, r) + y, Z(r) + z); };
    const plants = FOUR.roads.map((r, i) => (i === 0 || r.gate ? -1 : troupe.add(k => { k.slot = SLOT.awake; k.glowSlot = SLOT.one; fern(k, i); }))), spots = FOUR.roads.map(r => { const [c, w] = r.via[r.via.length >> 1]; return V(X(c), base(w), Z(w)); });
    const bees = [0, 1, 2].map(() => of('D', bee)), rain = of('M', cloud), seeds = [0, 1, 2, 3].map(() => of('5', seed)), wet = of('M', k => { for (let i = 0; i < 16; i++) k.add(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 3), 0xbfe4ff, new THREE.Matrix4().makeTranslation(((i * 0.618) % 1 - 0.5) * 0.8, -(i % 4) * 0.32, ((i * 0.38) % 1 - 0.5) * 0.4)); });
    troupe.build({ put, solid, group }, 'small things', false); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = V(1, 1, 1), stand = (i: number, p: THREE.Vector3, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => troupe.set(i, sx < 0.01 || sy < 0.01 ? null : M.compose(p, Q.setFromEuler(E.set(rx, ry, rz)), G.set(sx, sy, sz)));
    return {
      frame: framing(), wayOut: () => S[SLOT.palm] === 1,
      goals(p, set) { const all = ends(p); for (const k in all) set(SLOT[k as keyof typeof all], all[k as keyof typeof all]); ferns(p).forEach((v, i) => set(SLOT.fern + i, v)); },
      finish(n) {
        for (let i = 0; i < OWN.fern.n; i++) n.wait(SLOT.fern + i, CLEARS); n.wait(SLOT.fair, 0.9); if (n.p.done.size && !n.last) n.cue(CLEARS, 'uncurl');
        if (n.id === 'M') n.cue(1.0, 'fair'); if (!n.last) return;
        n.wait(SLOT.hat, HAT); n.wait(SLOT.eyes, EYES); n.wait(SLOT.day, DAWN_AT); n.wait(SLOT.cup, CUP); n.wait(SLOT.sip, SIP); n.wait(SLOT.palm, PALM);
        n.cue(HAT, 'hat'); n.cue(EYES, 'blink'); n.cue(DAWN_AT, 'dawn'); n.cue(CUP, 'cup'); n.cue(SIP, 'sip'); n.cue(PALM, 'palm'); n.tell('dawn'); n.ends(END);
      },
      update({ time }) {
        tobias.update(time, calm); plants.forEach((k, i) => { if (k < 0) return; const e = smoothstep(S[SLOT.fern + i], 0, 1), w = 0.6 + 0.4 * e; stand(k, spots[i], 0, (1 - e) * 2.2 + i, 0, w, e, w); });
        bees.forEach((k, i) => { const a = (calm ? 0.6 : time * (1.1 + i * 0.13)) + i * 2.1; stand(k, at('D', Math.cos(a) * 0.85, 0.95 + 0.35 * Math.sin(a * 2 + i), 0.15 + Math.sin(a) * 0.6), 0, -a - Math.PI / 2, 0); });
        const fair = S[SLOT.fair], y = 1.95 + (calm ? 0 : 0.04 * Math.sin(time * 0.9)); stand(rain, at('M', 0.1 + fair * 0.7, y + 0.15 * fair, -0.1 - 0.35 * fair), 0, 0, 0, 1 - 0.38 * fair); stand(wet, at('M', 0.1, y - 0.2 - (calm ? 0 : (time * 1.6) % 0.32), 0.12), 0, 0, 0, 1 - fair, 1, 1 - fair);
        const awake = Math.min(1, S[lit('5')] + 0.35); seeds.forEach((q, i) => { const k = calm ? 0.3 + i * 0.15 : (time * 0.07 + i * 0.25) % 1; stand(q, at('5', 0.1 - k * (2.2 + i * 0.5), 1.4 + k * (1.6 + 0.3 * i), 0.1 + 0.4 * Math.sin(k * 7 + i)), 0, 0, 0.3 * Math.sin(k * 11 + i), Math.sin(Math.PI * k) * awake); });
      },
      lamps({ light }, set) { for (const [i, id] of (['A', 'B'] as const).entries()) { const p = at(id, 0.1, 0.8, 0.6); set(i, p.x, p.y, p.z, 0.65 * S[lit(id)] * (1 - 0.5 * light)); } },
      person(m, { hero, crumb, shadow }) { const w = m.way; if (!w || FOUR.roads[FOUR.roadBy(w.road)]?.gate !== 'burrow') return; const k = Math.min(1, Math.min(w.k, 1 - w.k) * 9), e = smoothstep(k, 0, 1); hero.scale.multiplyScalar(1 - e); hero.visible = e < 0.98; crumb.visible = e < 0.5; shadow.visible = e < 0.3; },
    };
  },
};
