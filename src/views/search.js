import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { searchMovies } from '../catalog.js';
import { getCatalog } from '../store.js';

export function renderSearch(root, q) {
  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const results = searchMovies(getCatalog(), q);

  if (!q || !q.trim()) {
    main.innerHTML = `<p class="text-body-md text-muted">Type to search.</p>`;
  } else if (results.length === 0) {
    main.innerHTML = `<p class="text-body-md text-muted">No matches for "${q}".</p>`;
  } else {
    const head = document.createElement('h1');
    head.className = 'text-title-lg text-on-dark mb-lg';
    head.textContent = `Results for "${q}"`;
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
    for (const m of results) grid.appendChild(Card(m));
    main.append(head, grid);
  }

  root.appendChild(main);
  root.appendChild(Footer());
}
