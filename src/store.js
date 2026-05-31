// Holds the loaded catalog in memory and wraps localStorage for persisted state.

const KEYS = { profile: 'mo.profile', myList: 'mo.myList', pos: 'mo.pos' };

let _catalog = { genres: [], movies: [] };
export function setCatalog(c) { _catalog = c; }
export function getCatalog() { return _catalog; }

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore quota */ }
}

export function getProfile() { return read(KEYS.profile, null); }
export function setProfile(name) { write(KEYS.profile, name); }

export function getMyList() { return read(KEYS.myList, []); }
export function isInMyList(id) { return getMyList().includes(id); }
export function toggleMyList(id) {
  const list = getMyList();
  const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  write(KEYS.myList, next);
  return next.includes(id);
}

export function getPosition(id) { return read(KEYS.pos, {})[id] || 0; }
export function setPosition(id, seconds) {
  const all = read(KEYS.pos, {});
  all[id] = seconds;
  write(KEYS.pos, all);
}
