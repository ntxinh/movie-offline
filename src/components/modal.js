import { navigate } from '../router.js';
import { isInMyList, toggleMyList } from '../store.js';

// Detail modal overlay (markets-table-card styling). Dismiss -> back to browse.
export function openModal(movie) {
  const rootEl = document.getElementById('modal-root');
  rootEl.innerHTML = '';

  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-xxl';
  const close = () => { rootEl.innerHTML = ''; navigate('#/browse'); };
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  const card = document.createElement('div');
  card.className = 'bg-surface-card-dark rounded-xl w-full max-w-content mx-lg overflow-hidden';

  const backdrop = document.createElement('div');
  backdrop.className = 'h-64 bg-surface-elevated-dark bg-cover bg-center';
  backdrop.style.backgroundImage = `url('${movie.backdrop}')`;

  const body = document.createElement('div');
  body.className = 'p-lg';
  const inList = isInMyList(movie.id);
  body.innerHTML = `
    <h2 class="text-display-sm text-on-dark mb-sm">${movie.title}</h2>
    <div class="flex items-center gap-md mb-md">
      <span class="num text-number-sm text-trading-up">${movie.year}</span>
      <span class="caption text-muted">${movie.rating}</span>
      <span class="num text-number-sm text-muted">${movie.runtime} min</span>
    </div>
    <p class="text-body-md text-body mb-lg">${movie.synopsis}</p>
    <div class="text-body-sm text-muted mb-lg">Cast: ${movie.cast.join(', ')}</div>
    <div class="flex gap-md">
      <a href="#/watch/${movie.id}" class="btn-primary">▶ Play</a>
      <button id="mo-list-btn" class="btn-secondary-dark">${inList ? '✓ In My List' : '+ My List'}</button>
    </div>`;

  body.querySelector('#mo-list-btn').addEventListener('click', (e) => {
    const nowIn = toggleMyList(movie.id);
    e.target.textContent = nowIn ? '✓ In My List' : '+ My List';
  });

  card.append(backdrop, body);
  overlay.appendChild(card);
  rootEl.appendChild(overlay);
}
