/** The House of Folded Nights: a tall white linen house with no ceiling, and in it, washed, ironed and folded, every night that nobody used. Indoors it is dim for the first time in this world; noon only comes in as blades between the shutters. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { house } from './folds-house';
import { rooms } from './folds-rooms';
import { NIGHT_GLSL } from '../art';
import { BLADES, HANG } from './folds-kit';
import { HORIZON, NOISE, NOON, TAIL, base, noonSky } from './noon-kit';

/** The air of the house: noon stands in it in slanting sheets, and the dust shows where. One sheet that goes with the picture. */
function beams() {
  const m = new THREE.ShaderMaterial({ uniforms: { ...base(), ...HANG }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec3 vP; uniform float uTime, uDawn; uniform vec4 uHang[4]; uniform float uHangH[4]; ${NOISE} ${BLADES} ${NIGHT_GLSL}
      void main(){ float u = vP.x + (vP.y - 4.0) * 0.72, id = floor((u - 3.0) / 14.0), f = (u - 3.0) - id * 14.0, s = 3.4 + 2.2 * h21(vec2(id, 4.0));
        float b = smoothstep(s, s + 0.5, f) * smoothstep(s + 4.3, s + 3.5, f), str = 0.55 + 0.45 * sin(f * 8.5 + 0.6 * sin(vP.y * 0.3 + uTime * 0.1)); b *= mix(str, 1.0, 0.35) * (0.65 + 0.5 * vn(vec2(f * 1.2, vP.y * 0.25 - uTime * 0.06)));
        float fl = vP.y > 9.0 && vP.x > 146.0 ? 9.0 : 0.0; b *= smoothstep(-0.2, 7.0, vP.y - fl) * 0.8 + 0.2; float near = 0.0; for (int i = 0; i < 4; i++) { vec2 d = max(abs(vP.xy - uHang[i].xy) - vec2(uHang[i].z, uHangH[i]), 0.0); near = max(near, uHang[i].w * smoothstep(5.0, 0.0, length(d))); }
        float dust = 0.0; for (int k = 0; k < 2; k++) { vec2 g = (vP.xy + vec2(0.10, -0.07) * uTime * (1.0 + float(k)) + vec2(0.25 * sin(uTime * 0.2 + vP.y), 0.0)) * (1.7 + 1.2 * float(k)), i = floor(g), o = vec2(h21(i), h21(i + 7.0)) * 0.7 + 0.15; dust += smoothstep(0.055, 0.0, length(fract(g) - o)) * step(0.62, h21(i + 3.0)) * (0.5 + 0.5 * sin(uTime * 1.3 + h21(i + 5.0) * 6.28)); }
        float n = night01(nightField(vP)), a = (b * 0.115 + dust * (0.10 + 0.55 * b)) * (1.0 - 0.8 * near) * (1.0 - n) * step(-0.05, vP.y); vec3 c = mix(vec3(1.0, 0.86, 0.66), vec3(0.6, 0.66, 1.0), uDawn); gl_FragColor = vec4(c * a * mix(1.0, 0.5, uDawn), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), m); o.renderOrder = 6; o.frustumCulled = false; return o;
}

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'folds'; horizon.set(0xd6d2de); const h = house(group); rooms(h.near, h.pads, group); h.near.build(h.mat, group); h.back.build(h.mat, group, false); h.pads.build(h.mat, group);
  const air = beams(); group.add(air, noonSky('c = mix(vec3(0.45, 0.41, 0.66), vec3(0.30, 0.28, 0.52), smoothstep(0.0, 0.7, e));'));
  return {
    group, horizon, look: { ...NOON, key: [0xfff1dc, 0x9f9cff], keyPower: [2.7, 0.9], back: [0xffe2c0, 0x8a6fff], backPower: [0.6, 1.0], sky: [0x8f97e8, 0x453a9e], ground: [0xd9c8d8, 0x241a52], hemiPower: [1.15, 0.85], away: 1.22, fog: [60, 260], corners: 0.66, exposure: 0.96 },
    update(_f, cam) { air.position.set(cam.position.x, cam.position.y, -0.95); }, setQuality(q) { air.visible = q > 0; },
  };
}
