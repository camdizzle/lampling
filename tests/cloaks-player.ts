/** Somebody in the Cloakroom at the Bottom. He sees where the cuffs are, which one trembles and which door is open `late` seconds late, and knows of the house only what lies free before him. */
import { levels, nightPlaces, useLevel } from '../src/level';
import * as L from '../src/levels/cloaks';
import { clone, create, isGone, step, type State } from '../src/sim';
import { isChild } from '../src/sim-cuff';
import { BUTTONBY, inHis } from '../src/sim-buttonby';

nightPlaces(true);
export const I = levels.findIndex(l => l.id === 'cloaks'), D = levels[I];
/** `timid` stays away from every cuff that is not trembling and goes round its reach; `bold` goes straight, and takes a hand when he sees one tremble; `blind` understands nothing: he goes his way as if there were no sleeves, and against a shut door he swims about. */
export interface Guest { late: number; dashes?: boolean; seed?: number; habit: 'timid' | 'bold' | 'blind'; greedy?: boolean; /** half as wide as his window: a telephone held upright 5.56, one lying down 13.2, a laptop 10.9 */ sees?: number }
export interface Visit { x?: number; y?: number; post?: number; by?: number; gentle?: boolean; secs?: number; safe?: number; until?: (s: State) => boolean; /** by which way through the tall hall */ dry?: boolean }
const Q = 0.4, X0 = -7, Y0 = -10, W = Math.round(234 / Q), H = Math.round(24 / Q), cell = (x: number, y: number) => Math.round((x - X0) / Q) + W * Math.round((y - Y0) / Q), cx = (i: number) => X0 + (i % W) * Q, cy = (i: number) => Y0 + Math.floor(i / W) * Q;
/** Where he fits, with his feet at the cell. Platforms can be passed upwards only, so they are walls from above and open from below. */
function room(shut: (i: number) => boolean) { const g = new Uint8Array(W * H); D.solids.forEach((o, i) => { if (o.kind === 'leaf' || (o.kind !== 'ground' && !shut(i))) return; for (let y = Math.max(Y0, o.y - 0.98); y <= Math.min(Y0 + (H - 1) * Q, o.y + o.h); y += Q / 2) for (let x = Math.max(X0, o.x - 0.32); x <= Math.min(X0 + (W - 1) * Q, o.x + o.w + 0.32); x += Q / 2) { const c = cell(x, y); if (cx(c) > o.x - 0.31 && cx(c) < o.x + o.w + 0.31 && cy(c) > o.y - 0.98 && cy(c) < o.y + o.h - 0.02) g[c] = 1; } }); return g; }
const leaves = D.solids.filter(o => o.kind === 'leaf');
/** Whether a platform stops him on the way from one cell down to the next. */
const lid = (x: number, y0: number, y1: number) => leaves.some(o => x > o.x - 0.42 && x < o.x + o.w + 0.42 && y0 >= o.y + o.h - 0.02 && y1 < o.y + o.h - 0.02);
/** How far every cell is from the aim, through the water. `dear`: what a cell costs beyond its length. */
export function field(tx: number, ty: number, shut: (i: number) => boolean, dear?: (x: number, y: number) => number) {
  const g = room(shut), d = new Float32Array(W * H).fill(1e9), bins: number[][] = [[]], start = cell(tx, ty); d[start] = 0; bins[0].push(start);
  for (let b = 0; b < bins.length; b++) for (const c of bins[b] ?? []) { if (Math.floor(d[c]) !== b) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const n = c + dx + dy * W, y = cy(c); if (n < 0 || n >= W * H || g[n] || cx(n) < X0) continue; if (dx && dy && (g[c + dx] || g[c + dy * W])) continue; if (dy > 0 && lid(cx(n), y + Q, y)) continue; const w = d[c] + Math.hypot(dx, dy) + (dear?.(cx(n), cy(n)) ?? 0); if (w < d[n] - 1e-3) { d[n] = w; (bins[Math.floor(w)] ??= []).push(n); } } }
  return d;
}
type Aim = [x: number, y: number];
/** From landing to landing, for whoever goes dry-shod through the tall hall. */
const DRY: Aim[] = [[66.6, -9.5], [68.8, -7], [70.9, -4.6], [74, -4.6], [81, -9.5], [90, -9.5], [93.3, -7.1], [96.6, -4.7], [93.3, -2.3], [96.4, 0.1], [100, 2.3]];
const ALONG: Aim[] = [[29, -9.5], [39, -9.5], [43.4, -9.5], [55.5, -9.5], [59, -9.5], [71, -4.6], [74.6, -4.6], [100, 2.3], [104.6, 2.3], [113, -3], [144, -9], [148.4, -9.5], [171, -5], [173.6, -5], [183, -5], [190, -5], [210, -9.5], [217, -9.5]];
export function visit(who: Guest, o: Visit = {}) {
  useLevel(I); const s = create(o.gentle), t = s.noon!.tide!; const by = o.by ?? (o.post !== undefined ? D.posts[o.post].keeps ?? -1 : -1); if (by >= 0) { t.by = t.kept = by; t.h = t.to = D.blooms[by].boat ?? D.blooms[by].y - 0.3; s.glow[by] = 1; }
  if (o.post !== undefined) { s.post = o.post; Object.assign(s, { x: D.posts[o.post].x, y: D.posts[o.post].y }); } if (o.x !== undefined) { s.x = o.x; s.y = o.y!; s.post = D.posts.filter(p => p.x <= o.x!).length - 1; s.grounded = false; } s.safe = o.safe ?? 0;
  let seed = who.seed ?? 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hist: State[] = [], log: string[] = [], until = o.until ?? (q => q.won), secs = o.secs ?? 260;
  let f: Float32Array | null = null, name = '', hurts = 0, dash = 0, roam: Aim | null = null, roamT = 0, longest = 0, still = 0, tap = 0, warm = 0, step0 = -1, px = 0, py = 0, lost = 0, called = false; const tried = new Map<string, number>();
  for (let n = 0; n < secs * 120 && !until(s); n++) {
    if (n % 3 === 0 || !hist.length) { hist.push(clone(s)); if (hist.length > who.late * 40 + 1) hist.shift(); } const q = hist[0], h = q.noon!.tide!.h, low = h < -4, mid = s.y + 0.5;
    // Which hand is held out to him? He goes to it, whatever he was about.
    const hands = [...q.noon!.cuff!.filter(c => !c.warm && q.enemies[c.i].alive).map(c => ({ x: c.x, y: c.y, rx: D.spawns[c.i].x, ry: D.spawns[c.i].y, reach: D.spawns[c.i].range, still: c.still > 0, on: c.on || c.still > 0, child: isChild(D.spawns[c.i]) })), ...(inHis(q) ? q.noon!.hands!.h.filter(c => !c.shaken).map(c => ({ x: c.x, y: c.y, rx: c.bx, ry: c.by, reach: BUTTONBY.reach, still: c.still > 0, on: c.awake && !c.rest, child: false })) : [])].filter(c => Math.abs(c.x - s.x) < Math.min(9, who.sees ?? 9) && Math.abs(c.y - mid) < 9);
    const wallBetween = (x: number) => D.solids.some((b, i) => b.kind !== 'leaf' && !isGone(s, i) && b.w < 2 && b.x > Math.min(x, s.x) && b.x < Math.max(x, s.x) && mid > b.y && mid < b.y + b.h);
    const held = who.habit === 'blind' ? undefined : hands.filter(c => c.still && !wallBetween(c.x) && Math.hypot(c.x - s.x, c.y - mid) < 4.5).sort((a, b) => Math.hypot(a.x - s.x, a.y - mid) - Math.hypot(b.x - s.x, b.y - mid))[0];
    // Where on? The first of his landings that lies ahead and to which there is a way.
    const shutDoor = D.solids.findIndex((b, i) => (b.kind === 'hatch' || b.kind === 'sill') && b.x > s.x - 0.2 && !isGone(q, i)); const wall = shutDoor < 0 ? 1e9 : D.solids[shutDoor].x; let to: Aim, walk = false;
    if (inHis(s) && q.noon!.hands!.got < 6) { const next = hands.filter(c => c.on)[0]; if (who.habit === 'timid' && next && !held) { const up = next.ry > -4, side = next.rx < D.hands!.x + 6 ? 1 : next.rx > D.hands!.x + 18 ? -1 : s.x < next.rx ? -1 : 1; to = [next.rx + side * 5.4, up ? next.ry - 5.4 : next.ry + 4.4]; } else { if (!roam || n > roamT) { roam = [D.hands!.x + 1.5 + rnd() * 21, L.FLOOR + 0.4 + rnd() * 9]; roamT = n + 200; } to = roam; } }
    else if (low && s.x > 57.8 && s.x < 102) { if (s.grounded || step0 < 0) step0 = DRY.findIndex((p, i) => p[0] === 100 || (i < 4 ? s.x < 72.6 && (p[1] === -9.5 ? s.y < -9 && s.x < p[0] - 1.6 : i === 3 || s.y < p[1] - 0.3) : p[1] === -9.5 ? s.x < p[0] - 0.5 && s.x > 72 && (s.y < -9 || i === 4) : s.x > 72 && s.y < p[1] - 0.3)); to = DRY[step0]; walk = true; }
    else {
      to = ALONG.find(p => p[0] > s.x + 0.8 && p[0] < wall + 0.5) ?? (wall < 1e8 ? [wall - 2.2, -9.5] : [217, -9.5]); if (t.by === L.CALLS.low) called = true; if (o.dry && !called && !low && s.x > 72.8 && s.x < 99 && t.by !== L.CALLS.low) to = [74.6, -9.5]; if (wall > 101 && wall < 103 && s.x > 97) to = [100, 2.3];
      if (wall < 58 && s.x > 47 && s.x < 57) { if (who.habit === 'timid') to = [49, -9.5]; else { if (!roam || n > roamT) { roam = [44 + rnd() * 12, -9.4 + rnd() * 5]; roamT = n + 160; } to = roam; } }
      if (who.greedy) { const m = [...D.motes.filter((_, i) => !s.motes[i]), ...D.relics.filter((_, i) => !s.relics[i])].filter(m => Math.abs(m.x - s.x) < 9 && m.x < wall && m.y < h + 1 && (tried.get(`${m.x},${m.y}`) ?? 0) < 700 && !wallBetween(m.x)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (m) { to = [m.x, m.y - 0.5]; tried.set(`${m.x},${m.y}`, (tried.get(`${m.x},${m.y}`) ?? 0) + 1); } }
    }
    if (held) to = [held.x, held.y - 0.5];
    // His way there, through the water or down the stair.
    let gx = to[0], gy = to[1]; const key = `${to.map(v => v.toFixed(0))}${D.solids.map((b, i) => (b.kind === 'ground' || b.kind === 'leaf' ? '' : isGone(s, i) ? 1 : 0)).join('')}${warm}`;
    if (!held && !walk) { if (key !== name) { name = key; const cold = who.habit === 'blind' ? [] : D.spawns.flatMap((p, i) => (p.kind === 'sleeve' && !isChild(p) && s.enemies[i].alive ? [p] : [])); f = field(to[0], to[1], i => !isGone(s, i), (x, y) => cold.reduce((v, p) => { const d = Math.hypot(p.x - x, p.y - y - 0.5) - p.range - (who.habit === 'timid' ? 0.6 : -1.5); return v + (d < 0 ? 2 + (who.habit === 'timid' ? -4 * d : 0) : 0); }, 0)); }
      let c = cell(s.x, s.y + 0.18); if (f![c] > 1e8) c = [1, -1, W, -W, W + 1, W - 1, 2 * W].map(k => c + k).sort((a, b) => f![a] - f![b])[0]; for (let k = 0; k < 3; k++) { let b = c; for (const v of [1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W]) if (f![c + v] < f![b] && !(cy(c + v) < cy(c) - 0.1 && lid(cx(c + v), cy(c), cy(c + v))) && !(v === 1 - W || v === -1 - W ? lid(s.x, cy(c), cy(c + v)) : false)) b = c + v; c = b; } if (f![c] < 1e8 && f![c] > 1.5) { gx = cx(c); gy = cy(c); } }
    // Away from a cuff that is after him and does not tremble.
    const near = who.habit === 'blind' ? undefined : hands.filter(c => c.on && !c.still && !c.child).sort((a, b) => Math.hypot(a.x - s.x, a.y - mid) - Math.hypot(b.x - s.x, b.y - mid))[0], gap = near ? Math.hypot(near.x - s.x, near.y - mid) : 99, keep = who.habit === 'timid' ? 2.4 : 1.5; let flee = false;
    if (near && gap < keep && !held) { const ux = (s.x - near.rx) / Math.max(0.5, Math.hypot(s.x - near.rx, mid - near.ry)), uy = (mid - near.ry) / Math.max(0.5, Math.hypot(s.x - near.rx, mid - near.ry)); gx = s.x + (Math.abs(ux) < 0.25 ? Math.sign(to[0] - s.x) * 0.8 : ux) * 3; gy = s.y + uy * 3; flee = true; }
    const dx = gx - s.x, dy = gy - s.y; let x = Math.abs(dx) > (walk ? 0.3 : 0.16) ? Math.sign(dx) : 0, jump = false;
    if (s.grounded && dy < -0.2 && Math.abs(dx) < 0.5) { const on = leaves.find(b => s.x > b.x - 0.35 && s.x < b.x + b.w + 0.35 && Math.abs(b.y + b.h - s.y) < 0.05); if (on) x = s.x > on.x + on.w / 2 ? 1 : -1; } // down over the edge

    if (s.wet) { tap = (tap + 1) % 30; jump = dy > 0.1 && tap < 15; } else { const step1 = D.solids.some((b, i) => b.kind === 'ground' && !isGone(s, i) && (x > 0 ? b.x > s.x && b.x - s.x < 1 : b.x + b.w < s.x && s.x - b.x - b.w < 1) && b.y < s.y + 0.5 && b.y + b.h > s.y + 0.25 && b.y + b.h < s.y + 2.7); jump = s.grounded ? !s.prevJump && (step1 || (walk && to[1] > s.y + 0.5 && Math.abs(to[0] - s.x) < 4.2) || (!walk && dy > 0.5)) : s.prevJump && s.vy > 0; if (walk && s.grounded && to[1] > s.y + 0.5 && Math.abs(to[0] - s.x) < 1.2 && !jump) x = 0; }
    // He gets nowhere: a push to one side, a push to the other.
    if (n % 150 === 0) { if (Math.hypot(s.x - px, s.y - py) < 0.5 && !held && !walk && n) lost = 50; px = s.x; py = s.y; } if (lost > 0) { lost--; x = n % 300 < 150 ? 1 : -1; if (s.wet) jump = tap < 15; }
    dash = who.dashes && !flee && x && Math.abs(dx) > 0.6 && n % 240 === 0 ? 4 : dash - 1; if (Math.hypot(s.vx, s.vy) < 0.4) longest = Math.max(longest, ++still); else still = 0;
    step(s, { x, jump, dash: dash > 0 });
    for (const e of s.events) { if (e.type === 'warm') { warm++; log.push(`hand ${e.i} t${s.t.toFixed(1)}`); } if (e.type === 'hand-shaken') log.push(`his ${e.n} t${s.t.toFixed(1)}`); if (e.type === 'hurt') { hurts++; log.push(`hurt ${s.x.toFixed(1)},${s.y.toFixed(1)} t${s.t.toFixed(1)}`); } if (e.type === 'post') log.push(`post ${e.i} t${s.t.toFixed(1)}`); if (e.type === 'respawn') { hist.length = 0; log.push('fell'); } }
  }
  return { s, ok: until(s), time: s.playTime, hurts, falls: s.falls, still: longest / 120, warm, log };
}
