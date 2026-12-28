import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createScenery } from '../src/scenery';
import { U, paintLife } from '../src/art';
import { level } from '../src/level';

const W = innerWidth, H = innerHeight, r = new THREE.WebGLRenderer({ antialias: false }); r.setSize(W, H); document.body.append(r.domElement);
r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, 0.5, 260), t0 = performance.now(), sc = createScenery(); console.log('build ms', performance.now() - t0);
scene.add(sc.group); scene.fog = new THREE.Fog(sc.horizon, 30, 150); scene.fog.color = sc.horizon;
const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; void main(){ vec3 c = mix(vec3(0.75,0.36,0.3), vec3(0.12,0.2,0.4), smoothstep(-0.1, 0.6, p.y)); c = mix(c, vec3(0.1,0.08,0.2), smoothstep(0.0, -0.5, p.y)); gl_FragColor = vec4(c, 1.0); }' })));
scene.environment = new THREE.PMREMGenerator(r).fromScene(env).texture; scene.environmentIntensity = 0.6;
const hemi = new THREE.HemisphereLight(0x8fb4e8, 0x5a3a5c, 0.9), key = new THREE.DirectionalLight(0xffe2c0, 2.3), back = new THREE.DirectionalLight(0xff8a60, 1.6);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 70 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; scene.add(hemi, key, key.target, back, back.target);
const other = new THREE.MeshStandardMaterial({ color: 0x9fd08a }); for (const s of level.solids) if (s.kind !== 'ground') { const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 2), other); m.position.set(s.x + s.w / 2, s.y + s.h / 2, 0); scene.add(m); }
const hero = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.4, 6, 14), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff9030, emissiveIntensity: 0.7 })); scene.add(hero);
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(r, rt); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.85)); comp.addPass(new OutputPass());
(window as any).stats = () => sc.group.children.map(o => { const m = o as THREE.InstancedMesh, g = m.geometry; return Math.round(((g.index ? g.index.count : g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1) / 1000) + (m.isInstancedMesh ? 'g' : 'm'); }).join(' ');
(window as any).shot = (x: number, y: number, life: string, dawn = 0, t = 4, q: 0 | 1 | 2 = 2) => {
  const hx = x, hy = y; paintLife(life === 'awake' ? level.blooms.map(b => ({ ...b, r: 16 })) : life === 'some' ? [{ x: x - 4, y, r: 9 }] : []);
  U.uTime.value = t; U.uDawn.value = dawn; U.uHero.value.set(hx, hy, 0); hero.position.set(hx, hy + 0.53, 0); sc.setQuality(q);
  cam.position.set(x, y + 3.4, 20); cam.lookAt(x, y + 1.7, 0); cam.updateMatrixWorld(); sc.update({ dt: 0.016, time: t, hx, hy, dawn, day: 1 }, cam);
  key.position.set(x - 12, y + 22, 18); key.target.position.set(x, y, 0); back.position.set(x + 6, y + 8, -20); back.target.position.set(x, y, 0);
  key.color.set(dawn ? 0xffd9a0 : 0xffe2c0); key.intensity = 2.3 + dawn; back.intensity = 1.6 + dawn * 1.4;
  r.info.reset(); comp.render(); const i = r.info.render; let total = 0; scene.traverse(o => { const m = o as THREE.InstancedMesh; if (m.isMesh) { const g = m.geometry; total += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1); } });
  return `${x},${y} ${life} dawn${dawn}: calls ${i.calls} tris ${i.triangles} total ${Math.round(total)}`;
};
