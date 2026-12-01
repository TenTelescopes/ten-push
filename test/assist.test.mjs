import { whereWords, recogniseWords, pickStars, checkAltitude, checkPair, chooseWaypoint } from '../docs/js/assist.js';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
ok(whereWords(41, 272) === 'about 4 fists up (41°) in the west', whereWords(41, 272));
ok(whereWords(8, 45).startsWith('low'), whereWords(8, 45));
const stars = [{ id: 'Vega', con: 'Lyr', mag: 0.0 }, { id: 'Pollux', con: 'Gem', mag: 1.2 }, { id: 'Castor', con: 'Gem', mag: 1.6 }];
ok(recogniseWords(stars[0], stars, 0) === 'the brightest star in that part of the sky', 'no brighter star nearby');
ok(recogniseWords(stars[2], stars, 2) === 'the second-brightest star in Gemini', 'rank within constellation');
const C = [{ key: 'a', alt: 50, az: 270, mag: 0 }, { key: 'b', alt: 25, az: 60, mag: 0.1 }, { key: 'c', alt: 52, az: 280, mag: 1.2 }, { key: 'd', alt: 85, az: 10, mag: -0.5 }, { key: 'e', alt: 10, az: 100, mag: -1 }];
const p1 = pickStars(C); ok(p1[0].key === 'a' && !p1.some((s) => s.key === 'e'), `first star: bright, comfortable height (${p1.map((s) => s.key)})`);
const p2 = pickStars(C, C[0]); ok(p2[0].key === 'b' && !p2.some((s) => s.key === 'c'), `second star: well separated, not a near neighbour (${p2.map((s) => s.key)})`);
ok(!checkAltitude(38, 46).ok && checkAltitude(45, 46).ok, 'altitude check catches the wrong star');
ok(!checkPair({ alt: 46, az: 0 }, { alt: 25, az: 90 }, { alt: 46, az: 270 }, { alt: 25, az: 60 }).ok, 'pair check catches a wrong second star');
ok(checkPair({ alt: 46, az: 10 }, { alt: 25, az: 160 }, { alt: 46, az: 270 }, { alt: 25, az: 60 }).ok, 'pair check passes when separation matches (frame offset irrelevant)');
const W = [{ key: 'Mirach', alt: 50, az: 70, mag: 2.1 }, { key: 'Far', alt: 40, az: 200, mag: 1.0 }, { key: 'Faint', alt: 48, az: 72, mag: 4 }];
const w = chooseWaypoint({ alt: 45, az: 75 }, { alt: 40, az: 250 }, W, (d) => d * 0.6, 60, 150);
ok(w && w.key === 'Mirach', `waypoint near target chosen (${w && w.key}, ${w && w.d.toFixed(1)}°)`);
ok(chooseWaypoint({ alt: 45, az: 75 }, { alt: 40, az: 250 }, W, null, 60, 20) === null, 'no waypoint when error already fits the field');
ok(chooseWaypoint({ alt: 45, az: 75 }, { alt: 44, az: 85 }, W, null, 60, null) === null, 'without Phone check: short push needs no waypoint');
// Build 159: where the telescope is pointing, in words
import { pointingWords } from '../docs/js/assist.js';
for (const [alt, az, want] of [[88, 10, 'straight up'], [-89, null, 'straight down'], [76, 200, 'nearly straight up (76° above the horizon)'], [-72, 90, 'nearly straight down (72° below the horizon)'],
  [45, 225, '45° above the southwestern horizon'], [-50, 50, '50° below the northeastern horizon'], [2, 95, 'at the eastern horizon'], [-3, 359, 'at the northern horizon'],
  [30, null, '30° above the horizon'], [0, null, 'at the horizon'], [-50, null, '50° below the horizon'], [12, -40, '12° above the northwestern horizon']])
  ok(pointingWords(alt, az) === want, `pointing ${pointingWords(alt, az)}`);
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
