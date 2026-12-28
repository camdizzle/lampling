/** How sleepy he is, from 0 to 1: his eyes and his head read it (actors-hero.ts). `room` is told by the Drowsy House, `dream` by the dream that follows him. Drawing only. */
let room = 0, dream = 0, fresh = 0;
/** Told anew in every picture; whoever stops telling it, because the level is over or the board is open, lets him wake up. */
export const nod = { room(v: number) { room = v; fresh = 3; }, dream(v: number) { dream = v; fresh = 3; }, none() { room = dream = fresh = 0; } };
export const sleepiness = () => (fresh > 0 ? (fresh--, Math.max(room, dream)) : 0);
