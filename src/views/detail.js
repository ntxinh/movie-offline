import { renderBrowse } from './browse.js';
import { openModal } from '../components/modal.js';
import { getById } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

// Render browse underneath, then open the modal over it.
export function renderDetail(root, id) {
  const movie = getById(getCatalog(), id);
  if (!movie) { navigate('#/browse'); return; }
  if (!root.firstChild) renderBrowse(root);
  openModal(movie);
}
