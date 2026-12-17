// Build 261 (asked for: "let's make a daily log from noon to noon"). A record of what happened during each observing
// night, kept on the phone and only leaving it when the owner exports one: which screens were open, what the app said,
// what the sensors read, which star it suggested, and why it took or turned down an alignment. A night runs from noon
// to noon, local time, so an evening and the small hours after midnight land in the same file.
const KEY = 'ten-push-nightlog-v1';
const KEEP_NIGHTS = 7;        // older nights are dropped
const MAX_PER_NIGHT = 2500;   // about 300 kB a night at most
let store = null, timer = null;

const pad = (n) => String(n).padStart(2, '0');
/** The night a moment belongs to, named by the date of the noon that starts it ("2026-12-16" runs to noon on the 17th). */
export function nightOf(t = Date.now()) { const d = new Date(t - 12 * 3600e3); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

function load() {
  if (store) return store;
  try { store = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { store = null; }
  if (!store || typeof store.nights !== 'object') store = { nights: {} };
  return store;
}
function flush() {
  clearTimeout(timer); timer = null;
  const s = load(), keys = Object.keys(s.nights).sort();
  while (keys.length > KEEP_NIGHTS) delete s.nights[keys.shift()];
  for (let i = 0; i < 3; i++) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return; } catch (e) {
      const k = Object.keys(s.nights).sort(); if (k.length <= 1) return; delete s.nights[k[0]];   // phone storage full: drop the oldest night
    }
  }
}
/** Round numbers so the log stays small (0.1 is plenty for degrees). */
const tidy = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, tidy(x)])) : v);

/** Add one entry: a short kind ("tab", "align", "msg" …) and whatever helps explain it later. */
export function nlog(kind, data = null) {
  try {
    const s = load(), t = Date.now(), n = nightOf(t), L = s.nights[n] || (s.nights[n] = []);
    if (L.length > MAX_PER_NIGHT) return;
    L.push(L.length === MAX_PER_NIGHT ? [t, 'note', 'The log for this night is full; later entries were not kept.'] : [t, kind, tidy(data)]);
    if (!timer) timer = setTimeout(flush, 2000);
  } catch (e) { /* the log must never break the app */ }
}
export function flushNightLog() { if (timer) flush(); }

/** The nights on this phone, newest first: { night, n, first, last }. */
export function nightList() {
  const s = load();
  return Object.keys(s.nights).sort().reverse().map((night) => { const L = s.nights[night]; return { night, n: L.length, first: L.length ? L[0][0] : null, last: L.length ? L[L.length - 1][0] : null }; });
}
const hms = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
/** "Wed Dec 16 – Thu Dec 17" */
export function nightName(night) {
  const [y, m, d] = night.split('-').map(Number), a = new Date(y, m - 1, d, 12), b = new Date(y, m - 1, d + 1, 12);
  const f = (x) => x.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  return `${f(a)} – ${f(b)}`;
}
/** One night as plain text, one line per entry, with a header the reader needs (build, phone, telescope …). */
export function nightText(night, header = []) {
  const L = load().nights[night] || [];
  const lines = [`Ten Push night log · ${nightName(night)} (noon to noon, phone's time zone)`, ...header, `${L.length} entries`, ''];
  for (const [t, kind, data] of L) lines.push(`${hms(t)}  ${kind.padEnd(12)} ${data == null ? '' : typeof data === 'string' ? data : JSON.stringify(data)}`);
  return lines.join('\n') + '\n';
}
export function clearNightLogs() { store = { nights: {} }; try { localStorage.removeItem(KEY); } catch (e) { /* nothing to remove */ } }

addEventListener('pagehide', flushNightLog);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNightLog(); });
