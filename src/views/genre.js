import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { byGenre } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

export function renderGenre(root, slug) {
  const cat = getCatalog();
  const genre = cat.genres.find(g => g.slug === slug);
  if (!genre) { navigate('#/browse'); return; }

  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const head = document.createElement('h1');
  head.className = 'text-display-sm text-on-dark mb-lg';
  head.textContent = genre.name;

  const movies = byGenre(cat, slug);
  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
  if (movies.length === 0) {
    grid.innerHTML = `<p class="text-body-md text-muted">No titles in this genre.</p>`;
  } else {
    for (const m of movies) grid.appendChild(Card(m));
  }

  main.append(head, grid);
  root.appendChild(main);
  root.appendChild(Footer());
}
