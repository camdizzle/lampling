/** The brass bed that nobody lies in (docs/world3/plan.md 4.6). It is fond of the light: it waits at the landing where he stands, and when he comes to another one on foot, it comes after him. Where he takes the water, it goes under him and carries him. */
import { VOYAGE } from '../../board/web';
import { B, SLOT, V, X, Z, clamp, land, lerp, seaTop, smoothstep } from './kit';
import { Clock, tall } from './clock';
import type { Land, Part } from './scene';
import { Wake } from './spray';
import { THREE as WEB } from './web';

/** Where it waits (column, row) and how it lies there, foot end to the east at 0. */
const DOCKS: Record<string, [number, number, number]> = { '2': [6.5, 10.2, 0.45], T: [8.1, 8.42, 0.12], D: [15.62, 6.62, 0.75], Z: [6.12, 6.98, 0.2], P: [2.95, 8.55, 2.9] };
/** From each landing to the one all ways lead by, over open water. */
const LANES: Record<string, [number, number][]> = { '2': [[7.0, 9.35], [7.25, 8.7]], D: [[15.1, 7.2], [14.7, 8.0], [11.5, 8.05]], Z: [[6.85, 7.5], [7.1, 8.4]], P: [[4.2, 8.1], [6.4, 8.25]], T: [] };
const lane = (a: string, b: string) => { const at = (k: string) => [DOCKS[k][0], DOCKS[k][1]] as [number, number]; return [...(a === 'T' ? [] : [...LANES[a], at('T')]), ...(b === 'T' ? [] : [...LANES[b]].reverse().concat([at(b)]))]; };
const near = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function build({ guests, spray, calm }: Land): Part {
  const { group: bed } = guests.bed, clock = new Clock(), wake = new Wake(spray, 0.42, 0.42), at = V(0, 0, 0), was = V(0, 0, 0); bed.rotation.order = 'YXZ';
  /** the landing it lies at or is on its way to, the points still before it, how it is turned, and whether it is to be there at once */
  let dock = '2', way: [number, number][] = [], ry = DOCKS['2'][2], snap = true, aboard = 0, rides = false, pace = 2;
  const lay = (k: string) => { dock = k; way = []; at.set(X(DOCKS[k][0]), 0, Z(DOCKS[k][1])); ry = DOCKS[k][2]; };
  return {
    rest() { snap = true; clock.stop(); },
    finish(n) {
      if (n.id === '2' && n.lit) { n.wait(SLOT.bed, 1.5); n.cue(2.0, 'tug'); n.cue(3.1, 'tug', 1); n.tell('tug'); n.hold(4.6); clock.start(4.6); }
      else if (n.sea === 0) n.wait(SLOT.bed, n.rung ? 1.9 : 4.6);
    },
    update({ S, dt, spot, walking, time }) {
      clock.tick(dt); if (snap) { snap = false; lay(DOCKS[spot] ? spot : dock); }
      // it may only go where there is water under it
      const wet = S[SLOT.tide] > 0.8 && S[SLOT.bed] > 0.3; if (!walking && DOCKS[spot] && spot !== dock && wet) { way = [...lane(dock, spot)]; dock = spot; let l = 0; const p: [number, number][] = [[at.x + 9, at.z + 5.5], ...way]; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); pace = Math.max(2.4, l / 2.2); if (calm) lay(dock); }
      let go = pace * dt; was.copy(at); while (way.length && go > 0) { const tx = X(way[0][0]), tz = Z(way[0][1]), d = Math.hypot(tx - at.x, tz - at.z); if (d <= go) { at.set(tx, 0, tz); go -= d; way.shift(); } else { at.x += ((tx - at.x) / d) * go; at.z += ((tz - at.z) / d) * go; go = 0; } }
      const dx = at.x - was.x, dz = at.z - was.z, moving = dx * dx + dz * dz > 1e-8; ry = near(ry, moving ? Math.atan2(-dz, dx) : DOCKS[dock][2], 1 - Math.exp(-(moving ? 9 : 3) * dt)); if (moving) wake.at(at.x, at.z);
      const up = S[SLOT.bed], floor = land(at.x + 9, at.z + 5.5) + 0.10, sea = seaTop(at.x, at.z, time), on = smoothstep(sea - floor, -0.02, 0.10) * up, sway = calm ? 0 : 1, tug = sway * on * (moving || rides ? 0 : Math.max(0, Math.sin(time * 1.7)) ** 9) + clock.bow(1.9, 2.0, 2.1, 2.5) + clock.bow(3.0, 3.1, 3.2, 3.7);
      bed.position.set(at.x - 0.05 * tug, lerp(floor, Math.max(floor, sea), up), at.z - 0.02 * tug); bed.rotation.set(lerp(0.10, sway * 0.03 * Math.sin(time * 0.8), on), ry, lerp(0.16, sway * 0.03 * Math.cos(time * 0.95) - 0.10 * tug, on)); if (tug > 0.6 && on > 0.5 && spray.chance() < dt * 3) spray.ring(at.x + 0.3, at.z, 0.15, 0.5, 1.2, 0.5);
    },
    person({ way: w, at: he, dt, calm, time }, { hero, crumb, shadow }) {
      const r = w && WEB.roads[WEB.roadBy(w.road)]; rides = !!r?.takes; if (!w || !r?.takes) { aboard = 0; return; }
      // He steps on as soon as it has slid under him, and off again before the landing; between them they are one.
      const len = r.via.length + 1, gone = (w.back ? 1 - w.k : w.k) * len, end = w.back ? r.a : r.b, k = smoothstep(gone, 0.05, 0.75), off = 1 - smoothstep(len - gone, 0.05, 0.75), dx = he.x - was.x, dz = he.z - was.z, first = aboard === 0; aboard = Math.max(aboard, 0.001); if (!first && dx * dx + dz * dz > 1e-9 && dx * dx + dz * dz < 1) ry = near(ry, Math.atan2(-dz, dx), 1 - Math.exp(-6.5 * dt)); was.copy(he);
      const fx = Math.cos(ry), fz = -Math.sin(ry), sway = calm ? 0 : 1, bx = he.x - fx * 0.16, bz = he.z - fz * 0.16; if (gone < len * 0.5) at.lerp(V(bx, 0, bz), first ? 0.05 : Math.max(k, 1 - Math.exp(-9 * dt))); else at.set(lerp(bx, X(DOCKS[end][0]), off), 0, lerp(bz, Z(DOCKS[end][1]), off)); if (off > 0) ry = near(ry, DOCKS[end][2], off * 0.2); dock = end; way = [];
      const sea = seaTop(at.x, at.z, time), swell = sway * Math.sin(time * 2.1); bed.position.set(at.x, sea + 0.012 * swell, at.z); bed.rotation.set(0.03 * sway * Math.sin(time * 1.6), ry, 0.045 * swell - 0.02); wake.at(at.x - fx * 0.3, at.z - fz * 0.3, 1);
      const step = 0.24 * Math.sin(Math.PI * clamp(gone / 0.8, 0, 1)) + 0.22 * Math.sin(Math.PI * clamp((len - gone) / 0.7, 0, 1)), on = k * (1 - off); for (const o of [hero, crumb]) o.position.y += step + on * (sea + 0.24 + 0.012 * swell - he.y); shadow.visible = on < 0.1; hero.rotation.z += 0.05 * swell * on;
    },
    // The long way home is the best view of this world: the picture goes with him.
    eye({ way: w }, e) { const r = w && WEB.roads[WEB.roadBy(w.road)]; if (!w || !r?.takes || r.takes < VOYAGE) return; const u = w.back ? 1 - w.k : w.k, k = smoothstep(u, 0, 0.16) * (1 - smoothstep(u, 0.84, 1)), t = tall(), h = B.uHero.value; if (k <= 0) return; e.x = lerp(e.x, h.x * 0.86, k * 0.62 * (1 - t)); e.z = lerp(e.z, h.z - 0.9, k * 0.55 * (1 - t)); e.far *= lerp(1, lerp(0.62, 0.92, t), k); e.tip = lerp(e.tip, e.tip - 0.12, k); },
  };
}
