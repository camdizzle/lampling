/** The carpet of night, once the fortress is lit (docs/world2-board.md 4.6, 1): her highest shutter opens, a roll of night tumbles out and unrolls over the gap, and ties itself to the peg. The cloth itself is in nights.ts. */
import * as THREE from 'three';
import { FOOT, PEG, SHUTTER_AT, SLOT, V, X, Z, base, box, cut, land, lerp, limb, mat, rod, smoothstep, st } from './kit';
import { gone, type Rig } from './rig';
import type { Land, Part } from './scene';

/** Seconds: she opens, it tumbles, how long it falls and unrolls, it is tied, the window on the pillar, the road to the stones, she sits down. */
export const UNROLL = { shutter: 1.3, roll: 1.6, takes: 2.4, fall: 0.48, peg: 4.0, peep: 4.2, road: 4.6, sill: 4.5 };

export function buildCarpet({ rig, bench }: Land & { rig: Rig }): Part {
  const [x, y, z] = SHUTTER_AT(), win = rig.joint(null, V(x, y, z)), leaves = [-1, 1].map(e => rig.joint(win, V(e * 0.085, 0, 0.02))), W = 0.17, H = 0.24;
  rig.draw(win, k => { k.glowSlot = st('N'); cut(k, [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H * 0.28], [W * 0.28, H / 2], [-W * 0.28, H / 2], [-W / 2, H * 0.28]], 0.02, 0x1c1452, mat(0, 0, 0), 2); k.lit(0.85, () => cut(k, [[-W * 0.40, -H * 0.43], [W * 0.40, -H * 0.43], [W * 0.40, H * 0.25], [W * 0.22, H * 0.42], [-W * 0.22, H * 0.42], [-W * 0.40, H * 0.25]], 0.02, 0xffa844, mat(0, 0, 0.006), 2)); box(k, 0xfff2dc, W + 0.17, 0.035, 0.16, 0, -H / 2 - 0.012, 0.075); for (const e of [-1, 1]) box(k, 0x8f7cf0, 0.03, 0.07, 0.09, e * 0.11, -H / 2 - 0.055, 0.045); });
  leaves.forEach((l, i) => rig.draw(l, k => { const e = i ? -1 : 1; box(k, 0x7f6cd8, W / 2, H * 0.94, 0.018, e * W / 4, 0, 0); for (let q = 0; q < 4; q++) box(k, 0xb8a8f6, W / 2 - 0.02, 0.026, 0.026, e * W / 4, -0.080 + q * 0.052, 0.004); }));
  // the cord that ties its end to the peg: twice round, and a tassel
  const cord = rig.joint(null, V(X(PEG[0]), Math.max(land(...PEG), base(PEG[1]) - 0.02), Z(PEG[1])));
  rig.draw(cord, k => { const ring: THREE.Vector3[] = []; for (let i = 0; i <= 26; i++) { const a = -0.3 + (i / 26) * 12.6; ring.push(V(Math.cos(a) * 0.060, 0.115 + 0.05 * (i / 26), Math.sin(a) * 0.060)); } limb(k, [V(0.24, 0.085, -0.16), V(0.17, 0.115, -0.10), V(0.09, 0.12, -0.03), ...ring], 0.024, 0.020, 52, 5, 0x3a2a9a, 0); limb(k, [V(-0.05, 0.16, 0.03), V(-0.09, 0.12, 0.08), V(-0.10, 0.05, 0.11)], 0.018, 0.014, 6, 5, 0x3a2a9a, 0); k.lit(0.3, () => k.add(new THREE.ConeGeometry(0.035, 0.085, 7), 0xffc24a, mat(-0.10, 0.035, 0.112))); });
  // a window in the house on the pillar that opens by an eye's width
  const peep = rig.joint(null, V(X(FOOT.A[0]) + 0.82 * 0.15, Math.max(land(...FOOT.A), base(FOOT.A[1]) - 0.02) + 0.82 * 0.27, Z(FOOT.A[1]) + 0.82 * 0.262));
  rig.draw(peep, k => k.lit(1.5, () => k.add(new THREE.SphereGeometry(0.062, 12, 6), 0xffd27a, mat(0, -0.004, 0, 0, 0, 0, 1, 0.42, 0.2))), 1); bench.L.halo(peep.position.clone().add(V(0, 0, 0.12)), 0.5, 0xffb860, 0.55, SLOT.peep); void rod;
  return {
    finish(n) {
      if (!n.opened.includes('carpet')) return; const u = UNROLL, along = (u.takes - u.fall) / 7; n.wait(SLOT.shutter, u.shutter); n.wait(SLOT.carpet, u.roll); n.wait(SLOT.peg, u.peg); n.wait(SLOT.peep, u.peep); n.wait(SLOT.sill, u.sill); n.road('N-A', u.roll + u.fall, along * 3); n.road('A-start', u.roll + u.fall + along * 3, along * 4); n.road('N-3', u.road);
      for (let i = 0; i < 7; i++) n.cue(u.roll + u.fall + along * (i + 0.5), 'unroll', i); n.cue(u.peg, 'peg'); n.tell('unroll');
    },
    update({ S, time, calm }) {
      const open = smoothstep(S[SLOT.shutter], 0, 1), t = calm ? 0 : time; leaves.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * lerp(0, 2.35 + 0.04 * Math.sin(t * 1.3 + i), open); });
      const tie = S[SLOT.peg]; gone(cord, tie > 0 ? 1 : 0); cord.scale.set(Math.max(1e-4, tie), Math.max(1e-4, tie), Math.max(1e-4, tie)); peep.scale.set(Math.max(1e-4, S[SLOT.peep]), Math.max(1e-4, S[SLOT.peep] * (calm ? 1 : 0.85 + 0.15 * Math.sin(t * 0.8))), 1);
    },
  };
}
