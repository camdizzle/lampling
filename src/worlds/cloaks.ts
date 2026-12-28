/** The Cloakroom at the Bottom: the land. Black, and one small round light, his; and a lamp here and there that was never put out. What stands is in cloaks-rooms.ts, the coats in cloaks-coats.ts, what moves in cloaks-extras.ts. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { nightAir } from '../sea';
import { Rack } from './cloaks-coats';
import { Kit, LAMPS, U, glows, walls } from './cloaks-kit';
import { LIGHT, SEA } from './cloaks-look';
import { plan, type Lamp } from './cloaks-rooms';

/** A lamp somebody else lights here: Old Buttonby's (buttonby.ts). */
export const HIS_LAMP: Lamp = { x: 199, y: -2, z: 1, r: 0 };
export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), p = plan(), mat = walls(), rack = new Rack(p.coats); group.name = 'cloaks'; HIS_LAMP.r = 0;
  for (const q of p.rooms) { const o = q.k.build(mat); o.receiveShadow = true; q.group.add(o); group.add(q.group); } group.add(rack.group, glows(p.air), glows(p.stars));
  { const k = new Kit(); k.quad([[-160, -40, -66], [380, -40, -66], [380, 70, -66], [-160, 70, -66]], 0x06030a); const dark = k.build(mat); dark.frustumCulled = false; group.add(dark); }
  // His own light. It is the only one there is.
  const lamp = new THREE.PointLight(0xffa050, 62, 15, 1.4); group.add(lamp); let him = 0;
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {},
    update(f, cam) {
      air.update(f.dawn); const x = cam.position.x, c = cam as THREE.PerspectiveCamera, wide = Math.tan(THREE.MathUtils.degToRad((c.fov ?? 32) / 2)) * (c.aspect ?? 1.8); U.uTime.value = f.time; him = THREE.MathUtils.damp(him, 1, 2, f.dt); U.uHim.value.set(f.hx, f.hy, him); lamp.position.set(f.hx + 0.2, f.hy + 2, 3.8); lamp.intensity = 62 * (1 + 0.03 * Math.sin(f.time * 7) + 0.02 * Math.sin(f.time * 11.3));
      const seen = (cam.position.z + 12) * wide; for (const q of p.rooms) q.group.visible = q.x1 > x - seen - q.far * 0.4 && q.x0 < x + seen + q.far * 0.4;
      const l = [...p.lamps, HIS_LAMP].filter(l => l.r > 0.1).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); for (let i = 0; i < LAMPS; i++) { const o = l[i]; U.uLamp.value[i].set(o?.x ?? 0, o?.y ?? -99, o?.z ?? 0, o?.r ?? 0); }
      rack.update(x, cam.position.z, wide, f.time);
    } };
}
