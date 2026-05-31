import { navigate } from '../router.js';

// Renders the top-nav-dark bar into a parent element. Returns the nav element.
export function Navbar() {
  const nav = document.createElement('nav');
  nav.className = 'h-16 bg-canvas-dark flex items-center justify-between px-lg sticky top-0 z-40';

  const left = document.createElement('div');
  left.className = 'flex items-center gap-xl';
  const brand = document.createElement('a');
  brand.href = '#/browse';
  brand.className = 'text-primary text-title-lg font-nova font-bold';
  brand.textContent = 'MOVIE';
  left.appendChild(brand);

  const menu = document.createElement('div');
  menu.className = 'hidden md:flex gap-lg';
  for (const item of [['Home', '#/browse'], ['My List', '#/my-list']]) {
    const a = document.createElement('a');
    a.href = item[1];
    a.className = 'text-nav-link text-body hover:text-on-dark';
    a.textContent = item[0];
    menu.appendChild(a);
  }
  left.appendChild(menu);

  const right = document.createElement('div');
  right.className = 'flex items-center gap-md';
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Search';
  search.className = 'bg-surface-card-dark text-on-dark rounded-lg px-md h-10 text-body-md outline-none focus:ring-2 focus:ring-info';
  search.addEventListener('input', () => {
    navigate('#/search?q=' + encodeURIComponent(search.value));
  });
  right.appendChild(search);

  nav.append(left, right);
  return nav;
}
