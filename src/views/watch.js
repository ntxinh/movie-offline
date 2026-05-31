import { Player } from '../components/player.js';
import { getById } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

let current = null;

export function renderWatch(root, id) {
  const movie = getById(getCatalog(), id);
  if (!movie) { navigate('#/browse'); return; }
  if (current && current.cleanup) current.cleanup();
  root.innerHTML = '';
  document.getElementById('modal-root').innerHTML = '';
  current = Player(movie);
  root.appendChild(current);
}
