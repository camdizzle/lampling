/** The end of World 1 on the board: the sails roll up, the last ropes let go, Captain Tallow goes home to his stand, day comes, and behind his Keep a paper stair unfolds. */
import * as THREE from 'three';
import { B, FOOT, Kit, SLOT, V, X, Z, ball, base, box, clamp, land, limb, mat, rod, smoothstep, turn, type ColFn } from './kit';
import type { Rig } from './keep';
import { FURL, LEAPS, LIGHT } from './times';
import type { Lights } from '../../map-kit';

const ROLL = 0.85, STEPS = 9;

/** A mesh made of parts that move once and then rest. Their corners are moved here, so it stays one mesh. */
class Parts {
  private was: Float32Array; private how: number[]; private v = V(0, 0, 0);
  constructor(private g: THREE.BufferGeometry, private at: readonly (readonly [number, number])[]) { this.was = Float32Array.from(g.attributes.position.array); this.how = at.map(() => -1); }
  /** `f` moves a corner of part `n` to where it is when the part has come as far as `k`. */
  set(n: number, k: number, f: (v: THREE.Vector3) => void) {
    if (this.how[n] === k) return; this.how[n] = k; const P = this.g.attributes.position as THREE.BufferAttribute; for (let i = this.at[n][0]; i < this.at[n][1]; i++) { this.v.fromArray(this.was, i * 3); f(this.v); P.setXYZ(i, this.v.x, this.v.y, this.v.z); } P.needsUpdate = true;
  }
}

const KEEP = () => V(X(FOOT.K[0]), land(...FOOT.K), Z(FOOT.K[1])), /** a place in the Keep's own measure */ keep = (x: number, y: number, z: number) => KEEP().add(V(x, y, z).multiplyScalar(1.08));
/** Where he stands on his lamp stand, and how big he is on the board. */
const HOME = keep(0, 1.93, 0), SIZE = 1.35, /** his leaps: from the ship, whose place is filled in as it sways, over two towers of the Keep */ WAY = [V(0, 0, 0), keep(-0.66, 0.88, 0.08), keep(-0.36, 1.28, -0.32), HOME];
/** A stub of candle with a good face. He is shorter than he was. */
function captain(k: Kit) {
  k.free(); k.slot = SLOT.awake; const coat: ColFn = (_x, y, _z, o) => o.set(0xd98a86).lerp(CREAM, smoothstep(y, 0.03, 0.17)), CREAM = new THREE.Color(0xfdeccb);
  turn(k, coat, [[0.001, 0], [0.24, 0], [0.255, 0.03], [0.21, 0.07], [0.195, 0.27], [0.215, 0.305], [0.19, 0.33], [0.13, 0.315], [0.001, 0.30]], 0, 0, 0, 22);
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.35, d = 0.05 + 0.09 * ((i * 7) % 5) / 4, x = Math.sin(a) * 0.203, z = Math.cos(a) * 0.203; if (z > 0.17) continue; k.add(new THREE.CapsuleGeometry(0.03, d, 2, 6), 0xfff6e2, mat(x, 0.29 - d / 2, z)); }
  for (const e of [-1, 1]) { ball(k, 0xfffaf0, 0.052, e * 0.078, 0.215, 0.172, 1.2, 2); ball(k, 0x2a1428, 0.029, e * 0.074, 0.212, 0.212, 1.25, 1); ball(k, 0xffffff, 0.010, e * 0.074 + 0.012, 0.228, 0.238, 1, 1); ball(k, 0xf59a80, 0.034, e * 0.135, 0.145, 0.158, 0.8, 1); }
  ball(k, 0xffc08e, 0.04, 0, 0.165, 0.215, 1.1, 1); k.add(new THREE.TorusGeometry(0.048, 0.011, 5, 10, Math.PI), 0x5a1f33, mat(0, 0.128, 0.2, 0, 0, Math.PI));
  limb(k, [V(0, 0.29, 0), V(0.005, 0.36, 0), V(0.025, 0.405, 0.005)], 0.016, 0.012, 4, 5, 0x3a2a40, 0); k.glowSlot = SLOT.one; k.lit(1.5, () => ball(k, 0xff8a40, 0.018, 0.026, 0.408, 0.005, 1, 1));
}
/** The way to World 2: cut from the paper that place is made of, with its pale noon at the head. */
function stair(k: Kit, L: Lights) {
  k.free(); k.slot = SLOT.awake; k.glowSlot = SLOT.stair; const at: [number, number][] = [], hinge: THREE.Vector3[] = [], y0 = base(FOOT.K[1]), foot = V(X(9.12), y0 + 0.10, Z(-1.12)), head = V(X(8.36), y0 + 1.72, Z(-1.42)), d = head.clone().sub(foot), yaw = Math.atan2(-d.z, d.x), side = V(Math.sin(yaw), 0, Math.cos(yaw)), p = (i: number) => foot.clone().addScaledVector(d, i / (STEPS - 1)), n = () => k.tris * 3;
  for (let i = 0; i < STEPS; i++) {
    const from = n(), c = p(i), low = p(i - 1); hinge.push(low); box(k, i % 2 ? 0xfff6dc : 0xffeec2, 0.20, 0.035, 0.46, c.x, c.y, c.z, yaw); box(k, 0xe0a94a, 0.022, 0.05, 0.47, c.x + Math.cos(yaw) * -0.10, c.y - 0.004, c.z + Math.sin(yaw) * 0.10, yaw); for (const e of [-0.23, 0.23]) rod(k, 0xc98f3f, low.clone().addScaledVector(side, e), c.clone().addScaledVector(side, e), 0.013, 4); at.push([from, n()]);
  }
  const from = n(), c = head.clone().add(V(-0.12, 0.34, 0)); hinge.push(head.clone()); k.lit(0.55, () => { for (let i = 0; i < 12; i++) { const a = i * 0.5236, s = i % 2 ? 0.30 : 0.37; k.add(new THREE.ConeGeometry(0.052, s - 0.17, 3), 0xffd778, mat(c.x + Math.sin(a) * (s + 0.17) / 2, c.y + Math.cos(a) * (s + 0.17) / 2, c.z, 0, 0, -a, 1, 1, 0.25)); } k.add(new THREE.CircleGeometry(0.185, 24), 0xfff3c0, mat(c.x, c.y, c.z + 0.02)); }); at.push([from, n()]);
  L.halo(c.clone().add(V(0, 0, 0.1)), 1.15, 0xfff0b0, 0.55, SLOT.stair); return { at, hinge };
}

export class Finale {
  private sails: Parts; private ties: Parts; private steps: Parts; private hinge: THREE.Vector3[]; private at = V(0, 0, 0); private stairs: THREE.Object3D;
  /** `put` makes a mesh of what was gathered. */
  constructor(private ship: THREE.Object3D, open: THREE.Mesh, tied: THREE.Mesh, private rig: Rig[], L: Lights, put: (k: Kit, name: string) => THREE.Mesh, private him = new THREE.Group()) {
    this.sails = new Parts(open.geometry, rig.map(r => r.open)); this.ties = new Parts(tied.geometry, rig.map(r => r.tied)); const k = new Kit(); captain(k); him.add(put(k, 'captain')); him.scale.setScalar(SIZE);
    const s = new Kit(), { at, hinge } = stair(s, L); const o = put(s, 'stair'); this.stairs = o; this.steps = new Parts(o.geometry, at); this.hinge = hinge;
  }
  get captain() { return this.him; }
  /** `t`: seconds since the scene began, below 0 while the ship still tows, and 99 once all this is long over. */
  update(t: number, time: number, calm: boolean) {
    this.rig.forEach((r, n) => { const k = clamp((t - FURL[n]) / ROLL, 0, 1), e = smoothstep(k, 0, 1), roll = smoothstep(k, 0.35, 1);
      this.sails.set(n, k, v => { const q = k === 1 ? 0 : 1 - e; v.y = r.y + (v.y - r.y) * q; v.z = 0.07 + (v.z - 0.07) * q * (1 + 0.5 * Math.sin(k * Math.PI)); });
      this.ties.set(n, k, v => { v.y = r.y + (v.y - r.y) * roll; v.z = 0.07 + (v.z - 0.07) * roll; }); });
    const s = B.uS.value[SLOT.stair]; this.stairs.visible = s > 0; if (s > 0) this.hinge.forEach((h, i) => { const k = smoothstep(clamp((s * (STEPS + 2.2) - i) / 2.2, 0, 1), 0, 1); this.steps.set(i, k, v => { v.sub(h).multiplyScalar(k).add(h); }); });
    // from the roof of his cabin, over two towers of his Keep, to the stand he left
    const o = this.him, deck = this.at.set(1.24, 0.90, 0).applyMatrix4(this.ship.matrixWorld), way = WAY; way[0].copy(deck); let up = 0, press = 0, lean = 0; o.position.copy(t > LEAPS[2][1] ? HOME : deck);
    LEAPS.forEach(([a, b], i) => { if (t < a) return; const k = clamp((t - a) / (b - a), 0, 1); o.position.lerpVectors(way[i], way[i + 1], k); up = Math.sin(k * Math.PI) * (i ? 0.45 : 0.75); lean = -0.35 * Math.sin(k * Math.PI); if (k === 1) press = Math.max(0, 1 - (t - b) / 0.22); }); o.position.y += up;
    if (t < LEAPS[0][0]) press = smoothstep(t, LEAPS[0][0] - 0.35, LEAPS[0][0]) * 0.9; const flare = t > LIGHT && t < LIGHT + 0.5 ? Math.sin(((t - LIGHT) / 0.5) * Math.PI) : 0, breath = calm ? 0 : 0.018 * Math.sin(time * 1.9), y = 1 - 0.28 * press + 0.16 * flare + 0.10 * Math.min(1, up * 2) + breath;
    o.scale.set(SIZE * (2 - y) ** 0.6, SIZE * y, SIZE * (2 - y) ** 0.6); o.rotation.set(-0.34, 0, lean + (calm || t > 0 ? 0 : 0.05 * Math.sin(time * 1.26)));
  }
}
/** Where his flame stands once he is home. */
export const FLAME = [0, 1.93 + (0.40 * SIZE) / 1.08, 0.02] as const;
