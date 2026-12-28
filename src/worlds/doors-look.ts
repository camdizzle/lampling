/** The House with Too Many Front Doors: indoors. Teal tiles, tomato doors, a violet sea on the wallpaper. The only place with a ceiling and right angles. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfdf0ff, star: 0xffe8f4, shallow: 0xd8a4ff, mid: 0x8a34d0, deep: 0x220850, pearl: [0xffb0d8, 0xa0d8ff], haze: 0xb070e8, top: 0x021416, low: 0x0c6a68, band: 0x2a9088, fog: 0x0c5a5a };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xfff0d8, 0x80f0e0, 0x4a9a98, SEA.shallow, { keyPower: [1.1, 2.4] });
export const C = { tile: 0x009a90, tileDark: 0x046068, cream: 0xfbeccc, door: 0xee3a24, frame: 0xfff0d4, honey: 0xffb84a, rose: 0xff7a8a, mat: 0xc89a4a, brass: 0xe8b04a, carpet: 0xb82a4a, wood: 0x6a2c28 };
