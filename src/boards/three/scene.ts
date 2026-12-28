/** World 3's board: a rose sea in the middle of bottle-green night, and in it some twenty islands laid out in a spiral round an empty seat. What the land is and how it stands is here; the scenes that play on it (docs/world3/plan.md 4.6 and 4.10) each bring `build(land)` and hooks, and are entered in `PARTS` already. */
import * as THREE from 'three';
import type { Bench, BoardDef, BoardScene } from '../../board/def';
import { outline, paged } from '../../board/frame';
import { build as bed } from './bed';
import { build as bell } from './bell';
import { Cast } from './cast';
import { build as coats } from './coats';
import { EMBLEMS } from './emblems';
import { build as finale } from './finale';
import { build as going } from './going';
import { build as sail } from './sail';
import { buildGuests, type Guests } from './guests';
import { Kit, SLOT, SPACE } from './kit';
import { buildLand } from './land';
import { buildPlaces } from './places';
import { buildSea } from './sky';
import { OWN, ends, type Own } from './states';
import { Spray } from './spray';
import { build as tide } from './tide';
import { build as trail } from './trail';
import { build as wanderers } from './wanderers';
import { THREE as WEB } from './web';

/** What the land lends to the scenes that play on it. */
export interface Land { bench: Bench; group: THREE.Group; /** the sheet of the sea; its height comes from `SLOT.tide` and `SLOT.come` by itself */ sea: THREE.Object3D; calm: boolean; /** the ferry, Nana and the empty bed. The land has put them where the slots say before a scene's `update` is called; whoever wants one elsewhere moves its group after that, in `update` or in `person` */ guests: Guests; /** all that moves, one mesh */ cast: Cast; /** foam, steam and sparks */ spray: Spray }
/** One scene of the board. All of it is optional; the hooks are those of `BoardScene`, called in the order of `PARTS`. Of `leave` the longest counts. `goals` need not be repeated: what every slot comes to is said in states.ts (`ends`). */
export type Part = Partial<Pick<BoardScene, 'goals' | 'rest' | 'finish' | 'update' | 'lamps' | 'leave' | 'person' | 'eye' | 'window' | 'fine'>>;
export const PARTS: ((l: Land) => Part)[] = [tide, bed, wanderers, bell, coats, trail, finale, going, sail];

function framing() { const whole = outline(SPACE, { c: 9, r: 5.35, half: [10.0, 6.75], /* the low sea shows what the islands stand on */ drop: r => (r > 10 ? 0.45 : 0) }); return paged(SPACE, whole, [6, 12]); }

export const BOARD_THREE: BoardDef = {
  ground: SPACE, kit: Kit, emblems: EMBLEMS, horizon: 0x0a3a34,
  look: { key: [0xf4fff8, 0xfff0d8], keyPower: [3.3, 3.5], back: [0xff9a88, 0xffc890], backPower: [0.0, 0.0], sky: [0x6fc8b8, 0x9fd8e8], ground: [0xd8706a, 0xc8a070], hemiPower: [1.1, 1.2], fog: [200, 600], bloom: 0.36, exposure: 1.0, bloomAt: 1.35, corners: 0.72 },
  build(bench): BoardScene {
    const { group, L, t, solid, put, calm } = bench as Bench<Kit>, afloat = new Kit(), maps = buildLand(t, afloat, group); buildPlaces(t, afloat, L); put(afloat, solid, group, 'afloat', false); const sea = buildSea(maps); group.add(sea); const cast = new Cast(), spray = new Spray(group), guests = buildGuests(bench, cast);
    const parts = PARTS.map(p => p({ bench, group, sea, calm, guests, cast, spray })); cast.build(bench);
    return {
      near: 0.5, frame: framing(), fine: parts.flatMap(p => p.fine ?? []),
      goals(p, set, onward) { const all = ends(p, WEB.over(p)); for (const k in all) { const own = OWN[k as Own] as { n?: number }; for (let i = 0; i < (own.n ?? 1); i++) set(SLOT[k as Own] + i, all[k as Own]!); } parts.forEach(q => q.goals?.(p, set, onward)); },
      rest(p) { spray.clear(); parts.forEach(q => q.rest?.(p)); }, finish(n) { parts.forEach(q => q.finish?.(n)); }, update(m) { cast.busy(false); guests.place(m.time, m.dt); parts.forEach(q => q.update?.(m)); spray.update(m.dt); }, leaveSound: { 8: 'deep', K: 'follow' },
      lamps(m, set) { parts.forEach(q => q.lamps?.(m, set)); }, leave: (stop, first, calm) => Math.max(0, ...parts.map(q => q.leave?.(stop, first, calm) ?? 0)), person(m, who) { parts.forEach(q => q.person?.(m, who)); }, eye(m, e) { parts.forEach(q => q.eye?.(m, e)); }, window(w, h) { parts.forEach(q => q.window?.(w, h)); },
    };
  },
};
