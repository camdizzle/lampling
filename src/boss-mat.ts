/** Mother Hush's materials. Every surface has two colours, dust and honey; warmth floods outward from the lantern she holds. */
import * as THREE from 'three';
import { U } from './art';

export interface HushUniforms {
  /** 0 dusty .. 1 fully awake */ uWarm: { value: number }; /** strength, place and colour of the lantern's light on her */ uGlow: { value: number }; uGlowPos: { value: THREE.Vector3 }; uGlowCol: { value: THREE.Color };
  /** tuft tips lag behind by this much, in object space */ uSway: { value: THREE.Vector3 }; uFlash: { value: number }; /** 0..1, how torn the wings are */ uFray: { value: number }; /** wing eye markings */ uMark: { value: number };
  uLid: { value: number }; uHappy: { value: number }; uTilt: { value: number }; uEye: { value: number }; uPupil: { value: number }; uLook: { value: THREE.Vector2 };
}
export const hushUniforms = (): HushUniforms => ({
  uWarm: { value: 0 }, uGlow: { value: 0 }, uGlowPos: { value: new THREE.Vector3() }, uGlowCol: { value: new THREE.Color(0xffa04a) }, uSway: { value: new THREE.Vector3() }, uFlash: { value: 0 }, uFray: { value: 0 }, uMark: { value: 0.5 },
  uLid: { value: 1 }, uHappy: { value: 0 }, uTilt: { value: 0 }, uEye: { value: 0 }, uPupil: { value: 1 }, uLook: { value: new THREE.Vector2() },
});

const COMMON = /* glsl */ `uniform float uWarm, uGlow, uFlash, uDawn; uniform vec3 uGlowPos, uGlowCol; varying vec3 vHW; float gK;
float flood(vec3 p){ float d = distance(p, uGlowPos) / 3.9 + 0.035 * sin(p.x * 7.0 + p.y * 5.0); return smoothstep(d - 0.14, d + 0.14, uWarm * 1.32 - 0.16); }`;
/** Edge light, a little fill so she never sinks into the dark, and light from the lantern in her arms. */
const LIGHT = (rim: number, fill: number) => /* glsl */ `{ vec3 N = normalize(normal), V = normalize(vViewPosition);
  float f = pow(1.0 - abs(dot(N, V)), 3.2), up = 0.35 + 0.65 * smoothstep(-0.6, 0.6, N.y);
  vec3 toL = uGlowPos - vHW; float gd = length(toL), nl = 0.3 + 0.7 * max(0.0, dot(N, mat3(viewMatrix) * (toL / max(gd, 0.001))));
  totalEmissiveRadiance += diffuseColor.rgb * ${fill.toFixed(3)} * (1.0 - 0.7 * uDawn) + mix(vec3(0.42, 0.5, 1.0), vec3(1.0, 0.6, 0.38), gK) * f * up * ${rim.toFixed(3)} * mix(1.0, 0.2, uDawn);
  totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uGlow * nl * 1.25 / (0.45 + gd * gd * 1.3) + vec3(1.0, 0.72, 0.42) * uFlash * (0.25 + f); }`;
const WORLD = /* glsl */ `#include <project_vertex>
  { vec4 hw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    hw = instanceMatrix * hw;
  #endif
  vHW = (modelMatrix * hw).xyz; }`;

export function furMat(u: HushUniforms, o: { rim?: number; fill?: number } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), rim = o.rim ?? 0.3, fill = o.fill ?? 0.07;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uTime: U.uTime, uDawn: U.uDawn });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 warm; attribute float tip; varying vec3 vWarm, vHW; uniform vec3 uSway; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vWarm = warm; transformed += tip * (uSway + 0.05 * vec3(sin(uTime * 2.1 + position.y * 3.0 + position.x * 2.0), 0.6 * sin(uTime * 1.7 + position.x * 4.0), sin(uTime * 1.9 + position.x * 3.0)));`)
      .replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWarm; ${COMMON}`)
      .replace('#include <color_fragment>', 'gK = flood(vHW); diffuseColor.rgb = mix(vColor.rgb, vWarm, gK);')
      .replace('#include <emissivemap_fragment>', LIGHT(rim, fill));
  };
  m.customProgramCacheKey = () => `hushfur${rim}|${fill}`; return m;
}
/** Wings: two painted sheets, one mask (red glows, green is the outline, blue tears open as she frays). */
export function wingMat(u: HushUniforms, dusk: THREE.Texture, warm: THREE.Texture, mask: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ map: dusk, alphaMap: mask, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uDawn: U.uDawn, uWarmMap: { value: warm } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHW;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uWarmMap; uniform float uFray, uMark; ${COMMON}`)
      .replace('#include <map_fragment>', 'gK = flood(vHW); diffuseColor.rgb = mix(texture2D(map, vMapUv).rgb, texture2D(uWarmMap, vMapUv).rgb, gK);')
      .replace('#include <alphamap_fragment>', 'vec4 msk = texture2D(alphaMap, vAlphaMapUv); diffuseColor.a *= min(msk.g, 1.0 - smoothstep(0.0, 0.12, msk.b - 1.0 + uFray));')
      .replace('#include <emissivemap_fragment>', `${LIGHT(0.18, 0.1)}
        totalEmissiveRadiance += msk.r * mix(vec3(0.3, 0.5, 1.0), vec3(1.0, 0.45, 0.12), gK) * uMark * 0.85;`);
  };
  m.customProgramCacheKey = () => 'hushwing'; return m;
}
/** Eyes drawn on two glossy domes: a glowing moon for an iris, fur lids, and a crescent when she smiles. `eye` = (outward, up, side). */
export function eyeMat(u: HushUniforms) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.22, color: 0xffffff });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uDawn: U.uDawn });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 eye; varying vec3 vEye, vHW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = eye;').replace('#include <project_vertex>', WORLD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vEye; uniform float uLid, uHappy, uTilt, uEye, uPupil; uniform vec2 uLook; ${COMMON} float gOpen; vec3 gMoon;`)
      .replace('#include <color_fragment>', /* glsl */ `gK = flood(vHW);
        { vec2 p = vEye.xy; float shut = smoothstep(0.55, 1.0, uLid);
          float up = mix(1.35, -0.2, uLid) + uTilt * p.x * 0.55 * (1.0 - shut) + p.x * p.x * mix(-0.22, 0.42, shut); up = mix(up, 0.4 - 0.85 * p.x * p.x, smoothstep(0.5, 1.0, uHappy));
          float lo = mix(-1.4, -0.24 + 0.42 * p.x * p.x, shut); lo = mix(lo, 0.43 - 0.85 * p.x * p.x, uHappy);
          gOpen = smoothstep(-0.03, 0.03, up - p.y) * smoothstep(-0.03, 0.03, p.y - lo);
          float line = max(smoothstep(0.2, 0.13, abs(p.y - up - 0.06)), smoothstep(0.15, 0.09, abs(p.y - lo + 0.03)) * max(shut, smoothstep(0.1, 0.5, uHappy)));
          vec3 lid = mix(vec3(0.33, 0.25, 0.47), vec3(0.85, 0.47, 0.28), gK) * (0.8 + 0.25 * p.y); lid = mix(lid, mix(vec3(0.07, 0.045, 0.13), vec3(0.16, 0.03, 0.07), gK), line);
          vec2 q = p - vec2(uLook.x * vEye.z, uLook.y) * 0.24; float r = length(q) / 0.72, a = atan(q.y, q.x);
          float iris = smoothstep(1.0, 0.9, r), pr = mix(0.2, 0.5, uPupil), pu = smoothstep(pr, pr + 0.1, length(q * vec2(mix(1.9, 1.0, uPupil), 1.0)) / 0.72);
          float mare = 0.8 + 0.2 * sin(a * 5.0 + r * 9.0) * sin(a * 3.0 - r * 6.0);
          vec3 mc = mix(vec3(0.42, 0.66, 1.1), vec3(1.2, 0.56, 0.14), gK); mc = mix(mc, vec3(1.0), smoothstep(0.22, 0.0, abs(r - 0.82)) * 0.3);
          float spark = smoothstep(0.17, 0.1, length(p - vec2(-0.2 * vEye.z, 0.3))) + 0.5 * smoothstep(0.09, 0.04, length(p - vec2(0.24 * vEye.z, -0.22)));
          gMoon = (mc * (iris * pu * mare * uEye + 0.1 * uEye * exp(-r * r)) + vec3(1.0) * spark * min(1.3, 0.35 + uEye * 0.6)) * gOpen;
                    diffuseColor.rgb = mix(lid, vec3(0.035, 0.025, 0.09), gOpen); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(1.0, 0.18, gOpen);')
      .replace('#include <emissivemap_fragment>', `if (gOpen < 0.5) ${LIGHT(0.2, 0.2)}\n totalEmissiveRadiance += gMoon;`);
  };
  m.customProgramCacheKey = () => 'husheye'; return m;
}
