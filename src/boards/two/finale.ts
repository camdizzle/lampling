/** The evening of World 2 (docs/world2-board.md 4.9). After the level he comes down from his legs, lies down round the land, looks once more at the lantern, and shuts his eyes; the sun shuts with him, for it was his tail; and from the place where his foot stood the night crosses the board. Then Miss Folderol tucks him in. */
import * as THREE from 'three';
import { C, SLOT, V, X, Z, ball, clamp, land, lerp, limb, mat, quad, smoothstep, st, B } from './kit';
import { buildBird, on } from './bird';
import type { Nights } from './nights';
import { ALWAYS, FEATHERS, gone, type Joint, type Rig } from './rig';
import type { Land, Part } from './scene';
import { ASPECT } from './sky';
import { TWO } from './web';
import { h1 } from '../../scenery-kit';

/** Seconds of the last scene. */
export const EVENING = { tilt: 0.2, fold: 0.1, bird: 1.5, yawn: 1.7, tail: [3.45, 3.8, 4.15], night: 4.45, tuck: 7.5, button: 9.0, each: 0.10, hole: 9.4, ends: 10.9 };
/** Along his back, how far the small night reaches, and how far back it is when she begins to pull. */
export const COVER = { from: 0.24, to: 0.66, start: 0.84, front: 0.44, back: 2.35 };
/** Places whose Old Flames are new in this world, in the order of its map: three each. */
const NEW = TWO.nodes.filter(n => ['stare', 'sheep', 'folds', 'stones', 'toes'].includes(n.level ?? '')).map(n => TWO.indexOf(n.id));
/** Between his face and the one who has lit his lantern. */
const FACE = V(-5.2, 0.9, -2.9);
/** Where a toe looks out of each place that is still in daylight. */
export const TOES: Record<string, [number, number, number]> = { '1': [13.30, 7.30, 0.3], '2': [14.25, 3.15, -0.3], N: [12.05, 0.45, 0.3], '3': [9.15, 2.70, 0.2], H: [8.35, 8.45, -0.2], '4': [5.10, 4.95, 0.3], '5': [1.50, 5.30, -0.3], R: [4.70, 3.45, 0.2] };

export function buildFinale({ bench, rig, near, far }: Land & { rig: Rig; nights: Nights }): Part {
  const bird = buildBird(rig), RIBS = 8, along = (i: number) => lerp(COVER.from, COVER.to, i / (RIBS - 1)), ribs: Joint[] = [], rest: THREE.Vector3[] = [], top = (u: number, o = V(0, 0, 0)) => on(u, Math.PI / 2, 0, o);
  for (let i = 0; i < RIBS; i++) { const p = top(along(i)); rest.push(p); ribs.push(rig.joint(null, p, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))); }
  // ---- her last folded night: small, dark, and hemmed
  { let u = 0; const share = (): [number, number, number] => { const v = clamp(((u - COVER.from) / (COVER.to - COVER.from)) * (RIBS - 1), 0, RIBS - 1.001), i = Math.floor(v); return [ribs[i].no, ribs[i + 1].no, v - i]; }, N = 24, M = 12, puff = (e: number) => Math.sqrt(Math.abs(Math.sin(e * Math.PI))), at = (i: number, j: number, out = 0) => { const v = i / N, s = j / M, a = lerp(COVER.front - 0.018 * Math.cos(v * 37.7), COVER.back, s); return on(lerp(COVER.from, COVER.to, v), a, 0.58 + 0.095 * puff(i / 4) * puff(j / 4) + 0.03 * Math.sin(v * 11 + s * 3) * (1 - s) + out); }, NIGHTS = [0x5a1a8c, 0x8c1a4e, 0x0f6f80, 0x1a3cb4, 0x15784e, 0x35209a], DEEP = C(0x241a92), q = C(0);
    rig.draw(share, k => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const v = (i + 0.5) / N, hem = j === 0 || j === M - 1 || i === 0 || i === N - 1, a = Math.floor(i / 4), b = Math.floor(j / 4); q.set(hem ? 0xffd9a0 : NIGHTS[(a * 2 + b * 3 + (a >> 1)) % 6]).lerp(DEEP, hem ? 0 : 0.30); if (!hem && (i % 4 === 0 || i % 4 === 3 || j % 4 === 0 || j % 4 === 3)) q.multiplyScalar(0.72); u = lerp(COVER.from, COVER.to, v); const P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; k.lit(hem ? 0.10 : 0.30, () => quad(k, P[0], P[1], P[2], P[3], q.clone())); } });
    rig.draw(share, k => {
      for (let i = 0; i < 24; i++) { const v = 0.06 + 0.88 * h1(i * 3.1), s = 0.12 + 0.55 * h1(i * 5.7), p = at(v * N, s * M, 0.04); u = lerp(COVER.from, COVER.to, v); k.lit(1.5, () => { for (const r of [0, Math.PI / 2]) k.add(new THREE.OctahedronGeometry(0.028 + 0.03 * h1(i)), 0xffe9b0, mat(p.x, p.y, p.z, 0, -0.6, r + 0.4, 1.8, 0.5, 0.5)); }); }
      // the buttons on its hem: one for each of the new Old Flames, dull until he has found it
      for (let i = 0; i < 15; i++) { const v = (i + 0.5) / 15, p = at(v * N, 0.55, 0.06); u = lerp(COVER.from, COVER.to, v); k.glowSlot = SLOT.button + i; k.lit(2.1, () => ball(k, 0x46f0cc, 0.082, p.x, p.y, p.z, 1, 1)); k.glowSlot = SLOT.one; k.add(new THREE.TorusGeometry(0.098, 0.024, 4, 12), 0xf2b84a, mat(p.x, p.y, p.z, 0, -0.35)); bench.L.halo(p.clone().add(V(0, 0, 0.12)), 0.42, 0x4affd8, 0.55, SLOT.button + i); }
    }, 0.95, FEATHERS); }
  rig.when = ALWAYS;
  // ---- a toe for each place he can still see the light of
  const toes = Object.entries(TOES).map(([id, [c, r, tilt]]) => { const j = rig.joint(null, V(X(c), land(c, r), Z(r))); rig.draw(j, k => { limb(k, [V(0, -0.30, 0.02), V(0, 0.0, 0.0), V(0.01, 0.24, 0.02), V(0.02, 0.42, 0.09)], 0.150, 0.128, 9, 9, 0xff8a3c, 0); ball(k, 0xff8a3c, 0.128, 0.02, 0.42, 0.09, 1, 1); for (let i = 0; i < 4; i++) k.add(new THREE.TorusGeometry(0.143 - i * 0.012, 0.022, 5, 14), 0xffd08a, mat(0.004 * i, 0.05 + i * 0.105, 0.005 + 0.02 * i, 0, Math.PI / 2 + 0.05 * i)); limb(k, [V(0.02, 0.44, 0.13), V(0.02, 0.56, 0.20), V(0.02, 0.60, 0.31)], 0.060, 0.012, 6, 6, 0x3444c0, 0); }); return { id, j, tilt }; });
  const P = V(0, 0, 0); let set: ((slot: number, to: number) => void) | null = null; const found = () => { const r = B.uRelic.value; return NEW.reduce((n, i) => n + Math.min(3, r[i]), 0); };
  const buttons = (over: boolean, now?: Float32Array) => { const n = over ? found() : 0; for (let i = 0; i < 15; i++) { set?.(SLOT.button + i, i < n ? 1 : 0); if (now) now[SLOT.button + i] = i < n ? 1 : 0; } set?.(SLOT.lights, n === 15 ? 1 : 0); if (now) now[SLOT.lights] = n === 15 ? 1 : 0; };
  return {
    goals(p, to) { set = to; buttons(TWO.over(p)); }, rest(p) { buttons(TWO.over(p), B.uS.value); },
    finish(n) {
      if (!n.last) return; const e = EVENING; n.wait(SLOT.tilt, e.tilt); n.wait(SLOT.fold, e.fold); n.wait(SLOT.bird, e.bird); e.tail.forEach((at, i) => { n.wait(SLOT.tail + i, at); n.cue(at, 'tail', i); }); n.wait(SLOT.day, e.night); n.wait(SLOT.tuck, e.tuck); n.wait(SLOT.hole, e.hole); n.wait(SLOT.toe, e.night + 2.6); n.wait(SLOT.lights, e.button + 1.5);
      n.cue(e.yawn, 'yawn', 2); n.cue(e.night, 'flow'); n.cue(e.tuck + 1.0, 'tuck'); const all = found(); for (let i = 0; i < 15; i++) { n.wait(SLOT.button + i, e.button + i * e.each); if (i < all) n.cue(e.button + i * e.each, 'button', i); } n.cue(e.hole + 0.7, 'hole'); if (TWO.played.some(id => !n.p.done.has(id))) n.cue(e.night + 2.7, 'toe'); n.tell('hole'); n.ends(e.ends);
    },
    update({ S, time, calm }) {
      const t = calm ? 0 : time; bird.pose(S, time, calm, near, far);
      const k = S[SLOT.tuck], pull = smoothstep(k, 0.04, 0.82), front = lerp(COVER.start, COVER.from, pull), breath = 0.018 * Math.sin(t * 0.85); ribs.forEach((j, i) => { const want = along(i), u = Math.min(COVER.start, front + (want - COVER.from)), h = top(u, P).y; j.position.copy(P); j.position.y += (h + 1) * breath + 0.10 * Math.sin(clamp((pull * 1.6 - i * 0.07), 0, 1) * Math.PI) * (1 - pull); const s = (h - 0.1) / (rest[i].y - 0.1); gone(j, k > 0 ? 1 : 0); if (k > 0) j.scale.set(1, s, s); });
      for (const { id, j, tilt } of toes) { const out = S[SLOT.toe] * clamp(2 - S[st(id)], 0, 1), w = Math.max(0, Math.sin(t * 0.7 + X(TOES[id][0]))) ** 3 * Math.sin(t * 9); gone(j, out * 1.75); j.rotation.set(-0.62 + 0.14 * w, 0.2, tilt * 0.5 + 0.20 * w); }
    },
    eye({ S }, e) {
      // up to where he comes from; then near, while he yawns and looks at the lantern once more; and back again with the night
      const k = smoothstep(S[SLOT.tilt], 0, 1), near = smoothstep(S[SLOT.bird], 0.02, 0.55) * (1 - smoothstep(S[SLOT.day], 0.02, 0.42)), wide = ASPECT.value > 0.8; e.far *= lerp(1, wide ? 1.15 : 1.04, k); e.y += 0.5 * k; e.z -= (wide ? 1.55 : 0.9) * k; e.x = lerp(e.x, FACE.x, near * 0.72); e.y = lerp(e.y, FACE.y, near); e.z = lerp(e.z, FACE.z, near * 0.80); e.far *= lerp(1, wide ? 0.60 : 0.80, near);
    },
  };
}
