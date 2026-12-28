/** Dear Night: air, and thin rocks in it. A sky full of petrol blue, a floor of cloud far below, and everywhere lines with letters that nobody has posted. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { level } from '../level';
import { nightAir, skyOf } from '../sea';
import { Build, landMat, seenBy } from './letters-kit';
import { land } from './letters-land';
import { LIGHT, SEA } from './letters-look';
import { EYE, Letters } from './letters-mail';

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), k = new Build(), back = new Build(), hung = land(k, back), waiting = new Letters(90, false), mat = landMat(); group.add(skyOf(SEA), k.pieces(mat, 24), back.pieces(mat, 80, false), waiting.mesh);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {}, update(f, camera) {
    EYE.camera = camera; air.update(f.dawn); const seen = seenBy(camera); waiting.start();
    for (const h of hung) if (seen(h.x, h.z, 2)) {
      // When the bell has rung, those that nobody has fetched light up as well, one after the other away from it, and go.
      const w = Math.sin(f.time * 1.3 + h.x * 0.7) * 0.07, t = EYE.free < 0 ? 0 : Math.max(0, EYE.free - 0.25 - Math.hypot(h.x - level.goal.x, h.y - level.goal.y) * 0.05 - (h.who % 7) * 0.06), up = Math.max(0, t - 0.35), rise = (up * up * 2.2) / (1 + up * 0.35);
      waiting.add(h.x + rise * 0.1 * Math.sin(h.who), h.y + rise, h.z, h.s * (1 + 0.35 * Math.min(1, t)), h.who, 0.07 + 0.85 * Math.min(1, t * 2.4), { roll: h.roll * (1 - Math.min(1, t)) + w, lean: 0.12 + w, turn: h.turn + w * 1.5, far: 0.3, dim: 0.8 });
    }
    waiting.end();
  } };
}
