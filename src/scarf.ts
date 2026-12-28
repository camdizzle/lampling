/** The creature from the Shadow House on his scarf: two cut-out figures on a dark patch sewn into the long end, which swells a little there so that they can be told apart from where the player sits. Drawn only when he wears one. */
import * as THREE from 'three';
import { std } from './art';
import { gifts } from './gifts';
import { creature } from './house-creatures';

/** Each has a cloth of its own, so that the colour tells which it is even when the scarf flies. */
const CLOTH: Record<string, string> = { hare: '#46307e', snail: '#176a64', whale: '#1f4c9c' }, CREAM = '#fff0cc', FIGURES = 2;
const kept = new Map<string, THREE.Texture>();
/** The patch, laid out along the scarf with the knot at the left. The figures look towards him. */
function patch(id: string) {
  let t = kept.get(id); if (t) return t; const c = document.createElement('canvas'), g = c.getContext('2d')!, W = (c.width = 320), H = (c.height = 136), own = creature(id)!, all = own.parts.flatMap(p => p.rings.map(r => r.map(([x, y]) => [x + p.at[0], y + p.at[1]]))).filter(r => id !== 'whale' || r.length > 20), xs = all.flat().map(p => p[0]), ys = all.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  g.fillStyle = CLOTH[id] ?? CLOTH.hare; g.fillRect(0, 0, W, H); g.fillStyle = CREAM; g.fillRect(0, 0, W, 7); g.fillRect(0, H - 7, W, 7); g.fillRect(0, 0, 8, H); g.fillRect(W - 8, 0, 8, H);
  const each = (W - 16) / FIGURES, k = Math.min((each - 14) / (x1 - x0), (H - 26) / (y1 - y0)); g.lineJoin = 'round';
  for (let n = 0; n < FIGURES; n++) { const X = (x: number) => 8 + (n + 0.5) * each - (x - (x0 + x1) / 2) * k, Y = (y: number) => H / 2 - (y - (y0 + y1) / 2) * k, path = (r: number[][]) => { g.beginPath(); for (const [x, y] of r) g.lineTo(X(x), Y(y)); g.closePath(); };
    g.fillStyle = g.strokeStyle = CREAM; g.lineWidth = 4; for (const r of all) { path(r); g.fill(); g.stroke(); }
    // Only the cuts that are large enough to be seen: the snail's spiral, the insides of the ears.
    g.fillStyle = CLOTH[id] ?? CLOTH.hare; for (const p of own.parts) for (const [i, h] of p.holes.entries()) { if (id === 'snail' && (i === 0 || i === 3)) continue; const q = h.map(([x, y]) => [x + p.at[0], y + p.at[1]]), w = Math.max(...q.map(v => v[0])) - Math.min(...q.map(v => v[0])), v = Math.max(...q.map(a => a[1])) - Math.min(...q.map(a => a[1])); if (Math.max(w, v) > 0.85 && (id !== 'whale' || w > 1.5)) { path(q); g.fill(); g.lineWidth = id === 'snail' ? 5 : 2.5; g.strokeStyle = g.fillStyle; g.stroke(); g.strokeStyle = CREAM; } }
    const [ex, ey] = own.eye; g.beginPath(); g.arc(X(ex), Y(ey), id === 'snail' ? 3 : 5, 0, 7); g.fill(); }
  t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; kept.set(id, t); return t;
}
/** `cloth`: the scarf's own geometry, whose first `rows` rows of three points are the long end. Call `dress` after the scarf has moved: the patch lies on it. */
export function scarfPattern(cloth: THREE.BufferGeometry, rows: number) {
  /** Clear of the knot and of the stripes. */
  const from = Math.round(rows * 0.2), to = Math.round(rows * 0.74), n = to - from + 1, all = cloth.attributes.position.array as Float32Array, normal = cloth.attributes.normal.array as Float32Array, pos = new Float32Array(n * 9), nor = new Float32Array(n * 9);
  let m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null, worn = '', up = 1;
  const make = () => {
    const g = new THREE.BufferGeometry(), idx: number[] = [], uv = new Float32Array(n * 6);
    for (let r = 0; r < n; r++) for (let s = 0; s < 3; s++) { uv[(r * 3 + s) * 2] = r / (n - 1); uv[(r * 3 + s) * 2 + 1] = s / 2; }
    for (let r = 0; r < n - 1; r++) for (let s = 0; s < 2; s++) { const a = r * 3 + s; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const o = new THREE.Mesh(g, std(0xffffff, { roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12, emissive: 0xffffff, emissiveIntensity: 0.22 })); o.frustumCulled = false; return o;
  };
  /** Lays the patch on the scarf, half as wide again in its middle. */
  const lay = () => {
    let tilt = 0;
    for (let r = 0; r < n; r++) { const wide = 1.04 + 0.62 * Math.sqrt(Math.sin((Math.PI * (r + 0.4)) / (n - 0.2))), a = (from + r) * 9, b = r * 9; for (let s = 0; s < 3; s++) for (let k = 0; k < 3; k++) { const mid = all[a + 3 + k]; pos[b + s * 3 + k] = mid + (all[a + s * 3 + k] - mid) * wide; nor[b + s * 3 + k] = normal[a + s * 3 + k]; } tilt += all[a + 7] - all[a + 1]; }
    // The figures stand on their feet whichever way he runs.
    if (Math.abs(tilt) > 0.5) up = Math.sign(tilt); m!.material.map!.repeat.y = up; m!.geometry.attributes.position.needsUpdate = m!.geometry.attributes.normal.needsUpdate = true;
  };
  const group = new THREE.Group();
  return { group, /** Looks what he wears now. */ dress() {
    if (worn !== gifts.scarf) { worn = creature(gifts.scarf) ? gifts.scarf : ''; if (worn && !m) group.add((m = make())); if (m) { m.visible = !!worn; if (worn) { m.material.map = m.material.emissiveMap = patch(worn); m.material.needsUpdate = true; } } }
    if (worn) lay();
  } };
}
