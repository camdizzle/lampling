/** The three hands under the long bridge. Dark, one stands up out of the water beside its stop with its fingers half shut; when he goes in it bends over and closes round him, quite gently; and once its lamp burns it lies on the water, open, with a light in it. */
import * as THREE from 'three';
import type { Troupe } from '../../board/troupe';
import { C, FOOT, RIVER, V, X, Z, ball, clamp, fbm, lerp, lit, mat, smoothstep, st, turn, type ColFn, type Kit } from './kit';

export const HANDS = ['H', 'I', 'J'] as const, REACH = 1.7;
const STONE: ColFn = (x, y, z, o) => { o.set(0x6a6684).lerp(C(0xb8a8b0), clamp(fbm(x * 6 + 3, y * 7 + z * 5) * 1.5 - 0.25, 0, 1)); };
/** Where the fingers begin, how long and how thick they are; the thumb is the last one. */
const FINGERS = [[-0.215, 0.44, 0.24, 0.072], [-0.075, 0.49, 0.29, 0.076], [0.070, 0.48, 0.28, 0.076], [0.210, 0.42, 0.21, 0.068]] as const;
const bone = (k: Kit, l: number, r: number, tip: boolean) => { k.add(new THREE.CapsuleGeometry(r, l, 5, 11), STONE, mat(0, l / 2, 0)); if (tip) k.add(new THREE.SphereGeometry(r * 0.62, 9, 6).scale(1, 1.2, 0.35), 0xd8c8c8, mat(0, l + r * 0.1, -r * 0.82)); };
export function addHands(troupe: Troupe) {
  return HANDS.map((id, n) => {
    const part = (f: (k: Kit) => void) => troupe.add(b => { const k = b as Kit; k.slot = st(id); k.glowSlot = lit(id); f(k); });
    const palm = part(k => { k.add(new THREE.SphereGeometry(0.30, 20, 14).scale(1, 0.98, 0.42), STONE, mat(0, 0.27, 0)); k.add(new THREE.SphereGeometry(0.13, 12, 9).scale(1, 1.3, 0.7), STONE, mat(0.17, 0.15, 0.06)); turn(k, STONE, [[0.24, -0.62], [0.185, -0.30], [0.165, 0.0], [0.22, 0.14]], 0, 0, 0, 16); for (let i = 0; i <= n; i++) k.lit(0.5, () => k.add(new THREE.TorusGeometry(0.182 + 0.008 * i, 0.018, 6, 22).rotateX(Math.PI / 2), 0xe8a458, mat(0, -0.04 - i * 0.075, 0))); k.lit(1.8, () => ball(k, 0xffa848, 0.075, 0, 0.27, 0.19, 1, 2)); });
    const fingers = FINGERS.map(([, , l, r]) => [part(k => bone(k, l, r, false)), part(k => bone(k, l * 0.82, r * 0.92, true))]), thumb = [part(k => bone(k, 0.18, 0.080, false)), part(k => bone(k, 0.15, 0.074, true))];
    return { id, n, palm, fingers, thumb };
  });
}
const S9 = V(1.02, 1.02, 1.02), M = new THREE.Matrix4(), F = new THREE.Matrix4(), T = new THREE.Matrix4(), E = new THREE.Euler();
const step = (to: THREE.Matrix4, x: number, y: number, z: number, rx: number, rz = 0) => to.multiply(T.makeRotationFromEuler(E.set(rx, 0, rz, 'ZXY')).setPosition(x, y, z));
/** `grab`: 0 as it stands, 1 closed round him. */
export function pose(troupe: Troupe, h: ReturnType<typeof addHands>[number], S: Float32Array, time: number, grab: number, day: number) {
  const open = smoothstep(S[lit(h.id)], 0, 1), t = time * 0.8 + h.n * 2.1, alive = Math.sin(t), g = smoothstep(grab, 0, 1), up = Math.sin(Math.PI * clamp(grab * 1.1, 0, 1)); void day;
  const y = lerp(RIVER + 0.50 + 0.03 * alive, RIVER + 0.30 + 0.012 * alive, open) + 0.42 * g + 0.16 * up, z = lerp(-0.02, 0.10, open) + 0.16 * g, tilt = lerp(0.16 + 0.04 * alive, -1.12, open) + 1.15 * g, side = [0.10, -0.06, 0.08][h.n] * (1 - g);
  M.makeRotationFromEuler(E.set(tilt, side, side * 0.6, 'YXZ')).setPosition(X(FOOT[h.id][0]) + 0.02, y, Z(FOOT[h.id][1]) + z); M.scale(S9); troupe.set(h.palm, M);
  h.fingers.forEach(([a, b], i) => { const curl = lerp(0.42 + 0.14 * Math.sin(t * 1.3 + i * 0.8), 0.16 + 0.03 * Math.sin(t + i), open) + 0.62 * g, [fx, fy, l] = FINGERS[i]; F.copy(M); step(F, fx, fy, 0, curl, -fx * 0.9 * (1 - g)); troupe.set(a, F); step(F, 0, l, 0, curl * 1.15); troupe.set(b, F); });
  F.copy(M); step(F, 0.26, 0.16, 0.03, 0.30 + 0.45 * g, -0.95 + 0.6 * g); troupe.set(h.thumb[0], F); step(F, 0, 0.18, 0, 0.28 + 0.35 * g, 0.35); troupe.set(h.thumb[1], F);
}
