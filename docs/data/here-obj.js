// What's here? (Build 277): catalogue objects and stars (by the app's labels and ids), extra stars, asterisms.
import o1 from './here/obj1.js';
import o2 from './here/obj2.js';
import o3 from './here/obj3.js';
import { STARS_BY_ID, STAR, AST } from './here/obj4.js';
export const OBJ = { ...o1, ...o2, ...o3, ...STARS_BY_ID };
export { STAR, AST };
