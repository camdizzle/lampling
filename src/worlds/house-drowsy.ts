/** A of World 2, The Drowsy House. Its parlour has a face: two round windows that look at him, a red nose on the stovepipe, and a stove that grins. While he stands still, one thing after the other nods off, the lids sink, and noon goes out of the room. Room, things and what lies outside are in the other files that begin with house-drowsy. */
import * as THREE from 'three';
import type { Look, Scenery } from '../contracts';
import { gifts } from '../gifts';
import { capGeometry, capMaterial } from '../nightcap';
import { nod } from '../nod';
import { SLEEPERS } from '../sim-drowsy';
import { bed, roof, sky } from './house-drowsy-outside';
import { BACK, EYES, ROOM, clutter, door, eye, frames, lamps, roomMat, sampler, shell } from './house-drowsy-room';
import { cat, chair, clock, kettle, lamp, moons, portrait, stove } from './house-drowsy-things';
import { extras } from './house-kit';
import { PLAIN, Stuff, clamp01, ease, mix, veil } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0xffd9a0, 0xffd2a0], keyPower: [0.85, 0.85], back: [0xffb070, 0xffb070], backPower: [0.35, 0.35], sky: [0xffe6c4, 0xffe6c4], ground: [0xb06a48, 0xb06a48], hemiPower: [0.62, 0.62], fog: [90, 260], bloom: 0.42, bloomAt: 0.95, corners: 0.66, exposure: 1.02 };
export function createScenery(): Scenery { const group = new THREE.Group(); group.add(sky()); return { group, horizon: new THREE.Color(0xe08a50), look: LOOK, update() {}, setQuality() {} }; }

const DUSK = new THREE.Vector3(0.36, 0.46, 1.2), NOON = new THREE.Vector3(1, 1, 1), WARM = new THREE.Color(1, 0.62, 0.26), MOON = new THREE.Color(0.35, 0.45, 1), SUN = new THREE.Color(1, 0.76, 0.4), GOLD = new THREE.Color(1, 0.72, 0.3), EMBER = new THREE.Color(1, 0.34, 0.1);
/** Where the cap hangs that the house gives away. */
const PEG = [11.45, 4.35, BACK + 0.3] as const;
export function createExtras() {
  const group = new THREE.Group(), house = new THREE.Group(), mat = roomMat(), s = new Stuff(); shell(s); frames(s); clutter(s); chair(s); s.within(...PEG, () => { s.add(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 10).rotateX(Math.PI / 2 - 0.3), 0xf0bd68, PLAIN, -0.8); s.add(new THREE.SphereGeometry(0.065, 12, 10).translate(0, 0.05, 0.16), 0xf0bd68, PLAIN, -0.8); }); house.add(s.mesh(mat));
  const b = new Stuff(); bed(b); const quilts = b.mesh(mat, false), top = roof(); group.add(quilts); house.add(top.mesh);
  const eyes = EYES.x.map(x => eye(x, mat)), things = [kettle(mat), cat(mat), clock(mat), portrait(mat), stove(mat)], lit = lamp(mat), all = [...things, lit], string = moons(mat), way = door(mat); house.add(...eyes.map(e => e.group), ...all.map(q => q.group), string.group, way.group); group.add(house);
  const words = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.375), new THREE.MeshStandardMaterial({ map: sampler(), roughness: 1 })); words.position.set(9.7, 2.75, BACK + 0.05); words.rotation.z = -0.03; house.add(words);
  const cap = capMaterial(), hat = new THREE.Mesh(capGeometry(), cap.m); hat.scale.setScalar(1.5); house.add(hat);
  // The breath of the house, out of the grin of its stove; and dust in the sun.
  const puff = { value: 0 }, age = { value: 0 }, breath = veil(new THREE.PlaneGeometry(5.4, 3.4), /* glsl */ `uniform float uPuff, uAge; void main(){ vec2 p = (vU - 0.5) * vec2(5.4, 3.4); float a = 0.0; vec3 c = vec3(0.0);
    for (int i = 0; i < 4; i++) { float n = float(i), k = clamp(uAge * 1.5 - n * 0.14, 0.0, 1.0), r = 0.14 + 0.62 * sqrt(k) * (1.0 - 0.15 * n); vec2 q = p - vec2(-0.5 + 2.3 * k * (0.55 + 0.17 * n) + 0.1 * sin(uTime * 1.2 + n), -0.35 + 1.25 * k * k + 0.24 * n * k); float d = length(q) / r, on = smoothstep(1.0, 0.45, d) * smoothstep(0.0, 0.1, k) * smoothstep(1.0, 0.55, k); vec3 t = mix(vec3(0.62, 0.56, 0.86), vec3(1.0, 0.84, 0.66), smoothstep(-0.7, 0.9, (q.y - q.x * 0.4) / r)); c = mix(c, t, on); a = max(a, on); } gl_FragColor = vec4(c, a * uPuff); }`, { uPuff: puff, uAge: age }, false); breath.position.set(7.5, 1.75, -1.7); breath.renderOrder = 4; house.add(breath);
  const sleep = SLEEPERS.map(() => 0), v = SLEEPERS.map(() => 0), jolt = SLEEPERS.map(() => 0); let shut = 0, night = 0, had = false; const p = new THREE.Vector3();
  const pose = (dt: number, t: number, asleep: number, x: number, y: number, sigh: number, gift: number, push: number) => {
    for (let i = 0; i < SLEEPERS.length; i++) { const to = i < asleep ? 1 : 0, w = to ? 5.2 : 13, h = dt / 2; for (let j = 0; j < 2; j++) { v[i] += ((to - sleep[i]) * w * w - v[i] * w * (to ? 1.25 : 1.1)) * h; sleep[i] += v[i] * h; } jolt[i] *= Math.exp(-dt * 5); if (i < all.length) all[i].pose(sleep[i], t, jolt[i]); }
    // Each that sleeps takes some of the day with it. The last of it goes with the house.
    const tired = asleep >= 7 ? 1 : asleep * 0.105 + 0.03 * Math.sin(t * 0.7) * (asleep ? 1 : 0), last = asleep >= 7; shut += (tired + (Math.sin(t * 0.37) > 0.985 ? 0.6 : 0) - shut) * (1 - Math.exp(-dt * (last ? 1.9 : 6))); night += ((last ? 1 : asleep * 0.12) - night) * (1 - Math.exp(-dt * (last ? 1.6 : 1.4))); ROOM.uOpen.value = 1 - shut; ROOM.uNight.value = night;
    eyes.forEach((e, i) => { const dx = x - EYES.x[i], dy = y - EYES.y, l = Math.hypot(dx, dy, 5); e.pose(1 - shut, (dx / l) * 0.42, (dy / l) * 0.42); });
    // Asleep, it breathes; and once it sighs, all the way down.
    const b0 = Math.sin(t * 1.5) * 0.006 * clamp01(sleep[6]), sg = sigh > 0 ? Math.sin(clamp01(sigh / 1.0) * Math.PI) * 0.016 - Math.sin(clamp01((sigh - 0.9) / 1.6) * Math.PI) * 0.022 : 0; house.scale.set(1 - (b0 + sg) * 0.4, 1 + b0 + sg, 1); house.position.x = 7 * (b0 + sg) * 0.4; top.tip.set(0.25 * Math.sin(t * 0.8), 0.3 * Math.sin(t * 1.1) + (b0 + sg) * 60, 0);
    const out = sigh > 0.95 ? sigh - 0.95 : 0; age.value = clamp01(out / 2.6); puff.value = out > 0 && out < 2.6 ? 0.55 : 0; breath.visible = puff.value > 0.002;
    const moon = string.pose(asleep, dt, t), flick = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 7.3), fire = clamp01(1 - sleep[4]);
    lamps.set(0, 7, 1.0, -1.7, 0.55 + 1.0 * fire * flick + 0.2 * Math.sin(t * 1.1) * (1 - fire), fire > 0.4 ? WARM : EMBER); lit.light.getWorldPosition(p); lamps.set(1, p.x, p.y, p.z + 0.3, 1.9 * lit.power(), GOLD);
    for (let i = 0; i < 2; i++) lamps.set(2 + i, EYES.x[i], EYES.y - 0.2, BACK + 2.6, mix(1.35, 0.1, shut) + 0.5 * night, night > 0.6 ? MOON : SUN); lamps.set(4, 7, 6.6, -1.2, 0.32 * moon * mix(0.5, 1, night), GOLD); lamps.set(5, 12.2, 5.2, -2.2, 0.55 * night, MOON);
    lamps.room.value = mix(0.98, 0.42, night); lamps.air.value.copy(NOON).lerp(DUSK, night); way.update(gift > 0 ? ease((gift - 0.4) * 0.9) : 0, push);
    // The cap leaves its peg just before it lands on his head.
    const go = clamp01(gift / 0.5); hat.visible = had ? false : go < 1; const e = go * go; hat.position.set(mix(PEG[0], x, e), mix(PEG[1] - 0.92, y + 5.2, ease(go)) + 0.6 * Math.sin(go * Math.PI), mix(PEG[2] + 0.22, 0.4, e)); hat.rotation.set(0, 0.5 + go * 2, 0.02 * Math.sin(t * 1.3) + go * 0.5); hat.scale.setScalar(mix(1.5, 1, go)); nod.room(clamp01((asleep - 3.4) / 3) * 0.75 * (gift > 0 ? clamp01(1.4 - gift) : 1));
  };
  const reset = () => { sleep.fill(0); v.fill(0); jolt.fill(0); shut = night = 0; had = gifts.cap; pose(1 / 60, 0, 0, 3, 0, 0, 0, 0); }; reset();
  return extras(group, (st, f) => { const h = st.house!, q = h.drowsy!; pose(Math.min(f.dt, 0.05), f.time, q.asleep, f.hx, f.hy + 0.8, q.sigh, h.gift, h.push); }, { reset, onEvent(e) { if (e.type === 'stir-up' && e.n) jolt[e.n - 1] = 1; } });
}
