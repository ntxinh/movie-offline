// media-card: poster card. Click -> detail modal route. Has a poster fallback.
export function Card(movie) {
  const a = document.createElement('a');
  a.href = '#/title/' + movie.id;
  a.className = 'block shrink-0 w-40 md:w-48 rounded-lg overflow-hidden bg-surface-card-dark hover:bg-surface-elevated-dark transition-colors';

  const img = document.createElement('img');
  img.src = movie.poster;
  img.alt = movie.title;
  img.loading = 'lazy';
  img.className = 'w-full aspect-[2/3] object-cover';
  // Poster fallback: swap to a titled placeholder block on error.
  img.addEventListener('error', () => {
    img.remove();
    const ph = document.createElement('div');
    ph.className = 'w-full aspect-[2/3] flex items-center justify-center bg-surface-card-dark text-muted text-title-sm text-center px-sm';
    ph.textContent = movie.title;
    a.prepend(ph);
  });

  const meta = document.createElement('div');
  meta.className = 'px-sm py-xs flex items-center gap-xs';
  meta.innerHTML = `<span class="caption text-muted">${movie.rating}</span>
    <span class="num text-number-sm text-muted">${movie.year}</span>`;

  a.append(img, meta);
  return a;
}
