/** What a level is, and which one is being played. */
import { orchard } from './levels/orchard';
import { downs } from './levels/downs';
import { sorting } from './levels/sorting';
import { fall } from './levels/fall';
import { glasshouse } from './levels/glasshouse';
import { harbor } from './levels/harbor';
import { nest } from './levels/nest';
import { hauler } from './levels/hauler';
import { reef } from './levels/reef';
import { flats } from './levels/flats';
import { legs } from './levels/legs';
import { hours } from './levels/hours';
import { stare } from './levels/stare';
import { sheep } from './levels/sheep';
import { folds } from './levels/folds';
import { stones } from './levels/stones';
import { toes } from './levels/toes';
import { town } from './levels/town';
import { beds } from './levels/beds';
import { ferry } from './levels/ferry';
import { doors } from './levels/doors';
import { upstairs } from './levels/upstairs';
import { pears } from './levels/pears';
import { letters } from './levels/letters';
import { market } from './levels/market';
import { gorge } from './levels/gorge';
import { cloaks } from './levels/cloaks';
import { stairs } from './levels/stairs';
import { fathom } from './levels/fathom';
import { grass } from './levels/grass';
import { dew } from './levels/dew';
import { pots } from './levels/pots';
import { comb } from './levels/comb';
import { roots } from './levels/roots';
import { clocks } from './levels/clocks';
import { weather } from './levels/weather';
import { sizes } from './levels/sizes';
import { tobias } from './levels/tobias';
import { green } from './levels/green';
import { chute } from './levels/chute';
import { pins } from './levels/pins';
import { mangle } from './levels/mangle';
import { winding } from './levels/winding';
import { airers } from './levels/airers';
import { suds } from './levels/suds';
import { geese } from './levels/geese';
import { linen } from './levels/linen';
import { copper } from './levels/copper';
import { burrs } from './levels/burrs';
import { skyline } from './levels/skyline';
import { flatiron } from './levels/flatiron';
import { rink } from './levels/rink';
import { flurry } from './levels/flurry';
import { panes } from './levels/panes';
import { cellar } from './levels/cellar';
import { pillars } from './levels/pillars';
import { burrow } from './levels/burrow';
import { under } from './levels/under';
import { slope } from './levels/slope';
import { breath } from './levels/breath';
import { knolls } from './levels/knolls';
import { blue } from './levels/blue';
import { still } from './levels/still';
import { works } from './levels/works';
import { sledge } from './levels/sledge';
import { mouths } from './levels/mouths';
import { twice } from './levels/twice';
import { bright } from './levels/bright';
import { deep } from './levels/deep';
import { maze } from './levels/maze';
import { reeds } from './levels/reeds';
import { windchest } from './levels/windchest';
import { contrary } from './levels/contrary';
import { thistles } from './levels/thistles';
import { choir } from './levels/choir';
import { cracks } from './levels/cracks';
import { lowrank } from './levels/lowrank';
import { last } from './levels/last';
import { bellows } from './levels/bellows';
import { engines } from './levels/engines';
import { barges } from './levels/barges';
import { grasp } from './levels/grasp';
import { grope } from './levels/grope';
import { clutch } from './levels/clutch';
import { balloons } from './levels/balloons';
import { ashes } from './levels/ashes';
import { quicksoot } from './levels/quicksoot';
import { halves } from './levels/halves';
import { greatengine } from './levels/greatengine';
import { darkhouse } from './levels/darkhouse';

export type SolidKind = 'ground' | 'leaf' | 'ferry' | 'crumble' | 'bramble' | 'gear' | 'shutter' | 'trestle'
  /** A hill that breathes: its back, at `y + h` when it is empty, rises by `my` once every `period` seconds and sinks again. Solid on every side. `hillRise(o, t)` in sim.ts is its height at any time.
   * Flowers, posts and creatures whose (x, y) lies on the empty back ride along (`aloft`). */ | 'hill' | 'drift' | 'hoist'
  /** World 2, each with a rule file of its own (sim-<name>.ts) that says where it is just now; all are floors from above only, but for the hatch.
   * gazer: a face on a stalk that leans towards him. flock: a sheep in an endless row. bolt: a night that falls off its shelf and unrolls. hatch: a sliding door, solid on every side while it is shut. star: a stone of a heap that remembers. */ | 'gazer' | 'flock' | 'bolt' | 'hatch' | 'star'
  /** World 3, whose sea lies where the hero puts it (sim-tide.ts and the others). float: lies in its place until the sea lifts it, by `my` at most; a floor from above only. sill: a front door, solid on every side while it is shut.
   * adrift: a bed, a piano or, with `bow`, the Late Ferry: it lies in the sea and steers for his light (sim-adrift.ts, sim-ferry.ts). letter: a foothold that is posted once he has stood on it (sim-letter.ts). tow: a piece of the train of quays (sim-tow.ts). */ | 'float' | 'sill' | 'adrift' | 'letter' | 'tow'
  /** World 4, where everything grows. pan: one of two that hang on one rope, what goes down sends the other up (sim-pan.ts). seed: a dandelion seed that sets off with him (sim-seed.ts). grow: overgrown, solid on every side; in the light of its flower it remembers its size and sinks, in the dark it shoots up again and lifts whoever stands on it (sim-grow.ts). */ | 'pan' | 'seed' | 'grow'
  /** World 5, whose footholds hang in the air (sim-loft.ts). whirl: an arm of an airer that lies flat, then spins and throws him up. suds: bears him for a moment only. goose: one of a row that flies against him, and climbs with him on its back. */ | 'whirl' | 'suds' | 'goose' /** World 6. A block of ice that a dash melts, solid on every side (sim-frost.ts). */ | 'frost'
  /** World 7, the island-sized organ (sim-organ.ts). plug: solid, but gone while a stop is pulled. tone: a floor that is only there while one is. key: throws him up. unseen: nothing, until his head has found it. vane: a lift that takes its next direction (`turns`) whenever he jumps off it. */ | 'plug' | 'tone' | 'key' | 'unseen' | 'vane'
  /** World 8, where every lamp is out. soot: too soft to stand on for long, he sinks in it and has to jump on (sim-dusk.ts). tile: a piece of floor that Father Douse breaks (sim-douse.ts). */ | 'soot' | 'tile'
  /** Worlds 6 and 7 (sim-nut.ts). A nut on a screw across a gap: every time he lands on it, it takes him `on` units along, `mx` at most. */ | 'nut'
  /** Any world (sim-roll.ts). A slope that lies on the ground: a floor from above only, whose face climbs from one lower corner of its box to the opposite upper one. */ | 'slope';
export interface Solid { kind: SolidKind; x: number; y: number; w: number; h: number; /** slope: 1 climbs to the right, -1 to the left. Its high end must meet a `ground` or another slope of the same height. */ up?: 1 | -1; mx?: number; my?: number; period?: number; phase?: number; on?: number;
  /** Mirror levels: only there by day (0) or by night (1). Without it, on both sides. */ side?: Side;
  /** Only there once this flower has been awake for `after` seconds. */ wake?: number; after?: number;
  /** drift: a leaf that sinks `my` in `period` seconds, over and over; (x, y) is its highest place. With `sways` it waits there until he steps on it, then sinks once, swinging `mx` to the side and back that many times. */ sways?: number;
  /** Hoists: the flower that sends it up by `my` in `period` seconds, for good. gazer, flock: the flower that wakes it. */ lamp?: number; /** Only there once this wax of Captain Tallow's has set (`BossData.wax`). */ wax?: number;
  /** gazer: the face (number in `solids`) he must have stood on, instead of a flower. gazer, star: `mx` and `my` are its reach. */ from?: number;
  /** flock: where this sheep hops, and how high. `mx` is the length of its way, with `period` and `phase`. */ fences?: [x: number, up: number][];
  /** bolt: falls by `my`, and does not go back up. */ stays?: true;
  /** hatch: the bolt (number in `solids`) that opens it, or the shade (number in `spawns`) that opens it while it is held. */ bolt?: number; held?: number;
  /** star: which of `heaps` it belongs to. */ group?: number;
  /** Only there once so many nights have been pulled out from under Miss Folderol. */ pulled?: number;
  /** sill. `dry`: a street door, open while its step (`y`) is dry; without it an upstairs door, open while the sea lies at its step. `mark`: instead, open while the sea is no higher than this. `leads`: what is behind it, which the light under it tells (`lightOf`); an ordinary room if absent. */ dry?: true; mark?: number; leads?: 'on' | 'sea' | 'cupboard';
  /** adrift. How far its left end and its right end may go; `pen`: its right limit while a sill with a `mark` in its way is shut. `draught`: how deep it lies. `see`: how far past its ends it sees his light. `bow`: a ship, by the rules of sim-ferry.ts.
   * `top`: its best speed. letter: `top` how fast it climbs, `period` how long it holds him. */ x0?: number; x1?: number; pen?: number; draught?: number; top?: number; see?: number; bow?: true;
  /** pan: the other one (number in `solids`); what always lies on this one (he weighs 1); the creature (number in `spawns`) that sits on it and weighs 2. */ pair?: number; weigh?: number; load?: number;
  /** World 4: how it is drawn, where its kind does not say it. */ skin?: string; /** World 6 (sim-frost.ts): it is slippery; it travels, so many units a second. */ ice?: true; belt?: number;
  /** vane: the directions it takes, one letter each (u, d, l, r), over and over, and how far from its place it may go. */ turns?: string; reach?: [x0: number, x1: number, y0: number, y1: number] }
export type Side = 0 | 1;
export interface Pt { x: number; y: number; side?: Side;
  /** World 3, flowers only. A tide flower: the sea comes to its feet, and only one of them is awake at a time. It has no pool of morning. */ tide?: true;
  /** It stands in a boat: how high the sea may lift that, or how low it goes, once it is called. */ boat?: number; /** the `float` (number in `solids`) it stands on, and moves with */ rides?: number;
  /** A bud until the bow of this ferry (number in `solids`) is within 8 of it. */ needs?: number;
  /** World 3, posts only: which flower holds the sea for whoever is carried here in gentle mode, -1 none yet. For the first post behind each tide flower in the path. */ keeps?: number;
  /** World 6, motes only: frozen into this block (number in `solids`), and nobody's until that has melted. */ ice?: number }
export interface Box extends Pt { w: number; h: number; /** thorns: a curtain of strands. Glass pushes it aside (sim-globe.ts). */ soft?: true }
/** snuffer: slow walker. moth: hovers side to side. skater: quick walker on water. kitefish: flies up and down. ticker: winds up, then sprints.
 * World 2: squint walks like a snuffer, peep like a skater, drifter hovers like a moth, skimmer leaps from its pool by day and by night in turn. `range` is how far each strays from (x, y). */
export type CreatureKind = 'snuffer' | 'moth' | 'skater' | 'kitefish' | 'ticker' | 'squint' | 'peep' | 'drifter' | 'skimmer'
  /** a postmark stamp on two feet: springy on top, only a dash knocks it over (sim-stamper.ts); may be a sleepwalker */ | 'stamper'
  /** a shadow rooted at the foot of its bush, `range` is how far it reaches (sim-shade.ts); it can neither be landed on nor dashed through */ | 'shade'
  /** World 3: what lives in the cupboard and under the bed (sim-cupboard.ts). bolster walks like a squint and cup like a peep, `roams` and all. spoon leaps out of the water, brolly hovers, swing is a harbour lamp on its rope. sleeve reaches after his light, `range` far, from the floor (sim-cuff.ts). */ | 'bolster' | 'cup' | 'spoon' | 'brolly' | 'swing' | 'sleeve'
  /** World 5: see the head of sim-airy.ts. */ | 'snap' | 'tosser' | 'burr' | 'hopper' | 'thimbler' | 'darner' | 'cinder' | 'flail' | 'press' | 'steam' | 'gun'
  /** World 6: see the head of sim-cold.ts. */ | 'seal' | 'mole' | 'bowler' | 'shy' | 'slab' | 'jet'
  /** World 7: see the head of sim-reed.ts. */ | 'reed' | 'spitter'
  /** World 8: see the head of sim-dusk.ts. */ | 'glare' | 'hotfoot' | 'rocket' | 'leaper'
  /** World 4: a little wooden man with a round foot (sim-roly.ts). Landed on or dashed he falls over, and after a while he is up again. */ | 'roly'
  /** Worlds 5, 7 and 8: a ball of fluff that sticks to him, somebody who keeps coming out of a pipe, a flower of the sea that breathes sparks: see the head of sim-visitors.ts. */ | 'puffer' | 'toot' | 'lotus'
  /** World 3's sea, and its clocks: see the head of sim-sea-folk.ts. */ | 'gamp' | 'bag' | 'alarm'
  /** World 2: see the head of sim-glint.ts. */ | 'ray' | 'curler' | 'twister';
export interface Spawn { kind: CreatureKind; x: number; y: number; range: number; /** falls asleep when this flower wakes */ wake?: number;
  /** A sleepwalker (squint, peep, snuffer): dozes at (x, y), which must be the top of `ground` or a `leaf`, until the hero comes within 11 units and roughly level, starts up for 0.4 s, then walks towards
   * the side he was on. It never turns to follow him, only at a wall, thorns, a pool or a ledge. 'drops': where there is floor up to 6 below a ledge, it floats down and walks on. `range` is not used. */ roams?: true | 'drops';
  /** squint: its parasol has a long point, held up. Landing on it hurts, a dash does not mind; in a pool of night it is shut. */ sharp?: true;
  /** shade: its bush stands on a cart that rolls `way` to each side of x, there and back in so many seconds. */ cart?: [way: number, seconds: number];
  /** spoon: seconds between two leaps, and how high; `range` is half its leap. */ every?: number; /** a leaper that keeps time with the land, whatever else happens */ beat?: true; over?: number; /** spoon, swing: where in its time it begins, 0 to 1 */ phase?: number;
  /** swing: the length of its rope, and how far it swings, in radians. `hangs`: the `tow` (number in `solids`) whose lurch sets it going. */ cord?: number; swing?: number; hangs?: number;
  /** sleeve, steam: from the ceiling. */ down?: true; /** gun: 1 shoots to the right, -1 to the left. */ way?: number;
  /** World 4: so many times the usual size. Landed on, it throws him higher. */ big?: number; /** while this flower is awake it is as small as the others */ shrinks?: number }
/** Moving air. vy > 0 lifts at up to that speed; vx pushes sideways. With a period it blows only for the fraction `on` of it. */
export interface Wind extends Box { vx?: number; vy?: number; period?: number; on?: number; phase?: number; /** blows only while this flower is awake */ wake?: number;
  /** World 3. A draught: only for somebody in the sea, and `vy` may be negative. Up a chimney it throws him out at the top. */ sea?: true; /** only for feet on the floor */ ground?: true }
/** The mouth of a pipe, in the middle of its rim. 'u': it opens upwards, he makes himself small on it. 'd': it hangs, he jumps into it. 'l', 'r': it opens to that side and (x, y) is its sill, he walks into it. */
export type Mouth = [x: number, y: number, dir: 'u' | 'd' | 'l' | 'r'];
/** `one`: nobody gets in at b. */
export interface Pipe { a: Mouth; b: Mouth; one?: true }
export interface Sign extends Pt { text: string; needsDash?: boolean }
/** The arena is x0..x1 with its floor at y. The boss wakes when the hero passes x0 + 3. */
export interface BossData { x0: number; x1: number; y: number; lamps: Pt[]; /** which boss; Mother Hush if absent */ who?: 'vigil' | 'tallow' | 'folderol' | /** World 3. Their rules stand in sim-noon.ts, and no arena holds him: only the bell waits for them */ 'wend' | 'buttonby' | 'fathom' | /** World 4, the same */ 'dance' | 'weather' | 'sneeze' | /** World 5, the same */ 'starch' | 'flatly' | /** World 6 */ 'pip' | /** World 7 */ 'bombard' | /** World 8 */ 'douse'; /** the flowers Old Vigil keeps putting out */ flowers?: number[]; /** World 4: so much higher the picture is in this fight */ lift?: number; /** and so much further to the right */ aside?: number;
  /** Where Captain Tallow drips when he is lit for the first (0) or second (1) time, and the steps it sets into. `solids` holds a `leaf` with that `wax` for each. */ wax?: { x0: number; x1: number; top: number; round: 0 | 1 }[] }
/** An opening in the floor of a mirror level, at y = 0. */
export interface Gate { x: number; w: number }
export interface Roll { stops: number[]; speed: number[]; r: number; y: number }
/** What his pocket may hold (kit.ts). */
export type Prize = 'spark' | 'moth' | 'carp' | 'stone' | 'tinker' | 'bright' | 'wind' | 'kite' | 'lullaby';
/** The bonus houses there are. A new one is written in levels/houses.ts, sim-house.ts and houses.ts. */
export type HouseKind = 'shadow' | 'moths' | 'drums' | 'drowsy' | 'dreams' | 'spare' | 'sail' | 'cup' | 'post' | 'drawers' | 'lost' | 'odd' | 'stove' | 'globes' | 'tangle' | 'practice' | /** no bonus houses, and on no board: the hidden room of the worlds, and the lamplighter's store */ 'row' | 'chest';
/** A hidden door, and what stands before it: its foot is at (x, y). `turn`: which of the lamplighter's stores is behind it (levels/house-chest.ts). `duck`: only for whoever is behind the scenery, and he gets there by making himself small for `secs` seconds on the parcel from x0 to x1 whose top is at y; `back`: so many seconds he stays there. `gift`: only so many seconds after the house it is in has given its gift. `clears`: whoever goes through has finished the level. */
export interface SecretData extends Pt { turn: number; duck?: { x0: number; x1: number; y: number; secs: number; back: number }; gift?: number; clears?: true }
/** What is hidden in a level besides its own things (sim-trove.ts). Every level's stands in levels/troves.ts. */
export interface Trove { /** lower left corner; what it is and holds: t tinder, m matches, then m a mote, x ten, w a wick, b a bright wick, c a cord, 0 or 1 that shade of the level, then ? if nobody sees it; the floor under it, where a cord needs it */ boxes?: [x: number, y: number, what: string, floor?: number][];
  /** turnkeys; lids of cellars; tumblelamps of its own; creatures (numbers in `spawns`) that wear a shell, 1 with wings */ keys?: { x: number; y: number }[]; hatches?: { x: number; y: number }[]; lamps?: { x: number; y: number }[]; tucks?: [spawn: number, wings: 0 | 1][]; /** which of the three rooms of a kind it begins with */ rooms?: number; /** motes that only count for the purse */ motes?: [x: number, y: number][] }
export interface LevelData {
  id: string; name: string; line: string; dashFromStart: boolean;
  start: Pt; /** Falling below this is a fall. */ floor: number; /** Where it lies higher, such as over clouds. */ floors?: { x0: number; x1: number; y: number }[]; solids: Solid[]; blooms: Pt[]; posts: Pt[]; motes: Pt[]; relics: Pt[]; drums: Pt[]; thorns: Box[];
  dash: Pt | null; goal: Pt; spawns: Spawn[]; signs: Sign[];
  /** Water you swim in. bubbles: springs of air inside it. */
  waters: (Box & { /** only there while this flower is awake */ wake?: number;
    /** World 4 (sim-dew.ts). A drop that travels by (mx, my) and back once every `period` seconds, round, and takes along whoever swims in it. */ mx?: number; my?: number; period?: number; phase?: number;
    /** Honey: everybody is slow in it. */ thick?: true; /** Only as full as the rain makes it: it fills while the shutters with this period, share and phase are open. */ rain?: [period: number, on: number, phase: number] })[]; /** Nobody runs out of breath in them. */ calm?: true; bubbles: Pt[]; winds: Wind[]; boss?: BossData;
  /** Which world it belongs to, counted from 1; without it, to the first. */ world?: number; /** World 2: a flower pours out night of this radius (default 8) instead of colour. */ pool?: number;
  /** Seconds a flower stays awake. Without it, for good. */ fade?: number;
  roll?: Roll;
  /** World 3's sea (sim-tide.ts): how high it lies at the start. It fills the whole level up to one height, and nobody runs out of breath in it. `steps`: heights where a rising sea lies still for half a second. */ tide?: { start: number; steps?: number[] };
  /** World 3. While he is between x0 and x1 the picture shows at least these heights; `from`: only once this flower is awake. `high`: a picture only so high, which goes up and down with him between y0 and y1. */ frames?: { x0: number; x1: number; y0: number; y1: number; from?: number; high?: number }[];
  /** World 3. Between these the Aunt throws pillows (sim-aunt.ts). Pears of glass (sim-globe.ts). Mr. Wend's two floors, Old Buttonby's hands, the storeys of Nana Fathom's shell (sim-wend, sim-buttonby, sim-shell). */
  aunt?: { x0: number; x1: number }; globes?: Pt[]; wend?: { x0: number; x1: number; ys: [number, number] }; hands?: Pt; shell?: { x0: number; x1: number; ys: number[] };
  /** World 4. The cells the bees dance on (sim-dance.ts). The two pads of the weather house and its three pots (sim-weather.ts). The three dandelion clocks under Tall Tobias's nose, and the hairs one may hide behind (sim-sneeze.ts). */
  dance?: Pt[]; weather?: { rain: Pt; sun: Pt; pots: Pt[] }; sneeze?: { clocks: Pt[]; hides: number[] };
  /** World 5. The picture goes on by itself from x0 to x1 (sim-sweep.ts); `up`: how high its floor lies when its left edge is at x; `slow`: from this left edge on, that speed. The keeper of the strongholds (sim-starch.ts), and the mistress of the airship (sim-flatly.ts). */
  sweep?: { x0: number; x1: number; speed: number; up?: [x: number, y: number][]; slow?: [x: number, speed: number][]; loose?: true }; starch?: 'walks' | 'flies'; flatly?: true; /** World 6: Pip Rime on his ball (sim-pip.ts). */ pip?: true;
  /** World 7. Pipes that he goes in at and comes out of, lights that nothing can touch him in, and stops to pull (sim-organ.ts). Maestro Bombard, and the three mouths in his floor (sim-bombard.ts). */
  pipes?: Pipe[]; brights?: Pt[]; stops?: Pt[]; bombard?: { mouths: number[] };
  /** World 8. Between x0 and x1 the black sun keeps above him and dives (sim-dusk.ts). Father Douse, the storeys of his house from the top down (sim-douse.ts). */
  scowl?: { x0: number; x1: number; y: number; /** World 2: it does not see him while he is in the night */ hides?: true }; douse?: { floors: number[] };
  /** Pools you fall through to the other side of the mirror. */ gates?: Gate[];
  /** A bonus house (levels/houses.ts, sim-house.ts), which one of its versions, and the part of it that should be in the picture. */ house?: HouseKind; turn?: number; /** what is in the chest, if it is no hook */ prize?: Prize; view?: { x0: number; x1: number; y0: number; y1: number; /** how steeply the camera looks down, in degrees; without it, hardly at all */ tilt?: number; /** at least this high it also shows whatever is `follow` above his feet */ follow?: number };
  /** Heaps of stones (`star`): once the last of a heap is lit, all rise by their `mx`, `my`, then travel by `dx`, `dy` in `secs`, and lie down again `stay` seconds after they were lit; 0: never. */ heaps?: { stay: number; dx?: number; dy?: number; secs?: number }[];
  /** The long row: between x0 and x1 the house comes down behind him. It sets off `behind` him at `speed`, each time `slower`, but never under `least`; whoever it catches is set down at this post. */ rush?: { x0: number; x1: number; behind: number; speed: number; slower: number; least: number; post: number };
  /** Tumblelamps, each where it sleeps (sim-roll.ts). */ tumbles?: Pt[];
  /** One of the three hidden doors (sim-secret.ts). */ secret?: SecretData;
  /** Instead of what levels/troves.ts has for it. */ trove?: Trove;
  /** World 1: this level's own extras draw its platforms, brambles and thorns, as every level of world 2 does. */ own?: true;
}

/** World 3, in the order of the numbers on its board. In no list until its board is switched on: `nightPlaces`. */
const TWELVE = [town, beds, ferry, doors, upstairs, pears, letters, market, gorge, cloaks, stairs, fathom];
/** In the order they are counted. The levels of a world stand in the order of the numbers on its board. */
export const levels: LevelData[] = [orchard, downs, sorting, fall, nest, glasshouse, harbor, hauler, stare, sheep, folds, stones, hours, flats, toes, reef, legs];
/** The number of a level's world, from 0. A house belongs to the world on whose board it stands. */
export const worldOf = (i: number) => (levels[i]?.world ?? 1) - 1;
/** First and last level of each world. The levels of one world stand next to each other in the list. */
export const WORLDS: [number, number][] = [];
function count() { WORLDS.length = 0; levels.forEach((_, i) => { const w = worldOf(i); if (WORLDS[w]) WORLDS[w][1] = i; else WORLDS[w] = [i, i]; }); }
count();
/** Adds levels behind the others: for tests, and for the hidden test board. */
export function addLevels(more: LevelData[]) { levels.push(...more); count(); }
/** Whether World 3 is there at all. Everything that keeps numbers of levels must be built after this. */
export function nightPlaces(on: boolean) { const at = levels.indexOf(TWELVE[0]); if (on === at >= 0) return; if (on) levels.splice(17, 0, ...TWELVE); else levels.splice(at, TWELVE.length); count(); }
/** The names of its places, whether it is there or not. */
export const NIGHT_IDS = TWELVE.map(l => l.id);
/** World 4, in the order of its board, and in no list until that is switched on. It always comes last. */
const NINE = [grass, dew, pots, comb, roots, clocks, weather, sizes, tobias];
export function tallPlaces(on: boolean) { const at = levels.indexOf(NINE[0]); if (on === at >= 0) return; if (on) { const end = levels.findIndex(l => (l.world ?? 1) > 4); levels.splice(end < 0 ? levels.length : end, 0, ...NINE); } else levels.splice(at, NINE.length); count(); }
export const TALL_IDS = NINE.map(l => l.id);
/** World 5, in the order of its board, and in no list until that is switched on. It always comes last. */
const THIRTEEN = [green, chute, pins, mangle, winding, airers, suds, geese, linen, copper, burrs, skyline, flatiron];
export function airyPlaces(on: boolean) { const at = levels.indexOf(THIRTEEN[0]); if (on === at >= 0) return; if (on) { const end = levels.findIndex(l => (l.world ?? 1) > 5); levels.splice(end < 0 ? levels.length : end, 0, ...THIRTEEN); } else levels.splice(at, THIRTEEN.length); count(); }
export const AIRY_IDS = THIRTEEN.map(l => l.id);
/** World 6, the same way. */
const FOURTEEN = [rink, flurry, panes, cellar, pillars, burrow, under, slope, breath, knolls, blue, still, works, sledge];
export function coldPlaces(on: boolean) { const at = levels.indexOf(FOURTEEN[0]); if (on === at >= 0) return; if (on) { const end = levels.findIndex(l => (l.world ?? 1) > 6); levels.splice(end < 0 ? levels.length : end, 0, ...FOURTEEN); } else levels.splice(at, FOURTEEN.length); count(); }
export const COLD_IDS = FOURTEEN.map(l => l.id);
/** World 7, the same way. */
const LAST = [mouths, twice, bright, deep, maze, reeds, windchest, contrary, thistles, choir, cracks, lowrank, last, bellows];
export function pipedPlaces(on: boolean) { const at = levels.indexOf(LAST[0]); if (on === at >= 0) return; if (on) { const end = levels.findIndex(l => (l.world ?? 1) > 7); levels.splice(end < 0 ? levels.length : end, 0, ...LAST); } else levels.splice(at, LAST.length); count(); }
export const PIPED_IDS = LAST.map(l => l.id);
/** World 8, the same way. */
const ELEVEN = [engines, barges, grasp, grope, clutch, balloons, ashes, quicksoot, halves, greatengine, darkhouse];
export function duskPlaces(on: boolean) { const at = levels.indexOf(ELEVEN[0]); if (on === at >= 0) return; if (on) levels.push(...ELEVEN); else levels.splice(at, ELEVEN.length); count(); }
export const DUSK_IDS = ELEVEN.map(l => l.id);
/** Where a level stands in the list, or -1 while it has not been made. */
export const indexOfLevel = (id: string) => levels.findIndex(l => l.id === id);
/** The levels whose Old Flames have a seat beside Old Vigil in the closing scene, three each, in the order they sit. */
export const SEATED = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'hours', 'flats', 'legs'];
/** The level being played. Every module reads this live binding, so build a world only after calling `useLevel`. */
export let level: LevelData = levels[0];
export let levelIndex = 0;
/** World 2's own rules and drawing: noon, in which flowers pour out night. Any other world goes by World 1's. */
export const isNoon = (l = level) => l.world === 2;
/** World 3's own rules and drawing: midnight and the sea. Its flowers pour out morning. */
export const isNight = (l = level) => l.world === 3;
/** World 4: a wet green morning in which everything has grown too big. Its flowers wake the colours as World 1's do. */
export const isTall = (l = level) => l.world === 4;
/** World 5: a long golden afternoon, and a sky that somebody hung out to dry. Its flowers wake the colours too. */
export const isAiry = (l = level) => l.world === 5;
/** World 6: a blue evening after the first snow, which somebody has kept. Its flowers thaw what is round them. */
export const isCold = (l = level) => l.world === 6;
/** World 7: an evening after rain, on an organ as big as an island that nobody may play. Its flowers wake the colours. */
export const isPiped = (l = level) => l.world === 7;
/** World 8: the land where every lamp has been put out. Its flowers wake the colours, and there are few. */
export const isDusk = (l = level) => l.world === 8;
export function useLevel(i: number) { levelIndex = i; level = levels[i]; }
/** A bonus house: it is played like a level but stands in no list, so its number is -1. */
export function useHouse(l: LevelData) { levelIndex = -1; level = l; }
