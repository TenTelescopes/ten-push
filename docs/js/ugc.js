// Build 239: a small filter for the public leaderboard (App Store guideline 1.2: apps with user content must filter
// objectionable material, let people report it and block abusive users, and publish contact details).
// The lists are base64 so the source doesn't spell the words out. SUB words match anywhere in a name; WORD words only as
// a whole word, so "class", "Dickens", "Sussex" and "title" stay allowed. Letters are normalised first: case, accents,
// and look-alike digits and symbols (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s).
const dec = (b) => atob(b).split(',');
const SUB = dec('ZnVjayxzaGl0LGJpdGNoLGN1bnQsbmlnZ2VyLG5pZ2dhLGZhZ2dvdCx3aG9yZSxzbHV0LGFzc2hvbGUsYmFzdGFyZCx3YW5rLHR3YXQscHVzc3ksZGlsZG8scGVuaXMsdmFnaW5hLHBvcm4scmV0YXJkLG5hemksaGl0bGVyLGJvb2IscGlzcyxqaXp6LGJsb3dqb2IsaGFuZGpvYixtb3RoZXJmLGRpY2toZWFkLGNvY2tzdWNrLHJhcGlzdCxtb2xlc3QscGVkbyxra2ssaGVpbGg=');
const WORD = new Set(dec('YXNzLGFyc2UsZGljayxjb2NrLGN1bSxzZXgsc2V4eSx0aXQsdGl0cyxmYWcsZmFncyxyYXBlLGtpa2Usc3BpYyxjaGluayxjcmFwLGRhbW4saGVsbCxudWRlLG51ZGVzLHh4eCxhbmFsLGhvZSxob2VzLGdheSxob21vLGR5a2UsdHJhbm55LGtpbGwsZGll'));
const LEET = { '0': 'o', '1': 'i', '!': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b', '9': 'g' };
const norm = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[0-9!@$]/g, (c) => LEET[c] || c);
/** True when the text contains a word the leaderboard won't show. */
export function offensive(text) {
  const t = norm(text), squashed = t.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
  const flat = t.replace(/[^a-z]/g, '');
  if (SUB.some((w) => { const sw = w.replace(/(.)\1+/g, '$1'); return flat.includes(w) || (sw.length >= 4 && squashed.includes(sw)); })) return true;
  return t.split(/[^a-z]+/).some((w) => w && WORD.has(w));
}
/** A name that is safe to show: the name itself, or the fallback. */
export const safeName = (text, fallback = 'Player') => (offensive(text) ? fallback : String(text || '').trim() || fallback);
