/** The dream from the Waiting Room that follows him: when he has stood still for 6 s in any level he nods off, and it swims in a bubble over his head until he moves. Drawing only, like Crumb; `gifts` says which one. */
import * as THREE from 'three';
import { U } from './art';
import type { Extras } from './contracts';
import { gifts, type DreamId } from './gifts';
import { level } from './level';
import { nod } from './nod';
import { dreamBody, type DreamBody } from './worlds/house-dreams-three';

/** Seconds of quiet before he nods off, and until the bubble is there. */
const STILL = 6, OPENS = 1.1, SIZE = 0.43;
/** Paint that carries a little light of its own, so that a dream can be seen in the dark as well as at noon. */
function paint() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.42;'); }; m.customProgramCacheKey = () => 'dreamt'; return m; }
/** A dream in a bubble, small enough to hang over a head. Nothing of it is made before it is dreamed for the first time. */
export function bubble() {
  const group = new THREE.Group(), made: Partial<Record<DreamId, DreamBody>> = {}, inside = new THREE.Group(); group.name = 'dream'; group.visible = false; let mat: THREE.Material | null = null, now: DreamId | '' = '', film: THREE.Mesh | null = null, dots: THREE.Mesh[] = [];
  const blow = () => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN, vV; uniform float uTime; void main(){ float d = max(0.0, dot(normalize(vN), normalize(vV))), f = pow(1.0 - d, 2.2); vec3 c = mix(vec3(0.16, 0.20, 0.46), mix(vec3(0.62, 0.80, 1.0), vec3(1.0, 0.72, 0.84), 0.5 + 0.5 * sin(vN.y * 5.0 + vN.x * 3.0 + uTime)), f); float shine = smoothstep(0.93, 0.96, dot(normalize(vN), normalize(vec3(-0.5, 0.62, 0.6)))); gl_FragColor = vec4(c + shine * 0.7, 0.16 + 0.78 * f + shine * 0.6);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), ball = new THREE.SphereGeometry(1, 30, 20); film = new THREE.Mesh(ball, m); dots = [0.16, 0.09].map(() => new THREE.Mesh(ball, m)); film.renderOrder = 6; for (const o of dots) o.renderOrder = 6; group.add(inside, film, ...dots); };
  return {
    group, /** Which dream it is, or ''. */ set(id: DreamId | '') { if (id === now) return; now = id; if (!id) return; if (!film) blow(); mat ??= paint(); if (!made[id]) { const b = (made[id] = dreamBody(id, mat)); b.group.traverse(o => { o.castShadow = o.receiveShadow = false; }); inside.add(b.group); } for (const k of Object.keys(made) as DreamId[]) made[k]!.group.visible = k === id; },
    /** Over the head of somebody who stands at `x`, `y` and looks to `side`. `k`: how much of it is there, 0 to 1. */
    pose(x: number, y: number, side: number, k: number, time: number) {
      group.visible = !!now && k > 0.01; if (!group.visible || !film) return; const grow = (from: number, to: number) => { const v = Math.max(0, Math.min(1, (k - from) / (to - from))); return v * v * (3 - 2 * v) * (1 + 0.18 * Math.sin(v * Math.PI)); }, big = grow(0.4, 1), bob = 0.05 * Math.sin(time * 1.3), bx = x + side * 0.62, by = y + 2.35 + bob;
      film.position.set(bx, by, 0.1); film.scale.set(0.8 * big * (1 + 0.02 * Math.sin(time * 2)), 0.68 * big * (1 - 0.02 * Math.sin(time * 2)), 0.62 * big); dots[0].position.set(x + side * 0.3, y + 1.5 + bob * 0.6, 0.1); dots[0].scale.setScalar(0.13 * grow(0.2, 0.55)); dots[1].position.set(x + side * 0.17, y + 1.22 + bob * 0.3, 0.1); dots[1].scale.setScalar(0.075 * grow(0, 0.35));
      const b = made[now as DreamId]!; inside.position.set(bx + side * 0.05 * Math.sin(time * 0.6), by + (now === 'bath' ? -0.12 : 0.08) + 0.05 * Math.sin(time * 1.9), 0.1); inside.scale.setScalar(Math.max(0.001, (now === 'bath' ? 0.37 : SIZE) * big)); inside.rotation.set(0.12, side < 0 ? Math.PI - 0.35 : 0.35, 0.09 * Math.sin(time * 1.9 + 1) * side); b.pose(time, 1, time * 0.8);
    },
  };
}
export function createDream(): Extras {
  const own = bubble(); let still = 0, k = 0, x = 0, y = 0, side = 1; nod.none();
  return {
    group: own.group, onEvent() {}, reset() { still = k = 0; own.group.visible = false; },
    update(s, f) {
      const dt = Math.min(f.dt, 0.05), quiet = !!gifts.dream && !level.house && !level.boss && s.grounded && !s.won && s.hp > 0 && s.side === 0 && !s.wet && Math.abs(s.vx) < 0.3 && s.ride < 0; still = quiet ? still + dt : 0;
      if (!level.house) nod.dream(Math.max(0, Math.min(1, (still - STILL + 1.4) / 1.4))); const on = still > STILL ? 1 : 0; k = Math.max(0, Math.min(1, k + (on ? dt / OPENS : -dt * 5))); if (on) { own.set(gifts.dream); x = f.hx; y = f.hy; side = s.face; } own.pose(x, y, side, k, f.time);
    },
  };
}
