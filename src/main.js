import { startRouter, navigate } from './router.js';
import { setCatalog, getCatalog, getProfile } from './store.js';
import { renderBrowse } from './views/browse.js';

const app = () => document.getElementById('app');

async function loadCatalog() {
  const res = await fetch('data/movies.json');
  if (!res.ok) throw new Error('catalog fetch failed');
  return res.json();
}

// Handlers are filled in by later tasks; stubs prove the wiring now.
const handlers = {
  root: () => { navigate(getProfile() ? '#/browse' : '#/profiles-none'); },
  browse: () => { renderBrowse(app()); },
  genre: (p) => { app().textContent = 'genre ' + p.slug; },
  search: (p) => { app().textContent = 'search ' + p.q; },
  title: (p) => { app().textContent = 'title ' + p.id; },
  watch: (p) => { app().textContent = 'watch ' + p.id; },
  'my-list': () => { app().textContent = 'my-list'; },
  notfound: () => { navigate('#/browse'); }
};

async function boot() {
  try {
    setCatalog(await loadCatalog());
  } catch (err) {
    app().innerHTML = `<div class="p-section text-center text-muted">Failed to load catalog.</div>`;
    return;
  }
  void getCatalog();
  startRouter(handlers);
}

boot();
