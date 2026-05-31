import { startRouter, navigate } from './router.js';
import { setCatalog, getCatalog, getProfile } from './store.js';
import { renderBrowse } from './views/browse.js';
import { renderDetail } from './views/detail.js';
import { renderWatch } from './views/watch.js';
import { renderSearch } from './views/search.js';
import { renderGenre } from './views/genre.js';
import { renderMyList } from './views/myList.js';
import { renderProfiles } from './views/profiles.js';

const app = () => document.getElementById('app');

async function loadCatalog() {
  const res = await fetch('data/movies.json');
  if (!res.ok) throw new Error('catalog fetch failed');
  return res.json();
}

// Handlers are filled in by later tasks; stubs prove the wiring now.
const handlers = {
  root: () => { navigate(getProfile() ? '#/browse' : '#/profiles'); },
  profiles: () => { renderProfiles(app()); },
  browse: () => { renderBrowse(app()); },
  genre: (p) => { renderGenre(app(), p.slug); },
  search: (p) => { renderSearch(app(), p.q); },
  title: (p) => { renderDetail(app(), p.id); },
  watch: (p) => { renderWatch(app(), p.id); },
  'my-list': () => { renderMyList(app()); },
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
