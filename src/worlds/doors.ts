/** The House with Too Many Front Doors: the land. Indoors: three halls as deep as streets, and rooms between them (doors-halls.ts, doors-rooms.ts). The doors one can use move, and stand in doors-live.ts. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { rng } from '../art';
import { nightAir, skyOf } from '../sea';
import { sleeper, tiny } from './doors-door';
import { GONE, Kit, PLASTER, glows, many, put, walls } from './doors-kit';
import { Crowd, Zone } from './doors-halls';
import { C, LIGHT, SEA } from './doors-look';
import { rooms } from './doors-rooms';

/** A house across the water. It has two front doors, one on the street and one upstairs, as houses have here. */
/** Its roof is dull: glazed, its narrow side would throw the light from behind straight at us. */
function neighbour() {
  const k = new Kit(); k.box(0xffffff, 5.4, 26, 5, 0, -14, -2.5, PLASTER); k.quad([[-3, 12, 0.3], [3, 12, 0.3], [2.2, 15, -2.5], [-2.2, 15, -2.5]], C.tileDark, PLASTER); k.quad([[3, 12, 0.3], [3, 12, -5.3], [2.2, 15, -2.5], [2.2, 15, -2.5]], C.tileDark, PLASTER); k.quad([[-3, 12, -5.3], [-3, 12, 0.3], [-2.2, 15, -2.5], [-2.2, 15, -2.5]], C.tileDark, PLASTER);
  for (const y of [0, 5]) { k.box(C.frame, 1.9, 3, 0.16, -1, y, 0.02); k.box(C.door, 1.3, 2.3, 0.1, -1, y + 0.1, 0.12); k.box(C.cream, 2.4, 0.2, 1, -1, y - 0.2, 0.4); k.box(0xffd890, 0.3, 0.4, 0.3, 0.4, y + 2.2, 0.3, 0, 2); } for (const [x, y] of [[1.5, 6.2], [1.5, 1.4], [-1, 9.6], [1.5, 9.6]]) k.win(x, y, 0.02, 0.9, 1.3, 0xffa030, 0.95); return k.geometry();
}
export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), m = walls(), thin = walls(true), door = sleeper(), small = tiny(), cover = new Zone(14.8, 36.8, 26), zones = rooms(cover); group.name = 'doors'; group.add(skyOf(SEA));
  for (const z of zones) group.add(z.build(z === cover ? thin : m, z === cover ? { door } : undefined));
  const rest = zones.filter(z => z !== cover), crowds = [new Crowd(door, m, rest, z => z.doors), new Crowd(small, m, rest, z => z.small)]; for (const c of crowds) group.add(c.mesh); group.add(glows(rest.flatMap(z => z.air)));
  const r = rng(8), at: THREE.Matrix4[] = [], tint: THREE.Color[] = [], far = (x: number, y: number, z: number, s: number) => { at.push(put(x, y, z, (r() - 0.5) * 0.3, s)); tint.push(new THREE.Color([0x0c9a8c, 0x0a6a78, 0xffe0ac, 0xb03a58][Math.floor(r() * 4)]).multiplyScalar(0.92)); };
  for (let x = -70; x < 7; x += 6.4 + r() * 2) far(x, -0.3 + Math.round(r() * 2) * 2.5, -17 - r() * 4, 1); for (let x = -90; x < 72; x += 9 + r() * 4) if (x < 2 || x > 47) far(x, 5 + r() * 4, -36, 1.5); for (const [x, z, s] of [[38.6, -15, 1], [44, -18, 1.1], [101, -15, 1], [106.4, -18, 1.1], [61, -13, 1], [68, -16, 1.2], [55, -18, 1.1]]) far(x, x > 50 && x < 70 ? 6 : 0, z, s);
  const street = many(neighbour(), m, at); at.forEach((_q, i) => street.setColorAt(i, tint[i])); street.frustumCulled = false; group.add(street);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {},
    update(f, cam) { air.update(f.dawn); const on = f.hx > 14.3 && f.hx < 40 ? 1 : 0; GONE.value.z = THREE.MathUtils.clamp(GONE.value.z + (on ? 1 : -1.6) * f.dt * 0.9, 0, 1); const x = cam.position.x;
      for (const z of zones) z.group.visible = x > z.x0 - z.far && x < z.x1 + z.far && (z !== cover || GONE.value.z < 1); const p = cam as THREE.PerspectiveCamera, wide = Math.tan(THREE.MathUtils.degToRad(p.fov ?? 32) / 2) * (p.aspect ?? 1.8); for (const c of crowds) c.update(x, cam.position.z, wide); } };
}
