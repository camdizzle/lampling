/** Dear Night: the letters he steps on. Until then they wait; then they fill with light, carry him, and take their way: a crooked stair of cool lights that he sees whenever he looks back. */
import * as THREE from 'three';
import type { Extras, Frame } from '../contracts';
import { U } from '../art';
import { level } from '../level';
import { blow, galeMesh } from './airy-extras';
import { LETTERS_AT as A } from '../levels/letters';
import { noonAt, type State } from '../sim';
import { LETTERS, holdOf, isStream, letterThere } from '../sim-letter';
import { createBirds } from './letters-birds';
import { Glows } from './letters-kit';
import { C } from './letters-look';
import { EYE, HALF, Letters, kindOf, stairAt } from './letters-mail';

/** One on its way: where it let him go, since when, how large, and how far up the stair it is. */
interface Flight { x: number; y: number; t: number; size: number; who: number; q: number; many: number; roll: number }
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v)), LIGHTS = C.light.map(c => new THREE.Color(c)), MOST = 60;

/** The wind that carries letters by: thin bright threads that run up. */
function wind() {
  const g = new THREE.BufferGeometry(), p: number[] = [], q: number[] = []; for (const s of [A.one, A.two, A.three]) { const o = level.solids[s[0]], x = o.x + o.w / 2, y = o.y - 3, X = o.mx ?? 0, Y = o.my! + 5; for (let i = 0; i < 9; i++) { const d = (i - 4) * 0.42 + Math.sin(i * 7) * 0.2, z = -1.1 - (i % 3) * 0.5, w = 0.03 + (i % 2) * 0.02, f = i * 1.7 + x; for (const [e, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(x + d + e * w + X * v, y + Y * v, z); q.push(v, f, e); } } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime }, vertexShader: 'attribute vec3 aQ; varying vec3 vQ;\n#include <fog_pars_vertex>\nvoid main(){ vQ = aQ; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: 'varying vec3 vQ; uniform float uTime;\n#include <fog_pars_fragment>\nvoid main(){ float k = fract(vQ.x * 2.4 - uTime * 0.17 + vQ.y * 0.37), a = smoothstep(0.0, 0.5, k) * smoothstep(1.0, 0.8, k) * smoothstep(0.0, 0.12, vQ.x) * smoothstep(1.0, 0.86, vQ.x) * (1.0 - vQ.z * vQ.z); gl_FragColor = vec4(vec3(0.62, 0.86, 1.0) * a * 0.30, 1.0);\n#include <fog_fragment>\n}' })); m.renderOrder = 5; return m;
}

export function createExtras(): Extras {
  const group = new THREE.Group(), near = new Letters(48, true, true), far = new Letters(MOST + 4, false), glow = new Glows(120), all = level.solids.flatMap((o, i) => (o.kind === 'letter' ? [i] : [])), flights: Flight[] = [], cam = new THREE.Vector3(), at = { x: 0, y: 0, far: 0, size: 0 }, ray = new THREE.Vector3(), way = new THREE.Vector3(), fwd = new THREE.Vector3();
  const birds = createBirds(); group.add(near.mesh, far.mesh, glow.mesh, wind(), birds.mesh); const gale = level.sweep ? galeMesh() : null; if (gale) group.add(gale);
  /** What happened since the last picture is drawn by the event, where it happened. */
  const gone = (i: number, x: number, y: number) => { const o = level.solids[i]; flights.unshift({ x, y, t: 0, size: o.w / 2.6, who: i, q: 0, many: o.w > 3.5 ? 1 : 0, roll: 0 }); if (flights.length > MOST) flights.pop(); };
  function draw(s: State, f: Frame) {
    near.start(); far.start(); glow.start(); const { camera } = EYE, l = s.noon!.letter!, dt = Math.min(f.dt, 0.05);
    for (const i of all) {
      const o = level.solids[i], [nx, ny] = noonAt(s, i), x = o.x + o.w / 2 + nx, y = o.y + o.h + ny; if (Math.abs(x - f.hx) > 26 || Math.abs(y - f.hy) > 24) continue; const t = l.t[i], hold = holdOf(s, i), stream = isStream(o), size = o.w / 2.6, many = o.w > 3.5 ? 1 : 0; if (t > hold && stream) continue;
      const there = letterThere(s, i); if (there <= 0) continue; const k = ease(there), on = t > 0 && t <= hold;
      // He lands: it gives, springs back, and light runs into it. Before it lets go it trembles.
      const lit = on ? ease(t / 0.32) : 0, left = hold - t, shy = on ? Math.max(0, 1 - left / LETTERS.warn) : 0, give = on ? 0.16 * Math.exp(-t * 7) * Math.cos(t * 19) : 0, ride = on && s.ride === i ? (s.x - x) * 0.018 : 0, sway = Math.sin(f.time * 0.9 + i * 1.7) * (stream ? 0.05 : 0.022) * (on ? 0.4 : 1);
      const come = stream ? 0 : 1 - k; near.add(x + come * 3, y + come * 2.5, -come * 7, size * (stream ? 0.3 + 0.7 * k : 0.35 + 0.65 * k), i, lit * (0.92 + 0.08 * Math.sin(f.time * 3 + i)) * (1 - 0.35 * shy * (0.5 + 0.5 * Math.sin(f.time * 42))), { roll: sway - ride + shy * 0.035 * Math.sin(f.time * 47), turn: 0.16 * Math.sin(i * 2.4 + f.time * 0.35) + come * 2.2, lean: come * 0.6, flat: 1 - give, many });
      if (lit > 0.01) glow.add(x, y - HALF.h * size, -0.9, 3.4 * size, LIGHTS[kindOf(i)], lit * (0.2 + 0.5 * Math.exp(-t * 5)));
    }
    // Those on their way: at first out of the world, where each let him go, then on the stair, which is always the same.
    flights.forEach((e, n) => {
      e.t += dt; const to = n + 0.35 + Math.min(2.2, e.t * 0.055); e.q += (to - e.q) * (1 - Math.exp(-dt * (e.t < 1 ? 0.6 : 1.5))); const up = 3.84 * (1 - Math.exp(-e.t / 1.2)) + e.t * 0.25; stairAt(e.q, at, e.who);
      const d = 1.5 * e.t * e.t / (1 + 0.16 * e.t), wx = e.x + 0.5 * Math.sin(e.t * 0.9 + e.who), wy = e.y + up + d * 0.12, wz = -Math.min(d, 60); let x = wx, y = wy, z = wz, k = 0;
      if (camera) { k = ease((e.t - 1.2) / 3.2); if (k > 0) { ray.set(at.x, at.y, 0.5).unproject(camera).sub(cam.setFromMatrixPosition(camera.matrixWorld)).normalize(); camera.getWorldDirection(fwd); ray.multiplyScalar(at.far / ray.dot(fwd)).add(cam); way.set(wx, wy, wz).lerp(ray, k); x = way.x; y = way.y; z = way.z; } }
      const tall = camera ? Math.min(1, 0.55 + camera.aspect * 0.45) : 1, size = e.size ** 0.5 * (1 + (at.size * tall - 1) * k), wag = Math.sin(e.t * 0.7 + e.who * 2.1), lit = 0.62 + 0.3 * Math.exp(-e.t * 0.5), dist = camera ? camera.position.z - z : 24; if (dist < 34) near.add(x, y, z, size, e.who, lit, { roll: wag * 0.09, turn: 0.3 * Math.sin(e.t * 0.31 + e.who), lean: -0.12, many: e.many }); else far.add(x, y, z, size, e.who, lit + 0.1, { roll: wag * 0.11, turn: 0.34 * Math.sin(e.t * 0.27 + e.who), lean: -0.16, many: e.many, far: 0.2 + 0.8 * Math.min(1, dist / 130) });
      glow.add(x, y - HALF.h * size, z - 0.8, size * (2.7 + dist * 0.012), LIGHTS[kindOf(e.who)], 0.17 + 0.16 * Math.min(1, dist / 90));
    });
    near.end(); far.end(); glow.end(); birds.update(f); if (gale) blow(gale, s, f); if (EYE.free >= 0) EYE.free += dt;
  }
  return { group, reset() { flights.length = 0; EYE.free = -1; birds.reset(); }, onEvent(e) { if (e.type === 'win') EYE.free = 0; if (e.type === 'letter-gone') gone(e.i!, e.x, e.y); }, update: draw };
}
