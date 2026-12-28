/** The Sea on the Stairs: first light. Lemon and mint sea in long panes on violet stone, under turquoise. The only place that is all lines. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff6b0, star: 0xfff4c8, shallow: 0x98f0a0, mid: 0x20c4a4, deep: 0x125a98, milk: 0.75, pearl: [0xf8e860, 0xb48cff], haze: 0xb0e0b0, top: 0x106a94, low: 0x2cb8b8, band: 0xc8f0a0, fog: 0x6ad0c0, stars: 0.2, /* a sea so pale must not light the walls from below, or they burn out */ shine: 0.22, front: 1.62 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xf0fff0, 0xfff0a0, 0x8ad8d0, SEA.shallow, { keyPower: [1.5, 2.4], hemiPower: [0.85, 1.1], bloomAt: 1.2 });
export const C = { stone: [0x7a50c8, 0x9468dc, 0x6440ac], stoneLight: 0xc4a8ff, panes: [0xffe21e, 0x4ae0a0, 0xfff6c0, 0xc89aff], grass: 0x4ab888, roof: 0xf05a3a, wood: 0x6a5090, coat: 0xf05a48, lamp: 0xffe070 };
