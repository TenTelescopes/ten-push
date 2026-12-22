// What's here? (Builds 277–278): the Moon by day and by feature, the planets, Jupiter's big four.
import { MOON_DAY as D1, MOON_FEAT as F1, MOON as M1, PLANET as P1, GAL as G1 } from './here/move.js';
import { MOON_DAY2, MOON_FEAT2, MOON2, PLANET2, GAL2 } from './here/move2.js';
import { PLANET3, GAL3, MOON_FEAT3, MOON3 } from './here/extra.js';
import { joinKeyed } from './here-sky.js';
export const MOON_DAY = D1.map((v, i) => [...v, ...(MOON_DAY2[i] || [])]);
export const MOON_FEAT = [...F1, ...MOON_FEAT2, ...MOON_FEAT3];
export const MOON = { ...M1, any: [...M1.any, ...MOON2.any, ...MOON3] };
export const PLANET = joinKeyed(P1, PLANET2, PLANET3);
export const GAL = joinKeyed(G1, GAL2, GAL3);
