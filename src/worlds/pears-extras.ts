/** The Ringing Orchard: what moves in it. The glass (pears-glass.ts), what drifts about (pears-drift.ts), and the light behind the umbrellas. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import type { State } from '../sim';
import { Drift } from './pears-drift';
import { Glass } from './pears-glass';

/** Behind every umbrella hangs a pale cloud of light, so that its dark ribs show against the wine of the sea. */
class Halos {
  group = new THREE.Group(); private all: THREE.Sprite[] = [];
  constructor() {
    const n = 32, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const q = Math.max(0, 1 - Math.hypot((i % n) - 15.5, Math.floor(i / n) - 15.5) / 15.5), v = q * q * (3 - 2 * q) * 255; d.set([v, v, v, 255], i * 4); }
    const map = new THREE.DataTexture(d, n, n); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
    const m = new THREE.SpriteMaterial({ map, color: new THREE.Color(0xff9a78).multiplyScalar(0.62), blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const p of level.spawns) { const o = new THREE.Sprite(m); o.visible = p.kind === 'brolly'; o.scale.setScalar(4.4); this.all.push(o); this.group.add(o); }
  }
  update(s: State) { this.all.forEach((o, i) => { if (level.spawns[i].kind !== 'brolly') return; const e = s.enemies[i]; o.visible = e.alive; o.position.set(e.x, e.y + 0.7, -0.9); }); }
}

export function createExtras(): Extras {
  const group = new THREE.Group(), glass = new Glass(), drift = new Drift(), halos = new Halos(); group.name = 'pears-extras'; group.add(glass.group, drift.group, halos.group); let last = { x: 0, y: 0 };
  return { group, update(s, f) { glass.update(s, f); drift.update(s, f, f.hx); halos.update(s); },
    onEvent(e) { glass.onEvent(e); if (e.type === 'glass-in' || e.type === 'glass-bump') last = { x: e.x, y: e.y }; if (e.type === 'blossom') drift.open(e.i!, last.x, last.y); }, reset() { glass.reset(); drift.reset(); } };
}
