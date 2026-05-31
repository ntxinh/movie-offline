// Pure, DOM-free query functions over a catalog object { genres, movies }.

export function getById(catalog, id) {
  return catalog.movies.find(m => m.id === id) || null;
}

export function getFeatured(catalog) {
  return catalog.movies.find(m => m.featured) || catalog.movies[0] || null;
}

export function byGenre(catalog, slug) {
  return catalog.movies.filter(m => m.genres.includes(slug));
}

export function rowsByGenre(catalog) {
  return catalog.genres
    .map(g => ({ slug: g.slug, name: g.name, movies: byGenre(catalog, g.slug) }))
    .filter(row => row.movies.length > 0);
}

export function searchMovies(catalog, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];
  return catalog.movies.filter(m => m.title.toLowerCase().includes(q));
}
