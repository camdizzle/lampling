/** Renderer, lights, post-processing and camera. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import type { State } from './sim';
import { level, isNight, isNoon } from './level';
import { bout } from './sim-noon';
import { sweepView } from './sim-sweep';
import { planOf } from './sim-trove';
import { wendView } from './sim-wend';
import type { Look } from './contracts';

export type Quality = 0 | 1 | 2;
/** What Auto found out on earlier visits: for each world the setting that was needed, and when. After a week it tries again. */
const AUTO = 'lampling.auto', WEEK = 7 * 864e5;
function recall(): Record<string, [Quality, number]> {
  const out: Record<string, [Quality, number]> = {};
  try {
    for (const [w, v] of Object.entries(JSON.parse(localStorage.getItem(AUTO) ?? '{}') ?? {})) {
      if (Array.isArray(v) && (v[0] === 0 || v[0] === 1) && Math.abs(Date.now() - v[1]) < WEEK) out[w] = [v[0], v[1]];
    }
  } catch { /* no storage, or not ours: begin afresh */ }
  return out;
}
function remember(world: number, q: Quality | null) {
  try { const all = recall(); if (q === null || q === 2) delete all[world]; else all[world] = [q, Date.now()]; localStorage.setItem(AUTO, JSON.stringify(all)); } catch { /* private window */ }
}
const mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, T16 = Math.tan((16 * Math.PI) / 180), c = (h: number) => new THREE.Color(h);
const grade = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uHurt: { value: 0 }, uDawn: { value: 0 }, uCorner: { value: 0.62 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uHurt,uDawn,uCorner; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(l),c,1.1); c+=mix(vec3(-.012,.004,.035),vec3(.02,.006,-.012),smoothstep(.1,.75,l))*(1.-uDawn*.5);
      vec2 q=(vUv-.5)*vec2(1.05,1.); float v=smoothstep(.95,.28,length(q)); c*=mix(mix(uCorner,.82,uDawn),1.,v);
      c=mix(c,vec3(.8,.15,.25),uHurt*(1.-v)*.8);
      c+=(fract(sin(dot(vUv+fract(uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.018; gl_FragColor=vec4(c,1.); }`,
};
// The key light's own right and up axes. Its direction never changes.
const KEY_R = new THREE.Vector3(17, 0, 11).normalize(), KEY_U = new THREE.Vector3(-11, 20, 17).normalize().cross(KEY_R), AT = new THREE.Vector3();
/** The orchard's light. Each world may change any of it. */
const LOOK: Look = { key: [0x9db4ff, 0xffdcae], keyPower: [1.7, 2.9], back: [0xff8a66, 0xffc070], backPower: [2.3, 3.4], sky: [0x5f7fc4, 0xbcd4ff], ground: [0x4a2f63, 0xc98a70], hemiPower: [1.15, 1.5], fog: [30, 150], bloom: 0.55, exposure: 1.05, bloomAt: 0.85, corners: 0.62, away: 1, level: 0 };
export class Stage {
  private tone = { k: [c(0), c(0)], b: [c(0), c(0)], s: [c(0), c(0)], g: [c(0), c(0)] }; private look0 = LOOK;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(32, 1, 0.5, 600);
  renderer: THREE.WebGLRenderer; quality: Quality = 2; onQuality: (q: Quality) => void = () => {}; pxScale = 700;
  private composer: EffectComposer; private bloom: UnrealBloomPass; private grade: ShaderPass;
  private key = new THREE.DirectionalLight(); private back = new THREE.DirectionalLight(); private hemi = new THREE.HemisphereLight();
  private look = new THREE.Vector3(0, 2, 0); private shake = 0; private hurt = 0; private dist = 20; private ground = 0; /** how far below `ground` his feet may be before it follows: on a hill he may be anywhere in its breath */ private slack = 0; private lead = 0; private arena = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches; private auto = true; private slow = 0; private avg = 16; private was = 0; private trial = 0; private capped = false; private hang = 0;
  /** Auto remembers for each world how high it could go, and the fastest steady frame time this display has shown lately. */
  private kept: Quality[] = []; private place = 0; private onMap = false; private best = 99; private seen = 0; private off = 0;
  private asked = false; private size = { w: 0, h: 0, pr: 0 };
  /** Something changed since the last picture. */
  stale = true;
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    const r = this.renderer; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene.fog = new THREE.Fog(0x4a4a78, 30, 150);
    const k = this.key; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.04;
    Object.assign(k.shadow.camera, { left: -20, right: 20, top: 15, bottom: -13, near: 1, far: 70 });
    this.scene.add(k, k.target, this.back, this.back.target, this.hemi);
    canvas.addEventListener('webglcontextrestored', () => { this.paintRoom(); this.stale = true; });
    this.setLook();
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    // With these passes the scene and bloom always land in target 2; target 1 only takes a full-screen picture.
    const { renderTarget1: t1, renderTarget2: t2 } = this.composer; t1.samples = 0; t1.depthBuffer = false; t1.resolveDepthBuffer = t2.resolveDepthBuffer = false;
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.55, 0.7, 0.85); this.grade = new ShaderPass(grade);
    this.composer.addPass(new RenderPass(this.scene, this.camera)); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass()); this.composer.addPass(this.grade);
    addEventListener('resize', () => this.resize());
    // When a phone is turned, Safari may still give the old size at first, so look again a little later. Pinching is no new size.
    const settle = () => { this.resize(); for (const ms of [120, 400, 900]) setTimeout(() => this.resize(), ms); };
    addEventListener('orientationchange', settle); window.visualViewport?.addEventListener('resize', () => { if (Math.abs(visualViewport!.scale - 1) < 0.01) this.resize(); });
  }
  /** Painted for the first picture and not before, so that the title's words need not wait for it. Lives only on the graphics card, so it is painted again if the browser drops and restores the context. */
  private paintRoom() {
    const r = this.renderer;
    // A small painted room of light, for brass and glass to reflect.
    const env = new THREE.Scene(), ball = new THREE.SphereGeometry(10, 32, 16);
    env.add(new THREE.Mesh(ball, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){ vec3 c=mix(vec3(.05,.05,.13),vec3(.16,.26,.42),smoothstep(-.4,.9,p.y)); c+=vec3(1.6,.75,.4)*exp(-pow(p.y*4.,2.))*smoothstep(.5,-1.,p.z);
        c+=vec3(3.2,2.7,2.2)*smoothstep(.93,.97,dot(p,normalize(vec3(-.5,.7,.5)))); gl_FragColor=vec4(c,1.); }` })));
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(env, 0.03).texture; this.scene.environmentIntensity = 0.55; pm.dispose();
  }
  setQuality(q: Quality | 'auto') { this.auto = q === 'auto'; this.capped = false; this.kept = [];
    // The first call only restores the player's setting. Choosing Auto again later means: try once more from the top.
    if (this.auto) { if (this.asked) try { localStorage.removeItem(AUTO); } catch { /* private window */ } else for (const [w, [k]] of Object.entries(recall())) this.kept[+w] = k; }
    this.asked = true; this.afresh(); this.apply(q === 'auto' ? this.kept[this.place] ?? 2 : q);
  }
  private afresh() { this.trial = this.slow = this.hang = this.seen = this.off = 0; this.avg = 16; }
  /** Call on entering a level or a map. In Auto, one heavy world does not leave the other blurred. */
  enter(world: number, map: boolean) {
    if (this.auto && this.trial > 0) this.kept[this.place] = (this.quality + 1) as Quality; // left before it was known whether the drop helped
    this.place = world; this.onMap = map; this.afresh(); if (this.auto && this.quality !== (this.kept[world] ??= 2)) this.apply(this.kept[world]);
  }
  private apply(q: Quality) {
    this.quality = q; if (this.auto) this.kept[this.place] = q; const sh = this.key.shadow; sh.intensity = q > 0 ? 1 : 0; sh.autoUpdate = q > 0; // not castShadow, which would rebuild every shader mid-play
    const size = q === 2 ? 2048 : 1024;
    if (this.key.shadow.mapSize.x !== size) { this.key.shadow.mapSize.set(size, size); this.key.shadow.map?.dispose(); this.key.shadow.map = null; }
    this.composer.renderTarget2.samples = q === 0 ? 0 : 4; this.composer.renderTarget1.dispose(); this.composer.renderTarget2.dispose();
    this.bloom.enabled = true; this.stale = true; this.resize(); this.onQuality(q);
  }
  resize() {
    const r = this.renderer, was = this.size, w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    const pr = Math.min(devicePixelRatio, [0.8, 1.15, 1.75][this.quality], r.capabilities.maxTextureSize / Math.max(w, h));
    if (w === was.w && h === was.h && pr === was.pr) return; // setting even the same size clears the canvas and makes it anew
    this.stale = true; r.setDrawingBufferSize(w, h, pr); if (pr !== was.pr) this.composer.setPixelRatio(pr); this.composer.setSize(w, h); this.size = { w, h, pr };
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.dist = Math.max(19.5, 13.5 / (2 * T16 * this.camera.aspect)); this.pxScale = (h * pr) / (2 * T16);
  }
  setLook(o: Partial<Look> = {}) {
    const l = (this.look0 = { ...LOOK, ...o }), t = this.tone;
    ([[t.k, l.key], [t.b, l.back], [t.s, l.sky], [t.g, l.ground]] as const).forEach(([a, h]) => { a[0].set(h[0]); a[1].set(h[1]); });
    const f = this.scene.fog as THREE.Fog; [f.near, f.far] = l.fog;
    this.hurt = this.shake = 0; if (this.grade) { this.grade.uniforms.uHurt.value = 0; this.grade.uniforms.uCorner.value = l.corners; this.bloom.threshold = l.bloomAt; }
  }
  /** Light for a scene the game camera does not run, such as the map. */
  light(x: number, y: number, warm: number, dawn: number, horizon: THREE.Color) {
    const l = this.look0, t = this.tone;
    // Follow in whole shadow texels, so still shadows don't shimmer.
    const n = this.key.shadow.mapSize.x; AT.set(x, y, 0);
    for (const [a, step] of [[KEY_R, 40 / n], [KEY_U, 28 / n]] as const) { const d = AT.dot(a); AT.addScaledVector(a, Math.round(d / step) * step - d); }
    this.key.position.set(AT.x - 11, AT.y + 20, AT.z + 17); this.key.target.position.copy(AT);
    this.back.position.set(x + mix(10, 14, dawn), y + mix(6, 11, dawn), -24); this.back.target.position.set(x, y, 0);
    this.key.color.copy(t.k[0]).lerp(t.k[1], warm); this.key.intensity = mix(...l.keyPower, warm);
    this.back.color.copy(t.b[0]).lerp(t.b[1], dawn); this.back.intensity = mix(...l.backPower, dawn);
    this.hemi.color.copy(t.s[0]).lerp(t.s[1], warm); this.hemi.groundColor.copy(t.g[0]).lerp(t.g[1], warm); this.hemi.intensity = mix(...l.hemiPower, warm);
    (this.scene.fog as THREE.Fog).color.copy(horizon); this.renderer.toneMappingExposure = l.exposure + 0.07 * dawn; this.bloom.strength = l.bloom * mix(1, 0.76, dawn);
    this.grade.uniforms.uDawn.value = dawn;
  }
  kick(n: number) { if (!this.calm) this.shake = Math.max(this.shake, n); }
  flashHurt() { this.hurt = 1; }
  /** Lower quality when frames stay slow, in Auto. */
  measure(ms: number) {
    if (!this.auto || document.hidden) return;
    if (ms > 250) { if (++this.hang < 3) return; ms = 250; } else this.hang = 0;
    this.avg = mix(this.avg, ms, 0.04); if (++this.seen >= 150) this.best = this.seen === 150 && this.onMap ? this.avg : Math.min(this.best, this.avg); this.slow = this.avg > 23 ? this.slow + 1 : 0;
    const at30 = (a: number) => Math.abs(a - 33.3) < 1.5;
    // Even a map on a lower setting runs at an even 30: the display itself is held back, as when a phone saves power. Give the picture back.
    if (this.onMap && this.seen === 150 && this.quality < 2 && at30(this.avg)) { this.capped = true; remember(this.place, null); this.apply(2); return; }
    // A capped display runs at an even 30. One that stays slower or faster than that is not capped after all.
    if (this.capped && (this.off = this.avg > 38 || this.avg < 25 ? this.off + 1 : 0) > 90) { this.capped = false; this.off = this.slow = 0; }
    // Still exactly 30 a second after a drop, and never seen to do better: the display is capped, so give the picture back.
    if (this.trial > 0 && --this.trial === 0) {
      const same = at30(this.was) && at30(this.avg);
      if (same && this.best > 25) { this.capped = true; this.apply((this.quality + 1) as Quality); return; }
      if (!same) remember(this.place, this.quality); // an even 30 before and after may be the display and not this world, so that is not kept for the next visit
    }
    if (!this.capped && this.slow > 100 && this.quality > 0) { this.was = this.avg; this.trial = 95; this.slow = 0; this.apply((this.quality - 1) as Quality); }
  }
  /** Builds every shader the visible groups need, so none is compiled in the middle of play. */
  async warm() {
    if (!this.scene.environment) this.paintRoom(); const r = this.renderer, was = r.getRenderTarget(), off = this.scene.children.filter(o => !o.visible);
    if (off.length) this.scene.remove(...off); r.setRenderTarget(this.composer.readBuffer);
    let done: Promise<unknown>; try { done = r.compileAsync(this.scene, this.camera); } finally { r.setRenderTarget(was); if (off.length) this.scene.add(...off); }
    await done;
  }
  /** Pixels at the bottom of the window that the player's thumbs cover: a bonus house, which is seen whole, stands above them. */
  thumbs = 0;
  /** He has just come into a bonus house: the picture begins where it will stand. */
  private fresh = false; /** the hidden room he was in (sim-trove.ts) */ private roomWas = -1;
  /** World 3. The frame a level asks for here (`LevelData.frames`): how far it is in force, its middle and its height. And how far the picture looks down, because he stands over the sea. */
  private frame = { k: 0, y: 0, h: 0 }; private down = 0;
  /** `h`: how high the sea lies just now, or -Infinity. */
  private seaView(s: State, x: number, y: number, dt: number, h: number, ty: number, back: number, dist: number): [ty: number, back: number] {
    const f = this.frame, want = level.frames?.find(f => x >= f.x0 && x <= f.x1 && (f.from === undefined || s.glow[f.from] > 0)), first = f.k < 0; f.k = first ? (want ? 1 : 0) : clamp(f.k + (want ? dt : -dt) / 1.2, 0, 1);
    if (want) { const high = want.high ?? want.y1 - want.y0, y0 = want.high ? clamp(y - high * 0.32, want.y0, Math.max(want.y0, want.y1 - high)) : want.y0, q = first || f.k <= dt ? 1 : 1 - Math.exp(-3 * dt); f.y = mix(f.y, y0 + high / 2, q); f.h = mix(f.h, high, q); }
    // Standing above the sea he looks down at it; near it, in it or far over it there is no need.
    const over = y - h; if (first) this.down = 0; this.down = mix(this.down, 1.7 * THREE.MathUtils.smoothstep(over, 0.4, 1.9) * (1 - THREE.MathUtils.smoothstep(over, 9, 14)), first ? 1 : 1 - Math.exp(-1.6 * dt)); ty -= this.down;
    const k = f.k * f.k * (3 - 2 * f.k); if (k > 0) { back = mix(back, Math.max(back, Math.min(dist * 1.3, (f.h / (2 * T16)) * 1.02)), k); const room = Math.max(0, back * T16 - f.h / 2); ty = mix(ty, clamp(ty, f.y - room, f.y + room), k); }
    if (first) this.look.y = ty; return [ty, back];
  }
  snap(x: number, y: number) { this.look.set(x, y + 2, 0); this.ground = y; this.slack = 0; this.lead = 0; this.reach = 0; this.arena = 0; this.sweeping = 0; this.frame.k = -1; this.from = x; this.go = 0; const v = level.view; if (v) { this.look.y = (v.y0 + v.y1) / 2; this.fresh = true; } }
  /** How far to his right the picture has to reach (world 2): to the gate that the toes under him hold open, and to the face that wakes next. */
  private reach = 0;
  private ahead(s: State, x: number, y: number) {
    let to = 0; for (const o of level.solids) {
      if (o.kind === 'hatch' && o.held !== undefined) { if ((s.enemies[o.held]?.held ?? 0) > 0 && o.x > x) to = Math.max(to, o.x + 1.6 - x); }
      else if (o.kind === 'gazer' && o.from !== undefined) { const p = level.solids[o.from], c = o.x + o.w / 2; if (y > p.y - 6 && x > p.x - 1 && x < c) to = Math.max(to, c + 0.8 - x); }
    }
    return Math.min(to, 14.6);
  }
  /** World 3, narrow screens: where he was, and how fast he really goes, also when something carries him. What he is carried towards has to be in the picture in time, whichever way he looks. */
  private from = 0; private go = 0;
  /** World 5: how far the wind has the picture, and where it holds it. */
  private sweeping = 0; private swept = { x: 0, y: 0, b: 20 };
  update(s: State, x: number, y: number, dt: number, time: number, dawn: number, life: number, horizon: THREE.Color, title: number, seaAt = -Infinity) {
    // On a breathing hill the picture stays where the hill is half full, so that he is seen to rise and sink, and not the land around him.
    const h = s.grounded && s.hill >= 0 ? level.solids[s.hill] : null;
    if (h) { this.slack = h.my! / 2; this.ground = h.y + h.h + this.slack; } else if (s.grounded || y < this.ground - this.slack) { this.ground = y; this.slack = 0; }
    // On a tall screen world 2 stands a little further back and looks further ahead, so that the far side of a wide gap is in the picture.
    const sea = isNight(), w2 = isNoon() || sea, dist = Math.min(w2 ? 42 : 34, this.dist), half = dist * this.look0.away * T16 * this.camera.aspect, more = w2 ? Math.min(1 + 0.5 * clamp((9.5 - half) / 3, 0, 1), Math.max(1, (half - 1.6) / 3.06)) : 1;
    // What he has to see before he goes counts most: he moves towards the left edge, and the picture a little back. Wide windows show it anyway.
    this.reach = mix(this.reach, isNoon() ? this.ahead(s, x, y) : 0, 1 - Math.exp(-2.4 * dt));
    const tight = sea ? clamp((9.5 - half) / 3, 0, 1) : 0; if (dt > 0) this.go = mix(this.go, clamp((x - this.from) / dt, -14, 14), 1 - Math.exp(-6 * dt)); this.from = x; const borne = tight * THREE.MathUtils.smoothstep(Math.abs(this.go), 1.2, 3), way = mix(s.face, Math.sign(this.go), borne);
    // In Mr. Wend's room it looks at the room, and at both ends of him when he meets himself.
    const room = wendView(s); this.lead = mix(this.lead, room === null ? Math.max(clamp((way * 2.1 + s.vx * 0.12) * more + borne * this.go * 0.6, tight ? 1.6 - half : -99, tight ? half - 1.6 : 99), Math.min(this.reach - half, half - 1.6)) : clamp(room - x, -0.55 * half, 0.55 * half), 1 - Math.exp(-1.8 * dt));
    // The boss fight is framed whole: further back, and mostly on the arena.
    const b = s.boss ?? s.vigil ?? s.tallow ?? s.folderol, a = level.boss, l = this.look0; this.arena = mix(this.arena, (b && a && b.mode !== 'sleep' && b.mode !== 'calm') || (a && bout(s)?.on) ? 1 : 0, 1 - Math.exp(-1.8 * dt)); const ar = this.arena;
    let ty = mix(this.ground, y, y > this.ground + 3.5 || s.vy > 16 ? 0.9 : 0.25) + 2.1, back = dist * l.away * clamp((this.reach + 1.6) / (2 * half), 1, 1.32) + (s.won ? 7 * dawn : 0) - title * 5 + ar * 7.5; let tx = x + this.lead * (1 - title);
    if (a && ar > 0.001) {
      // Old Vigil's three flowers must all be seen, however narrow the screen.
      const need = s.vigil ? 9.3 / (T16 * this.camera.aspect) : 0, k = clamp((need / back - 0.77) / 0.23, 0, 1); back = Math.max(back, mix(back, need, ar));
      /* Father Douse's house: the storey they are on */ const storey = s.noon?.douse && level.douse ? level.douse.floors[3 - s.noon.douse.hp] ?? a.y : a.y; ty = mix(ty, storey + 4.3 + (a.lift ?? 0), ar); tx = mix(tx, mix(x, (a.x0 + a.x1) / 2 + (a.aside ?? 0), 0.6 + 0.3 * k), ar);
    }
    // The picture goes on by itself (World 5): all of it where the window is wide enough, else as much as fits, with him in it.
    const sw = level.sweep ? sweepView(s) : null; this.sweeping = mix(this.sweeping, sw ? 1 : 0, 1 - Math.exp(-2.2 * dt)); if (sw) { const need = (sw.wide / 2 + 1.4) / (T16 * this.camera.aspect), b = Math.max(back, Math.min(need, 27)), h2 = b * T16 * this.camera.aspect; this.swept.x = 2 * h2 >= sw.wide + 2.6 ? sw.x + sw.wide / 2 : clamp(x + 0.25 * h2, sw.x - 1.3 + h2, sw.x + sw.wide + 1.3 - h2); this.swept.y = sw.y + 4.2 + Math.max(0, y - sw.y - 6.5); this.swept.b = b; }
    if (this.sweeping > 0.002) { tx = mix(tx, this.swept.x, this.sweeping); ty = mix(ty, this.swept.y, this.sweeping); back = mix(back, this.swept.b, this.sweeping); }
    if (sea && !level.view) [ty, back] = this.seaView(s, x, y, dt, seaAt, ty, back, dist * l.away);
    if (l.level) ty = mix(ty, 0.9 + y * 0.22 + Math.max(0, y - 6.5) * 0.7, l.level);
    // A bonus house is one room and stands still in the picture. Only a narrow screen has to follow him along it.
    const inside = s.trove && s.trove.room >= 0 ? planOf(level).rooms[s.trove.room] : null, view = level.view ?? (inside ? { x0: inside.x - 1.4, x1: inside.x + inside.w + 1.4, y0: inside.y - 1.2, y1: inside.y + inside.h, follow: undefined } : undefined); if (inside && this.roomWas !== s.trove!.room) this.fresh = true; this.roomWas = s.trove?.room ?? -1;
    if (view) {
      const { x0, x1, y0, y1 } = view, wide = (x1 - x0) / (2 * T16 * this.camera.aspect), lap = this.thumbs / innerHeight, high = lap ? Math.max(y1 - y0, (y1 - 0.8) / (1 - lap)) : y1 - y0; back = clamp(Math.max(high / (2 * T16), wide) * 1.04, 12, 58 * l.away); const half = back * T16 * this.camera.aspect;
      tx = 2 * half >= x1 - x0 ? (x0 + x1) / 2 : clamp(x, x0 + half, x1 - half); ty = (y0 + y1) / 2; if (lap) ty = Math.min(ty, 2 * back * T16 * (0.5 - lap)); if (view.follow) ty += Math.max(0, y + view.follow - y1); if (this.fresh) { this.look.x = tx; this.look.y = ty; } this.fresh = false;
    }
    this.look.x = mix(this.look.x, tx, 1 - Math.exp(-6 * dt)); this.look.y = mix(this.look.y, ty + (s.won ? dawn * 1.5 : 0) - title * 0.5, 1 - Math.exp(-4.5 * dt));
    // Over the sea he often drops fast, and a picture that keeps to its frame would let him fall out of it. At its edge it goes along with him.
    if (sea && !view) { const e = back * T16; this.look.y = Math.min(Math.max(this.look.y, y + 1.6 - 0.9 * e), y - 0.4 + 0.86 * e); }
    this.shake = Math.max(0, this.shake - dt * 1.8); const k = this.shake * this.shake * 0.5;
    this.camera.position.set(this.look.x + Math.sin(time * 0.25) * 0.35 * (0.3 + title * 2) + Math.sin(time * 71) * k, this.look.y + 2.1 - title + Math.sin(time * 83) * k, back);
    if (level.view?.tilt) { const a = (level.view.tilt * Math.PI) / 180; this.camera.position.y = this.look.y + back * Math.sin(a); this.camera.position.z = back * Math.cos(a); }
    this.camera.lookAt(this.look.x + Math.sin(time * 71) * k * 0.5, this.look.y, 0);
    const warm = w2 ? dawn : Math.min(1, life * 0.45 + dawn); this.light(this.look.x, this.look.y, warm, dawn, horizon);
    this.hurt = Math.max(0, this.hurt - dt * 2.2); const u = this.grade.uniforms; u.uT.value = this.calm ? 0 : time % 1; u.uHurt.value = this.hurt;
  }
  render() { if (!this.scene.environment) this.paintRoom(); this.stale = false; this.composer.render(); }
}
