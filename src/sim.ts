import { level, isAiry, isCold, isNight, isNoon, isDusk, isPiped, isTall, type Pt, type Side, type Solid, type Spawn, type Wind } from './level';
import { cloneBoss, newBoss, stepBoss, type BossState } from './sim-boss';
import { newVigil, stepVigil, type VigilState } from './sim-vigil';
import { stepStamper } from './sim-stamper';
import { driftAt, driftClock, driftFirm } from './sim-drift';
import { newSecret, stepSecret, type SecretState } from './sim-secret';
import { cloneHouse, newHouse, stepHouse, type HouseEvent, type HouseState } from './sim-house';
export { STAMPER, toppled } from './sim-stamper';
import { cloneTallow, newTallow, stepTallow, waxSet, type TallowState } from './sim-tallow';
import { hoistSpeed, hoisted } from './sim-hoist';
import { DT, HERO, inPool, type Emit } from './sim-base';
import { cloneNoon, isNoonKind, newNoon, noonAt, noonOver, noonBack, noonGone, noonLand, noonTouch, stepNoon, type NoonState } from './sim-noon';
import { cloneFolderol, newFolderol, pulled, stepFolderol, type FolderolState } from './sim-folderol';
import { stepShade } from './sim-shade';
import { isCupboard, stepCupboard } from './sim-cupboard';
import { calmAiry, isAiryKind, stepAiry } from './sim-airy';
import { calmCold, isColdKind, stepCold } from './sim-cold';
import { stepPipes } from './sim-organ';
import { calmDusk, isDuskKind, stepDusk } from './sim-dusk';
import { calmReed, isReed, stepReed } from './sim-reed';
import { isRoly, stepRoly } from './sim-roly';
import { calmSeaFolk, isSeaFolk, stepSeaFolk } from './sim-sea-folk';
import { calmVisitor, isVisitor, lighter, slower, stepLint, stepVisitor } from './sim-visitors';
import { calmGlint, isGlint, stepGlint } from './sim-glint';
import { CREEP, beltOf, grip, heightOf, pressedDown } from './sim-frost';
import { blockAt, blockFloor, blockX, blockY, cloneTrove, flutter, hang, newTrove, stepTrove, troveBack, tuckHit, tuckOf, turned, type TroveState } from './sim-trove';
import { gripOf, leapOf } from './sim-kit';
import { breathless, cloneKit, kitAct, kitAfter, kitAir, kitBack, kitBefore, newKit, paceOf, shaded, sizeOf, type Ground, type KitStart, type KitState } from './sim-kit';
import { goesOn, newTumbles, onSlopes, paceUp, slide, slideInto, slopeTop, slopesOf, stepTumbles, wakes, type Lay, type Tumble } from './sim-roll';
import { HONEY, dewMove, dewTop, inDew } from './sim-dew';
import { TIDE, buoyed, call, isBud } from './sim-tide';
export { TALLOW, bellDown, hatOn, waxHot, waxSet, type TallowMode, type TallowState } from './sim-tallow';
export { HOIST, hoisted } from './sim-hoist';
export { VIGIL, besideVigil, sunDown, type VigilMode, type VigilState } from './sim-vigil';
export { BOSS, type BossMode, type BossState } from './sim-boss';
export { DRIFT, driftAt, driftSeen } from './sim-drift';

export { DT, HERO };
export { isNoonKind, noonAt, type NoonState } from './sim-noon';
export { TIDE, isBud, isOpenAt, lightOf, sillOpen } from './sim-tide';
export { FOLDEROL, type FolderolMode, type FolderolState } from './sim-folderol';
export const TUNE = {
  speed: 8, accel: 75, airAccel: 52, friction: 85,
  gravity: 37.5, jump: 15.8, fall: 1.4, cut: 2.6, maxFall: 19,
  coyote: 0.1, buffer: 0.13, dashSpeed: 21, dashTime: 0.17, dashCool: 0.22, drum: 22.5,
  swimSpeed: 5.4, stroke: 8.2, leap: 13.8, sink: 3.4, breath: 9,
};
/** Heights a mirror pool gives back, at least and at most. */
export const MIRROR = { low: 1.6, high: 8 };
export interface Input { x: number; jump: boolean; dash: boolean; /** he makes himself small: only on the ground, and then he does not walk */ duck?: boolean; /** what the shade he wears can do (sim-kit.ts) */ act?: boolean }
export type GameEvent = { type: HouseEvent | 'jump' | 'land' | 'dash' | 'bloom' | 'mote' | 'relic' | 'post' | 'stomp' | 'burst' | 'hurt' | 'fall' | 'drum' | 'power' | 'win' | 'crumble' | 'respawn'
  | 'splash' | 'stroke' | 'gasp' | 'breathe' | 'boss-wake' | 'boss-aim' | 'boss-swoop' | 'boss-land' | 'boss-hit' | 'boss-calm' | 'dust'
  /** wake: a faded flower opens again. fade: it closes. cross: through the mirror. */ | 'wake' | 'fade' | 'cross' /** open: platform `i`, tied to a flower, has just opened */ | 'open' /** stir: sleepwalker `i` has noticed the hero */ | 'stir' /** the rolling night sets off, comes to rest at flower `i`; trestle `i` kneels, gets up */ | 'roll' | 'rest' | 'kneel' | 'rise'
  /** hill `i`, less than 24 units away, begins to breathe in (and to rise), or out. thrown: comes right after the `jump` it belongs to; hill `i` gave the hero a push, `n` = how hard, 0..1. */ | 'inhale' | 'exhale' | 'thrown'
  /** stamper `i` throws the hero up, is knocked over by a dash, stands up again */ | 'spring' | 'topple' | 'upright'
  /** Captain Tallow: hot wax falls where step `i` will be, step `i` has set, his hat comes off the floor. hoist: yard `i` sets off */ | 'drip' | 'set' | 'hat' | 'hoist'
  /** World 2's things, `i` the platform unless told otherwise. gaze: a face wakes; tip: it finds him on it. bleat: a sheep leaves the ground at a fence. slip: a folded night shakes, unroll: it lands, windup: it goes up again. door: opens (`n` 1) or shuts (0). rush: the long row begins to fall; caught: it has him. */ | 'gaze' | 'tip' | 'bleat' | 'slip' | 'unroll' | 'windup' | 'door' | 'rush' | 'caught'
  /** stone: lights, `n` how many of its heap. heap `i` rises, lies down again. shadow `i` (in `spawns`) crouches, springs, is trodden on, is free again */ | 'stone' | 'heap-up' | 'heap-down' | 'crouch' | 'lunge' | 'tread' | 'let-go'
  /** Miss Folderol; pull: `n` which night */ | 'folderol-wake' | 'folderol-run' | 'folderol-sway' | 'folderol-pull' | 'folderol-fright' | 'folderol-done'
  /** World 3, from here on. The sea sets off for height `n` (`i`: the flower), rests on a step; a stove is lit (`i`: its draught in `winds`), a chimney throws him out. Front doors are `door`, `i` in `solids`. */ | 'tide' | 'tide-step' | 'draw' | 'chimney'
  /** bed `i` has him aboard, comes for him from behind; piano: key `n` */ | 'aboard' | 'astern' | 'key-note' /** ferry `i`: her two notes, she lies in the grass, floats again, is at the quay; guest `n` goes on or off board */ | 'horn' | 'aground' | 'afloat' | 'berth' | 'guest'
  /** spoon `i`: a ring on the water, its leap */ | 'plip' | 'spoon' /** letter `i` lights and leaves, a new one is there */ | 'posted' | 'letter-gone' /** the Aunt: she has heard him, takes aim, throws; he pushes a pillow, lands on one; she nods off */ | 'who' | 'aim' | 'pillow' | 'push' | 'puff' | 'aunt-sleeps'
  /** glass pear `i`: he is inside, it bumps (`n` how hard), bursts, is a flower */ | 'glass-in' | 'glass-bump' | 'glass-pop' | 'blossom' /** a row of cups hops; something huge lands */ | 'clink' | 'boom' /** cuff `i`: reaches, is stretched out and trembles, is warm */ | 'sleeve' | 'tremble-hand' | 'warm'
  /** tow: rope `i` goes taut, piece `i` lurches, the last hook lets go */ | 'rope' | 'lurch' | 'hook' /** Mr. Wend: the light under door `i`, his head goes by, he meets his own end for the `n`th time, looks round, sleeps */ | 'wend-light' | 'wend-pass' | 'wend-meets' | 'wend-looks' | 'wend-done'
  /** Old Buttonby: hand `n` is shaken, he is seen, sits down */ | 'hand-shaken' | 'buttonby-seen' | 'buttonby-done' /** Nana Fathom: storey `n` is lit, she starts, the swell runs, eye `n` opens, her lamp comes on; the first note of the lullaby */ | 'window' | 'fright' | 'swell' | 'eye' | 'lamp-hers' | 'first-note'
  /** The sea's own (sim-sea-folk.ts): a black umbrella shoots off; the bag swells, leaps, falls back, has him; an alarm clock begins to ring, is knocked along, goes off, is thrown out of its cuckoo clock. The Aunt drops a pincushion; one is out */ | 'gamp-lunge' | 'bag-swell' | 'bag-leap' | 'bag-back' | 'bag-gulp' | 'alarm-ring' | 'alarm-knock' | 'alarm-bang' | 'alarm-toss' | 'pin-drop' | 'pin-out'
  /** World 4. pan `i` sets off; seed `i` sets off, lets go; something overgrown, `i`, shrinks, shoots up */ | 'pan' | 'seed-off' | 'seed-gone' | 'shrink' | 'sprout'
  /** The bees: they begin, cell `n` is danced, he steps on the right one (`n`), on a wrong one, they fly at him, a round is done, the end */ | 'dance-wake' | 'dance-cell' | 'dance-step' | 'dance-wrong' | 'swarm' | 'dance-round' | 'dance-done'
  /** The weather house: rain, sun, a drop or a ray is coming, strikes; bud `n` has drunk, is open; they meet */ | 'weather-wake' | 'rain' | 'sun' | 'omen' | 'strike' | 'bud-wet' | 'bud-open' | 'weather-done'
  /** A little wooden man falls over, is up again */ | 'roly-down' | 'roly-up'
  /** World 2 (sim-glint.ts). A sunbeam hops, curls up in the night; a paper moon is thrown, caught, breaks; a dust devil has him; the sun has lost sight of him; a lamp dazzles shadow `i` */ | 'ray-hop' | 'ray-curl' | 'moon-off' | 'moon-back' | 'moon-pop' | 'twist' | 'scowl-lost' | 'dazzle'
  /** Tall Tobias: he is near, a clock tickles him, he breathes in, sneezes, is still again, opens his eyes */ | 'tobias-near' | 'tickle' | 'inhale-nose' | 'sneeze' | 'sniff' | 'tobias-wakes'
  /** The white parcel lets him through, and he is behind the scenery; he is back in front; he is through a hidden door. */ | 'behind' | 'front' | 'secret'
  /** World 5 (sim-airy.ts). A peg takes aim, snaps, is giddy; soap is thrown, bursts; a towel comes down; somebody falls out of his thimble; a burr is dropped, is trodden on; a kite spits; a scald leaps; a reel is shot, is out; an iron plate shakes, is down */ | 'snap-aim' | 'snap' | 'giddy' | 'toss' | 'soap-pop' | 'flop' | 'bumped' | 'burr-drop' | 'burr-out' | 'spit' | 'scald' | 'reel' | 'reel-out' | 'press-shake' | 'press-down'
  /** He is in a thimble, has lost it. An arm spins, throws him; suds give way, are there again; goose `i` has him aboard; the wind takes the line along, lets it be */ | 'thimble-on' | 'thimble-off' | 'whirl' | 'flung' | 'suds-go' | 'suds-back' | 'honk' | 'sweep' | 'sweep-end'
  /** Old Starch, and Mistress Flatly: `n` the how-manieth landing. pressed: she came down while he stood on the deck */ | 'starch-wake' | 'starch-leap' | 'starch-land' | 'starch-rush' | 'starch-puff' | 'starch-dive' | 'starch-hit' | 'starch-done' | 'flatly-wake' | 'flatly-aim' | 'flatly-steam' | 'flatly-jump' | 'flatly-land' | 'flatly-hit' | 'flatly-done' | 'pressed'
  /** World 6 (sim-frost.ts, sim-cold.ts). A block of ice melts, `i` in `solids`; a mole lifts a block, throws it; a ball or a block of snow bursts; a bowler lets go of his ball; a ghost sets off, is looked at; a slab shakes, slides, strikes; an engine fires */ | 'melt' | 'lift' | 'heave' | 'snow-pop' | 'bowl' | 'shy-off' | 'shy-stop' | 'slab-shake' | 'slab-off' | 'slab-hit' | 'jet'
  /** Heard before they fire: an engine draws breath, a bowler winds up */ | 'jet-soon' | 'bowl-soon'
  /** Pip Rime: `n` the how-manieth landing. A new ball comes, somebody bounces off one */ | 'pip-wake' | 'pip-call' | 'pip-ball' | 'pip-hop' | 'pip-hit' | 'pip-up' | 'pip-done'
  /** World 7 (sim-organ.ts, sim-reed.ts). Pipe `i` takes him in, lets him out; a bright light: on, soon over, over; a stop is pulled, soon back, back; key `i` throws him; vane `i` sets off, turns, is home; block `i` is found; a reed comes out; ink flies, bursts */ | 'pipe-in' | 'pipe-out' | 'bright-on' | 'bright-fade' | 'bright-off' | 'stop-pull' | 'stop-tick' | 'stop-end' | 'organ-key' | 'vane-off' | 'vane-turn' | 'vane-home' | 'found' | 'reed-up' | 'ink' | 'ink-pop'
  /** Maestro Bombard: `n` the how-manieth landing, or how many notes */ | 'bombard-wake' | 'bombard-jump' | 'bombard-land' | 'bombard-aim' | 'bombard-note' | 'bombard-hit' | 'bombard-under' | 'bombard-rattle' | 'bombard-burst' | 'bombard-done' | 'note-pop'
  /** World 8 (sim-dusk.ts). A stone face draws breath, looks; a flame takes a step; a rocket sets off, bursts; something leaps out, falls back; the black sun wakes, dives, is left behind; he sinks into soot, he frees himself */ | 'glare-aim' | 'glare' | 'hotfoot-step' | 'rocket-off' | 'rocket-pop' | 'leap' | 'leap-back' | 'scowl-wake' | 'scowl-dive' | 'scowl-end' | 'soot-in' | 'soot-out'
  /** Father Douse: tile `i` cracks, breaks; `n` which storey */ | 'douse-wake' | 'douse-jump' | 'douse-land' | 'douse-aim' | 'douse-puff' | 'douse-crack' | 'douse-break' | 'douse-fall' | 'douse-done' | 'puff-pop'
  /** What he wears and carries (sim-kit.ts). Shade `n` of `SHADES`: he puts it on (`i`: which of the level's), it is knocked off him; a spark, a hammer, either bursts (`n` 1: the hammer); he turns; he is stone, is himself again; a knock rings on his iron hat; he takes off, beats his wings, may fly no longer; `n` wicks: one more, one less, none left; the clock begins to press, is up; the brightness he came in with is over; what the road snuffers had */
  | 'shade-on' | 'shade-off' | 'spark' | 'hammer' | 'spark-pop' | 'spin' | 'stone-on' | 'stone-off' | 'rang' | 'fly' | 'flap' | 'fly-end' | 'wick-up' | 'wick-out' | 'dark' | 'hurry' | 'time-up' | 'blaze-off' | 'prize'
  /** Tumblelamp `i` (sim-roll.ts) takes his light, goes out, meets a wall, throws him up, bowls him over, is back in its place; he begins to slide */ | 'tumble-lit' | 'tumble-out' | 'tumble-bump' | 'tumble-hop' | 'tumble-bowl' | 'tumble-back' | 'slide'
  /** sim-visitors.ts and sim-nut.ts. A piece of fluff is let go, sticks to him, `n` in all, falls off him; somebody comes out of a pipe, is gone; a flower of the sea opens, breathes; nut `i` turns, `n` turns in all */ | 'fluff' | 'cling' | 'shed' | 'toot' | 'toot-gone' | 'lotus-open' | 'lotus' | 'nut'
  /** What is hidden in a level (sim-trove.ts). Box `i` gives something, bursts, is found by his head, has nothing left; `n` motes for his purse; something comes out of one; a bright wick is his. A turnkey is wound up, ticks, has run down. Cord `i` comes down, he takes hold of it; into room `i`, out of it. Creature `i` loses its wings, rolls up, stirs, is up again. He picks up tumblelamp `i`, throws it; he skids; his run is at its best */
  | 'box' | 'box-burst' | 'box-found' | 'box-dull' | 'glint' | 'prize-out' | 'blaze-on' | 'turnkey' | 'turnkey-tick' | 'turnkey-end' | 'cord' | 'climb' | 'room-in' | 'room-out' | 'tuck-wings' | 'tuck-roll' | 'tuck-stir' | 'tuck-wake' | 'pick' | 'throw' | 'skid' | 'full-run'
  /** On the map and at the end of a level (cards.ts): only for the ear. */ | 'card' | 'cards' | 'flip' | 'pair' | 'miss'; x: number; y: number; i?: number;
  /** stomp: landed on, not dashed through or put to sleep by a flower; the how-manieth in a row without touching ground, from 1. */ n?: number };
export interface Enemy { x: number; y: number; vx: number; alive: boolean; side: Side; /** sleepwalkers: 0 while dozing, then seconds since it noticed the hero */ roam: number; /** and how fast it is falling */ vy: number; /** stampers: seconds since a dash knocked it over, 0 or absent while it stands */ down?: number; /** the rolling night has put it to sleep */ nap?: boolean;
  /** shades: seconds it still holds still, seconds he has stood on its toes, the clock of its cart, and whether a pool of night has put it out */ held?: number; stood?: number; cart?: number; dark?: boolean;
  /** World 5 (sim-airy.ts): its clock, where a peg snaps to, what somebody has thrown (x, y, vx, vy, age), the burrs of a darner. Never changed, only replaced: a copy of the state shares them. */ clock?: number; aim?: number[]; shot?: number[]; shots?: number[][]; /** a tuck that woke up somewhere else goes to and fro there */ home?: number }
/** Sleepwalkers (`Spawn.roams`): how near and how level the hero must be, the start, the walk, how high a step it takes, how deep it drops, and how far off the hero must be for it to go home. */
export const ROAM = { see: 11, level: 2.2, start: 0.4, speed: { squint: 2.8, peep: 3.4, stamper: 2.2, cup: 3.4 } as Partial<Record<Spawn['kind'], number>>, usual: 2.8, step: 0.3, drop: 6, fall: 6, toe: 0.35, far: 24, high: 14 };

export interface State {
  t: number; x: number; y: number; vx: number; vy: number; face: number;
  grounded: boolean; ride: number; /** The platform he last stood on, of whatever kind, or -1. */ foot: number; /** The breathing hill last stood on, until something else is, or -1. */ hill: number; coyote: number; buffer: number; jumping: boolean;
  dashT: number; dashCool: number; canDash: boolean; hasDash: boolean; dashDir: number;
  hp: number; safe: number; stun: number; post: number; falls: number; won: boolean; playTime: number;
  prevJump: boolean; prevDash: boolean;
  blooms: boolean[]; motes: boolean[]; relics: boolean[]; brambles: boolean[]; crumble: number[]; enemies: Enemy[];
  /** Under water, and seconds of air left. */
  wet: boolean; /** still close enough to the surface to leap from it */ bob: number; breath: number; boss: BossState | null; vigil: VigilState | null; tallow: TallowState | null;
  /** Per flower: seconds left awake, and seconds since it opened. */ glow: number[]; woke: number[];
  /** Which side of the mirror, and the highest point since the hero last stood or crossed. */ side: Side; peak: number;
  /** Gentle mode is on. */ gentle: boolean; /** gentle mode was used, so the time does not count */ untimed: boolean;
  /** Creatures landed on since the hero last stood, swam or was hurt. */ chain: number;
  /** The rolling night: its middle now and one step ago, its speed, the stop it is at or has left, and whether it is on its way back. */ roll: { x: number; px: number; v: number; leg: number; back: boolean } | null;
  /** Per platform: seconds since a falling leaf that waits was stepped on, 0 while it waits. */ sunk: number[];
  /** What goes on in a bonus house (sim-house.ts); null in every level. */ house: HouseState | null;
  /** World 2's moving things (sim-noon.ts), null in a level without them; Miss Folderol. */ noon: NoonState | null; folderol: FolderolState | null; /** A hidden door (sim-secret.ts), null in a level without one. */ secret: SecretState | null; /** he makes himself small */ duck: boolean; /** What he wears and carries; null where nobody asks for it. */ kit: KitState | null; /** Tumblelamps (sim-roll.ts), null in a level without them. */ tumbles: Tumble[] | null; /** he slides down a slope, or on from one */ slide: boolean; /** What sticks to him (sim-visitors.ts): for each piece the seconds it will stay. Never changed, only replaced. */ lint: number[]; /** What is hidden here (sim-trove.ts); null wherever `kit` is. */ trove: TroveState | null;
  events: GameEvent[];
}

export function create(gentle = false, kit: KitStart | null = null): State {
  return {
    t: 0, x: level.start.x, y: level.start.y, vx: 0, vy: 0, face: 1,
    grounded: true, ride: -1, foot: -1, hill: -1, coyote: 0, buffer: 0, jumping: false,
    dashT: 0, dashCool: 0, canDash: true, hasDash: level.dashFromStart, dashDir: 1,
    hp: 3, safe: 0, stun: 0, post: -1, falls: 0, won: false, playTime: 0, prevJump: false, prevDash: false,
    blooms: level.blooms.map(() => false), motes: level.motes.map(() => false), relics: level.relics.map(() => false),
    brambles: level.solids.map(() => false), crumble: level.solids.map(() => 0),
    enemies: level.spawns.map(s => ({ x: s.x, y: s.y + aloft(s, 0), vx: -1, alive: true, side: 0, roam: 0, vy: 0 })), wet: false, bob: 0, breath: TUNE.breath, boss: level.boss && !level.boss.who ? newBoss() : null, vigil: level.boss?.who === 'vigil' ? newVigil() : null, tallow: level.boss?.who === 'tallow' ? newTallow() : null,
    glow: level.blooms.map(() => 0), woke: level.blooms.map(() => 0), side: 0, peak: level.start.y, gentle, untimed: gentle, chain: 0, roll: level.roll ? nightAtStop(0) : null, sunk: level.solids.map(() => 0), house: level.house ? newHouse() : null, noon: newNoon(), folderol: level.boss?.who === 'folderol' ? newFolderol() : null, secret: newSecret(), duck: false, kit: kit && newKit(kit, gentle), tumbles: newTumbles(!!kit), slide: false, lint: [], trove: kit && newTrove(), events: [],
  };
}
export function clone(s: State): State {
  return { ...s, blooms: s.blooms.slice(), motes: s.motes.slice(), relics: s.relics.slice(), brambles: s.brambles.slice(), crumble: s.crumble.slice(), enemies: s.enemies.map(e => ({ ...e })), boss: s.boss && cloneBoss(s.boss), vigil: s.vigil && { ...s.vigil }, tallow: s.tallow && cloneTallow(s.tallow), glow: s.glow.slice(), woke: s.woke.slice(), roll: s.roll && { ...s.roll }, sunk: s.sunk.slice(), house: s.house && cloneHouse(s.house), noon: s.noon && cloneNoon(s.noon), folderol: s.folderol && cloneFolderol(s.folderol), secret: s.secret && { ...s.secret }, kit: s.kit && cloneKit(s.kit), trove: s.trove && cloneTrove(s.trove), tumbles: s.tumbles && s.tumbles.map(q => ({ ...q })), events: [] };
}

export const ROLL = { rise: 5.5, wake: [11, 6], stand: [7, 14], ahead: 1, pull: 1.2, extra: 6, tow: 4, haul: 24, room: 2.5, acc: 16, brake: 20, home: 16, far: 9 };
const nightAtStop = (leg: number) => ({ x: level.roll!.stops[leg], px: level.roll!.stops[leg], v: 0, leg, back: false });
const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** How high a trestle's back is above its kneeling height while the night's middle is at `x`. */
export const standing = (o: Solid, x: number) => { const d = x - o.x - o.w / 2; return ROLL.rise * (d < 0 ? 1 - ease((d + ROLL.wake[0]) / (ROLL.wake[0] - ROLL.wake[1])) : ease((d - ROLL.stand[0]) / (ROLL.stand[1] - ROLL.stand[0]))); };
/** Asleep, harmless and still a good thing to bounce on: from when the night's middle passes until its rim does, and then for as long as the hero is close by, so nobody wakes under his feet. */
export const napping = (s: State, e: Enemy) => !!s.roll && !!e.nap;
function nod(s: State, e: Enemy) { const d = s.roll!.x - e.x; e.nap = s.blooms[0] && (d > 0 && d < level.roll!.r || !!e.nap && Math.abs(s.x - e.x) < ROLL.room && Math.abs(s.y - e.y) < 4); }
function rollOn(s: State) {
  const n = s.roll!, L = level.roll!, last = L.stops.length - 1; n.px = n.x; if (!s.blooms[0]) return;
  if (!n.back) level.blooms.forEach((b, i) => { if (i <= last && L.stops[i] === b.x && n.x > b.x + ROLL.far && near(s, b.x, b.y + 1, 0.9, 1.6)) { n.back = true; n.leg = i; n.v = 0; } });
  if (n.back) { n.v = Math.max(-ROLL.home, n.v - ROLL.acc * 2 * DT); n.x = Math.max(L.stops[n.leg], n.x + n.v * DT); if (n.x === L.stops[n.leg]) { n.v = 0; /** it waits until he lets go of the flower */ const b = level.blooms[n.leg]; if (!near(s, b.x, b.y + 1, 0.9, 1.6)) n.back = false; } return; }
  // Whoever passes the next stop takes the night along, at any height.
  while (n.leg < last && s.x > L.stops[n.leg + 1] - ROLL.ahead) n.leg++;
  const off = s.x > L.stops[n.leg] - ROLL.ahead && n.leg < last, to = off ? L.stops[n.leg + 1] : L.stops[n.leg], left = to - n.x;
  if (left <= 0) { n.v = 0; return; }
  const goal = Math.min(L.speed[Math.min(n.leg, L.speed.length - 1)] * (s.gentle ? 0.8 : 1) + Math.max(0, Math.min(ROLL.extra, (s.x - n.x - 1) * ROLL.pull)), Math.sqrt(2 * ROLL.brake * left) + 0.3);
  n.v += Math.max(-24 * DT, Math.min(ROLL.acc * DT, goal - n.v)); n.x = Math.min(to, Math.max(n.x + n.v * DT, Math.min(s.x - ROLL.tow, n.x + ROLL.haul * DT)));
}

/** Breathing hills. Of each period: rising until `in`, sinking until `out`, then empty and still. `ramp`: the share of the rise spent getting up to speed, and again slowing down.
 * `push`: how much of the hill's rising speed a jump takes along, in multiples of it. `grace`: for so long after the hill slows down the push is still there.
 * `shoulder`: whoever flies against its side no further than this below the top is lifted over the edge. */
export const HILL = { in: 0.45, out: 0.92, ramp: 0.2, push: 3.4, grace: 0.15, hear: 24, shoulder: 0.8 };
/** Where a hill is in its breath, 0..1: in until HILL.in, out until HILL.out, then the pause. */
export const hillPhase = (o: Solid, t: number) => { const k = t / o.period! + (o.phase ?? 0); return k - Math.floor(k); };
/** THE height of a hill's back above `y + h` at time t (State.t), 0 to `my`. Everything that draws or stands on a hill reads this. */
export function hillRise(o: Solid, t: number) {
  const p = hillPhase(o, t), r = HILL.ramp;
  if (p >= HILL.out) return 0;
  if (p >= HILL.in) return o.my! * (0.5 + 0.5 * Math.cos(Math.PI * (p - HILL.in) / (HILL.out - HILL.in)));
  const u = p / HILL.in, f = (a: number) => a * a / (2 * r);
  return o.my! * (u < r ? f(u) : u > 1 - r ? 1 - r - f(1 - u) : u - r / 2) / (1 - r);
}
/** How fast it rises, as a share of its full speed: 0 while it does not. */
const hillPull = (o: Solid, t: number) => { const u = hillPhase(o, t) / HILL.in; return u >= 1 ? 0 : Math.min(1, u / HILL.ramp, (1 - u) / HILL.ramp); };
/** How hard a jump off it is thrown at time t, 0..1, and how many units a second that adds. */
export const hillThrow = (o: Solid, t: number) => Math.max(hillPull(o, t), hillPull(o, t - HILL.grace));
export const hillPush = (o: Solid, t: number) => hillThrow(o, t) * HILL.push * o.my! / (HILL.in * o.period! * (1 - HILL.ramp));
/** Which hill something at rest lies on, or -1. Kept for the level being played. */
let known: Solid[] | null = null, hills: number[] = [], perches = new Map<Pt, number>();
const survey = () => { if (known !== level.solids) { known = level.solids; perches = new Map(); hills = known.flatMap((o, i) => (o.kind === 'hill' ? [i] : [])); } };
function perch(p: Pt) {
  survey(); if (!hills.length) return -1;
  let i = perches.get(p); if (i === undefined) perches.set(p, i = hills.find(k => { const o = level.solids[k]; return p.x > o.x && p.x < o.x + o.w && Math.abs(o.y + o.h - p.y) < 0.01; }) ?? -1); return i;
}
/** How far a flower, a post or a creature's home is above its place in the level data, because the hill it is on has breathed in. 0 anywhere else. */
export const aloft = (p: Pt, t: number) => { const i = perch(p); return i < 0 ? 0 : hillRise(level.solids[i], t); };
/** The same for a flower or a post that may also stand on a float (`rides`). */
export const liftOf = (s: State, p: Pt) => (p.rides === undefined ? aloft(p, s.t) : buoyed(s, p));

/** `since`: seconds the lamp of a hoist has been awake, or since a leaf that waits was stepped on (`sinceOf`). */
export function solidOffset(o: Solid, t: number, night = 0, since = 0): [number, number] {
  if (o.kind === 'hoist') return [0, hoisted(o, since)];
  if (o.kind === 'drift') return driftAt(o, t, since);
  if (o.kind === 'trestle') return [0, standing(o, night)];
  if (o.kind === 'hill') return [0, hillRise(o, t)];
  if (o.kind === 'ferry') { const k = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / o.period! + (o.phase ?? 0))); return [o.mx! * k, o.my! * k]; }
  if (o.kind === 'gear') { const a = 2 * Math.PI * (t / o.period! + (o.phase ?? 0)); return [o.mx! * Math.cos(a), o.my! * Math.sin(a)]; }
  return [0, 0];
}
/** Where a shutter is in its cycle, 0..1; it is solid while this is below `on`. */
export const shutterPhase = (o: Solid, t: number) => { const k = t / o.period! + (o.phase ?? 0); return k - Math.floor(k); };
export const windOn = (w: Wind, t: number) => { if (!w.period) return true; const k = t / w.period + (w.phase ?? 0); return k - Math.floor(k) < (w.on ?? 0.5); };
/** Crumble timer: 0 idle, 0..0.55 shaking, up to 3 gone, then it grows back. */
export const CRUMBLE = { shake: 0.55, back: 3 };
/** A ticker winds its key while this is below 0.55, then sprints. */
export const tickerPhase = (t: number, i: number) => ((t + i * 0.7) / 2) % 1;
/** Whether something tied to flower `i` is open yet. */
export const isOpen = (s: State, i: number | undefined, after = 0) => i === undefined || (s.glow[i] > 0 && s.woke[i] >= after);
/** Side undefined: on both sides of the mirror. */
const here = (s: State, o: { side?: Side }) => o.side === undefined || o.side === s.side;
export const isGone = (s: State, i: number) => {
  const o = level.solids[i];
  return !here(s, o) || !isOpen(s, o.wake, o.after) || (o.wax !== undefined && !waxSet(s.tallow, o.wax)) || (o.pulled !== undefined && pulled(s.folderol) < o.pulled) || (s.noon !== null && noonGone(s, i)) || ((o.kind === 'bramble' || o.kind === 'frost') && s.brambles[i]) || (o.kind === 'crumble' && s.crumble[i] > CRUMBLE.shake) || (o.kind === 'shutter' && shutterPhase(o, s.t) >= o.on!) || (o.kind === 'drift' && !driftFirm(o, s.t, s.sunk[i]));
};
/** The last argument of `solidOffset` for platform `i`. */
const sinceOf = (s: State, i: number) => { const l = level.solids[i].lamp; return l === undefined ? s.sunk[i] : s.woke[l]; };
const near = (s: State, x: number, y: number, rx: number, ry: number) => Math.abs(s.x - x) < rx && Math.abs(s.y + HERO.h / 2 - y) < ry;
const emit = (s: State, type: GameEvent['type'], x = s.x, y = s.y, i?: number, n?: number) => s.events.push({ type, x, y, i, n });
/** Which flowers close again where `fade` is set: all of them, but in World 3 only those that hold a water of their own. */
const fades = (i: number) => !isNight() || level.waters.some(w => w.wake === i);
const saying = (s: State): Emit => (type, x, y, i, n) => emit(s, type, x, y, i, n);

/** Lamps are back in their places; a tuck that lay rolled up is up again where it lives, unless it is gone for good. */
function tumblesBack(s: State) {
  const was = s.tumbles!; s.tumbles = newTumbles(!!s.kit)!; was.forEach(q => { if (q.tuck === undefined || q.hid) return; const i = level.spawns.findIndex((_, k) => tuckOf(s, k) === q.tuck), sp = level.spawns[i]; if (q.lost) return; Object.assign(s.enemies[i], { alive: true, x: sp.x, y: sp.y, vx: -1, vy: 0, roam: 0, home: undefined }); });
}
function respawn(s: State) {
  const p = s.post < 0 ? level.start : level.posts[s.post], out = s.hp <= 0;
  const py = p.y + aloft(p, s.t);
  Object.assign(s, { x: p.x, y: py, vx: 0, vy: 0, grounded: true, ride: -1, foot: -1, hill: -1, dashT: 0, canDash: true, safe: 1.5, stun: 0.25, jumping: false, wet: false, bob: 0, breath: TUNE.breath, side: 0, peak: py, chain: 0, slide: false, lint: [] }); if (s.tumbles) tumblesBack(s); troveBack(s);
  level.spawns.forEach((sp, i) => { if (sp.roams && s.enemies[i].alive) goHome(s, s.enemies[i], sp); });
  s.enemies.forEach((e, i) => { calmAiry(e, level.spawns[i]); calmCold(e, level.spawns[i]); calmReed(e, level.spawns[i]); calmDusk(e, level.spawns[i]); calmSeaFolk(e, level.spawns[i]); calmGlint(e, level.spawns[i]); calmVisitor(e, level.spawns[i]); if (e.down) e.down = 0; if (level.spawns[i].kind === 'shade') e.roam = e.held = e.stood = 0; });
  if (s.hp <= 0) { s.hp = 3; if (s.boss && s.boss.mode !== 'calm') s.boss = newBoss(); if (s.vigil && s.vigil.mode !== 'calm') s.vigil = { ...newVigil(), /** gentle: the suns already down stay down */ hp: s.gentle ? s.vigil.hp : 3 }; if (s.tallow && s.tallow.hp > 0) s.tallow = newTallow(s.gentle ? s.tallow.hp : 3); if (s.folderol && s.folderol.mode !== 'calm') s.folderol = newFolderol(s.gentle ? s.folderol.hp : 3); }
  s.sunk.fill(0); if (s.noon) noonBack(s, out);
  if (s.roll) s.roll = nightAtStop(Math.max(0, level.roll!.stops.findIndex(x => x > s.x)));
  if (s.kit) kitBack(s, out, saying(s));
  emit(s, 'respawn');
}
function hurt(s: State, fromX: number) {
  if (s.safe > 0) return;
  // A thimble takes one knock for him.
  const th = s.noon?.thimble; if (th?.on) { th.on = false; s.safe = s.gentle ? 3 : 1.5; s.chain = 0; s.vy = 9; s.vx = (s.x < fromX ? -1 : 1) * 3; s.grounded = false; s.ride = -1; s.jumping = false; emit(s, 'thimble-off'); return; }
  // So does a shade, whatever it is.
  if (s.kit) { const k = shaded(s, saying(s)); if (k) { if (k === 'took') Object.assign(s, { dashT: 0, chain: 0, vx: (s.x < fromX ? -1 : 1) * 5, vy: 8, safe: s.gentle ? 3 : 1.5, stun: 0.16, grounded: false, ride: -1, jumping: false, bob: 0 }); return; } }
  s.hp--; s.dashT = 0; s.chain = 0; emit(s, 'hurt');
  if (s.hp <= 0) { s.falls++; respawn(s); return; }
  s.vx = (s.x < fromX ? -1 : 1) * 7; s.vy = 8; s.safe = s.gentle ? 3 : 1.5; s.stun = 0.22; s.grounded = false; s.ride = -1; s.jumping = false; s.bob = 0;
}

/** The long row has him: bruised, but not in gentle mode or while he is safe, and set down at its post. */
function caught(s: State, post: number) {
  emit(s, 'caught'); s.chain = 0; if (!s.gentle && s.safe <= 0 && !shaded(s, saying(s)) && --s.hp <= 0) s.falls++;
  s.post = Math.max(-1, Math.min(level.posts.length - 1, post)); respawn(s);
}

/** Gentle mode: moves the hero to the next post. */
export function carry(s: State) { if (s.won || s.post + 1 >= level.posts.length) return false;
  // Where pools let the hero fly past a post without touching it, go on from where they stand, not back to the one they missed.
  let n = s.post + 1; while (level.gates && n + 1 < level.posts.length && level.posts[n].x < s.x - 1 && level.posts[n + 1].x > s.x) n++;
  s.post = n; s.hp = 3; s.untimed = true;
  // World 3: the sea lies there as it would have, had he walked.
  const t = s.noon?.tide, by = level.posts[n].keeps; if (t && by !== undefined) { t.kept = by; if (by >= 0) s.blooms[by] = true; }
  respawn(s);
  // Carried past the first flower, he has the rolling night all the same.
  if (s.roll && !s.blooms[0]) { s.blooms[0] = true; s.glow[0] = 1; }
  // The Ember Dash is not left behind.
  const d = level.dash; if (d && !s.hasDash && d.x < level.posts[s.post].x) { s.hasDash = true; emit(s, 'power', d.x, d.y); }
  return true;
}

const goHome = (s: State, e: Enemy, sp: Spawn) => Object.assign(e, { x: sp.x, y: sp.y + aloft(sp, s.t), vx: -1, vy: 0, roam: 0 });
/** Highest floor a sleepwalker may stand on between x0 and x1, no higher than it can step. Only what never goes away counts, and hills. */
function floorUnder(s: State, e: Enemy, x0: number, x1: number) {
  let top = -Infinity;
  for (const o of level.solids) if ((o.kind === 'ground' || o.kind === 'leaf' || o.kind === 'hill') && o.wake === undefined && (o.side === undefined || o.side === e.side) && o.x < x1 && o.x + o.w > x0) { const y = o.y + o.h + (o.kind === 'hill' ? hillRise(o, s.t) : 0); if (y <= e.y + ROAM.step) top = Math.max(top, y); }
  return top;
}
/** Whether its next step that way ends on a floor, with no wall and no thorns there. */
function clear(s: State, e: Enemy, sp: Spawn, dir: number) {
  const x = e.x + dir * ROAM.toe, on = (o: { side?: Side }) => o.side === undefined || o.side === e.side;
  if (level.solids.some((o, i) => (o.kind === 'ground' || o.kind === 'hill' || o.kind === 'bramble' && !s.brambles[i] || (o.kind === 'hatch' || o.kind === 'sill') && !isGone(s, i)) && on(o) && isOpen(s, o.wake, o.after) && o.x < x && o.x + o.w > x && o.y + o.h + (o.kind === 'hill' ? hillRise(o, s.t) : 0) > e.y + ROAM.step && o.y < e.y + 0.9)) return false;
  const top = floorUnder(s, e, x - 0.01, x + 0.01);
  return top >= e.y - (sp.roams === 'drops' ? ROAM.drop : ROAM.step) && !level.thorns.some(h => on(h) && x > h.x - 0.1 && x < h.x + h.w + 0.1 && h.y < top + 1 && h.y + h.h > top);
}
function roam(s: State, e: Enemy, sp: Spawn, i: number) {
  const off = (x: number, y: number) => Math.abs(s.x - x) > ROAM.far || Math.abs(s.y - y) > ROAM.high;
  // Whoever stands on a hill rides it, asleep or awake.
  if (hills.length && !e.vy) { const y = floorUnder(s, e, e.x - 0.25, e.x + 0.25); if (e.y - y < ROAM.step) e.y = y; }
  if (!e.roam) {
    // It leaves a hero alone who has just come back or been hurt.
    if (!e.alive || s.won || s.safe > 0 || level.gates && s.side !== e.side || Math.abs(s.x - e.x) > ROAM.see || s.y - e.y > ROAM.level || e.y - s.y > (sp.roams === 'drops' ? ROAM.drop + 0.5 : ROAM.level)) return;
    e.vx = s.x < e.x ? -1 : 1; e.roam = DT; emit(s, 'stir', e.x, e.y, i); return;
  }
  // Only where nobody can see it go.
  if (e.alive && off(e.x, e.y) && off(sp.x, sp.y)) { goHome(s, e, sp); return; }
  e.roam += DT; if (e.roam < ROAM.start) return;
  const top = floorUnder(s, e, e.x - 0.25, e.x + 0.25);
  // (`vy` below 0: something has made it hop.)
  if (e.y > top + ROAM.step || e.vy > 0 && e.y > top || e.vy < 0) { e.vy = Math.min(ROAM.fall, e.vy + 20 * DT); e.y = Math.max(top, e.y - e.vy * DT); if (e.y === top) e.vy = 0; return; }
  e.y = top; e.vy = 0; if (!e.alive || s.won) return;
  if (!clear(s, e, sp, e.vx)) { if (!clear(s, e, sp, -e.vx)) return; e.vx = -e.vx; }
  e.x += e.vx * (ROAM.speed[sp.kind] ?? ROAM.usual) * DT;
}

export function step(s: State, inp: Input) {
  const T = TUNE;
  s.events.length = 0; if (s.kit?.over) return; survey(); const raw = inp;
  if (s.kit) { inp = kitBefore(s, inp, saying(s)); if (s.kit.late) { s.hp = 0; s.falls++; respawn(s); return; } }
  const t0 = s.t; s.t += DT;
  if (!s.won) s.playTime += DT;
  if (level.pipes && stepPipes(s, inp, saying(s))) return;
  const low = s.duck && pressedDown(s); s.duck = low || !!inp.duck && s.grounded && !s.won && s.stun <= 0;
  const move = s.won || s.stun > 0 || s.duck && !low ? 0 : Math.max(-1, Math.min(1, inp.x)) * (low ? CREEP : 1);
  const jump = inp.jump && !s.won, dash = inp.dash && !s.won;
  const jumpEdge = jump && !s.prevJump, dashEdge = dash && !s.prevDash;
  s.prevJump = jump; s.prevDash = dash;
  for (const k of ['safe', 'stun', 'dashCool', 'coyote', 'buffer', 'bob'] as const) if (s[k] > 0) s[k] = Math.max(0, s[k] - DT);
  if (jumpEdge && !low) s.buffer = T.buffer;

  // Water: slow, floaty, and every press is a stroke.
  const wasWet = s.wet, mid = s.y + HERO.h * 0.45, sea = s.noon?.tide?.h ?? -Infinity;
  const pool = mid < sea ? { y: -999, h: 999 + sea } : level.waters.find(w => (w.period || w.rain ? inDew(w, s.x, mid, s.t) : s.x > w.x && s.x < w.x + w.w && mid > w.y && mid < w.y + w.h) && isOpen(s, w.wake));
  /** Its surface where he is, and whether it is honey. */ const brim = pool && ('period' in pool || 'rain' in pool) ? dewTop(pool, s.x, s.t) : pool ? pool.y + pool.h : 0, thick = !!pool && 'thick' in pool && !!pool.thick;
  s.wet = !!pool;
  if (s.wet !== wasWet && Math.abs(s.vy) > 3) emit(s, 'splash', s.x, pool ? brim : s.y);
  const under = !!pool && s.y + HERO.h * 0.85 < brim;
  if (pool && 'mx' in pool) { const [dx, dy] = dewMove(pool, t0, s.t); s.x += dx; s.y += dy; }
  if (under && !level.tide && !level.calm && !breathless(s) && !level.bubbles.some(b => Math.abs(b.x - s.x) < 1 && s.y > b.y - 0.5 && s.y < b.y + 3.5)) {
    const was = s.breath; s.breath -= DT; if (s.breath < 3 && Math.floor(s.breath) !== Math.floor(was)) emit(s, 'gasp');
    if (s.breath <= 0) { s.breath = 3; if (s.safe <= 0) { hurt(s, s.x); if (s.hp <= 0) return; } }
  } else { if (s.breath < TUNE.breath - 2) emit(s, 'breathe'); s.breath = TUNE.breath; }
  if (s.wet && !under && !s.jumping) s.bob = T.coyote; else if (under) s.bob = 0;
  let gustX = 0, lift = 0, draw = 0;
  for (const w of level.winds) if (s.x > w.x && s.x < w.x + w.w && s.y + 0.5 > w.y && s.y + 0.5 < w.y + w.h && windOn(w, s.t) && isOpen(s, w.wake)) {
    // A draught takes hold of him only in the sea, and there of his feet as well; a gust along the floor only of feet that stand on it.
    if (w.sea ? !s.wet : w.ground && !s.grounded) continue;
    gustX += (w.vx ?? 0) * (w.sea && s.grounded ? 1 / 0.45 : 1); if (w.sea) draw = w.vy ?? draw; else lift = Math.max(lift, w.vy ?? 0);
  }

  if (s.roll) {
    const v = s.roll.v; rollOn(s); const n = s.roll;
    if (!v && n.v) emit(s, 'roll', n.x, level.roll!.y); else if (v && !n.v) emit(s, 'rest', n.x, level.roll!.y, n.leg);
    if (n.x !== n.px) level.solids.forEach((o, i) => { if (o.kind !== 'trestle') return; const a = standing(o, n.px) > ROLL.rise / 2, b = standing(o, n.x) > ROLL.rise / 2; if (a !== b) emit(s, a ? 'kneel' : 'rise', o.x + o.w / 2, o.y + o.h, i); });
  }
  // Riding: the ferry carries whoever stands on it.
  const sunk0 = s.ride >= 0 ? s.sunk[s.ride] : 0; for (let i = 0; i < level.solids.length; i++) if (level.solids[i].sways !== undefined) s.sunk[i] = driftClock(level.solids[i], s.sunk[i], s.ride === i, DT);
  if (s.noon) stepNoon(s, DT, saying(s));
  if (s.ride >= 0 && !isNoonKind(level.solids[s.ride])) {
    const o = level.solids[s.ride], up = sinceOf(s, s.ride), a = solidOffset(o, t0, s.roll?.px, o.lamp === undefined ? sunk0 : up - DT), b = solidOffset(o, s.t, s.roll?.x, up);
    s.x += b[0] - a[0]; s.y += b[1] - a[1];
  }
  for (const i of hills) { const o = level.solids[i]; if (Math.abs(o.x + o.w / 2 - s.x) > HILL.hear) continue; const a = hillPhase(o, t0), b = hillPhase(o, s.t); if (b < a) emit(s, 'inhale', o.x + o.w / 2, o.y + o.h, i); else if (a < HILL.in && b >= HILL.in) emit(s, 'exhale', o.x + o.w / 2, o.y + o.h + o.my!, i); }
  if (isNoon() || isNight() || isTall() || isAiry() || isCold() || isPiped() || isDusk()) level.solids.forEach((o, i) => { if (o.wake !== undefined && s.glow[o.wake] > 0 && s.woke[o.wake] >= (o.after ?? 0) && s.woke[o.wake] - DT < (o.after ?? 0)) emit(s, 'open', o.x + o.w / 2, o.y + o.h, i); });
  for (let i = 0; i < level.solids.length; i++) if (s.crumble[i] > 0) { s.crumble[i] += DT; if (s.crumble[i] > CRUMBLE.back) s.crumble[i] = 0; }

  if (move) s.face = move > 0 ? 1 : -1;
  if (dashEdge && s.hasDash && s.canDash && s.dashCool <= 0 && s.stun <= 0) {
    s.dashT = T.dashTime; s.dashCool = T.dashTime + T.dashCool; s.dashDir = s.face; s.canDash = false; s.jumping = false; emit(s, 'dash');
  }
  const slopes = slopesOf(), sliding = slopes.length > 0 && slide(s, inp, saying(s));
  if (s.dashT > 0) {
    s.dashT -= DT; s.vx = s.dashDir * T.dashSpeed; s.vy = 0;
    if (s.dashT <= 0) s.vx = s.dashDir * T.speed;
  } else if (s.stun <= 0 && !sliding) {
    const goal = move * (slopes.length ? paceUp(s, move) : 1) * paceOf(s) * slower(s) * (s.wet ? T.swimSpeed * (thick ? HONEY.speed : 1) : T.speed) + gustX * (s.grounded ? 0.45 : 1) + beltOf(s), a = (s.grounded ? grip(s, move, move ? T.accel : T.friction) * gripOf(s, move, saying(s)) : T.airAccel) * DT;
    s.vx += Math.max(-a, Math.min(a, goal - s.vx));
  }
  if ((s.wet || (s.bob > 0 && !s.grounded)) && s.buffer > 0 && s.dashT <= 0 && s.stun <= 0) {
    // Near the surface a stroke becomes a leap out of the water.
    s.vy = under ? T.stroke * (thick ? HONEY.stroke : 1) : T.leap; s.grounded = false; s.ride = -1; s.coyote = 0; s.bob = 0; s.buffer = 0; s.jumping = !under; emit(s, under ? 'stroke' : 'jump');
  } else if (s.buffer > 0 && (s.grounded || s.coyote > 0) && s.dashT <= 0 && s.stun <= 0) {
    // A hill that is breathing in throws whoever jumps off it.
    const h = s.hill, push = h < 0 ? 0 : hillPush(level.solids[h], s.t);
    s.vy = (T.jump + leapOf(s)) * lighter(s) + push; s.grounded = false; s.ride = s.hill = -1; s.coyote = 0; s.buffer = 0; s.jumping = true; emit(s, 'jump'); if (push > 0.5) emit(s, 'thrown', s.x, s.y, h, hillThrow(level.solids[h], s.t));
  }
  if (s.dashT <= 0) {
    let g = T.gravity;
    if (s.vy < 0) g *= T.fall; else if (s.jumping && !jump) g *= T.cut;
    if (Math.abs(s.vy) < 2 && jump) g *= 0.55;
    if (s.wet && draw) {
      s.vy += Math.max(-TIDE.pull * DT, Math.min(TIDE.pull * DT, draw - s.vy));
      // At the top of a chimney it throws him out.
      if (draw > 0 && !under && level.tide) { if (s.vy < TIDE.throws - 1) emit(s, 'chimney'); s.vy = Math.max(s.vy, TIDE.throws); s.jumping = false; s.canDash = true; }
    } else if (s.wet) { s.vy -= (under ? 11 : 20) * DT; s.vy = Math.max(-T.sink * (thick ? HONEY.sink : 1), s.vy); if (s.vy < -T.sink * 0.98 || s.vy > 0) s.vy *= 1 - 0.6 * DT; }
    else if (lift > 0) { s.jumping = false; s.canDash = true; s.vy = s.vy < lift ? Math.min(lift, s.vy + 46 * DT) : s.vy - g * 0.5 * DT; }
    else s.vy = Math.max(-T.maxFall, s.vy - g * DT);
  }
  if (s.kit) kitAir(s, inp, jumpEdge, under, !!draw, saying(s)); if (s.trove) hang(s, inp, saying(s));

  // Move and collide, one axis at a time.
  const hw = HERO.w / 2, tall = heightOf(s);
  const eachSolid = (f: (o: Solid, x: number, y: number, i: number) => void) => {
    for (let i = 0; i < level.solids.length; i++) {
      const o = level.solids[i];
      // Measured where it is now: a sheep that has carried him far from its place in the level data is still under him.
      if (s.noon && isNoonKind(o)) { const [nx, ny] = noonAt(s, i), x = o.x + nx; if (x <= s.x + 18 && x + o.w >= s.x - 18 && !isGone(s, i)) f(o, x, o.y + ny, i); continue; }
      if (o.x > s.x + 18 || o.x + o.w < s.x - 18 || isGone(s, i)) continue;
      const [ox, oy] = solidOffset(o, s.t, s.roll?.x, sinceOf(s, i)); f(o, o.x + ox, o.y + oy, i);
    }
  };
  const xPrev = s.x; s.x += s.vx * DT;
  eachSolid((o, x, y, i) => {
    if (o.kind !== 'ground' && o.kind !== 'bramble' && o.kind !== 'hill' && o.kind !== 'hatch' && o.kind !== 'sill' && o.kind !== 'grow' && o.kind !== 'frost' && o.kind !== 'plug' && !(o.kind === 'unseen' && s.brambles[i])) return;
    if (s.x + hw <= x || s.x - hw >= x + o.w || s.y >= y + o.h - 0.001 || s.y + tall <= y + 0.001 || slopes.length && goesOn(s, o)) return;
    if (o.kind === 'frost' && s.dashT > 0) { s.brambles[i] = true; s.canDash = true; emit(s, 'melt', x + o.w / 2, y + o.h / 2, i); return; }
    if (o.kind === 'bramble' && s.dashT > 0) { s.brambles[i] = true; s.canDash = true; emit(s, 'burst', x + o.w / 2, y + o.h / 2, i); return; }
    // Forgive toes that clip a ledge.
    if (o.kind !== 'bramble' && y + o.h - s.y < 0.22 && s.vy <= 2) { s.y = y + o.h; return; }
    if (o.kind === 'hill' && !s.grounded && y + o.h - s.y < HILL.shoulder && s.vy <= 2 && move * (x + o.w / 2 - s.x) > 0) { s.vy = Math.sqrt(2 * T.gravity * (y + o.h - s.y + 0.15)); s.jumping = false; }
    s.x = s.x < x + o.w / 2 ? x - hw : x + o.w + hw; s.vx = 0; s.dashT = 0;
  });
  if (s.trove) blockX(s, xPrev, tall);
  const yPrev = s.y, was = s.grounded, vyIn = s.vy;
  s.y += s.vy * DT; s.grounded = false; const rode = s.ride; s.ride = -1;
  eachSolid((o, x, y, i) => {
    if (o.kind === 'slope' || s.x + hw <= x || s.x - hw >= x + o.w) return;
    if (o.kind === 'unseen' && !s.brambles[i]) { if (s.vy > 0 && yPrev + tall <= y + 0.05 && s.y + tall > y) { s.brambles[i] = true; s.y = y - tall; s.vy = 0; emit(s, 'found', x + o.w / 2, y + o.h, i); } return; }
    const top = y + o.h, slack = rode === i ? 0.12 : 0.06, moves = s.noon !== null && isNoonKind(o), rose = moves ? y - o.y - noonAt(s, i, true)[1] : 0;
    // A hoist may come up under someone who is still rising, but slower than it. So may World 2's things, and whoever was above one before it rose has not passed through it.
    if (s.vy <= (o.kind === 'hoist' ? hoistSpeed(o, s.woke[o.lamp!]) : Math.max(0, rose / DT)) && yPrev >= top - Math.max(0, rose) - slack && s.y <= top + (rode === i ? 0.03 : 0)) {
      s.y = top; s.vy = 0; s.grounded = true; s.foot = i; if (o.kind === 'ferry' || o.kind === 'gear' || o.kind === 'trestle' || o.kind === 'hill' || o.kind === 'drift' || o.kind === 'hoist' || moves) s.ride = i;
      if (moves && rode !== i) noonLand(s, i, saying(s));
      if (o.kind === 'crumble' && s.crumble[i] === 0) { s.crumble[i] = DT; emit(s, 'crumble', x + o.w / 2, top, i); }
    } else if ((o.kind === 'ground' || o.kind === 'bramble' || o.kind === 'hill' || o.kind === 'hatch' || o.kind === 'sill' || o.kind === 'grow' || o.kind === 'frost' || o.kind === 'plug' || o.kind === 'unseen') && s.vy > 0 && yPrev + tall <= y + 0.05 && s.y + tall > y) { s.y = y - tall; s.vy = 0; }
  });
  if (slopes.length) onSlopes(s, was); if (s.trove) blockY(s, yPrev, tall, saying(s));
  if ((s.grounded && !s.slide) || s.wet) s.chain = 0;
  if (s.grounded) { s.hill = hills.includes(s.ride) ? s.ride : -1; s.canDash = true; s.jumping = false; s.coyote = T.coyote; if (!was && vyIn < -4) emit(s, 'land'); }
  if (s.trove && s.trove.room >= 0) { if (stepTrove(s, inp, saying(s))) { kitAct(s, raw, groundFor(s), saying(s)); if (s.trove.room >= 0) { kitAfter(s, saying(s)); return; } } }
  // The mirror gives back the height you fell from.
  if (level.gates) {
    s.peak = s.grounded ? s.y : Math.max(s.peak, s.y);
    if (!s.grounded && s.vy < 0 && s.y <= -0.05 && level.gates.some(g => s.x > g.x && s.x < g.x + g.w)) {
      s.vy = Math.sqrt(2 * T.gravity * Math.max(MIRROR.low, Math.min(MIRROR.high, s.peak))); s.side = s.side ? 0 : 1; s.y = s.peak = 0; s.jumping = false; s.canDash = true; s.coyote = 0; emit(s, 'cross', s.x, 0, s.side);
    }
  }

  if (s.noon && !s.won) { const t = noonTouch(s, saying(s)); if (typeof t === 'number') hurt(s, t); else if (t) caught(s, t.post); }

  if (s.slide) slideInto(s, saying(s));
  stepLint(s, DT, saying(s));
  if (s.trove && s.trove.room < 0 && stepTrove(s, inp, saying(s))) { kitAfter(s, saying(s)); return; }
  // Creatures
  for (let i = 0; i < s.enemies.length; i++) {
    const e = s.enemies[i], sp = level.spawns[i];
    if (sp.kind === 'stamper') { if (stepStamper(s, e, sp, DT, () => roam(s, e, sp, i), (type, x, y) => emit(s, type, x, y, i))) hurt(s, e.x); continue; }
    if (sp.kind === 'shade') { if (stepShade(s, e, sp, DT, (type, x, y) => emit(s, type, x, y, i)) && !s.won) hurt(s, e.x); continue; }
    if (isCupboard(sp)) { if (stepCupboard(s, e, sp, i, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isAiryKind(sp)) { if (stepAiry(s, e, sp, i, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isColdKind(sp)) { if (stepCold(s, e, sp, i, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isReed(sp)) { if (stepReed(s, e, sp, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isDuskKind(sp)) { if (stepDusk(s, e, sp, i, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isSeaFolk(sp)) { const t = stepSeaFolk(s, e, sp, DT, (type, x, y, k, n) => emit(s, type, x, y, k ?? i, n)); if (t === 'hurt' && !s.won) hurt(s, e.x); else if (t === 'gulp') { caught(s, s.post); break; } continue; }
    if (isRoly(sp)) { if (stepRoly(s, e, sp, DT, (type, x, y) => emit(s, type, x, y, i))) hurt(s, e.x); continue; }
    if (isVisitor(sp)) { if (stepVisitor(s, e, sp, i, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (isGlint(sp)) { if (stepGlint(s, e, sp, DT, (type, x, y, _i, n) => emit(s, type, x, y, i, n)) && !s.won) hurt(s, e.x); continue; }
    if (s.roll) nod(s, e); const nap = napping(s, e); if (nap) e.roam = 0; else if (sp.roams) roam(s, e, sp, i);
    if (!e.alive || !sp.roams && Math.abs(sp.x - s.x) > 26) continue;
    if (sp.roams) { /* has walked already */ }
    else if (sp.kind === 'moth' || sp.kind === 'drifter') { const px = e.x; e.x = sp.x + Math.sin(s.t * 1.1 + i) * sp.range; e.y = sp.y + Math.sin(s.t * 2.3 + i) * 0.7; e.vx = e.x > px ? 1 : -1; }
    else if (sp.kind === 'kitefish') { e.x = sp.x + Math.sin(s.t * 0.8 + i) * 0.6; e.y = sp.y + Math.sin(s.t * 1.5 + i) * sp.range; e.vx = s.x > e.x ? 1 : -1; }
    else if (sp.kind === 'skimmer') { const w = Math.sin(s.t * 1.5 + i); e.side = w > 0 ? 0 : 1; e.y = sp.y + Math.abs(w) * sp.range; e.x = sp.x + Math.sin(s.t * 1.5 + i + 1.57) * 0.9; e.vx = Math.cos(s.t * 1.5 + i + 1.57) < 0 ? -1 : 1; }
    else {
      const k = tickerPhase(s.t, i), v = sp.kind === 'snuffer' || sp.kind === 'squint' || sp.kind === 'bolster' ? 1.7 : sp.kind === 'skater' || sp.kind === 'peep' || sp.kind === 'cup' ? 3.4 : k < 0.55 ? 0 : 5.5;
      e.x += e.vx * v * DT; if (hills.length) e.y = sp.y + aloft(sp, s.t); if (slopes.length) e.y = layOf(s).floor(e.x, e.y - 0.5, e.y + 0.5) ?? e.y;
      const h = e.home ?? sp.x, r = e.home === undefined ? sp.range : Math.min(1.2, sp.range); if (e.x < h - r) e.vx = 1; else if (e.x > h + r) e.vx = -1;
    }
    const tuck = tuckOf(s, i); if (tuck >= 0 && !sp.roams && !hills.length) e.y = e.home === undefined ? flutter(s, tuck, sp.y) : e.y;
    const dx = Math.abs(s.x - e.x), dy = s.y - e.y, big = sizeOf(s, sp);
    if (s.won || e.side !== s.side && level.gates || dx > (big > 1 ? 0.4 + 0.42 * big : 0.75) || dy > 0.95 * big || dy < -HERO.h) continue;
    if (s.dashT > 0 && tuck >= 0 && tuckHit(s, tuck, i, true, saying(s))) { /* stepTumbles lights it with this very dash */ }
    else if (s.dashT > 0) { e.alive = false; s.canDash = true; emit(s, 'stomp', e.x, e.y, i); }
    else if (s.vy < 0 && dy > 0.3 * big * big && !(sp.sharp && !inPool(s, e.x, e.y))) {
      const kept = tuck >= 0 && tuckHit(s, tuck, i, false, saying(s)); if (!kept) e.alive = false; s.vy = jump ? (big > 1 ? 18 : 15.5) : 10.5; s.jumping = false; s.canDash = true; s.dashCool = 0; if (!kept) emit(s, 'stomp', e.x, e.y, i, ++s.chain);
    // Two walkers may be in one place by now: a bounce off one must not end in the other.
    } else if (!nap && (!(isNoon() || isNight() || isTall() || isAiry() || isCold() || isPiped() || isDusk()) || !s.chain || s.vy <= 0 || dy < 0.3)) hurt(s, e.x);
  }
  if (s.kit) kitAct(s, raw, groundFor(s), saying(s));
  if (s.tumbles) stepTumbles(s, layOf(s), saying(s));
  if (s.boss) {
    const b = s.boss, a = level.boss!;
    const hit = stepBoss(s, b, DT, (type, x, y) => emit(s, type, x, y), HERO.h);
    if (hit === 'hurt') hurt(s, b.x);
    else if (hit === 'bounce') { s.vy = 13; s.vx = (s.x < b.x ? -1 : 1) * 6; s.dashT = 0; s.grounded = false; s.jumping = false; s.canDash = true; s.safe = Math.max(s.safe, 0.8); }
    if (s.x > a.x1 - 0.5) s.x = a.x1 - 0.5;
    // The arena holds the hero until she is calm.
    if (b.mode !== 'calm' && b.mode !== 'sleep' && s.x > a.x0 - 1) s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x));
  }
  if (s.vigil) {
    const v = s.vigil, a = level.boss!;
    if (stepVigil(s, v, DT, (type, x, y, i) => emit(s, type, x, y, i))) hurt(s, v.px);
    if (v.mode !== 'calm' && v.mode !== 'sleep' && s.x > a.x0 - 1) s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x));
  }
  if (s.tallow) {
    const v = s.tallow, a = level.boss!, from = stepTallow(s, v, DT, HERO.h, yPrev, (type, x, y, i) => emit(s, type, x, y, i));
    if (v.on) { s.canDash = true; s.jumping = false; s.coyote = T.coyote; s.chain = 0; if (!was && vyIn < -4) emit(s, 'land'); }
    if (from !== null) hurt(s, from);
    if (s.x > a.x1 - 0.5) s.x = a.x1 - 0.5;
    if (v.mode !== 'calm' && v.mode !== 'sleep' && s.x > a.x0 - 1) s.x = Math.max(a.x0 + 0.5, s.x);
  }
  if (s.folderol) {
    const v = s.folderol, a = level.boss!, from = stepFolderol(s, v, DT, HERO.h, (type, x, y, n) => emit(s, type, x, y, undefined, n));
    if (from !== null) hurt(s, from);
    if (v.mode !== 'calm' && v.mode !== 'sleep' && s.x > a.x0 - 1) s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x));
  }
  if (!s.noon?.thimble?.on) for (const h of level.thorns) if (here(s, h) && s.x + hw > h.x + 0.1 && s.x - hw < h.x + h.w - 0.1 && s.y < h.y + h.h - 0.1 && s.y > h.y - 1) hurt(s, s.x - s.vx);
  level.drums.forEach((d, i) => {
    if (s.vy <= 0 && Math.abs(s.x - d.x) < 0.95 && s.y < d.y + 0.55 && s.y > d.y - 0.2 && s.dashT <= 0) {
      s.vy = T.drum; s.y = d.y + 0.55; s.grounded = false; s.jumping = false; s.canDash = true; s.coyote = 0; emit(s, 'drum', d.x, d.y, i);
    }
  });

  if (s.house) { const from = stepHouse(s, s.house, inp, !was && s.grounded ? -vyIn : 0, DT, (type, x, y, i, n) => emit(s, type, x, y, i, n)); if (from !== undefined) hurt(s, from); }

  if (s.secret) stepSecret(s, s.secret, saying(s));

  // Things to touch
  level.blooms.forEach((b, i) => {
    // Nobody jumps over the flower that lets the rolling night out.
    if ((near(s, b.x, b.y + 1 + liftOf(s, b), 0.9, s.roll && !i ? 6 : 1.6) || s.tumbles && wakes(s, b.x, b.y)) && s.side === 0 && !isBud(s, i)) {
      if (s.glow[i] <= 0) {
        s.canDash = true; emit(s, s.blooms[i] ? 'wake' : 'bloom', b.x, b.y + liftOf(s, b), i); s.blooms[i] = true;
        if (b.tide && s.noon?.tide) call(s, i, saying(s)); level.winds.forEach((w, k) => { if (w.sea && w.wake === i) emit(s, 'draw', w.x + w.w / 2, w.y + w.h / 2, k); });
        level.solids.forEach((o, k) => { if (o.kind === 'hoist' && o.lamp === i) emit(s, 'hoist', o.x + o.w / 2, o.y + o.h, k); });
        level.spawns.forEach((sp, k) => { if (sp.wake === i && s.enemies[k].alive) { s.enemies[k].alive = false; emit(s, 'stomp', s.enemies[k].x, s.enemies[k].y, k); } });
      }
      s.glow[i] = level.fade ?? 1;
    }
    if (s.glow[i] > 0) { s.woke[i] += DT; if (level.fade && fades(i) && !s.won && (s.glow[i] -= DT) <= 0) { s.glow[i] = s.woke[i] = 0; emit(s, 'fade', b.x, b.y, i); } }
  });
  if (!turned(s)) level.motes.forEach((m, i) => { if (!s.motes[i] && here(s, m) && (m.ice === undefined || s.brambles[m.ice]) && near(s, m.x, m.y, 0.75, 0.9)) { s.motes[i] = true; emit(s, 'mote', m.x, m.y, i); } });
  level.relics.forEach((m, i) => { if (!s.relics[i] && here(s, m) && near(s, m.x, m.y, 0.8, 1)) { s.relics[i] = true; s.hp = 3; emit(s, 'relic', m.x, m.y, i); } });
  // Landing just past a post lights it too, so a long jump never skips a checkpoint.
  level.posts.forEach((p, i) => { if (i > s.post && s.side === 0 && (near(s, p.x, p.y + 1 + aloft(p, s.t), 0.9, 1.6) || (s.grounded && s.x > p.x && s.x < p.x + 7 && Math.abs(s.y - p.y - aloft(p, s.t)) < 0.1))) { s.post = i; if (s.noon?.tide) s.noon.tide.kept = s.noon.tide.by; if (s.hp < 3) s.hp++; emit(s, 'post', p.x, p.y + aloft(p, s.t), i); } });
  const p = level.dash; if (p && !s.hasDash && near(s, p.x, p.y + 1, 0.9, 1.4)) { s.hasDash = true; emit(s, 'power', p.x, p.y); }
  if (!s.won && s.grounded && s.side === 0 && !s.secret?.back && (!s.boss || s.boss.mode === 'calm') && (!s.vigil || s.vigil.mode === 'calm') && (!s.tallow || s.tallow.mode === 'calm') && (!s.folderol || s.folderol.mode === 'calm') && (!s.noon || noonOver(s)) && near(s, level.goal.x, level.goal.y + 1, 0.8, 1.6)) { s.won = true; s.vx = 0; s.dashT = 0; emit(s, 'win', level.goal.x, level.goal.y); }
  if (!s.won && (s.y < level.floor || level.floors?.some(f => s.x > f.x0 && s.x < f.x1 && s.y < f.y))) {
    emit(s, 'fall'); if (!s.gentle) s.hp--; if (s.hp <= 0) s.falls++;
    respawn(s);
  }
  if (s.kit) kitAfter(s, saying(s));
}
/** What his sparks run along and break: every platform where it is now. */
const HARD = new Set<Solid['kind']>(['ground', 'leaf', 'hill', 'hatch', 'sill', 'grow', 'frost', 'bramble', 'plug', 'tone', 'soot', 'tile', 'ferry', 'gear', 'trestle', 'hoist', 'crumble', 'shutter']), SOLID = new Set<Solid['kind']>(['ground', 'hill', 'hatch', 'sill', 'grow', 'plug']);
function groundFor(s: State): Ground {
  const place = (i: number): [number, number] => { const o = level.solids[i], [dx, dy] = s.noon && isNoonKind(o) ? noonAt(s, i) : solidOffset(o, s.t, s.roll?.x, sinceOf(s, i)); return [o.x + dx, o.y + dy]; };
  return {
    at(px, py) { let top: number | null = null; for (let i = 0; i < level.solids.length; i++) { const o = level.solids[i]; if (o.kind === 'slope') { const t = slopeTop(o, px); if (px > o.x && px < o.x + o.w && py > o.y && py < t && !isGone(s, i)) top = Math.max(top ?? -Infinity, t); continue; } if (!HARD.has(o.kind) || o.x > px + 14 || o.x + o.w < px - 14 || isGone(s, i)) continue; const [x, y] = place(i); if (px <= x || px >= x + o.w || py >= y + o.h || py <= (SOLID.has(o.kind) ? y : Math.max(y, y + o.h - 0.42))) continue; top = Math.max(top ?? -Infinity, y + o.h); } const b = s.trove ? blockAt(s, px, py) : null; return b === null ? top : Math.max(top ?? -Infinity, b); },
    soft(px, py, r) { return level.solids.flatMap((o, i) => ((o.kind === 'bramble' || o.kind === 'frost') && !isGone(s, i) && px + r > o.x && px - r < o.x + o.w && py + r > o.y && py - r < o.y + o.h ? [i] : [])); },
  };
}
/** What tumblelamps roll on and turn round at. */
const WALLS = new Set<Solid['kind']>([...SOLID, 'bramble', 'frost']);
function layOf(s: State): Lay {
  const at = (o: Solid, i: number) => { const [dx, dy] = s.noon && isNoonKind(o) ? noonAt(s, i) : solidOffset(o, s.t, s.roll?.x, sinceOf(s, i)); return [o.x + dx, o.y + dy] as const; };
  return {
    floor(x, y0, y1) { let top: number | null = null; for (let i = 0; i < level.solids.length; i++) { const o = level.solids[i], face = o.kind === 'slope'; if (!face && !HARD.has(o.kind) || o.x > x + 14 || o.x + o.w < x - 14 || isGone(s, i)) continue; const [px, py] = at(o, i); if (x < px || x > px + o.w) continue; const t = face ? slopeTop(o, x) : py + o.h; if (t >= y0 && t <= y1) top = Math.max(top ?? -Infinity, t); } const b = s.trove ? blockFloor(s, x, y0, y1) : null; return b === null ? top : Math.max(top ?? -Infinity, b); },
    wall(x, y) { return level.solids.findIndex((o, i) => { if (!WALLS.has(o.kind) || o.x > x + 14 || o.x + o.w < x - 14 || isGone(s, i)) return false; const [px, py] = at(o, i); return x > px && x < px + o.w && y > py && y < py + o.h; }); },
  };
}
