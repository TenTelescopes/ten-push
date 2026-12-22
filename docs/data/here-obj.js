// What's here? (Builds 277–278): catalogue objects and stars (by the app's labels and ids), extra stars, asterisms.
import o1 from './here/obj1.js';
import o2 from './here/obj2.js';
import o3 from './here/obj3.js';
import o5 from './here/obj5.js';
import o6 from './here/obj6.js';
import h400 from './here/h400.js';
import { STARS_BY_ID, STAR, AST as A1 } from './here/obj4.js';
import { AST2 } from './here/zones2.js';
import { joinKeyed } from './here-sky.js';
export const OBJ = joinKeyed(o1, o2, o3, STARS_BY_ID, h400, o5, o6);
export const AST = joinKeyed(A1, AST2);
export { STAR };
