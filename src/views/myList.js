import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { getById } from '../catalog.js';
import { getCatalog, getMyList } from '../store.js';

export function renderMyList(root) {
  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const head = document.createElement('h1');
  head.className = 'text-display-sm text-on-dark mb-lg';
  head.textContent = 'My List';

  const cat = getCatalog();
  const movies = getMyList().map(id => getById(cat, id)).filter(Boolean);
  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
  if (movies.length === 0) {
    grid.innerHTML = `<p class="text-body-md text-muted">Your list is empty. Add titles from any detail page.</p>`;
  } else {
    for (const m of movies) grid.appendChild(Card(m));
  }

  main.append(head, grid);
  root.appendChild(main);
  root.appendChild(Footer());
}
