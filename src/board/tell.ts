/** Help for the words about how far he has come, and what a world has to say of itself (`Tale`, `BoardText`). Pure. */
import type { EndInfo, SaveData } from '../contracts';
import { WORLDS, levels, type LevelData } from '../level';
import type { Progress } from './web';

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const count = (n: number) => COUNT[n] ?? String(n);
export const done = (d: SaveData, id: string) => !!d.records[id]?.done;
/** "One place is still dark.", "Two places you walked past are still dark." */
export const stillDark = (n: number, which = '') => `${count(n)[0].toUpperCase()}${count(n).slice(1)} place${n > 1 ? 's' : ''}${which} ${n > 1 ? 'are' : 'is'} still dark.`;
/** The places of a world that have not been finished. Behind its last one there can be some: on a board a dark place may be walked past, and places are added later. */
export const unlit = (d: SaveData, w: number): LevelData[] => levels.slice(WORLDS[w][0], WORLDS[w][1] + 1).filter(l => !done(d, l.id));

/** What a world says on the title and on the card after one of its levels. The save it is given already holds what was just done. */
export interface Tale {
  /** The title's line for somebody who has lit a lamp before. The latest world is asked first; null hands on to the one before. */ greeting(d: SaveData): string | null;
  /** Something that has to be told once, before any greeting, and the mark (kept in `SaveData.open`) that it was told. */ news?: { mark: string; line(d: SaveData): string | null };
  /** Heading and line after a level. `left`: places of this world that are still dark; `opened`: "A new path is open: ...", or ''. */ card(d: SaveData, i: EndInfo, left: number, opened: string): { head: string; line: string };
}
/** What a world says on its board. */
export interface BoardText {
  /** What a clear square is called when it is where a way leads. */ squares: Record<string, string>;
  /** What a place says once it is lit, or a house once he has been there. */ after: Record<string, string>;
  /** The line under the world's number. `left`: played stops still dark, without the last one; `won`: the last one is lit. */ tally(left: number, won: boolean, p: Progress): string;
  /** What the button of a stop says instead of "Play". */ go?: Record<string, string>;
  /** What is said once something of the board's own has happened (`WebData.marks`), as long as he stays where he is. */ marks?: Record<string, string>;
  /** A line that takes the place of the usual one at a stop, as things are now, or ''. */ aside?(p: Progress, stop: string): string;
  /** Something the picture shows and a reader's ears should hear as well, or ''. */ heard?(p: Progress): string;
  /** What a clear square says over its ways. */ crossing?: Record<string, string>;
  /** What the button says that turns a tall window from the whole board back to a part of it ("One bank"). */ part?: string;
  /** What the button says instead of `go` once the place is lit. */ again?: Record<string, string>;
  /** Before a place is lit the card says the board's line about it (`Node.line`) and not the one the level begins with. */ own?: true;
  /** Why the next world is still shut. */ beyond: string; /** Said at the stop from which the way to the next world leaves, once it is open and as long as he has not been there. */ onward?: string;
  /** Said at a place he walked past without lighting it, where it is not darkness that waits there. */ left?: string;
  /** The card lies in the upper right corner of a wide window, over the sky. Where a board needs that corner itself, this keeps the whole strip free and the board a little smaller. */ strip?: true;
}
