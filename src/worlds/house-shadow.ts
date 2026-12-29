/** A, The Shadow House: an attic theatre of cut paper. He is the only lamp in it; his light throws the shadows of the hung scraps onto a great cloth, and all that is seen there comes from `cast` and `shadowsNow` of sim-house.ts, so what is seen is what is judged. The parts: the attic (-room), the cloth and the living shadow (-screen), chairs, paper folk, lamps, scraps and door (-crowd). */
import * as THREE from 'three';
import { rng } from '../art';
import type { Look, Scenery } from '../contracts';
import { level } from '../level';
import { findsOf, flameOf, hungNow, mercy, shadowsNow, spotNow } from '../sim-house';
import { createCrowd, createDoor, createLamps, createScraps } from './house-shadow-crowd';
import { LIT, U } from './house-shadow-kit';
import { buildRoom } from './house-shadow-room';
import { createScreen } from './house-shadow-screen';
import { extras } from './house-kit';

/** Dark but for a little moon from the front and the glow of the cloth from behind; warmer once the house has given its gift. On a tall window the room is seen from nearer by. */
const LOOK: Partial<Look> = { key: [0x8c9cf0, 0xffd8a8], keyPower: [0.5, 0.75], back: [0xffa060, 0xffb878], backPower: [0.9, 1.2], sky: [0x5860b8, 0xd0b0d0], ground: [0x3a2450, 0x70405a], hemiPower: [0.42, 0.58], fog: [90, 240], bloomAt: 0.95, bloom: 0.5, corners: 0.4, away: 0.8 };
export function createScenery(): Scenery { const horizon = new THREE.Color(0x0c1030); return { group: buildRoom(), horizon, look: LOOK, update() {}, setQuality() {} }; }

export function createExtras() {
  const group = new THREE.Group(), turn = level.turn ?? 0, finds = findsOf(turn), screen = createScreen(turn), crowd = createCrowd(), lamps = createLamps(finds), scraps = createScraps(turn), way = createDoor(); group.add(screen.group, crowd.group, lamps.group, scraps.group, way.group);
  // His own light in the room. It stands a little before him, so that it falls on the backs of the chairs and not into his face.
  const lamp = new THREE.PointLight(0xff9a48, 0, 24, 1.0); group.add(lamp);
  // Whoever has looked for long is shown where to stand: a cut-paper rose of light on the boards.
  const uK = { value: 0 }, rose = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.ShaderMaterial({ uniforms: { uK, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p; void main(){ p = (uv - 0.5) * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 p; uniform float uK, uTime; void main(){ float r = length(p), a = atan(p.y, p.x) + uTime * 0.25, e = 0.62 + 0.16 * cos(a * 8.0); float ring = smoothstep(0.05, 0.0, abs(r - e)) + 0.7 * smoothstep(0.03, 0.0, abs(r - e * 0.62)) + 0.35 * smoothstep(e, 0.0, r); gl_FragColor = vec4(vec3(1.6, 0.95, 0.32) * ring * uK * (0.8 + 0.2 * sin(uTime * 4.0)), 1.0); }' })); rose.rotation.x = -Math.PI / 2;
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.6).translate(0, 1.3, 0), new THREE.ShaderMaterial({ uniforms: { uK, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 p; uniform float uK, uTime; void main(){ float x = abs(p.x - 0.5) * 2.0, s = 0.8 + 0.2 * sin(p.x * 34.0 + uTime * 1.3) * sin(p.x * 13.0 - uTime); gl_FragColor = vec4(vec3(1.0, 0.58, 0.20) * pow(1.0 - p.y, 1.6) * smoothstep(1.0, 0.35, x) * s * uK * 0.75, 1.0); }' })); group.add(rose, beam);
  // Dust, which shows only where his light and that of the cloth reach.
  const N = 170, r = rng(4), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) pos.set([r() * 18 - 2, r() * 9.5, -6 + r() * 7], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const dust = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uFlame: LIT.uFlame }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uTime; uniform vec3 uFlame; varying float k; void main(){ vec3 p = position; p.x += 0.6 * sin(uTime * 0.21 + position.y * 3.0); p.y += 0.5 * sin(uTime * 0.17 + position.x * 2.0); vec3 d = p - uFlame; k = 0.22 * exp(-dot(d, d) * 0.05) + 0.035; vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(110.0 / -m.z * (0.6 + 0.6 * fract(position.x * 7.0)), 1.0, 9.0); }', fragmentShader: 'varying float k; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * k * smoothstep(1.0, 0.1, d), 1.0); }' })); dust.frustumCulled = false; group.add(dust);
  let mid = { x: 7, y: 4.5 };
  return extras(group, (s, f) => {
    const h = s.house!, q = h.shadow!, flame = flameOf({ x: f.hx, y: f.hy }), hung = hungNow(q, turn), now = shadowsNow(q, flame, turn), awake = q.awake >= 0, done = q.found >= finds; mid = now.mid;
    LIT.uFlame.value.set(flame.x, flame.y, 0); LIT.uGlow.value = 0.9 + 0.35 * (awake ? now.whole : 0) + (h.gift ? 0.2 : 0); lamp.position.set(flame.x, flame.y + 0.75, 0.9); lamp.intensity = 7.5 * (1 + 0.03 * Math.sin(f.time * 9) + 0.03 * Math.sin(f.time * 5.3));
    screen.update(q, now, hung, flame, f, h.gift ? 1 : 0); scraps.update(hung, now.whole, q.awake, done, f); crowd.update(h, f, turn); lamps.update(q.found, awake ? 1 : q.warm, f.dt); way.update(h, f.dt);
    const spot = spotNow(q, turn), m = mercy(q); uK.value = m; rose.visible = beam.visible = m > 0.01; if (spot) { rose.position.set(spot.x, spot.y + 0.035, 0.1); beam.position.set(spot.x, spot.y + 0.02, -0.3); }
  }, { onEvent(e) { if (e.type === 'warmer') screen.warmer(mid, e.n ?? 1); if (e.type === 'alive') screen.alive(e.x, e.y); if (e.type === 'gift') crowd.gift(); }, reset() { screen.reset(); crowd.reset(); lamps.reset(); scraps.reset(); way.reset(); } });
}
