import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Hero } from '../components/hero.js';
import { Row } from '../components/row.js';
import { getFeatured, rowsByGenre } from '../catalog.js';
import { getCatalog } from '../store.js';

export function renderBrowse(root) {
  const cat = getCatalog();
  root.innerHTML = '';
  root.appendChild(Navbar());

  const featured = getFeatured(cat);
  if (featured) root.appendChild(Hero(featured));

  const main = document.createElement('main');
  main.className = 'pt-section';
  for (const row of rowsByGenre(cat)) main.appendChild(Row(row.name, row.movies));
  root.appendChild(main);

  root.appendChild(Footer());
}
