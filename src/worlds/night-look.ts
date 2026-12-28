/** The light of a night over a sea, for the places of World 3. Each place has its own colours in `<id>-look.ts`: `SEA` (its sea and its sky), `LIGHT` (what shines on things) and `C` (what things are painted with). They were decided side by side on one sheet: docs/world3/sheet.md says why, and what each place must leave to its neighbours. */
import type { Look } from '../contracts';

/** Little light, from the front cool and from behind warm; most of the brightness comes from the sea itself. The second of each pair is for the morning after the bell. */
export const nightLook = (key: number, back: number, sky: number, under: number, more: Partial<Look> = {}): Partial<Look> => ({ key: [key, 0xffd890], keyPower: [0.8, 2.4], back: [back, 0xffb050], backPower: [0.9, 1.6], sky: [sky, 0xa8e0f0], ground: [under, 0x9ae8d0], hemiPower: [0.42, 1.1], fog: [38, 260], bloom: 0.5, exposure: 1.05, bloomAt: 1.1, corners: 0.72, ...more });
