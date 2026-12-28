/** The Dusk Hauler: a long black and violet ship under three sails that are the night itself. Each sail that rolls up leaves a strip of sunrise in the sky. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { U } from '../art';
import { Glows, HAZE } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { Bag, C, SAILS, SHIP, shipMat } from './hauler-kit';
import { country, keep } from './hauler-land';
import { Hems, sails } from './hauler-sails';
import { ship } from './hauler-ship';
import { LID, sky, sparks, wake } from './hauler-sky';

const lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep;
export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HAZE.value, glows = new Glows(), b = new Bag(24), skin = new Bag(30), back = new Bag(60), hues = [0x9a3f5c, 0xb9505a, 0xc9625a, 0xd87a58].map(C), dawn = C(0xe89a6c); group.name = 'hauler'; horizon.copy(hues[0]);
  const Y = { b, back, skin, glows }; ship(Y); keep(Y); const low = country(glows, back), hems = new Hems(), motes = sparks();
  const wood = shipMat(); b.build(wood, group, true); skin.build(wood, group, false); back.build(shipMat({ haze: 0.22, rim: 0.4 }), group, false); group.add(sky(), low, wake(), sails(), hems.group, glowCards(glows), motes);
  // The stage sets its lights every frame; what hangs over the deck then dims or warms them.
  const lights: { key: THREE.DirectionalLight | null; back: THREE.DirectionalLight | null; sky: THREE.HemisphereLight | null } = { key: null, back: null, sky: null }, warm = C(0xffc896), rose = C(0xff9a66), airy = C(0xb48fc8);
  return { group, horizon, look: { key: [0x9c9cf2, 0xffd9b0], keyPower: [1.55, 2.7], back: [0xff7a5c, 0xffbf78], backPower: [2.2, 3.4], sky: [0x6a68c0, 0xc8b8f0], ground: [0x54305e, 0xc07a72], hemiPower: [1.15, 1.5], fog: [34, 190], bloom: 0.6 },
    update(_f, camera) {
      const n = SHIP.up[0].value + SHIP.up[1].value + SHIP.up[2].value, d = SHIP.lift.value, won = U.uDawn.value, x = camera.position.x; SHIP.eve.value = won * (1 - smooth(d, 0.3, 0.95)); LID.value = lerp(lerp(0.092, 0.225, n / 3), 0.95, d * d);
      const i = Math.min(2, Math.floor(n)); horizon.lerpColors(hues[i], hues[i + 1], n - i).lerp(dawn, d);
      if (!lights.key && group.parent) for (const o of group.parent.children) { if (o instanceof THREE.DirectionalLight) { if (o.castShadow) lights.key = o; else lights.back = o; } else if (o instanceof THREE.HemisphereLight) lights.sky = o; }
      // Under a sail that still hangs, no sunrise reaches the deck.
      let over = 0; SAILS.forEach((s, k) => { over = Math.max(over, (1 - SHIP.up[k].value) * smooth(x, s.x0 - 8, s.x0 + 6) * (1 - smooth(x, s.x1 - 6, s.x1 + 8))); }); const k = (n / 3) * (1 - d);
      if (lights.key) { lights.key.color.lerp(warm, 0.55 * k); lights.key.intensity *= 1 + 0.35 * k - 0.12 * over; } if (lights.back) { lights.back.color.lerp(rose, 0.5 * k); lights.back.intensity *= (1 + 0.6 * k) * (1 - 0.45 * over * (1 - d)); } if (lights.sky) { lights.sky.color.lerp(airy, 0.5 * k); lights.sky.intensity *= 1 + 0.12 * k; }
      // While the crew still have their hats on, only the captain is bright.
      if (lights.key) lights.key.intensity *= lerp(1, lerp(0.13, 0.52, d), won); if (lights.back) lights.back.intensity *= lerp(1, lerp(0.16, 0.44, d), won); if (lights.sky) lights.sky.intensity *= lerp(1, lerp(0.30, 0.66, d), won);
      hems.update(x);
    },
    setQuality(q) { motes.visible = q > 0; } };
}
