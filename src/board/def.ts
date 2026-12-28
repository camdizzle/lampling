/** What one world gives to have a board: its web of roads (web.ts), its words (words.ts), and the scene described here. docs/boards.md tells how to write them. */
import type * as THREE from 'three';
import type { Look } from '../contracts';
import type { Lights } from '../map-kit';
import type { AirPaint, Drifting } from './air';
import type { Emblem, RoadPaint } from './road';
import type { BoardKit, Ground } from './space';
import type { Progress } from './web';

/** Small sounds the board asks for by itself. A world may have more, by names of its own. */
export type CommonSound = 'step' | 'arrive' | 'refuse' | 'flood' | 'square' | 'cap';
export type BoardSound = CommonSound | (string & {});

export type Spot = [x: number, y: number, z: number];
/** What the picture has to hold, as points in the board's space: all of it in a wide window, and in a tall one the pages it is cut into, from west to east. */
export interface Framing { whole: Spot[]; pages: Spot[][]; /** the page on which somebody at this x stands, from 0 */ pageAt(x: number): number }

/** Where a world builds its scene. The four kits are shared and become one mesh each; whatever moves by itself gets a kit and a group of its own (`put`). */
export interface Bench<K extends BoardKit = BoardKit> {
  group: THREE.Group; /** halos and flames, each tied to a slot */ L: Lights;
  /** Things that throw a shadow, things that do not (cliffs, low plants), leaves cut from a picture, and glass. */ t: K; low: K; leaf: K; glass: K;
  solid: THREE.Material; leafy: THREE.Material; pane: THREE.Material;
  /** Makes a mesh of what a kit has gathered. */ put(k: BoardKit, m: THREE.Material, into: THREE.Object3D, name: string, shadow?: boolean, order?: number): THREE.Mesh;
  /** Reduced motion is asked for: nothing sways, and what would turn or fly is simply there. */ calm: boolean;
}

/** A stop has just been lit. The scene says here what else comes of it, and when: seconds after the light was called for. */
export interface News {
  id: string; /** it was the last one: the world's own ending */ last: boolean; p: Progress; /** gates that open now */ opened: string[];
  /** A sound at that second; `n`: which one of a row. */ cue(at: number, sound: BoardSound, n?: number): void;
  /** A slot of the scene's own begins to move only after so many seconds. */ wait(slot: number, seconds: number): void;
  /** Roads through this gate are laid no earlier. */ gate(name: string, seconds: number): void;
  /** The words on the board speak of what is new only once this sound is heard; without it, when the light is seen. */ tell(sound: BoardSound): void;
  /** What has just happened and is now remembered, by the names of the board's marks. With `islands`, 'over' comes together with `last`. A stop where only this happens is not lit anew: `lit` is false. */ marks: string[]; lit: boolean;
  /** This road (`<stop>-<stop>`, as in the web) is laid no earlier; with `takes`, evenly over so many seconds and without the small sound of each square. */ road(name: string, at: number, takes?: number): void;
  /** The stop's own colour comes at this second instead of at once. */ light(at: number): void;
  /** The scene lasts at least so long, or exactly so long. */ hold(seconds: number): void; ends(seconds: number): void;
  /** The sea begins to turn now, to high (1) or low (0): because of this lamp, or because he has rung for it (`rung`; then nothing was lit). Without it the sea stays as it is. */ sea?: 0 | 1; rung: boolean;
  /** When the sea sets out and how many seconds it takes. Without a word from the scene: 3.4 after a lamp, 0.7 after the bell, and 2.2 long. Roads that ask for it open when it has nearly come. */ turn(at: number, takes?: number): void;
  /** A small light runs from the lantern to this point and arrives at that second. */ spark(to: THREE.Vector3, at: number): void;
}
export interface Moment { dt: number; time: number; calm: boolean; p: Progress; /** every slot as it is now */ S: Float32Array; /** 0..1 of the day, eased */ light: number; /** seconds since the last scene began; -1 before the last lamp is lit, 99 long after */ finale: number;
  /** the stop where he stands, or the one he is walking from */ spot: string; /** the stop he stood at before that; '' until he has walked */ from: string; walking: boolean; /** where he is now: his feet */ at: THREE.Vector3;
  /** the road he is on, by its name in the web, how far along it from its end `a` (0) to its end `b` (1), and whether he goes from b to a; null while he stands */ way: { road: string; k: number; back: boolean } | null;
  /** the place he is looking at from afar (`islands`), or '' */ afar: string; /** seconds since he set out into this stop's level, while `leave` lasts; -1 otherwise */ leaving: number;
  /** Something is heard that hangs on where he is, not on a scene: a ship that greets him. */ hear(sound: BoardSound, n?: number): void }
/** Where the picture is taken from: the point in its middle, how far away, how steep and how far turned. */
export interface Eye { x: number; y: number; z: number; far: number; tip: number; yaw: number }
/** He, Crumb beside him, and the shadow under him, just as the machine has placed them for this frame. */
export interface Person { hero: THREE.Group; crumb: THREE.Group; shadow: THREE.Object3D }

export interface BoardScene {
  frame: Framing;
  /** How near the eye comes when it goes along with him, as a part of its way off when all of the board is seen (view.ts, NEAR). */ near?: number;
  /** What the scene's own slots should come to. Runs on every change; `onward`: the way to the next world is open. */ goals?(p: Progress, set: (slot: number, to: number) => void, onward: boolean): void;
  /** Everything stands as it is meant to in the end: on coming in, and when a scene is cut short. */ rest?(p: Progress): void;
  /** Adds the world's own to what a new light sets going, and to what the bell does. */ finish?(n: News): void;
  /** The sea sets out now and takes so many seconds. The scene's own slot called `tide` is moved by the machine, evenly from 0 (low) to 1 (high); this hook is for whatever else goes with it. Not called when the scene is cut short: see `rest`. */ turn?(sea: 0 | 1, seconds: number): void;
  /** Each frame, before he walks: moves whatever moves. */ update?(m: Moment): void;
  /** Each frame, after he has walked: the world's own lamps, or a played stop's if it does not burn like the others. `k`: which of its extra lamps, from 0, or a stop. */ lamps?(m: Moment, set: (k: number | string, x: number, y: number, z: number, power: number) => void): void;
  /** He has stopped here (or stood here when the board opened, or when a scene ended): does something of the world's own happen now? What it gives is kept, and `finish` is called with `news.marks` and `news.lit` false. Ask `p.marks` so that it happens once. */ arrive?(stop: string, p: Progress): { marks?: string[]; gates?: string[] } | null;
  /** He goes into this stop's level on foot: how many seconds of a scene come first (0: none). `first`: never before, see `Node.leaves`. `Moment.leaving` counts them, any key ends them. */ leave?(stop: string, first: boolean, calm: boolean): number; /** What is heard as that scene begins, by stop. */ leaveSound?: Record<string, BoardSound>;
  /** Each frame, last of all but the picture: may lift, shrink or hide him. All of it is set anew in every frame. What carries him along a road (`Moment.way`) is best moved here: he is already where he will be drawn. */ person?(m: Moment, who: Person): void;
  /** Each frame: may move the eye that the machine has chosen, for a scene. */ eye?(m: Moment, e: Eye): void;
  /** The way onward can be seen, so its arrow may show. Without it, as soon as it is open. */ wayOut?(): boolean;
  /** The window has changed its shape. */ window?(w: number, h: number): void;
  /** Shown only from middle quality up. */ fine?: THREE.Object3D[];
}
export interface BoardDef {
  ground: Ground; look: Partial<Look>; /** colour of the far distance */ horizon: number; /** the lamp of a stop, if it is not like a flame */ lampColour?: Record<string, [number, number, number]>;
  paint?: Partial<RoadPaint>; emblems?: Record<string, Emblem>; /** what drifts over which place */ air?: Drifting[]; airPaint?: AirPaint;
  /** the board's own kit, so that places can be built with it */ kit: new (uv?: boolean) => BoardKit;
  /** Called once, when the board is first needed. */ build(b: Bench): BoardScene;
}
