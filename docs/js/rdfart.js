// Build 196: drawings for the beginner red-dot finder walkthrough.
// The finder is traced from the Skyward 200 build manual (Rev102, pages 162 and 169) into vector paths, so it takes
// the theme's colours (red at night). The eyepiece and finder views follow the manual's page 169 pictures: the same
// chimney top, magnified and upside down in the eyepiece, right way up with the red dot on it in the finder.
// Everything is drawn with the theme variables (see .ra in app.css); nothing here reads app state.

const FINDER_LINES = 'M0.0 488.0 0.0 495.5 16.5 495.5 13.5 492.0ZM90.5 371.0 0.0 384.0 0.0 386.5 8.5 386.5 15.0 384.5 90.5 373.5ZM513.5 73.0 503.5 65.0 488.0 65.0 448.5 72.0 382.0 81.0 366.0 89.0 354.0 101.0 346.0 112.0 337.0 130.0 332.0 146.0 331.0 155.5 329.5 157.0 222.0 173.0 219.5 171.0 184.0 176.0 183.5 179.0 140.0 185.0 138.0 199.0 137.0 235.5 146.0 240.0 146.0 261.5 155.0 267.5 176.0 272.5 205.5 272.5 226.5 266.5 235.0 272.5 241.5 274.5 248.0 324.5 44.5 356.0 28.0 356.0 17.5 360.0 0.0 362.0 0.0 364.5 21.5 362.5 247.0 327.5 249.0 329.0 249.0 332.5 0.0 370.0 0.0 372.5 246.0 335.5 250.0 336.0 251.0 346.5 247.5 348.0 92.0 371.0 92.0 373.5 224.5 354.5 244.0 350.5 251.0 351.0 253.0 367.5 248.5 371.0 244.0 371.0 241.0 375.0 240.0 379.5 237.5 381.0 18.0 413.0 16.5 415.0 2.5 407.0 0.0 407.0 0.0 411.5 16.0 421.5 42.0 433.5 59.0 438.0 54.5 444.0 42.5 452.0 12.5 464.0 8.5 463.5 2.5 446.0 0.0 444.0 0.0 461.5 2.0 465.0 0.0 466.0 0.0 469.5 4.0 471.0 4.0 474.5 0.0 476.0 0.0 478.5 79.5 467.5 99.0 463.5 110.5 463.5 125.5 466.5 146.5 474.5 163.5 484.5 177.0 495.5 181.5 495.5 177.5 490.0 160.5 478.0 143.5 469.0 129.5 464.0 114.5 461.0 88.0 461.0 74.5 465.0 69.5 464.5 64.0 439.5 79.5 439.5 85.0 437.5 103.5 436.5 125.5 440.5 155.5 453.5 184.5 474.5 205.0 495.5 212.5 495.5 201.5 482.0 181.5 464.0 154.5 446.0 145.5 442.5 154.5 441.5 154.5 440.0 156.5 439.5 156.5 436.0 148.0 429.0 147.0 426.5 183.5 421.5 189.0 435.0 190.0 442.5 198.0 445.5 205.5 445.5 208.0 447.5 215.5 447.5 215.5 445.0 217.5 444.5 217.5 441.0 196.5 420.0 222.5 415.5 221.0 420.5 232.5 422.5 248.0 429.0 248.0 434.5 251.0 441.0 252.0 449.5 255.0 452.5 260.0 454.5 265.5 454.5 271.0 458.5 276.5 458.5 276.5 455.0 279.5 454.5 278.5 448.0 280.5 447.5 291.5 456.5 308.0 473.5 316.5 473.5 349.0 467.5 421.5 457.5 431.5 430.5 431.5 426.0 424.5 420.5 420.5 412.0 422.5 411.5 447.5 428.5 476.0 456.0 504.0 493.0 502.0 495.5 512.5 495.5 512.5 493.0 504.5 481.0 482.5 453.0 451.5 423.0 431.5 409.0 415.0 401.0 410.5 394.5 411.5 392.5 436.5 402.5 465.5 421.5 492.0 445.0 492.0 447.5 508.0 465.0 529.0 495.5 540.5 495.5 518.5 463.0 487.5 429.0 466.5 412.0 450.5 402.0 433.5 394.0 417.5 389.0 408.0 388.0 405.5 385.5 415.5 384.5 431.5 387.5 454.5 395.5 474.5 406.5 488.5 416.5 507.0 434.5 509.5 434.5 511.0 437.5 515.0 440.0 515.0 442.5 521.0 447.0 524.0 452.5 543.0 475.0 556.0 495.5 561.5 495.5 559.0 488.5 565.5 488.5 571.0 495.5 574.5 495.5 574.5 493.0 571.5 490.0 576.5 489.5 581.0 495.5 584.5 495.5 584.5 493.0 571.5 474.0 552.5 450.0 526.5 424.0 503.5 407.0 477.5 394.0 446.5 385.0 416.5 382.0 401.0 382.0 398.5 379.5 397.5 373.0 377.5 359.0 363.0 353.0 357.5 342.5 348.5 318.0 335.5 313.0 328.0 313.0 325.5 310.5 299.5 266.5 389.5 252.5 390.5 241.0 401.5 235.5 408.5 228.5 412.0 222.5 438.5 218.5 452.5 210.5 463.5 197.5 481.5 165.0 492.5 155.5 507.5 132.5 512.5 120.5 516.5 104.5 516.5 81.0ZM10.5 471.0 16.0 473.5 11.0 474.0ZM416.0 454.0 405.5 457.0 332.0 467.0 312.5 471.0 310.5 469.5 311.0 467.5 406.5 453.5 413.0 451.5ZM62.0 445.0 66.0 460.0 65.5 466.0 29.5 472.0 22.0 472.0 12.5 467.5 33.5 460.5 49.5 452.5 60.0 443.5ZM253.5 438.0 258.5 437.5 272.0 450.5 270.0 451.0 267.5 449.0 263.0 449.0 256.0 446.0ZM112.5 432.0 126.5 430.5 128.0 435.5 116.0 434.0ZM427.5 428.5 420.0 451.0 418.5 448.0 424.5 429.0ZM190.5 429.0 197.5 429.5 209.0 440.5 194.0 438.0ZM129.5 425.0 135.5 424.5 148.0 435.5 133.0 434.0ZM518.0 423.5 525.5 428.5 547.0 450.0 570.0 479.0 573.5 486.0 566.5 483.5 547.5 456.0 537.5 444.0 517.5 424.5ZM512.5 420.0 514.5 419.5 516.0 421.5 514.0 422.0ZM408.0 398.5 423.0 425.0 417.5 440.0 415.5 437.5 415.5 433.0 409.5 411.5ZM457.5 393.0 460.5 392.5 481.5 402.5 509.5 422.5 538.0 451.0 563.0 484.5 560.5 486.0 555.5 485.5 546.5 471.0 525.5 445.0 497.5 418.0 474.5 402.0ZM238.0 391.5 240.0 396.5 243.5 396.5 254.0 401.0 254.0 412.5 276.0 426.5 280.5 426.5 281.5 417.5 293.0 428.5 297.0 429.0 305.0 461.0 304.5 464.0 287.5 448.0 266.0 434.0 257.5 425.0 250.0 426.0 235.5 420.0 226.5 418.5ZM234.0 391.0 232.0 397.5 226.5 406.0 147.0 417.0 137.0 419.0 133.5 416.0 124.0 417.0 123.0 420.5 120.5 422.0 60.5 431.0 48.0 430.0 30.5 422.5 32.0 420.5ZM254.5 389.5 255.0 393.5 252.0 395.0ZM400.0 389.0 413.0 444.0 412.5 449.0 316.5 464.0 308.5 463.5 295.5 408.5 295.5 405.0 297.0 403.5ZM258.0 387.5 278.0 400.0 276.5 422.0 257.5 410.5ZM237.0 384.0 235.5 387.0 227.5 389.0 214.0 390.0 41.5 417.0 23.5 418.5 24.0 415.5ZM395.0 378.0 394.5 382.0 381.0 383.0 294.5 397.0 289.0 397.0 287.5 392.5 291.0 390.5 393.5 375.5ZM252.0 372.5 266.5 378.5 284.0 391.0 290.0 415.0 289.5 419.0 287.5 418.5 283.5 400.0 281.5 397.0 260.5 384.0 253.0 383.0 247.5 394.0 243.5 393.5ZM389.0 372.0 386.5 374.0 373.0 375.0 299.5 387.0 294.0 387.0 291.5 379.5 292.0 377.5 358.5 368.5 358.5 365.0 353.5 357.5 354.0 355.5 361.5 355.5 382.5 366.5ZM345.0 336.5 350.5 336.5 353.0 339.0 358.0 351.0 356.5 353.0 351.5 352.5ZM340.0 322.5 345.5 322.5 350.0 331.0 349.5 334.0 344.0 334.0 342.5 332.5ZM334.0 322.5 336.0 323.0 335.5 326.0ZM330.5 317.0 334.0 319.5 332.0 320.0ZM247.0 273.5 257.5 272.5 259.0 275.0 270.0 322.5 272.0 326.0 283.0 373.5 286.0 381.0 285.5 384.0 267.5 372.0 262.0 371.0 256.5 367.5 245.5 275.0ZM265.0 271.5 294.0 266.5 297.0 268.0 331.0 327.5 342.0 344.0 344.0 349.5 352.0 361.0 353.5 366.0 290.5 374.5 264.5 274.5ZM229.0 249.5 237.5 248.5 240.0 251.0 240.0 267.5 238.5 269.0 227.5 262.5ZM147.5 249.0 149.5 248.5 151.0 250.5 161.0 254.5 174.0 257.5 206.5 257.5 224.5 252.5 225.0 259.5 221.5 264.0 207.5 269.0 180.0 270.0 164.0 267.0 154.0 263.0 148.5 258.5ZM151.5 245.0 153.5 244.5 155.0 246.5 153.0 247.0ZM387.0 242.0 387.0 249.5 382.5 251.0 242.5 271.5 243.5 251.0 248.0 249.5 281.5 245.5 294.0 242.5 302.5 242.5 308.0 240.5 321.5 239.5 354.0 233.5 362.5 233.5 371.0 239.5ZM308.5 202.5 313.0 206.0 316.0 211.0 316.0 223.5 310.0 233.5 305.5 237.0 298.5 240.0 293.0 240.0 287.5 236.5 291.5 232.5 291.5 228.0 282.5 227.5 283.5 216.0 293.0 204.5 300.0 201.5ZM299.5 197.5 299.5 199.0 291.0 201.0 283.0 209.0 280.0 215.0 278.0 229.0 275.5 219.0 280.5 207.0 287.0 200.5 294.0 197.5ZM288.0 196.0 277.0 205.0 273.0 214.0 273.0 227.5 276.0 233.5 282.5 237.5 282.5 239.0 184.5 254.0 177.5 253.5 179.5 212.0 181.0 210.5 194.5 209.5 281.0 195.5ZM142.0 190.5 146.0 193.0 150.0 201.5 157.0 208.5 162.0 210.5 172.5 208.5 177.0 211.0 174.5 253.0 139.5 231.5ZM185.0 202.5 163.0 207.0 152.5 198.5 149.5 192.0 182.5 186.5 183.0 200.5ZM363.5 183.5 356.0 194.0 353.0 202.0 352.0 214.5 356.0 227.5 315.0 234.0 319.5 224.5 318.5 207.0 310.5 199.0 302.5 195.0 293.5 194.5ZM397.5 181.5 403.5 184.5 409.0 190.0 412.0 196.0 413.0 209.5 411.0 216.5 405.0 226.5 391.5 237.0 383.5 239.0 375.0 237.0 366.5 230.5 362.5 222.5 361.5 214.0 364.5 202.0 368.5 195.0 379.0 185.5 387.0 181.5ZM187.0 181.5 193.0 185.0 193.0 196.5 191.5 201.0 185.5 197.5ZM226.0 181.0 224.5 197.0 200.5 201.0 195.5 200.5 195.5 187.0 197.0 184.5 220.0 180.5ZM389.5 177.5 389.5 179.0 383.0 179.0 375.0 183.0 365.0 193.0 359.0 207.0 358.0 222.0 355.5 215.5 355.5 207.0 361.5 192.0 371.0 182.5 382.0 177.5ZM373.0 175.0 370.5 178.0 367.5 177.5 371.0 174.5ZM222.0 177.0 196.5 182.0 191.5 179.5 193.0 177.5 218.5 174.5ZM476.0 167.0 462.0 192.5 450.5 207.0 434.5 216.0 413.5 218.5 416.5 209.5 415.5 195.0 412.5 188.0 405.5 181.0 402.0 180.0 401.0 177.5ZM336.5 146.5 337.0 153.5 335.0 158.0 334.5 151.0ZM395.0 98.0 398.0 105.0 399.0 113.5 397.0 126.5 389.0 147.5 379.0 162.5 363.5 176.0 240.5 195.0 228.5 195.5 229.0 179.5 338.5 163.5 340.5 147.0 344.5 134.0 349.5 123.0 360.5 107.0 371.0 97.5 381.0 92.5 387.5 92.5ZM364.5 96.0 379.0 85.5 386.0 83.5 394.5 85.5 401.0 92.0 404.0 101.0 404.0 116.5 402.0 126.5 400.5 126.5 401.5 105.0 398.5 96.0 393.5 91.0 382.0 89.0 369.0 94.0 366.5 97.0ZM511.0 76.0 514.0 84.0 514.0 100.5 509.0 119.5 498.0 141.5 481.5 161.0 474.5 164.0 394.5 176.0 379.5 174.5 393.5 156.5 403.5 134.5 406.5 122.5 406.5 97.0 403.5 89.0 397.5 83.5 398.0 81.5 492.0 67.5 500.5 67.5Z';
const FINDER_KNOB = { rear: 'M147.0 248.0 147.0 256.5 150.0 261.5 157.0 265.5 172.0 269.5 208.5 269.5 222.5 264.5 225.5 260.5 225.5 250.0 221.5 253.0 205.5 257.0 175.0 257.0 156.0 252.0 149.5 247.0ZM178.0 231.0 178.0 241.5 192.5 240.5 197.0 243.0 196.5 245.0 190.5 247.0 178.0 245.0 178.0 255.5 226.5 247.5 226.5 242.0 217.5 236.0 196.5 231.0ZM149.0 238.0 175.5 254.5 176.5 231.0 162.0 232.0 153.0 235.0Z', mid: 'M309.5 202.0 296.0 202.0 292.0 204.0 284.0 213.0 282.0 218.0 282.0 230.5 283.5 231.5 285.0 227.5 289.5 227.5 291.0 229.0 290.0 233.5 285.0 235.0 288.0 238.5 292.0 240.5 299.5 240.5 306.5 237.5 313.5 230.5 317.5 220.5 317.5 213.0 313.5 205.0ZM302.5 198.0 290.0 198.0 286.0 200.0 278.0 209.0 276.0 213.0 275.0 223.5 280.0 233.5 281.5 233.0 279.5 228.5 279.5 220.0 283.5 210.0 292.0 201.5 297.0 199.5 302.5 199.5Z', front: 'M398.5 181.0 386.0 181.0 378.0 185.0 368.0 194.0 364.0 201.0 361.0 213.0 362.0 223.5 366.0 231.5 374.0 237.5 381.0 239.5 392.5 237.5 405.5 227.5 411.5 217.5 413.5 210.5 412.5 195.0 409.5 189.0 404.5 184.0ZM393.5 178.0 378.0 178.0 366.0 185.0 361.0 191.0 355.0 206.0 355.0 216.5 358.0 225.5 362.0 229.5 359.5 222.5 359.5 208.0 365.5 194.0 376.0 183.5 384.0 179.5 390.5 179.5Z' };

/** The finder on its dock. `hl`: knobs to light up ('mid' = on/off and brightness, 'front', 'rear').
 *  `labels`: [[knob, line1, line2]] callouts. */
export function finderSVG(hl = [], labels = []) {
  const at = { rear: [182, 262], mid: [292, 222], front: [384, 214] };
  const pos = { rear: [14, 96], mid: [14, 96], front: [470, 330] };
  const call = labels.map(([k, t, t2]) => {
    const [x, y] = at[k], [tx, ty] = pos[k], ly = ty < y ? ty + (t2 ? 40 : 12) : ty - 30, lx = tx < x ? tx + 60 : tx + 30;
    return `<path d="M${x} ${y}L${lx} ${ly}" class="ra-lead"/><circle cx="${x}" cy="${y}" r="5" class="ra-leaddot"/>`
      + `<text x="${tx}" y="${ty}" class="ra-t">${t}</text>${t2 ? `<text x="${tx}" y="${ty + 30}" class="ra-t2">${t2}</text>` : ''}`;
  }).join('');
  return `<svg class="ra ra-finder" viewBox="0 30 700 400" aria-hidden="true">
    ${['rear', 'mid', 'front'].map((k) => `<path d="${FINDER_KNOB[k]}" class="${hl.includes(k) ? 'ra-hl' : 'ra-knob'}"/>`).join('')}
    <path d="${FINDER_LINES}" class="ra-ink" fill-rule="evenodd"/>${call}</svg>`;
}

const AH = '<marker id="ra-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="ra-ahp"/></marker>';
let uid = 0;

/** Daytime scene through the red-dot finder (right way up, not magnified). The chimney top is at (8.5,-16). */
function dayScene() {
  return `<g class="ra-line"><path d="M-80 24H80"/><path d="M-62 24L-52 -14L-42 24"/><path d="M-40 24L-33 -2L-26 24"/>
    <path d="M-16 24V2H18V24"/><path d="M-20 4L1 -14L22 4"/><path d="M5 -2V-16H12V-6" class="ra-chim"/><path d="M-2 24V14H5V24"/>
    <circle cx="40" cy="-4" r="11"/><path d="M40 7V24"/><path d="M56 22L80 20"/></g>`;
}
/** The same chimney in a Newtonian eyepiece: magnified and upside down. Its top is at (0,0). */
function dayEp() {
  let br = '';
  for (let i = 0; i < 11; i++) { const y = -8 - i * 7; br += `<path d="M-10 ${y}H10"/><path d="M${i % 2 ? -3 : 4} ${y}V${y - 7}"/>`; }
  return `<g class="ra-line"><path d="M-13 0H13V-8H-13Z"/><path d="M-10 -8V-90M10 -8V-90"/>${br}<path d="M-10 -52L-90 -100M10 -60L100 -10"/></g>`;
}
const stars = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="ra-star"/>`).join('');
/** A night target at (0,0): the Moon (with a few craters) or a bright planet or star. `big`: in the eyepiece. */
function nightObj(kind, big) {
  if (kind === 'moon') {
    const r = big ? 46 : 7;
    return `<circle r="${r}" class="ra-moon"/>${big ? '<circle cx="-14" cy="-12" r="8" class="ra-crater"/><circle cx="16" cy="10" r="11" class="ra-crater"/><circle cx="-6" cy="24" r="5" class="ra-crater"/>' : ''}`;
  }
  if (big && kind === 'saturn') return '<g transform="rotate(-18)"><ellipse rx="19" ry="6" class="ra-ringp"/><circle r="8" class="ra-star"/><path d="M-19 0A19 6 0 0 0 19 0" class="ra-ringp"/></g>';
  if (big && kind === 'jupiter') return '<circle r="9" class="ra-star"/><path d="M-8 -3H8M-8 3H8" class="ra-band"/>' + [-34, -20, 24, 40].map((x) => `<circle cx="${x}" cy="${x / 12}" r="1.5" class="ra-star"/>`).join('');
  return `<circle r="${big ? 6 : 3.2}" class="ra-star"/>`;
}
const reddot = (x, y) => `<circle cx="${x}" cy="${y}" r="8" class="ra-dotring"/><circle cx="${x}" cy="${y}" r="3.4" class="ra-dot"/>`;

/** One round view. `what`: 'day' | 'moon' | 'star'. `scope`: 'ep' (eyepiece) or 'rdf' (red-dot finder).
 *  `off`: the target off to one side (eyepiece) or the red dot off the target (finder), with an arrow. */
export function viewSVG(what, scope, off = false, cap = '', upright = false, blur = false) {
  const id = 'raclip' + ++uid, R = 70;
  let body;
  if (scope === 'ep') {
    const [dx, dy] = off ? [34, 30] : [0, 0];
    const tgt = what === 'day' ? (upright ? `<g transform="scale(1 -1)">${dayEp()}</g>` : dayEp()) : nightObj(what, true);
    body = `<g clip-path="url(#${id})"><g transform="translate(${dx} ${dy})"${blur ? ` filter="url(#${id}b)"` : ''}>${what === 'day' ? '' : stars([[-30, 40, 1.2], [44, 30, 1]])}${tgt}</g></g>`
      + (off ? `<path d="M${dx - 14} ${dy - 10}L9 7" class="ra-arrow" marker-end="url(#ra-ah)"/>` : '<path d="M-7 0H-3M3 0H7M0 -7V-3M0 3V7" class="ra-cross"/>');
  } else {
    const scene = what === 'day' ? `<g transform="translate(-8.5 16)">${dayScene()}</g>`
      : stars([[-40, -30, 1.2], [36, 34, 1.1], [-22, 44, 1], [44, -40, 1]]) + nightObj(what, false);
    const [px, py] = off ? [-28, 30] : [0, 0];
    body = `<g clip-path="url(#${id})">${scene}</g>${reddot(px, py)}` + (off ? `<path d="M${px + 7} ${py - 7.5}L${px * 0.36} ${py * 0.36}" class="ra-arrow" marker-end="url(#ra-ah)"/>${what === 'day' ? '<circle r="9" class="ra-target"/>' : ''}` : '');
  }
  return `<svg class="ra ra-view" viewBox="-80 -80 160 ${cap ? 186 : 160}" aria-hidden="true"><defs><clipPath id="${id}"><circle r="${R - 2}"/></clipPath>${blur ? `<filter id="${id}b"><feGaussianBlur stdDeviation="2.6"/></filter>` : ''}${AH}</defs>
    <circle r="${R}" class="ra-sky${what === 'day' ? ' day' : ''}"/>${body}<circle r="${R}" class="ra-ring"/>${cap ? `<text y="100" class="ra-cap">${cap}</text>` : ''}</svg>`;
}

/** Two eyepieces side by side, the one with the bigger number picked. */
export function eyepiecesSVG(wide, narrow) {
  const ep = (x, h, w, label, on) => `<g transform="translate(${x} 0)" class="${on ? 'ra-pick' : 'ra-dimg'}">
    <rect x="${-w / 2}" y="${150 - h}" width="${w}" height="${h - 40}" rx="7" class="ra-body"/>
    <rect x="-17" y="110" width="34" height="40" rx="3" class="ra-body"/><path d="M${-w / 2 + 6} ${164 - h}H${w / 2 - 6}" class="ra-line"/>
    <text y="${150 - h + (h - 40) / 2 + 22}" class="ra-num">${label}</text>
    <text y="178" class="ra-cap">${on ? 'shows the most sky ✓' : 'zooms in more'}</text></g>`;
  return `<svg class="ra ra-eps" viewBox="0 0 300 190" aria-hidden="true">${ep(88, 126, 70, wide, true)}${ep(220, 104, 62, narrow, false)}</svg>`;
}

/** Daytime: a far-away chimney to aim at, and the Sun well away from it, crossed out. */
export function farSVG() {
  return `<svg class="ra ra-far" viewBox="0 0 320 156" aria-hidden="true">
    <defs><marker id="ra-ah2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="ra-ahp"/></marker></defs>
    <path d="M0 118H320" class="ra-line"/>
    <g class="ra-line"><path d="M18 118L28 80L38 118"/><path d="M44 118L51 92L58 118"/><path d="M120 118L127 100L134 118"/></g>
    <g transform="translate(222 82) scale(1.35)" class="ra-line"><path d="M-16 30V9H18V30"/><path d="M-20 11L1 -7L22 11"/><path d="M6 1V-8H10V5"/></g>
    <circle cx="232" cy="71" r="11" class="ra-target"/><text x="232" y="48" class="ra-cap">the top of a chimney</text>
    <g transform="translate(28 30)"><circle r="12" class="ra-sun"/><path d="M-17 -17L17 17" class="ra-no"/></g>
    <text x="54" y="35" class="ra-cap l">never near the Sun</text>
    <path d="M150 140H306" class="ra-arrow2" marker-start="url(#ra-ah2)" marker-end="url(#ra-ah2)"/>
    <text x="228" y="134" class="ra-cap">a few hundred metres away</text></svg>`;
}

/** Night: looking along the top of the tube at the target, like aiming down a pipe. */
export function sightSVG(kind) {
  return `<svg class="ra ra-sight" viewBox="0 0 320 156" aria-hidden="true">
    <g transform="translate(0 -24) rotate(-21 130 104)"><rect x="50" y="90" width="196" height="44" rx="6" class="ra-body"/>
      <rect x="242" y="86" width="10" height="52" rx="3" class="ra-body"/>
      <rect x="84" y="72" width="36" height="13" rx="3" class="ra-body"/><path d="M96 85V90M108 85V90" class="ra-line"/></g>
    <path d="M10 104Q22 90 36 104Q22 118 10 104Z" class="ra-line"/><circle cx="23" cy="104" r="4" class="ra-star"/>
    <path d="M40 94L292 14" class="ra-sightline"/>
    <g transform="translate(298 12)">${nightObj(kind, false)}</g>
    <text x="10" y="148" class="ra-cap l">your eye here: look along the top of the tube</text></svg>`;
}

/** Build 209 (asked for: make it look like a Skyward 150 or 200 with the phone dock on it, "maybe a slightly
 *  different angle"): drawn from the Skyward 200 phone-dock photo (images/gallery/skyward200-phone-dock.jpg) and the
 *  manual's renders: four 3030 rails over the ribbed black shroud, the side bearing wheels, the mid truss band, the
 *  white bridge dock with its two jaws and ribbed knob, the spider housing and focuser at the sky end; the tube tilted
 *  24° as if pointing up. The phone sits screen out, its top edge toward the sky end. `step` highlights the jaws (1),
 *  the phone (2) or the knob (3). */
export function dockSVG(step = 0) {
  let ribs = '';
  for (let y = 46; y < 300; y += 9) ribs += `<path d="M44 ${y}Q100 ${y + 7} 156 ${y}" class="ra-rib"/>`;
  return `<svg class="ra ra-dock" viewBox="-6 -6 336 330" aria-hidden="true">
  <defs><marker id="ra-ah3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="ra-ahp"/></marker>
  <linearGradient id="ra-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
  <mask id="ra-fm"><rect x="-60" y="-40" width="320" height="380" fill="url(#ra-fade)"/></mask></defs>
  <g transform="translate(150 166) rotate(24) translate(-100 -160)" mask="url(#ra-fm)">
    <ellipse cx="12" cy="210" rx="14" ry="62" class="ra-wheel"/><ellipse cx="188" cy="210" rx="14" ry="62" class="ra-wheel"/>
    <rect x="36" y="20" width="8" height="300" class="ra-rail back"/><rect x="156" y="20" width="8" height="300" class="ra-rail back"/>
    <path d="M44 40H156V320H44Z" class="ra-shroud"/>${ribs}
    <rect x="46" y="14" width="11" height="306" rx="1" class="ra-rail"/><path d="M51.5 14V320" class="ra-groove"/>
    <rect x="143" y="14" width="11" height="306" rx="1" class="ra-rail"/><path d="M148.5 14V320" class="ra-groove"/>
    <path d="M28 2H172V36Q100 46 28 36Z" class="ra-spider"/><path d="M44 10Q100 4 156 10Q100 18 44 10Z" class="ra-open"/><circle cx="36" cy="27" r="2" class="ra-star"/><circle cx="164" cy="27" r="2" class="ra-star"/>
    <rect x="160" y="8" width="26" height="22" rx="3" class="ra-focuser"/><rect x="186" y="12" width="20" height="14" rx="2" class="ra-focuser"/>
    <path d="M30 104Q100 92 170 104V122Q100 110 30 122Z" class="ra-truss"/>
    <path d="M8 246L34 214H166L192 246L182 254L158 228H42L18 254Z" class="ra-bridge"/>
    <rect x="66" y="122" width="68" height="122" rx="10" class="ra-phone${step === 2 ? ' ra-hlp' : ''}"/>
    <rect x="70" y="126" width="60" height="114" rx="7" class="ra-screen"/>
    <rect x="91" y="129" width="18" height="5" rx="2.5" class="ra-pill"/>
    <path d="M80 160L94 170L112 158L120 176M86 204L100 196L116 212" class="ra-cline"/>
    ${[[80,160],[94,170],[112,158],[120,176],[86,204],[100,196],[116,212],[104,184]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.8" class="ra-star"/>`).join('')}
    <rect x="57" y="178" width="9" height="62" rx="2" class="ra-jawp${step === 1 ? ' ra-hlp' : ''}"/>
    <rect x="134" y="178" width="9" height="62" rx="2" class="ra-jawp${step === 1 ? ' ra-hlp' : ''}"/>
    <path d="M143 209H152" class="ra-line"/><rect x="152" y="199" width="12" height="20" rx="4" class="ra-knobp${step === 3 ? ' ra-hlp' : ''}"/>
    <path d="M155 201V217M158 201V217M161 201V217" class="ra-kgr"/>
  </g>
  <path d="M252 214L282 146" class="ra-arrow" marker-end="url(#ra-ah3)"/>
  <text x="240" y="234" class="ra-t3 l">top edge</text><text x="240" y="251" class="ra-t3 l">toward the</text><text x="240" y="268" class="ra-t3 l">sky end</text>
  <text x="20" y="300" class="ra-cap l">mirror end</text></svg>`;
}
