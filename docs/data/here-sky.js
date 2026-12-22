// What's here? (Builds 277–278): the sky by constellation, kind of sky, historic spots and stories. Texts in data/here/.
import c1 from './here/con1.js';
import c2 from './here/con2.js';
import c3 from './here/con3.js';
import c4 from './here/con4.js';
import c5 from './here/con5.js';
import c6 from './here/con6.js';
import c7 from './here/con7.js';
import c8 from './here/con8.js';
import { ZONE as Z1, SUN } from './here/zones.js';
import { ZONE2 } from './here/zones2.js';
import { PT as P1, STORY as S1 } from './here/points.js';
import P2 from './here/points2.js';
import { PT2 } from './here/move2.js';
import s2 from './here/stories2.js';
import s3 from './here/stories3.js';
import s4 from './here/stories4.js';
/** Join keyed lists: { k: [...] } + { k: [...] } → one list per key. */
export const joinKeyed = (...objs) => { const out = {}; for (const o of objs) for (const [k, v] of Object.entries(o)) (out[k] ||= []).push(...v); return out; };
export const CON = joinKeyed(c1, c2, c3, c4, c5, c6, c7, c8);
export const ZONE = joinKeyed(Z1, ZONE2);
export const PT = [...P1, ...P2, ...PT2];
export const STORY = { ...S1, any: [...S1.any, ...s2, ...s3, ...s4] };
export { SUN };
