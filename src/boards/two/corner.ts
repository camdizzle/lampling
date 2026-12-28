/** The hidden corner: the Paperweight, who holds it down and cannot go off duty, and Number One, the first sheep anybody ever counted, who looks for her number (docs/world2-board.md 4.6, 5). What happens is in story.ts; here is what is seen of it. */
import * as THREE from 'three';
import { BED, C, SLOT, STONE, STONE_ASLEEP, V, X, Z, ball, base, box, clamp, cut, land, lerp, mat, rod, smoothstep, turn, type ColFn } from './kit';
import { gone, type Joint, type Jointed, type Rig } from './rig';
import type { Land, Part } from './scene';
import { following, waiting } from './story';
import { h1 } from '../../scenery-kit';

/** Seconds of the scene: she turns round and lies down, yawns and lets it drift, he catches it and tips over, the corner curls, its road is there. */
export const BEDTIME = { yawn: 1.45, stone: 2.45, curl: 3.75, road: 4.55, ends: 5.2 };
const BRASS = 0xf6b440, INK = 0x1a1e5c;
const lift = (c: number, r: number) => Math.max(land(c, r), base(r) - 0.02), spot = ([c, r]: readonly [number, number]) => V(X(c), lift(c, r), Z(r));
/** Half a hollow ball that shuts over an eye: turned up it is out of the way, turned forward it covers it. */
export function lid(k: Jointed, col: THREE.ColorRepresentation, r: number, x: number, y: number, z: number, seg = 12) { k.add(new THREE.SphereGeometry(r, seg, 6, 0, Math.PI * 2, 0, Math.PI / 2), col, mat(x, y, z)); }

/** A brass 1. She has it in her ear, and it is what she looks for. */
export const ONE: [number, number][] = [[-0.36, -0.5], [0.36, -0.5], [0.36, -0.34], [0.12, -0.34], [0.12, 0.5], [-0.06, 0.5], [-0.34, 0.26], [-0.24, 0.12], [-0.09, 0.22], [-0.09, -0.34], [-0.36, -0.34]];

function stone(rig: Rig) {
  const root = rig.joint(), body = rig.joint(root), eyes = [-1, 1].map(e => rig.joint(body, V(e * 0.135, 0.44, 0.245))), pupils = eyes.map(e => rig.joint(e)), lids = eyes.map(e => rig.joint(e)), mouth = rig.joint(body, V(0, 0.235, 0.335)), snore = rig.joint(body, V(0.10, 0.20, 0.36)), dark = C(0x6b78b6), pale = C(0xc6cdf0);
  const skin: ColFn = (x, y, z, o) => { o.copy(dark).lerp(pale, clamp(0.15 + y * 1.25, 0, 1)); const g = h1(Math.round(x * 31) * 7 + Math.round(y * 29) * 13 + Math.round(z * 31) * 3); if (g > 0.86) o.lerp(C(0xffffff), 0.45); else if (g < 0.13) o.lerp(C(0x3a4690), 0.5); };
  rig.draw(body, k => {
    { const g = new THREE.IcosahedronGeometry(0.36, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 1 + 0.05 * Math.sin(x * 9 + 1) * Math.cos(z * 8) + 0.03 * Math.sin(y * 13); P.setXYZ(i, x * q * (1.06 - 0.35 * Math.max(0, y)), Math.max(-0.30, y * q * 1.06), z * q); } g.computeVertexNormals(); k.add(g, skin, mat(0, 0.30, 0)); }
    // the knob he is lifted by, though nobody ever has
    k.lit(-1, () => turn(k, BRASS, [[0.13, 0.0], [0.125, 0.035], [0.05, 0.055], [0.042, 0.10], [0.085, 0.135], [0.095, 0.175], [0.07, 0.215], [0.001, 0.23]], 0, 0.655, 0, 16));
    // brows that have been up since the day began
    for (const e of [-1, 1]) box(k, 0x3a4690, 0.125, 0.032, 0.04, e * 0.145, 0.615, 0.225, 0, -0.35, e * -0.18);
    for (const e of [-1, 1]) ball(k, 0xf0a0b4, 0.045, e * 0.235, 0.30, 0.265, 0.7, 1);
  });
  eyes.forEach((e, i) => { rig.draw(e, k => ball(k, 0xffffff, 0.118, 0, 0, 0, 1.08, 2), 1); rig.draw(pupils[i], k => { ball(k, INK, 0.056, 0, 0, 0.082, 1.1, 1); ball(k, 0xffffff, 0.018, 0.02, 0.026, 0.128, 1, 0); }, 1); rig.draw(lids[i], k => { lid(k, 0x8d98cc, 0.130, 0, 0, 0); k.add(new THREE.TorusGeometry(0.128, 0.013, 5, 20), INK, mat(0, 0, 0, 0, Math.PI / 2)); }); });
  rig.draw(mouth, k => { k.add(new THREE.SphereGeometry(0.075, 14, 8), 0x2c1240, mat(0, 0, 0, 0, 0, 0, 1, 1, 0.35)); k.add(new THREE.SphereGeometry(0.045, 10, 6), 0xf0708c, mat(0, -0.032, 0.012, 0, 0, 0, 1, 0.65, 0.45)); }, 1);
  rig.draw(snore, k => k.lit(0.35, () => ball(k, 0xbfe4ff, 0.06, 0, 0, 0, 1, 1)), 1);
  return { root, body, pupils, lids, mouth, snore };
}
function sheep(rig: Rig) {
  const root = rig.joint(), body = rig.joint(root, V(0, 0.22, 0)), head = rig.joint(body, V(0.20, 0.06, 0)), jaw = rig.joint(head, V(0.115, -0.045, 0)), ear = rig.joint(head, V(-0.01, 0.045, 0.085)), lids = rig.joint(head, V(0.075, 0.045, 0)), legs = [[-0.12, 0.075], [0.12, 0.075], [-0.12, -0.075], [0.12, -0.075]].map(([x, z]) => rig.joint(root, V(x, 0.17, z))), wool = [0xfffaf0, 0xf2e6da, 0xe6dcee];
  // very old: her wool hangs down to her knees, and over her eyes
  rig.draw(body, k => { for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, a = i * 2.4, y = 1 - 2 * u, q = Math.sqrt(1 - y * y), r = 0.075 + 0.03 * h1(i * 3); k.add(new THREE.IcosahedronGeometry(r, 1), wool[i % 3], mat(Math.cos(a) * q * 0.185, y * 0.115 + 0.01, Math.sin(a) * q * 0.125)); } ball(k, wool[0], 0.165, 0, 0, 0, 0.85, 1); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283; k.add(new THREE.ConeGeometry(0.045, 0.13, 5), wool[i % 3], mat(Math.cos(a) * 0.19, -0.115, Math.sin(a) * 0.125, 0, Math.PI)); } ball(k, wool[0], 0.055, -0.235, 0.05, 0, 1, 1); });
  rig.draw(head, k => { k.add(new THREE.SphereGeometry(0.095, 14, 10), 0x3c4788, mat(0.045, 0, 0, 0, 0, -0.35, 1.25, 0.95, 0.88)); for (const [x, y, z, r] of [[-0.02, 0.085, 0, 0.062], [0.02, 0.10, 0.03, 0.042], [0.03, 0.095, -0.03, 0.040], [0.055, 0.085, 0.0, 0.034]]) k.add(new THREE.IcosahedronGeometry(r, 1), wool[0], mat(x, y, z)); for (const e of [-1, 1]) { ball(k, 0xffffff, 0.024, 0.088, 0.030, e * 0.063, 1.1, 1); ball(k, INK, 0.013, 0.106, 0.030, e * 0.070, 1.1, 0); } k.add(new THREE.SphereGeometry(0.05, 8, 5), 0x2c3670, mat(-0.02, 0.03, -0.115, 0, 0, 0, 0.8, 0.45, 1.2)); });
  rig.draw(lids, k => { for (const e of [-1, 1]) lid(k, 0x5a66a8, 0.030, 0.013, -0.015, e * 0.063, 8); });
  rig.draw(jaw, k => k.add(new THREE.SphereGeometry(0.045, 10, 6), 0x241038, mat(0.022, 0, 0, 0, 0, 0, 0.55, 1, 0.9)), 1);
  rig.draw(ear, k => { k.add(new THREE.SphereGeometry(0.052, 8, 5), 0x2c3670, mat(0, 0, 0.035, 0, 0.35, 0, 0.8, 0.45, 1.3)); k.glowSlot = SLOT.one; k.lit(0.55, () => cut(k, ONE, 0.16, BRASS, mat(0.015, -0.055, 0.105, 0, 0, 0, 0.165), 2)); k.add(new THREE.TorusGeometry(0.018, 0.006, 4, 9), BRASS, mat(0.01, 0.03, 0.100)); }, 1);
  legs.forEach(l => rig.draw(l, k => { rod(k, 0x3c4788, V(0, 0.02, 0), V(0, -0.155, 0), 0.026, 6, 0.030); }));
  return { root, body, head, jaw, ear, lids, legs };
}

export function buildCorner({ bench, rig }: Land & { rig: Rig }): Part {
  const him = stone(rig), her = sheep(rig), puffs: Joint[] = [0, 1, 2].map(() => rig.joint()); puffs.forEach((q, i) => rig.draw(q, k => k.lit(0.9, () => k.add(new THREE.TorusGeometry(0.085 - i * 0.02, 0.020 - i * 0.003, 6, 18), 0xfff0d8)), 1));
  const awake = spot(STONE), asleep = spot(STONE_ASLEEP), bed = spot(BED), wait = spot([7.86, 8.30]), P = V(0, 0, 0), Q = V(0, 0, 0), at = wait.clone(), way: THREE.Vector3[] = []; let turnTo = 0, face = Math.PI, gait = 0, fresh = true, tries = -1, dozing = false; const start = V(0, 0, 0); let startFace = 0;
  bench.L.halo(V(X(14), base(8) + 0.42, Z(8.68)), 1.25, 0xffb84a, 0.85, SLOT.brass);
  /** Turns the short way round. */
  const swing = (from: number, to: number, k: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
  return {
    rest() { fresh = true; tries = -1; way.length = 0; },
    finish(n) {
      if (n.marks.includes('stone')) { tries = 0; n.cue(0.05, 'yawn', 1); }
      if (n.marks.includes('sheep')) { n.cue(0.05, 'sheep'); }
      if (n.marks.includes('asleep')) { n.cue(BEDTIME.yawn + 0.05, 'yawn', 0); n.wait(SLOT.yawn, BEDTIME.yawn); n.wait(SLOT.stone, BEDTIME.stone); n.cue(BEDTIME.stone + 0.1, 'yawn', 1); n.wait(SLOT.curl, BEDTIME.curl); n.cue(BEDTIME.curl, 'curl'); n.gate('corner', BEDTIME.road); n.wait(SLOT.brass, 0.9); n.tell('yawn'); n.hold(BEDTIME.ends); }
    },
    update({ S, p, at: hero, spot: stop, from, walking, time, dt, calm }) {
      const t = calm ? 0 : time, k = S[SLOT.stone];
      // ---- the stone: he yawns in the first half, and tips over in the second
      const yawns = clamp(k / 0.56, 0, 1), over = smoothstep(clamp((k - 0.54) / 0.46, 0, 1), 0, 1), gape = Math.sin(Math.PI * Math.min(1, yawns * 1.02)) ** 0.8, tried = tries >= 0 ? clamp(tries / 1.5, 0, 1) : 0, half = Math.sin(tried * Math.PI); if (tries >= 0) tries = tries > 1.6 ? -1 : tries + dt;
      P.lerpVectors(awake, asleep, over); P.y += 0.20 * Math.sin(over * Math.PI) + 0.20 * over; him.root.position.copy(P);
      const look = Math.atan2(hero.x - P.x, hero.z - P.z), yaw = clamp(look, -1.15, 1.15); turnTo = fresh ? yaw : turnTo + (yaw - turnTo) * (1 - Math.exp(-5 * dt)); him.root.rotation.set(0, lerp(turnTo, 0.25, over), 0); him.body.rotation.set(-0.16 * gape - 0.10 * half, 0, 1.32 * over + 0.05 * Math.sin(tried * 40) * half);
      const breath = over > 0.99 ? Math.sin(t * 1.5) : 0; him.body.scale.set(1 - 0.05 * gape + 0.02 * breath, 1 + 0.10 * gape + 0.05 * half + 0.02 * breath, 1 - 0.05 * gape + 0.02 * breath);
      const blinkless = 0.10, shut = Math.max(blinkless, 0.75 * half, gape * 0.85, smoothstep(k, 0.42, 0.62)); him.lids.forEach(l => { l.rotation.x = lerp(-0.35, 1.12, shut); }); const eye = clamp(look - turnTo, -0.9, 0.9); him.pupils.forEach(q => { q.rotation.set(0.10 + 0.05 * Math.sin(t * 0.7), eye * 0.7, 0); });
      him.mouth.scale.set(0.45 + 1.0 * gape + 0.25 * half - 0.05 * over, 0.10 + 1.45 * gape + 0.30 * half + 0.12 * over, 1); gone(him.snore, over > 0.99 ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.5 - 1)) : 0);

      // ---- Number One: beside H, one step behind him, or asleep where the first night is
      const size = S[SLOT.first], lain = S[SLOT.lain], node = V(hero.x, hero.y, hero.z); her.root.visible = true; let speed = 0;
      if (waiting(p)) { at.copy(wait); face = swing(face, Math.atan2(-(hero.z - wait.z), hero.x - wait.x), fresh ? 1 : 1 - Math.exp(-3 * dt)); }
      else if (lain > 0) { if (!dozing || fresh) { start.copy(fresh ? bed : at); startFace = face; } dozing = true; const go = smoothstep(clamp(lain / 0.34, 0, 1), 0, 1), round = clamp((lain - 0.34) / 0.44, 0, 1); at.lerpVectors(start, bed, go); speed = lain < 0.8 ? 1.6 : 0; face = lerp(swing(startFace, Math.atan2(-(bed.z - start.z), bed.x - start.x), Math.min(1, go * 3)), 2.55 + (round > 0 ? -18.85 * (1 - round) : 0), round > 0 ? 1 : 0); if (lain >= 1) face = 2.55; }
      else if (following(p)) {
        if (fresh || !from) { at.set(node.x - 0.62, base(Z(0) * 0 + node.z + 4) + 0.02, node.z - 0.40); face = 0.5; way.length = 0; }
        if (walking || way.length) { const last = way[way.length - 1]; if (!last || Math.hypot(last.x - node.x, last.z - node.z) > 0.06) way.push(node.clone()); }
        // along his own steps, a little more than half a square behind
        let left = 0.66, i = way.length - 1; for (; i > 0; i--) { const d = Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z); if (d > left) break; left -= d; } if (way.length) { const q = way[Math.max(0, i)], n = way[Math.max(0, i - 1)], d = Math.hypot(q.x - n.x, q.z - n.z); Q.copy(q); if (d > 1e-4 && i > 0) Q.lerp(n, left / d); Q.y = base(Q.z + 4) + 0.075; if (i > 2) way.splice(0, i - 2); const far = Math.hypot(Q.x - at.x, Q.z - at.z); if (far > 0.004) { const step = Math.min(far, dt * (2.5 + far * 7)); speed = dt > 0 ? step / dt : 0; if (far > 0.05) face = swing(face, Math.atan2(-(Q.z - at.z), Q.x - at.x), 1 - Math.exp(-12 * dt)); at.lerp(Q, step / far); } }
      } else dozing = false;
      if (lain <= 0) dozing = false; void stop;
      gait += dt * (speed > 0.1 ? 9 + speed * 2.2 : 0); const go = clamp(speed / 1.5, 0, 1), down = smoothstep(lain, 0.78, 0.95), yawn = Math.sin(Math.PI * clamp(S[SLOT.yawn] / 0.45, 0, 1)), nap = down * smoothstep(S[SLOT.yawn], 0.3, 0.5), puff = Math.sin(t * 1.35) * nap;
      gone(her.root, size * 1.12); her.root.position.copy(at); her.root.position.y += 0.05 * go * Math.abs(Math.sin(gait)) + (1 - size) * 0; her.root.rotation.y = face; her.body.position.y = 0.22 - 0.115 * down; her.body.rotation.z = 0.05 * go * Math.sin(gait * 2); her.body.scale.set(1 + 0.015 * puff, 1 + 0.035 * puff - 0.06 * down, 1 + 0.03 * puff + 0.06 * down);
      her.legs.forEach((l, i) => { l.rotation.z = 0.7 * go * Math.sin(gait + (i === 0 || i === 3 ? 0 : Math.PI)) + (i % 2 ? 1.35 : -1.35) * down; l.position.y = 0.17 - 0.10 * down; });
      her.head.rotation.set(0, waiting(p) ? 0.25 * Math.sin(t * 0.5) : 0, 0.10 * Math.sin(t * 0.9) * (1 - down) + 0.55 * yawn - 0.42 * nap); her.head.position.y = 0.06 - 0.055 * nap; her.jaw.scale.set(1, 0.05 + 1.25 * yawn, 1); her.jaw.position.y = -0.045 - 0.03 * yawn; her.lids.rotation.z = lerp(0.5, -1.05, Math.max(0.35, yawn, nap)); her.ear.rotation.x = 0.25 * Math.sin(t * 1.7) * (1 - nap) + 0.3 * go * Math.sin(gait);
      // the yawn itself, on its way from her to him
      const w = clamp((S[SLOT.yawn] - 0.3) / 0.7, 0, 1); puffs.forEach((q, i) => { const u = clamp(w * 1.25 - i * 0.10, 0, 1); gone(q, u > 0 && u < 1 && w < 1 ? Math.sin(Math.PI * u) ** 0.5 * (0.8 + 0.7 * u) : 0); q.position.set(lerp(bed.x + 0.22, awake.x, u), lerp(bed.y + 0.45, awake.y + 0.42, u) + 0.38 * Math.sin(u * Math.PI), lerp(bed.z + 0.12, awake.z + 0.35, u)); q.rotation.set(-0.7, 0.3 * Math.sin(u * 6 + i), 0); });
      fresh = false;
    },
  };
}
