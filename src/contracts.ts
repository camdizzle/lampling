/** What each part of the game gives to main.ts. */
import type { Face, Turned } from './cards';
import type { Picture } from './sim-trove';
import type * as THREE from 'three';
import type { Dir } from './board/web';
import type { Now, Refused } from './board/words';
import type { SeaLook } from './sea';
import type { Prize } from './level';
import type { GameEvent, State } from './sim';
import type { Shade } from './sim-kit';

export interface Frame { dt: number; time: number; /** interpolated hero position (feet, centre) */ hx: number; hy: number; dawn: number;
  /** Mirror levels: height scale of the day side, 1 while the hero is there, -1 while it is the reflection, passing through 0 as he crosses. The night side uses -day. */ day: number }
/** scenery.ts: export function createScenery(): Scenery */
export interface Scenery { group: THREE.Group; update(f: Frame, camera: THREE.PerspectiveCamera): void; /** current horizon colour, used for fog */ horizon: THREE.Color; setQuality(q: 0 | 1 | 2): void; /** light and fog that differ from the orchard's */ look?: Partial<Look>;
  /** World 3: what the sea of this place looks like; without it, as `SEAS` (sea.ts) has it. `panes`: false if it draws its small waters (`LevelData.waters`) itself. */ sea?: SeaLook; panes?: false }
/** Colours are hex. Each pair is [dusk, awake or dawn]. */
export interface Look { key: [number, number]; keyPower: [number, number]; back: [number, number]; backPower: [number, number]; sky: [number, number]; ground: [number, number]; hemiPower: [number, number]; fog: [near: number, far: number]; bloom: number; exposure: number;
  /** Brightness at which things start to glow (0.85). */ bloomAt: number; /** Brightness of the corners of the picture, 0..1 (0.62). */ corners: number;
  /** Camera distance as a share of the usual (1). */ away: number; /** Mirror levels: 0..1, how firmly the camera keeps the waterline in the middle (0). */ level: number }
/** worlds/<id>-extras.ts: export function createExtras(): Extras   (water, wind, gears, the level's own creatures) */
export interface Extras { group: THREE.Group; update(s: State, f: Frame): void; onEvent(e: GameEvent): void; reset(): void;
  /** The closing scene, after the last lamp: draws over the finished level and moves the camera. `flames` is every Old Flame that has a seat in it (`SEATED`), found or not. */
  ending?: { /** `great`: how many Great Lamps of World 1 burn */ start(flames: boolean[], great?: number): void; /** true once it is over */ update(dt: number, time: number, camera: THREE.PerspectiveCamera): boolean; /** words and the second they appear */ lines: [number, string][] } }
/** What one level needs to be drawn. */
export interface World { scenery(): Scenery; extras?(): Extras }
/** props.ts: export function createProps(): Props   (interactive objects and platforms) */
export interface Props { group: THREE.Group; update(s: State, f: Frame): void; onEvent(e: GameEvent): void; reset(): void }
/** actors.ts: export function createActors(): Actors   (hero, snuffers, moths) */
export interface Actors { group: THREE.Group; update(s: State, f: Frame): void; onEvent(e: GameEvent): void; reset(): void }
/** audio.ts: export function createAudio(): Audio */
export interface Audio { start(): void; onEvent(e: GameEvent): void; /** which piece plays: a level id, 'map' or 'boss'; crossfades on a bar line */ setPiece(id: string): void; /** 0..1 progress adds layers */ setMood(progress: number, dawn: number): void; setPaused(p: boolean): void; muted: boolean }
/** save.ts */
export interface LevelRecord { done: boolean; time: number; blooms: number; motes: number; relics: boolean[] }
export interface SaveData { records: Record<string, LevelRecord>; at: number; /** which order of levels `at` counts in; from 3 on `place` is what counts */ v?: number;
  /** What stays open whatever comes before it: level ids, `bridge` or `gate:<gate>`, `pass:<stop>` for a dark stop that lets him through, `house:<stop>` for a house that was visited, `known:<stop>` for a place that is open without a road, `mark:<name>` for something that has happened on a board. Stops and gates of later worlds have their board's name before them: `two.A`. */ open?: string[];
  /** The level he chose last, by id. */ place?: string; /** The stop of World 1's board where he stands. */ spot?: string; /** Roads of the board he has walked, as `<stop>-<stop>`. */ walked?: string[];
  /** The same two things for the boards of later worlds, by the board's id. */ boards?: Record<string, { spot: string; walked: string[] }> }
/** What he may choose at a house on the board: the creature on his scarf, Crumb along or at home, the nightcap on or off, the dream that follows him or none. */
export type Choice = 'scarf' | 'crumb' | 'cap' | 'dream';

/** What the map says about his things. `items`: what is in his pocket, each kind once, with how many. `foe`: somebody stands in his way where he is. */
export interface KitView { wicks: number; purse: number; shade: Shade | null; bright: boolean; wind: boolean; items: { what: Prize; n: number }[]; two: boolean; turn: 0 | 1; foe: Prize | null; /** he who stands there is no foe but a visitor */ gift?: 'pale' | 'barge'; /** pictures he has, points, and how often the Lamplighter's Table waits */ cards: Picture[]; score: number; tables: number }

/** ui.ts: export function createUI(h: UIHandlers): UI */
export interface UIHandlers {
  /** Leaves the title for the map (or straight into level 1 on a first visit; main decides). */ play(): void;
  pause(on: boolean): void; restart(): void; mute(on: boolean): void; quality(q: 0 | 1 | 2 | 'auto'): void;
  /** The road that leaves on that side. */ boardMove(dir: Dir): void; /** Start the chosen level. */ mapEnter(): void;
  /** The save as it stands, also where this page cannot keep one. */ progress(): SaveData;
  /** From one world's map to the next one's, or back to the one before. */ cross(by: 1 | -1): void; /** With a lamplighter's hook: up on the line where all the worlds hang. */ hang(): void; /** All of the board, or only the part near him (tall windows: one bank). Returns what is shown now; without `flip` nothing changes. */ wholeBoard(flip: boolean): boolean;
  /** Any key while a lamp's light is spreading over the board: true if that is now cut short, and the key means nothing more. */ skipShow(): boolean;
  /** Leave a level for the map, from pause or the end card. */ toMap(): void;
  /** From the map, once a world is finished: its closing scene once more. */ watchEnding(): void;
  /** Forget all progress, and gentle mode with it (asked for twice). */ eraseSave(): void;
  /** Gentle mode on or off; main keeps it. */ gentle(on: boolean): void; /** Gentle mode only: on to the next lamp post. */ carry(): void;
  /** On the board, at a bonus house: what he changes there. */ choose(what: Choice): void;
  /** His things as they are now. */ kit(): KitView; /** He takes something out of his pocket, on the board. Why it would do nothing now, or null if it was used. */ use(what: Prize): string | null; /** two players, taking turns, or one */ two(on: boolean): void;
  /** The Lamplighter's Table as it lies there: a letter (cards.ts) for each card that is open, '' for the others. */ table(): { cards: (Face | '')[]; misses: number }; flip(i: number): Turned | null;
}
export interface EndInfo { /** which level was finished, and whether for the first time */ level: string; first: boolean; best: number; newBest: boolean; /** names of the levels of this world that finishing this one opened */ opened: string[]; /** gates of its board that open now, such as World 1's bridge */ gates: string[]; /** the last level of its world */ last: boolean; world: number; /** gentle mode was used, so the time does not count */ untimed: boolean; /** the pictures he has now, and the wicks that three of them gave */ cards?: { row: Picture[]; wicks: number }; /** points from this level, and all of them */ points?: [number, number] }
export interface UI {
  /** merged keyboard, touch and gamepad state; call once per frame */ input(): { x: number; jump: boolean; dash: boolean; duck: boolean; act: boolean };
  update(s: State): void; onEvent(e: GameEvent): void;
  /** A light beside the picture: -1 left of it, 1 right, 0 none; `y` from 0 at the top to 1. */ glow(side: number, y: number): void;
  /** Says a line of advice after the one that is showing. 'brief': it may be cut short by the next. 'now': it takes the place of whatever is showing or waiting. */ hint(text: string, how?: 'brief' | 'now'): void;
  /** Call after useLevel: rereads the level's totals and shows its name for a moment. */ startLevel(name: string, line: string): void;
  /** The board of the world he is in, with him on his stop. `refused` is a stop he cannot go to, and why. */ showBoard(save: SaveData, refused?: Refused, /** the light has still to spread: the words about this place wait for it */ quiet?: boolean, /** what he looks at from afar, and what has just happened */ now?: Now): void;
  /** The part of the window the board may use: pixels kept free at the left, top, right and bottom. */ room(): [number, number, number, number]; /** The key, button or stick that walks is being held down. */ readonly holding: boolean; showEnd(s: State, info: EndInfo): void;
  /** How many pixels at the bottom of a level lie under the player's thumbs. */ readonly thumbs: number;
  /** Brief covered moment while a level is built: resolves once the cover is opaque. */ cover(): Promise<void>; uncover(): void;
  /** On the board: a heading and a line in place of the card, for a few seconds. */ tell(head: string, line: string): void;
  /** A place or a map could not be built: says so where the player is now. */ sorry(): void;
  ready(hasSave: boolean, gentle: boolean): void;
  /** Closing scene: a large line in the middle of a clear screen (null clears it); everything else is hidden while one shows. */ caption(text: string | null): void;
}
