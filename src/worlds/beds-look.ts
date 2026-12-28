/** The Fleet of Beds: midnight, peppermint and white linen under a sky that is almost black. The only place where most things are white. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xd8fff0, star: 0xf4ffe8, shallow: 0x1fc896, mid: 0x027a66, deep: 0x01222e, pearl: [0x9adfa8, 0x2cb0b8], haze: 0x2f9a86, milk: 0.8, skin: 0.3, dark: 0.2, top: 0x00040a, low: 0x02181f, band: 0x0a4c42, fog: 0x083a3a };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xd8fff0, 0xffe0a0, 0x3a8a80, SEA.shallow);
export const C = { linen: 0xfbf8ea, shade: 0xbfe0d4, brass: 0xffa224, quilts: [0xff7a90, 0xffa81c, 0x20b890, 0xfbf8ea, 0xf04a2a, 0x2068b8], reeds: 0x0a4a40, reedTips: 0xe0a050, lacquer: 0x0a1218, lamp: 0xffc860 };
