/** The Long Legs of Noon: pale scaled columns above the clouds. They read as architecture until one of them takes a step. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { damp } from '../actors-kit';
import { STAGING } from '../vigil-light';
import { HORIZON, NOON, noonSky } from './noon-kit';
import { Hides, NOON_SKY, hideMat, smooth } from './legs-kit';
import { buildLand } from './legs-land';
import { buildSky } from './legs-sky';

/** While he rides the step the picture draws back, so that the whole leg is seen with him on it. */
const BACK = 0.70, LOWER = 3.3;
/** And once he is up on the bank it eases up and back, over to where the fight is framed, so that Old Vigil is seen whole before he notices. */
const PEEP = { back: 0.55, up: 4.6, to: 161 };
export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value, kit = { near: new Hides(24), tall: new Hides(200), back: new Hides(44), fan: new Hides(400), mid: new Hides(400) }; horizon.set(0xf6dfc0);
  const far = new THREE.Group(); group.add(far);
  buildLand(kit); const skin = hideMat(); kit.near.build(skin, group); kit.tall.build(hideMat({ glare: [31, 50] }), group); kit.back.build(hideMat({ glare: [18, 46], air: 0.62, rim: 0.2 }), group, false); kit.mid.build(hideMat({ shade: 0.85, rim: 0.2 }), group, false); kit.fan.build(hideMat({ east: [104, 125], air: 0.35, rim: 0.2 }), far, false);
  const high = buildSky(group), sky = noonSky('c = noonDay(d);'), m = sky.material as THREE.ShaderMaterial; m.fragmentShader = m.fragmentShader.replace('void main(){', `${NOON_SKY}\nvoid main(){`); group.add(sky);
  const view = new THREE.Vector3(); let back = 0, was = 1e9;
  return {
    group, horizon, look: { ...NOON, fog: [40, 190] },
    update(f, camera) {
      const want = smooth(f.hx, 55, 62) * (1 - smooth(f.hx, 75, 84)) * smooth(f.hy, 21, 24); back = Math.abs(f.hx - was) > 3 ? want : damp(back, want, 1.5, f.dt); was = f.hx;
      if (back > 0.001) { camera.getWorldDirection(view); camera.position.addScaledVector(view, (-camera.position.z / Math.max(0.5, -view.z)) * BACK * back); camera.position.y -= LOWER * back; camera.updateMatrixWorld(); }
      // The closing scene looks down through the clouds at the land itself: the far feathers and the sea of cloud leave the picture.
      far.visible = STAGING.close < 0.5; high.sink(STAGING.close);
      const p = STAGING.peep; if (p > 0.001) { const deep = camera.position.z; camera.getWorldDirection(view); camera.position.addScaledVector(view, (-deep / Math.max(0.5, -view.z)) * PEEP.back * p); camera.position.y += PEEP.up * p; camera.position.x += Math.min(Math.max(0, PEEP.to - f.hx) * 0.55, camera.position.z * 0.2867 * camera.aspect * 0.5) * p; camera.updateMatrixWorld(); }
    },
    setQuality(q) { high.setQuality(q); },
  };
}
