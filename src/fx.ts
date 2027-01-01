/** Pooled glowing particles for every event in the game. */
import * as THREE from 'three';
import type { GameEvent, State } from './sim';
import type { Frame } from './contracts';
import { isDusk, isNoon, isTall } from './level';
import { nightAt } from './night';

const N = 900;
export class Fx {
  points: THREE.Points;
  private p = new Float32Array(N * 3); private c = new Float32Array(N * 3); private a = new Float32Array(N * 2);
  private v = new Float32Array(N * 3); private life = new Float32Array(N); private max = new Float32Array(N).fill(1); private g = new Float32Array(N); private size = new Float32Array(N); private drag = new Float32Array(N);
  private petals = new Petals();
  private next = 0; /** Something glows, or did in the last picture. */ private lit = true; private col = new THREE.Color(); private trail = 0; private mat: THREE.ShaderMaterial;
  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aa', new THREE.BufferAttribute(this.a, 2).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uH: { value: 700 } },
      vertexShader: `attribute vec2 aa; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uH;
        void main(){ vC=color; vA=aa.x; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aa.y*uH/max(1.,-m.z); }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=smoothstep(1.,0.,d); k=k*k*.7+smoothstep(.38,.2,d)*.9; gl_FragColor=vec4(vC*k*vA,1.); }`,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5; this.points.add(this.petals.points);
  }
  /** Pixel height of the view divided by twice tan(fov/2). */
  resize(k: number) { this.mat.uniforms.uH.value = this.petals.size.value = k; }
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, color: number, g = 0, bright = 1.6, drag = 1.5) {
    const i = this.next; this.next = (i + 1) % N; this.lit = true;
    this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.life[i] = this.max[i] = life; this.size[i] = size; this.g[i] = g; this.drag[i] = drag;
    this.col.set(color).multiplyScalar(bright); this.c.set([this.col.r, this.col.g, this.col.b], i * 3);
  }
  burst(x: number, y: number, n: number, speed: number, colors: number[], o: { life?: number; size?: number; g?: number; up?: number; spread?: number; bright?: number } = {}) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.283, e = Math.random() * 2 - 1, r = Math.sqrt(1 - e * e), s = speed * (0.35 + Math.random() * 0.65), sp = o.spread ?? 0.2;
      this.add(x + (Math.random() - 0.5) * sp, y + (Math.random() - 0.5) * sp, (Math.random() - 0.5) * sp, Math.cos(a) * r * s, Math.sin(a) * r * s + (o.up ?? 0), e * s * 0.7,
        (o.life ?? 0.8) * (0.6 + Math.random() * 0.7), (o.size ?? 0.16) * (0.6 + Math.random() * 0.8), colors[k % colors.length], o.g ?? 0, o.bright);
    }
  }
  onEvent(e: GameEvent) {
    const { x, y } = e, noon = isNoon(), warm = noon ? [0x8df0ff, 0x8f7bff, 0xfff3d8] : [0xffd27a, 0xff9a5c, 0xfff0cf], cold = [0x7a86c8, 0xa9a4d8], dust = [0x9a8fb0, 0x77709a];
    if (e.type === 'mote') this.burst(x, y, 8, 3, warm, { life: 0.45, size: 0.13 });
    if (e.type === 'bloom') { this.burst(x, y + 1.6, 46, 6, warm, { life: 1.3, size: 0.17, up: 2, g: -1 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; this.add(x, y + 0.2, 0, Math.cos(a) * 9, 0.4, Math.sin(a) * 5, 0.8, 0.2, noon ? 0x7fc8ff : 0xffc25a, 0, 1.4, 2.5); } }
    if (e.type === 'wake') this.burst(x, y + 1.6, 26, 4.5, warm, { life: 0.9, size: 0.15, up: 1.5, g: -1 });
    if (e.type === 'relic') this.burst(x, y, 60, 7, [0x59f0d8, 0xc8fff2], { life: 1.2, size: 0.19 });
    if (e.type === 'hook') this.burst(x, y, 60, 7, [0xffc25a, 0xfff0cf, 0xf0903a], { life: 1.2, size: 0.18 }); if (e.type === 'lantern') this.burst(x, y, 50, 5, warm, { life: 1, size: 0.17 }); if (e.type === 'behind' || e.type === 'front') this.burst(x, y + 0.5, 34, 5, [0xffffff, 0xf4ead8, 0xffd9a0], { life: 0.8, size: 0.15, up: 1.5 }); if (e.type === 'secret') this.burst(x, y + 1, 34, 4, warm, { life: 0.9, size: 0.15 });
    if (e.type === 'guard-out') this.burst(x, y + 0.6, 44, 7, [...cold, 0xffc25a, 0xfff0cf], { life: 0.7, size: 0.18, g: -8 }); if (e.type === 'lid') this.burst(x, y, 30, 4, warm, { life: 0.8, size: 0.14, up: 2 }); if (e.type === 'wick') this.burst(x, y, 6, 2, [0xff9a4c, 0xffd27a], { life: 0.35, size: 0.12 });
    if (e.type === 'power') this.burst(x, y + 1.3, 80, 8, warm, { life: 1.4, size: 0.2 });
    if (e.type === 'post') this.burst(x, y + 2, 22, 3, warm, { life: 0.9, up: 1 });
    if (e.type === 'stomp' && noon) this.burst(x, y + 0.5, 12, 1.6, warm, { life: 1.1, size: 0.13, up: 1 }); else if (e.type === 'stomp') this.burst(x, y + 0.4, 24, 6, [...cold, 0xfff0cf], { life: 0.55, size: 0.17, g: -8 });
    // The third in a row, in world 2: as much sparkle as five motes, and a shower of petals. Nothing is counted.
    if (e.type === 'stomp' && noon && e.n === 3) { this.burst(x, y + 0.7, 40, 5, warm, { life: 0.9, size: 0.15, up: 2.5, g: -3, spread: 0.6 }); this.petals.burst(x, y + 0.7); }
    if (e.type === 'stir') for (let i = 0; i < 6; i++) this.add(x + (i - 2.5) * 0.12, y + 0.06, 0.2, (i - 2.5) * 0.7, 0.5 + Math.random() * 0.6, 0.4, 0.45, 0.2, dust[i & 1], 0, 0.28, 3);
    if (e.type === 'burst') this.burst(x, y, 60, 9, [0xe8587a, 0xff9a5c, 0x9a5cc8], { life: 0.9, size: 0.2, spread: 3, g: -9 });
    if (e.type === 'hurt') this.burst(x, y + 0.6, 26, 6, [0xe8587a, 0xffc25a], { life: 0.6, size: 0.17 });
    if (e.type === 'land' || e.type === 'jump') for (let i = 0; i < 7; i++) this.add(x, y + 0.08, 0.2, (Math.random() - 0.5) * 5, Math.random() * 1.1, (Math.random() - 0.3) * 1.5, 0.4, 0.24, dust[i & 1], 0, 0.28, 4);
    if (e.type === 'drum') this.burst(x, y + 0.6, 26, 7, [0xe8587a, 0xffc25a, 0xfff0cf], { life: 0.7, up: 5 });
    if (e.type === 'spring') this.burst(x, y + 1.2, 26, 7, [0xff8a6a, 0xffc25a, 0xfff0cf], { life: 0.7, up: 5 }); else if (e.type === 'topple') this.burst(x, y + 0.5, 24, 6, [0xffc25a, 0xe08a3c, 0xfff0cf], { life: 0.55, size: 0.17, g: -8 });
    if (e.type === 'crumble') this.burst(x, y - 0.2, 10, 1.6, dust, { life: 0.6, g: -9, bright: 0.5, spread: 1.4 });
    if (e.type === 'respawn') this.burst(x, y + 0.6, 34, 3.4, warm, { life: 0.8 });
    if (e.type === 'tide') { for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283; this.add(x, y + 1.9, 0, Math.cos(a) * 5, Math.sin(a) * 3.4, Math.sin(a) * 1.5, 1, 0.17, [0xffb0a8, 0xfff0dc, 0xa8ecd0][i % 3], 0, 1.1, 2.2); } }
    if (e.type === 'gamp-lunge') this.burst(x, y + 0.3, 12, 2.4, [0xd8c8ff, 0xffb0dc], { life: 0.6, size: 0.12, g: 2 }); if (e.type === 'bag-leap' || e.type === 'bag-back') this.burst(x, y + 0.1, 34, 6, [0xfff0e0, 0xbfd8ff, 0xffc0d0], { life: 0.7, size: 0.16, up: 3, g: -13, spread: 1.4 }); if (e.type === 'bag-gulp') this.burst(x, y + 0.6, 26, 4, [0xffc25a, 0xfff0cf], { life: 0.7, size: 0.15 });
    if (e.type === 'alarm-bang') this.burst(x, y, 70, 11, [0xffc25a, 0xff7a3a, 0xfff0cf, 0xe23a24], { life: 0.7, size: 0.2, g: -8 }); if (e.type === 'alarm-knock' || e.type === 'alarm-ring') this.burst(x, y + 0.8, 12, 4, [0xffe0a0, 0xffffff], { life: 0.35, size: 0.12 }); if (e.type === 'alarm-toss') this.burst(x, y + 0.4, 14, 3, [0xffc25a, 0xfff0cf], { life: 0.5, size: 0.13 });
    if (e.type === 'pin-out') this.burst(x, y, 24, 5, [0xe23a24, 0xdfe8f8, 0xffd060], { life: 0.55, size: 0.14, g: -9 });
    if (e.type === 'draw') for (let i = 0; i < 9; i++) this.add(x + (Math.random() - 0.5) * 1.2, y + Math.random() * 0.8, 0.3, (Math.random() - 0.5) * 0.8, 1.2 + Math.random(), 0.2, 0.7, 0.14, 0xfff0dc, 0, 0.8, 1.5);
    // World 2: sunbeams strike sparks, paper moons tear, a dust devil takes sand along, a shadow is dazzled.
    const beam = [0xffd23a, 0xff8a2a, 0xfff2b8]; if (e.type === 'ray-hop') this.burst(x, y + 0.1, 5, 1.8, beam, { life: 0.35, size: 0.11, up: 1 }); if (e.type === 'ray-curl') this.burst(x, y + 0.4, 12, 1.4, [0x8f9cff, 0xffd23a], { life: 0.7, size: 0.12, up: 0.6 });
    if (e.type === 'moon-pop') this.burst(x, y, 22, 4.5, [0x4a63d8, 0xfff2b8, 0xffffff], { life: 0.6, size: 0.15, g: -5 }); if (e.type === 'dazzle') this.burst(x, y + 0.3, 30, 5, [0xffffff, 0xffe08a, 0x6a5ac8], { life: 0.6, size: 0.15 }); if (e.type === 'scowl-lost') this.burst(x, y - 0.4, 10, 1.6, beam, { life: 0.8, size: 0.13, g: -3 });
    if (e.type === 'twist') for (let i = 0; i < 34; i++) { const a = i * 0.7; this.add(x + Math.cos(a) * 0.8, y + i * 0.06, Math.sin(a) * 0.8, -Math.sin(a) * 4, 3 + Math.random() * 6, Math.cos(a) * 3, 0.8, 0.16, [0xf6cf96, 0xe09a62, 0xffffff][i % 3], -5, 0.8, 1.4); }
    // World 4. What grows sheds dust, what is told its size again gives off a puff of green; seeds, wax, water and one very large sneeze.
    if (e.type === 'shrink' || e.type === 'sprout') { const up = e.type === 'sprout'; for (let i = 0; i < 16; i++) this.add(x + (Math.random() - 0.5) * 2.4, y + (up ? -0.4 : 0.2), 0.5, (Math.random() - 0.5) * 2.5, up ? 2 + Math.random() * 2.5 : 0.6, 0.6, 0.7, 0.15, [0xc9f07a, 0xfff0a0, 0x8fe0a0][i % 3], up ? -3 : 0, 0.9, 1.8); }
    if (e.type === 'pan') this.burst(x, y - 0.3, 8, 1.2, dust, { life: 0.6, g: -5, bright: 0.5, spread: 1.2 });
    if (e.type === 'seed-off' || e.type === 'seed-gone') for (let i = 0; i < 14; i++) this.add(x + (Math.random() - 0.5) * 1.8, y + 0.2, 0.2, (Math.random() - 0.5) * 2.2, 0.5 + Math.random() * 1.2, 0.4, 1.3, 0.12, 0xffffff, 0.2, 0.7, 1.2);
    if (e.type === 'dance-cell' || e.type === 'dance-step') this.burst(x, y + 0.3, e.type === 'dance-step' ? 26 : 10, e.type === 'dance-step' ? 4 : 2, [0xffc23a, 0xffe58a, 0xff9a2a], { life: 0.8, size: 0.15, up: 2.4, g: -4 });
    if (e.type === 'dance-wrong') this.burst(x, y + 0.3, 16, 3, [0x7a4a1a, 0xe8587a], { life: 0.5, size: 0.16, g: -6 }); if (e.type === 'dance-round') this.burst(x, y + 1.5, 60, 7, [0xffc23a, 0xffe58a, 0xff9a2a], { life: 1.2, size: 0.18, up: 2, g: -2, spread: 2 });
    if (e.type === 'strike' && !e.n) this.burst(x, y + 0.2, 34, 6, [0x8fdcf0, 0xe0fbff, 0x5fb0e8], { life: 0.7, size: 0.17, up: 3.4, g: -11 }); if (e.type === 'bud-wet') this.burst(x, y + 1.2, 30, 3, [0x8fdcf0, 0xe0fbff], { life: 1, size: 0.15, up: 1, g: -3 });
    if (e.type === 'bud-open') { this.burst(x, y + 1.8, 60, 6, [0xffd27a, 0xff6a8a, 0xfff0cf], { life: 1.3, size: 0.18, up: 2, g: -1 }); this.petals.burst(x, y + 1.8); }
    if (e.type === 'tickle') for (let i = 0; i < 30; i++) this.add(x + (Math.random() - 0.5) * 1.4, y + (Math.random() - 0.5) * 1.4, 0, 3 + Math.random() * 4, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, 1.6, 0.13, 0xffffff, 0, 0.8, 0.6);
    if (e.type === 'sneeze') for (let i = 0; i < 90; i++) this.add(x - Math.random() * 5, y + (Math.random() - 0.5) * 5, (Math.random() - 0.3) * 3, -16 - Math.random() * 14, (Math.random() - 0.5) * 5, 0, 0.9, 0.14, i % 3 ? 0xffffff : 0xcff0ff, 0, 0.7, 0.9);
    if (e.type === 'dance-done' || e.type === 'weather-done' || e.type === 'tobias-wakes') { this.burst(x, y + 3, 120, 10, [...warm, 0x9ff08a], { life: 2, size: 0.2, up: 2, g: -1.5, spread: 4 }); this.petals.burst(x, y + 5); }
    // World 5: threads and wood where something snaps, foam, prickles, steam, and all the dust that has been under a sheet.
    const white = [0xffffff, 0xeaf2ff, 0xffe8cc], tall = isTall(), cloth = [0xd9523c, 0xfff4e2, 0x4f82bd, 0xf3bd48];
    if (e.type === 'soap-pop') this.burst(x, y, 22, 4, tall ? [0x8a5a2a, 0xd8a05a, 0xf4e0b0] : [0xffffff, 0xcfe8ff, 0xffd8f0], { life: 0.5, size: 0.13, g: -4, spread: 0.9 }); if (e.type === 'flop' || e.type === 'giddy') this.burst(x, y + 0.3, 14, 2.4, cloth, { life: 0.5, size: 0.14, g: -6 }); if (e.type === 'bumped') this.burst(x, y + 0.5, 16, 5, [0xffe0a0, 0xffffff], { life: 0.35, size: 0.13 });
    if (e.type === 'burr-out' || e.type === 'reel-out') this.burst(x, y + 0.3, 20, 5, [0xa06a3c, 0xffd890, 0x8a78c8], { life: 0.55, size: 0.15, g: -9 }); if (e.type === 'spit') this.burst(x, y + 0.6, 12, 3, [0xffb060, 0xffffff], { life: 0.4, size: 0.15, up: 1 });
    if (e.type === 'press-down') for (let i = 0; i < 18; i++) this.add(x + (Math.random() - 0.5) * 3, y + 0.1, 0.4, (i % 2 ? 1 : -1) * (2 + Math.random() * 4), 0.5 + Math.random() * 1.4, Math.random(), 0.55, 0.24, dust[i & 1], 0, 0.3, 3.5);
    if (e.type === 'thimble-on') this.burst(x, y + 0.7, 26, 4, [0xffd070, 0xfff0c0], { life: 0.6, size: 0.14 }); if (e.type === 'starch-hit' || e.type === 'flatly-hit') this.burst(x, y, 50, 8, [...white, 0xffc25a], { life: 0.8, size: 0.19, g: -7 });
    if (e.type === 'starch-land' || e.type === 'flatly-land') { const n = e.type === 'flatly-land' ? 36 : 20; for (let i = 0; i < n; i++) this.add(x, y + 0.12, 0.3, (i % 2 ? 1 : -1) * (2 + Math.random() * (n / 4)), Math.random() * 2, (Math.random() - 0.3) * 2, 0.7, 0.26, i % 3 ? dust[i & 1] : 0xffffff, 0, 0.35, 3); } if (e.type === 'flatly-steam') this.burst(x, y + 1.2, 24, 4, white, { life: 0.6, size: 0.22 });
    if (e.type === 'starch-done' || e.type === 'flatly-done') { this.burst(x, y + 1.5, 120, 10, [...warm, ...cloth], { life: 2, size: 0.2, up: 2, g: -1.5, spread: 3 }); this.petals.burst(x, y + 4); }
    // World 6: ice in pieces, snow by the shovel, sparks from an engine.
    const icy = tall ? [0xffc84a, 0xe89a24, 0xfff0b8] : [0xffffff, 0xbfe8ff, 0x7fc4f0]; if (e.type === 'melt') this.burst(x, y, 40, 7, icy, { life: 0.8, size: 0.17, up: 2, g: -9, spread: 1.4 }); if (e.type === 'snow-pop') this.burst(x, y, 24, 4.5, [0xffffff, 0xdfeaff], { life: 0.55, size: 0.17, g: -7, spread: 0.5, bright: 0.9 }); if (e.type === 'heave' || e.type === 'pip-ball') this.burst(x, y + 0.5, 12, 3, icy, { life: 0.4, size: 0.14, g: -4 });
    if (e.type === 'slab-hit' || e.type === 'slab-shake') for (let i = 0; i < (e.type === 'slab-hit' ? 26 : 8); i++) this.add(x + (Math.random() - 0.5) * 2.4, y + Math.random() * (e.type === 'slab-hit' ? 2 : 0.2), 0.8, (Math.random() - 0.5) * 7, Math.random() * 3, Math.random() * 1.5, 0.6, 0.18, icy[i % 3], -7, 0.8, 2); if (e.type === 'pip-hop') this.burst(x, y + 0.4, 14, 4, icy, { life: 0.4, size: 0.14, up: 2, g: -6 });
    if (e.type === 'pip-hit') this.burst(x, y, 50, 8, [...icy, 0xffc25a, 0xd9483c], { life: 0.8, size: 0.19, g: -7 }); if (e.type === 'pip-done') { this.burst(x, y + 1.5, 120, 10, [...warm, ...icy], { life: 2, size: 0.2, up: 2, g: -1.5, spread: 3 }); this.petals.burst(x, y + 4); }
    // World 7: notes and brass, ink, light that is too bright, felt that gives way.
    const gold = [0xffd070, 0xfff0c0, 0xf09a40], ink = [0x5a2ac0, 0xb080ff, 0x2a1a4a];
    if (e.type === 'pipe-in' || e.type === 'pipe-out') this.burst(x, y + 0.6, 22, 4.5, gold, { life: 0.55, size: 0.15, up: 1 }); if (e.type === 'bright-on') { this.burst(x, y, 70, 9, [0xffffff, 0xffe070, 0xffb030], { life: 1, size: 0.2 }); } if (e.type === 'bright-off') this.burst(x, y + 0.6, 16, 2.5, gold, { life: 0.5, size: 0.13 });
    if (e.type === 'stop-pull') this.burst(x, y + 0.4, 34, 6, [0x60ffd8, 0xd8fff4, 0xffe0a0], { life: 0.8, size: 0.16, up: 2 }); if (e.type === 'organ-key') this.burst(x, y + 0.1, 18, 4, gold, { life: 0.5, size: 0.14, up: 4 }); if (e.type === 'found') this.burst(x, y, 24, 4, gold, { life: 0.6, size: 0.15 }); if (e.type === 'vane-home') this.burst(x, y, 18, 3, [0x9ae8cc, 0xeafff0], { life: 0.6, size: 0.15 }); if (e.type === 'vane-turn') this.burst(x, y - 0.4, 8, 2.5, [0xff7050, 0xffd070], { life: 0.35, size: 0.13 });
    if (e.type === 'reed-up') for (let i = 0; i < 8; i++) this.add(x + (Math.random() - 0.5), y, 0.5, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, 0.6, 0.45, 0.14, [0x8ad070, 0xf05a4a][i & 1], -6, 0.8, 2); if (e.type === 'ink' || e.type === 'note-pop' || e.type === 'bombard-note') this.burst(x, y, 10, 3, ink, { life: 0.35, size: 0.14 }); if (e.type === 'ink-pop') this.burst(x, y, 24, 4.5, ink, { life: 0.55, size: 0.17, g: -7 });
    if (e.type === 'bombard-hit') this.burst(x, y, 60, 8, [0xffffff, 0xe0d0f0, 0xffc25a, 0x9a4080], { life: 0.9, size: 0.19, g: -7 }); if (e.type === 'bombard-land') for (let i = 0; i < 26; i++) this.add(x, y + 0.12, 0.3, (i % 2 ? 1 : -1) * (2 + Math.random() * 6), Math.random() * 2, (Math.random() - 0.3) * 2, 0.7, 0.26, i % 3 ? dust[i & 1] : 0xffd890, 0, 0.35, 3); if (e.type === 'bombard-burst' || e.type === 'bombard-under') this.burst(x, y + 0.4, 34, 7, gold, { life: 0.6, size: 0.17, up: 4, g: -9 }); if (e.type === 'bombard-rattle') this.burst(x, y + 0.2, 10, 2, gold, { life: 0.4, size: 0.12, up: 2 });
    if (e.type === 'bombard-done') { this.burst(x, y + 1.5, 130, 10, [...warm, ...gold, 0xe05a8a], { life: 2, size: 0.2, up: 2, g: -1.5, spread: 3 }); this.petals.burst(x, y + 4); }
    // World 8: soot, embers, wax, and the violet edge of the dark.
    if (e.type === 'roly-down' || e.type === 'roly-up') this.burst(x, y + 0.2, e.type === 'roly-down' ? 16 : 7, 3, [0xd8b080, 0xfff0d0, 0x9a6a40], { life: 0.45, size: 0.14, g: -6 });
    const ember = [0xff7a2a, 0xffd070, 0xe03a1a], rocket = tall ? [0xffd22a, 0xfff0b0, 0xd89018] : ember, wet = tall ? [0x8fdcf0, 0xe0fbff, 0x5fb0e8] : ember, dark = [0x8a5cff, 0x4a2a9a, 0xc8a8ff], soot = [0x6a6680, 0x4a4660];
    if (e.type === 'glare-aim') for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; this.add(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 0.4, -Math.cos(a) * 2.9, -Math.sin(a) * 2.9, 0, 0.6, 0.12, dark[i % 3], 0, 1.3, 0.4); } if (e.type === 'glare') this.burst(x, y, 26, 5, dark, { life: 0.5, size: 0.17 });
    if (e.type === 'hotfoot-step') this.burst(x, y + 0.08, 4, 1, ember, { life: 0.35, size: 0.1, up: 0.8 });
    if (e.type === 'rocket-off') { this.burst(x, y, 20, 4.5, rocket, { life: 0.4, size: 0.17 }); for (let i = 0; i < 10; i++) this.add(x, y, 0.3, (Math.random() - 0.5) * 3, Math.random() * 1.6, Math.random(), 0.9, 0.34, soot[i & 1], 0.6, 0.3, 2.5); } if (e.type === 'rocket-pop') { this.burst(x, y, 36, 7, [...rocket, 0xffeccb], { life: 0.55, size: 0.18, g: -7 }); for (let i = 0; i < 10; i++) this.add(x, y, 0.3, (Math.random() - 0.5) * 4, Math.random() * 2.4, Math.random(), 0.9, 0.36, soot[i & 1], 0.8, 0.3, 2.5); }
    if (e.type === 'leap' || e.type === 'leap-back') { const n = e.type === 'leap' ? 18 : 10; for (let i = 0; i < n; i++) this.add(x + (Math.random() - 0.5) * 0.7, y + 0.1, 0.3, (Math.random() - 0.5) * 3.2, 1.5 + Math.random() * (n / 4), Math.random(), 0.6, i % 3 ? 0.13 : 0.24, i % 3 ? wet[i % 3] : tall ? 0xbff0ff : soot[0], -8, i % 3 ? 1.4 : 0.35, 1.2); }
    if (e.type === 'scowl-wake') { this.burst(x, y, 60, 7, dark, { life: 1.1, size: 0.2, spread: 1.4 }); this.burst(x, y, 24, 4, ember, { life: 0.9, size: 0.16, spread: 1.2 }); } if (e.type === 'scowl-dive') this.burst(x, y, 34, 5, [...dark, 0xff7a2a], { life: 0.7, size: 0.19, up: 2, spread: 1.2 }); if (e.type === 'scowl-end') this.burst(x, y, 70, 8, [...dark, ...warm], { life: 1.4, size: 0.18, g: -2, spread: 1.4 });
    if (e.type === 'soot-in' || e.type === 'soot-out') { const out = e.type === 'soot-out'; for (let i = 0; i < (out ? 20 : 9); i++) this.add(x + (Math.random() - 0.5) * 0.9, y + 0.1, 0.35, (Math.random() - 0.5) * (out ? 4.5 : 2.2), (out ? 2 : 0.6) + Math.random() * (out ? 3 : 0.8), Math.random() * 1.2, out ? 0.7 : 0.5, 0.26, soot[i & 1], out ? -7 : -1, 0.34, 2); }
    // Father Douse, and the floor he breaks under himself.
    if (e.type === 'douse-wake') { this.burst(x, y + 1.5, 70, 7, dark, { life: 1.2, size: 0.2, spread: 2 }); this.burst(x, y + 1.2, 30, 3, soot, { life: 1.4, size: 0.4, up: 1, bright: 0.35, spread: 2 }); } if (e.type === 'douse-jump') for (let i = 0; i < 16; i++) this.add(x + (Math.random() - 0.5) * 1.8, y + 0.1, 0.4, (Math.random() - 0.5) * 6, Math.random() * 2, Math.random(), 0.6, 0.28, dust[i & 1], 0, 0.34, 3);
    if (e.type === 'douse-land') for (let i = 0; i < 44; i++) this.add(x, y + 0.12, 0.4, (i % 2 ? 1 : -1) * (2 + Math.random() * 9), Math.random() * 2.6, (Math.random() - 0.3) * 2, 0.8, 0.3, i % 4 ? dust[i & 1] : 0xff9a4a, 0, 0.38, 3); if (e.type === 'douse-aim') for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; this.add(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, 0.5, -Math.cos(a) * 2.8, -Math.sin(a) * 2.8, 0, 0.5, 0.13, dark[i % 3], 0, 1.3, 0.4); }
    if (e.type === 'douse-puff') this.burst(x, y, 18, 3.5, [...dark, ...soot], { life: 0.5, size: 0.2, bright: 0.9 }); if (e.type === 'puff-pop') this.burst(x, y, 26, 4.5, [...dark, 0xffeccb], { life: 0.5, size: 0.17, g: -3 });
    if (e.type === 'douse-crack') this.burst(x, y, 18, 3.5, [...dust, 0xffd070], { life: 0.5, size: 0.15, up: 1.5, g: -10, spread: 1.4 }); if (e.type === 'douse-break') { this.burst(x, y - 0.3, 34, 5, dust, { life: 0.9, size: 0.24, g: -12, bright: 0.55, spread: 1.8 }); this.burst(x, y, 16, 5, ember, { life: 0.7, size: 0.15, up: 2, g: -9, spread: 1.4 }); }
    if (e.type === 'douse-fall') for (let i = 0; i < 40; i++) this.add(x + (Math.random() - 0.5) * 2.6, y + Math.random() * 2, 0.3, (Math.random() - 0.5) * 2.5, 2 + Math.random() * 5, (Math.random() - 0.4) * 2, 1.1, 0.24, i % 3 ? soot[i & 1] : 0xffb050, -3, i % 3 ? 0.4 : 1.4, 1.2); if (e.type === 'douse-done') { this.burst(x, y + 1.5, 150, 11, [...warm, 0xffeccb, 0xffb050], { life: 2.4, size: 0.21, up: 2.5, g: -1, spread: 3 }); this.petals.burst(x, y + 4); }
    // Guests of Worlds 5 to 8 (sim-visitors.ts, sim-nut.ts).
    const lint = isDusk() ? [0x5a5a80, 0x34344e, 0xff8a3a] : [0xfff6ea, 0xc8b8d8, 0xe88ab0], sea = [0xffe890, 0xff8ac0, 0xfff6e0];
    if (e.type === 'fluff') this.burst(x, y, 7, 1.2, lint, { life: 0.7, size: 0.13, g: -1, bright: 0.8 }); if (e.type === 'cling') this.burst(x, y, 12, 2, lint, { life: 0.45, size: 0.16, g: -2, bright: 0.8 }); if (e.type === 'shed') this.burst(x, y, 9 + 5 * (e.n ?? 1), 3.2, lint, { life: 0.8, size: 0.16, g: -3, bright: 0.8 });
    if (e.type === 'toot' || e.type === 'toot-gone') this.burst(x, y + 0.5, 12, 2.4, gold, { life: 0.5, size: 0.13, up: 1 }); if (e.type === 'lotus') this.burst(x, y, 14, 2.6, sea, { life: 0.5, size: 0.13 });
    if (e.type === 'nut') for (let i = 0; i < 10; i++) this.add(x + (Math.random() - 0.5) * 1.6, y - 0.35, 0.9, (Math.random() - 0.5) * 3, Math.random() * 1.5, 0.8, 0.4, 0.12, [0xffe0a0, 0xffffff, 0xd8b080][i % 3], -9, 1.2, 1.5);
    // His shades, what he throws, and the wicks.
    const lamp = [0xffd070, 0xfff0c0, 0xff8a4a], worn = [[0xff7a3a, 0xffd070], [0xd8b8ff, 0xffffff], [0x60f0d0, 0xff9a5a], [0xc8e090, 0xb0a890], [0xb8c8ff, 0xf0b060]][e.n ?? 0] ?? lamp;
    if (e.type === 'shade-on') this.burst(x, y, 46, 6, [...worn, 0xfff6e0], { life: 0.8, size: 0.18, up: 1 }); if (e.type === 'shade-off') this.burst(x, y + 1, 34, 6, worn, { life: 0.8, size: 0.2, up: 3, g: -9 });
    if (e.type === 'spark') this.burst(x, y, 6, 2, [0xff8a3a, 0xffd070], { life: 0.25, size: 0.13 }); if (e.type === 'spark-pop') this.burst(x, y, e.n ? 12 : 18, 4, e.n ? [0xd0d8ff, 0xffd070] : [0xff8a3a, 0xffd070, 0xfff0c0], { life: 0.4, size: 0.15, g: -5 });
    if (e.type === 'flap') this.burst(x, y + 0.5, 5, 1.6, [0xe8d8ff, 0xffffff], { life: 0.5, size: 0.12, g: -3 }); if (e.type === 'fly') this.burst(x, y + 0.3, 30, 5, [0xe8d8ff, 0xffffff, 0xffd070], { life: 0.7, size: 0.16 });
    if (e.type === 'stone-on' || e.type === 'stone-off') this.burst(x, y + 0.5, 26, 4, dust, { life: 0.5, size: 0.22, g: -7, bright: 0.6, spread: 1.1 }); if (e.type === 'rang') this.burst(x, y + 0.9, 14, 5, [0xffffff, 0xffd070], { life: 0.3, size: 0.13 });
    if (e.type === 'wick-up' || e.type === 'prize') this.burst(x, y, 54, 6, lamp, { life: 1.1, size: 0.18, up: 3, g: -4 }); if (e.type === 'dark') this.burst(x, y + 0.6, 40, 3, [0x8a90b8, 0x5a6088], { life: 1.6, size: 0.24, up: 1.5, bright: 0.6 });
    // What is hidden in a level (sim-trove.ts).
    if (e.type === 'box' || e.type === 'box-found') this.burst(x, y + 0.5, 14, 4, lamp, { life: 0.4, size: 0.13, up: 1.5, g: -8 }); if (e.type === 'box-dull') this.burst(x, y, 6, 1.6, dust, { life: 0.4, size: 0.18, bright: 0.6 }); if (e.type === 'box-burst') this.burst(x, y, 30, 6, [0xf3dcae, 0x3f6f9c, 0xd9573f, 0xffe0a0], { life: 0.8, size: 0.19, up: 2, g: -16, bright: 0.9 });
    if (e.type === 'glint') { this.burst(x, y, 12, 2.6, lamp, { life: 0.5, size: 0.12, up: 2.4 }); for (let i = 0; i < 5; i++) this.add(x, y + i * 0.1, 0.3, 0, 5 - i * 0.5, 0, 0.5, 0.26, 0xffd070, -12, 1.6, 0.3); } if (e.type === 'prize-out') this.burst(x, y + 0.4, 22, 3.4, [0xfff0c0, 0xffc060], { life: 0.6, size: 0.15, up: 2 });
    if (e.type === 'blaze-on') this.burst(x, y + 0.6, 70, 8, [0xffffff, 0xffe080, 0xff9a3c], { life: 0.9, size: 0.2, up: 1 }); if (e.type === 'turnkey') this.burst(x, y + 0.3, 30, 5, [0x7fd8ff, 0xffffff, 0xe0a850], { life: 0.6, size: 0.15, up: 1 }); if (e.type === 'turnkey-end') this.burst(x, y + 0.6, 12, 2.6, [0x7fd8ff, 0xffffff], { life: 0.5, size: 0.13 });
    if (e.type === 'cord') this.burst(x, y + 0.4, 34, 5, [0xfff4e8, 0xc8a8e0, 0xffd080], { life: 0.9, size: 0.2, up: 3 }); if (e.type === 'room-in' || e.type === 'room-out') this.burst(x, y + 0.6, 40, 5, [0xfff4e8, 0xffd080, 0xd090ff], { life: 0.8, size: 0.18 });
    if (e.type === 'tuck-wings') this.burst(x, y + 0.5, 22, 4, [0xfff6e4, 0xa8b8e8], { life: 0.9, size: 0.2, up: 1.5, g: -3 }); if (e.type === 'tuck-roll' || e.type === 'tuck-wake') this.burst(x, y + 0.3, 14, 3.4, dust, { life: 0.45, size: 0.2, bright: 0.7 }); if (e.type === 'throw') this.burst(x, y + 0.4, 12, 3, lamp, { life: 0.35, size: 0.14 });
    if (e.type === 'skid') for (let i = 0; i < 16; i++) this.add(x + (Math.random() - 0.5) * 0.5, y + 0.08, 0.3, Math.random() * 3 * Math.sign(Math.random() - 0.5), 0.8 + Math.random() * 2, Math.random(), 0.5, 0.26, dust[i & 1], -2, 0.45, 2.5); if (e.type === 'full-run') this.burst(x, y + 0.4, 16, 3, [0xfff0c0, 0xffb050], { life: 0.4, size: 0.14 });
    if (e.type === 'tumble-lit') this.burst(x, y, 34, 6, lamp, { life: 0.6, size: 0.17, up: 1.5, g: -4 }); if (e.type === 'tumble-bump') this.burst(x, y, 12, 4, lamp, { life: 0.35, size: 0.13, g: -6 }); if (e.type === 'tumble-out') this.burst(x, y, 10, 1.6, dust, { life: 0.8, size: 0.24, up: 1, bright: 0.5 }); if (e.type === 'tumble-hop' || e.type === 'tumble-back') this.burst(x, y, 14, 3, lamp, { life: 0.45, size: 0.13, up: 1 });
    if (e.type === 'tumble-bowl') this.burst(x, y + 0.5, 20, 5, [0xffe0a0, 0xffffff], { life: 0.4, size: 0.14 }); if (e.type === 'slide') for (let i = 0; i < 12; i++) this.add(x, y + 0.1, 0.3, (Math.random() - 0.5) * 4, 0.6 + Math.random() * 1.8, Math.random(), 0.5, 0.22, dust[i & 1], -2, 0.4, 2.5);
    if (e.type === 'win') this.burst(x, y + 2.6, 220, 14, noon ? warm : [...warm, 0xe8587a, 0x59f0d8], { life: 2.6, size: 0.24, up: 3, g: -2.5 });
  }
  update(s: State, f: Frame) {
    this.trail += f.dt;
    if (this.trail > 0.03 && s.hasDash) { this.trail = 0; const d = s.dashT > 0; if (d || Math.random() < 0.35) for (let i = 0; i < (d ? 5 : 1); i++) this.add(f.hx + (Math.random() - 0.5) * 0.4, f.hy + 0.3 + Math.random() * 0.7, -0.1, d ? -s.dashDir * 2 : 0, 0.7, 0, d ? 0.5 : 0.7, d ? 0.26 : 0.09, i & 1 ? 0xffc25a : 0xff7f5c); }
    // Behind a tumblelamp that is alight: sparks that stay where they fall. And dust behind whoever slides.
    for (const q of s.tumbles ?? []) if (q.lit > 0 && !q.lost && Math.random() < f.dt * 60) this.add(q.x - Math.sign(q.vx) * 0.3 + (Math.random() - 0.5) * 0.3, q.y + 0.2 + Math.random() * 0.5, 0.1, -q.vx * 0.1, 0.5 + Math.random(), (Math.random() - 0.5) * 0.6, 0.55, 0.15 + Math.random() * 0.12, Math.random() < 0.5 ? 0xffc25a : 0xff7a3c, -1);
    if (s.slide && s.grounded && Math.abs(s.vx) > 3 && Math.random() < f.dt * 50) this.add(f.hx - s.face * 0.4, f.hy + 0.1, 0.2, -s.vx * 0.15, 0.6 + Math.random() * 1.2, (Math.random() - 0.4) * 1.2, 0.5, 0.24, Math.random() < 0.5 ? 0xd8e08a : 0x9a8fb0, -2, 0.45, 2.5);
    this.petals.update(f.dt, f.time); if (!this.lit) return; // nothing to move, to send to the graphics card or to draw
    this.lit = false;
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) { this.a[i * 2] = this.a[i * 2 + 1] = 0; continue; }
      this.lit = true; this.life[i] -= f.dt; const k = Math.max(0, this.life[i] / this.max[i]), dr = Math.exp(-this.drag[i] * f.dt), j = i * 3;
      this.v[j] *= dr; this.v[j + 1] = this.v[j + 1] * dr + this.g[i] * f.dt; this.v[j + 2] *= dr;
      this.p[j] += this.v[j] * f.dt; this.p[j + 1] += this.v[j + 1] * f.dt; this.p[j + 2] += this.v[j + 2] * f.dt;
      this.a[i * 2] = Math.min(1, k * 2); this.a[i * 2 + 1] = this.size[i] * (0.4 + 0.6 * k) * 1.6;
    }
    // An empty range and not `visible`, so that the shader is still built before play.
    this.points.geometry.setDrawRange(0, this.lit ? Infinity : 0);
    for (const n of ['position', 'color', 'aa']) this.points.geometry.attributes[n].needsUpdate = true;
  }
  clear() { this.life.fill(0); this.lit = true; this.petals.clear(); }
}
const PETALS = 34, TINTS = [0x3a52d0, 0x8a4fd6, 0xd8489c, 0x27a5c4];
/** Petals that tumble down. Painted, not glowing, because light alone cannot be seen on blank paper; drawn only while some are falling. */
class Petals {
  points: THREE.Points; size = { value: 700 }; private lit = { value: 1 };
  private p = new Float32Array(PETALS * 3); private a = new Float32Array(PETALS * 3); private v = new Float32Array(PETALS * 3); private left = 0;
  constructor() {
    const g = new THREE.BufferGeometry(), c = new Float32Array(PETALS * 3), col = new THREE.Color(); for (let i = 0; i < PETALS; i++) col.set(TINTS[i % 4]).toArray(c, i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aa', new THREE.BufferAttribute(this.a, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: this.size, uLit: this.lit },
      vertexShader: `attribute vec3 aa; attribute vec3 color; varying vec3 vC, vA; uniform float uH;
        void main(){ vC=color; vA=aa; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=.42*uH/max(1.,-m.z); }`,
      // x: how solid, y: which way it points, z: how far it is turned edge-on.
      fragmentShader: `varying vec3 vC, vA; uniform float uLit; void main(){ vec2 q=(gl_PointCoord-.5)*2.; float s=sin(vA.y), c=cos(vA.y); q=vec2(c*q.x-s*q.y, s*q.x+c*q.y); float t=q.y*.5+.5, w=.62*sqrt(max(0.,t*(1.-t)))*(.55+.9*t)*(.25+.75*abs(vA.z));
        float d=w-abs(q.x), e=fwidth(q.x)*1.2; float k=smoothstep(0.,e,d)*vA.x; if(k<.01) discard; gl_FragColor=vec4(vC*uLit*(.8+.7*t+.35*step(abs(q.x),e*.7)*vA.z), k); }` }));
    this.points.frustumCulled = false; this.points.renderOrder = 6; this.points.visible = false;
  }
  burst(x: number, y: number) {
    this.left = 2.6; this.points.visible = true; this.lit.value = 1 + 1.3 * nightAt(x, y);
    for (let i = 0; i < PETALS; i++) { const a = (i / PETALS) * 6.283 + Math.random() * 0.3, r = 2.2 + Math.random() * 4; this.p.set([x, y, 0.2], i * 3); this.v.set([Math.cos(a) * r, Math.abs(Math.sin(a)) * r + 2.4, Math.sin(a * 3) * 1.6], i * 3); }
  }
  update(dt: number, time: number) {
    if (this.left <= 0) return; this.left -= dt; if (this.left <= 0) { this.points.visible = false; return; }
    const drag = Math.exp(-2.6 * dt);
    for (let i = 0; i < PETALS; i++) {
      const j = i * 3, sway = Math.sin(time * 3.1 + i * 1.9), stay = this.left - (i % 5) * 0.22;
      this.v[j] *= drag; this.v[j + 1] = Math.max(-1.5, this.v[j + 1] * drag - 5.5 * dt); this.v[j + 2] *= drag;
      this.p[j] += (this.v[j] + sway * 0.8) * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt;
      this.a[j] = Math.min(1, Math.max(0, stay * 2.5)); this.a[j + 1] = i * 2.4 + sway * 0.9 + time * (i & 1 ? 1.3 : -1.1); this.a[j + 2] = Math.cos(time * 4.2 + i * 1.3);
    }
    this.points.geometry.attributes.position.needsUpdate = this.points.geometry.attributes.aa.needsUpdate = true;
  }
  clear() { this.left = 0; this.points.visible = false; }
}
