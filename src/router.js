// parseHash is pure and unit-tested. startRouter wires it to window + views.

export function parseHash(hash) {
  const raw = (hash || '').replace(/^#/, '');
  if (raw === '' || raw === '/') return { name: 'root', params: {} };
  const [path, queryStr] = raw.split('?');
  const segs = path.split('/').filter(Boolean); // e.g. ['genre','action']
  const query = Object.fromEntries(new URLSearchParams(queryStr || ''));

  switch (segs[0]) {
    case 'browse': return { name: 'browse', params: {} };
    case 'genre': return segs[1] ? { name: 'genre', params: { slug: segs[1] } } : { name: 'notfound', params: {} };
    case 'title': return segs[1] ? { name: 'title', params: { id: segs[1] } } : { name: 'notfound', params: {} };
    case 'watch': return segs[1] ? { name: 'watch', params: { id: segs[1] } } : { name: 'notfound', params: {} };
    case 'search': return { name: 'search', params: { q: query.q || '' } };
    case 'my-list': return { name: 'my-list', params: {} };
    case 'profiles': return { name: 'profiles', params: {} };
    default: return { name: 'notfound', params: {} };
  }
}

// Route table is injected by main.js: { browse(params), genre(params), ... }.
export function startRouter(handlers) {
  const dispatch = () => {
    const route = parseHash(window.location.hash);
    const handler = handlers[route.name] || handlers.notfound;
    handler(route.params);
  };
  window.addEventListener('hashchange', dispatch);
  dispatch();
}

export function navigate(hash) {
  window.location.hash = hash;
}
