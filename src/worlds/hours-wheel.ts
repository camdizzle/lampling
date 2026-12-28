/** The rolling night made into a wheel: twelve stars round its rim and a ring of small ones between, and the dusk it leaves lying on the road. */
import * as THREE from 'three';
import { NIGHT_GLSL } from '../art';
import { level } from '../level';
import { wheel } from '../night';
import type { State } from '../sim';
import { rise, stretches } from './hours-kit';
import { NOISE, TAIL, base } from './noon-kit';

const TAU = Math.PI * 2, clamp = THREE.MathUtils.clamp, GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

/** Twelve hours, and a fine silver line with a tick for every fifth of one. They lie on the play plane as the eye sees it, but stand behind the road, so the beasts pass in front. */
function ring(uTurn: { value: number }, uR: { value: number }, uAt: { value: THREE.Vector2 }) {
  const N = 13, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(N * 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let h = 0; h < 12; h++) a.set([Math.PI / 2 - (h / 12) * TAU, h === 0 ? 1.85 : h % 3 === 0 ? 1.5 : 1.15, h === 0 ? 2 : 1, (h * 0.618) % 1], h * 4); a.set([0, 0, 0, 0], 48);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
  const make = (through: boolean) => {
    const m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { ...base(), uTurn, uR, uAt }, depthFunc: through ? THREE.GreaterDepth : THREE.LessEqualDepth,
      vertexShader: /* glsl */ `attribute vec4 iA; varying vec2 vQ; varying vec3 vK; uniform float uTurn, uR, uTime; uniform vec2 uAt;
        void main(){ float a = iA.x + uTurn, hour = step(0.5, iA.z), grow = smoothstep(0.25 + 0.5 * iA.w, 0.55 + 0.45 * iA.w, uR / ${level.roll!.r.toFixed(2)}); vQ = position.xy; vK = vec3(iA.z, iA.w, grow * (0.82 + 0.18 * sin(uTime * (0.9 + iA.w) + iA.w * 40.0)));
          float R = (uR - 1.12) * hour, c = cos(a), s = sin(a), e = mix(uR, iA.y * (0.6 + 0.4 * grow) * 0.62, hour); vec2 q = position.xy * e, p = uAt + vec2(c, s) * R + vec2(s, -c) * q.x + vec2(c, s) * q.y;
          // The same place on the screen, further off.
          vec3 far = cameraPosition + (vec3(p, 0.0) - cameraPosition) * (1.0 + 3.0 / cameraPosition.z); gl_Position = projectionMatrix * viewMatrix * vec4(far, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vK; uniform float uR;
        void main(){ vec2 q = abs(vQ); float d = length(vQ), core, ray = 0.0, halo;
          if (vK.x < 0.5) { float r = d * uR - (uR - 1.12), an = atan(vQ.y, vQ.x) / 6.28318530718, f12 = abs(fract(an * 12.0) - 0.5) * 2.0, f60 = abs(fract(an * 60.0 + 0.5) - 0.5) * 2.0, w = max(0.012, fwidth(r) * 0.75), side = d * uR * 0.10472, at = (0.5 - f60 * 0.5) * side;
            // The line is broken where a star sits on it.
            core = 0.0; ray = 0.0; halo = 0.0; float gap = smoothstep(0.985, 0.90, f12), ln = smoothstep(w, 0.0, abs(r)) * gap, tick = smoothstep(w * 1.2, 0.0, at) * smoothstep(0.15, 0.12, abs(r + 0.13)) * gap; float v = max(ln, tick) * 0.55 + 0.10 * exp(-r * r * 40.0); if (v < 0.004) discard; gl_FragColor = vec4(vec3(0.34, 0.95, 0.82) * v * smoothstep(0.3, 0.9, uR / 7.0) * THROUGH, 0.0); TAIL_ return; }
          else { // Long points towards the hub and the rim, short ones along it; the first hour has four more between.
            float k = pow(max(0.0, 1.0 - d), 1.5); ray = smoothstep(0.050 * (1.0 - q.y), 0.0, q.x) * step(q.y, 0.98) * k * 1.3 + smoothstep(0.055 * (1.0 - q.x * 1.7), 0.0, q.y) * step(q.x, 0.58) * k;
            if (vK.x > 1.5) { vec2 r = abs(vec2(vQ.x + vQ.y, vQ.x - vQ.y)) * 0.7071; ray += (smoothstep(0.05 * (1.0 - r.y * 2.0), 0.0, r.x) * step(r.y, 0.5) + smoothstep(0.05 * (1.0 - r.x * 2.0), 0.0, r.y) * step(r.x, 0.5)) * k; }
            float body = q.x + q.y * 0.62 + 1.6 * q.x * q.y; core = smoothstep(0.215, 0.17, body); halo = 0.34 * pow(max(0.0, 1.0 - d), 3.0); }
          vec3 silver = mix(vec3(0.80, 0.97, 0.98), vec3(0.62, 1.0, 0.86), vK.y); float hour = step(0.5, vK.x); vec3 c = silver * (core * mix(0.75, 2.0, hour) + ray * 1.35) + vec3(0.10, 0.62, 0.50) * halo;
          float a = clamp(core, 0.0, 1.0); float k = vK.z * THROUGH; gl_FragColor = vec4(c * k, a * k); ${TAIL} }`.replace('TAIL_', TAIL).replaceAll('THROUGH', through ? '0.15' : '1.0') });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = through ? 5 : 4; return o;
  };
  return [make(false), make(true)];
}
/** Dusk on the road. One strip lies on every stretch of ground; the shader shows only what the wheel has just left. */
function smear(uAt: { value: THREE.Vector2 }, uWake: { value: THREE.Vector2 }) {
  const pos: number[] = [], ix: number[] = [], Z = [1.27, -1.5, -5, -9, -14, -20, -27];
  for (const q of stretches()) { const n = q.x1 > 126 && q.x0 < 145 ? Math.ceil(q.x1 - q.x0) : 1, b = pos.length / 3, w = Z.length; for (let i = 0; i <= n; i++) for (const z of Z) { const x = q.x0 + (q.x1 - q.x0) * i / n; pos.push(x, q.y + (q.y < -0.5 ? 0 : rise(q, x, z)) + 0.025, z); } for (let i = 0; i < n; i++) for (let k = 0; k < w - 1; k++) { const a = b + i * w + k; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { ...base(), uAt, uWake }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vW; uniform vec2 uAt, uWake; ${NOISE} ${NIGHT_GLSL}
      void main(){ // Measured where the eye crosses the play plane, like the night itself.
        float x = cameraPosition.x + (vW.x - cameraPosition.x) * cameraPosition.z / max(1.0, cameraPosition.z - vW.z), back = (uAt.x - x) * uWake.y, away = nightField(vW), n = night01(away);
        float brush = vn(vec2(vW.x * 0.32, vW.z * 2.4)) * 0.6 + vn(vec2(vW.x * 1.1, vW.z * 7.0)) * 0.4, tail = smoothstep(13.6, 7.6, back + 3.2 * (brush - 0.5)) * step(0.0, back) * (1.0 - n) * smoothstep(-0.05, 0.5, away) * smoothstep(-26.0, -5.0, vW.z);
        float a = min(0.6, tail * (0.35 + 1.3 * brush)) * uWake.x; if (a < 0.004) discard; vec3 c = mix(vec3(0.90, 0.30, 0.17), vec3(0.03, 0.13, 0.36), smoothstep(0.22, 0.75, tail)); /* Laid on as it is seen, not as light: over the pale road it must darken. */ gl_FragColor = vec4(c, a); ${TAIL} gl_FragColor.rgb *= a; }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

export function createWheel() {
  const group = new THREE.Group(), uTurn = { value: 0 }, uR = { value: 0 }, uAt = { value: new THREE.Vector2() }, uWake = { value: new THREE.Vector2(0, 1) }, L = level.roll!, stars = ring(uTurn, uR, uAt), dusk = smear(uAt, uWake); group.name = 'wheel'; group.add(dusk, ...stars);
  let since = 0, still = 0;
  return {
    group,
    update(s: State, dt: number, t: number) {
      const n = s.roll!, on = s.blooms[0]; since = on ? since + dt : 0; still += ((Math.abs(n.v) < 0.5 ? 1 : 0) - still) * (1 - Math.exp(-3 * dt));
      // It turns as far as it rolls. Fresh from the flower it rocks like a dropped bowl; at rest it never lies quite still.
      uAt.value.set(wheel.x, L.y); uR.value = wheel.r; uTurn.value = -(wheel.x - L.stops[0]) / L.r + 0.42 * Math.exp(-since * 0.9) * Math.sin(since * 3.6) + 0.035 * still * (1 - Math.exp(-since)) * Math.sin(t * 1.3);
      const w = uWake.value, want = on ? clamp(Math.abs(n.v) / 6, 0, 1) : 0; w.x += (want - w.x) * (1 - Math.exp(-(want > w.x ? 2.5 : 1.1) * dt)); if (Math.abs(n.v) > 0.5) w.y = n.v > 0 ? 1 : -1; for (const o of stars) o.visible = wheel.r > 1.3; dusk.visible = w.x > 0.01;
    },
    reset() { since = still = 0; uWake.value.set(0, 1); },
  };
}
