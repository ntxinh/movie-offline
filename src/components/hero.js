// hero-band-dark billboard over a backdrop. Play -> watch, More Info -> detail.
export function Hero(movie) {
  const hero = document.createElement('section');
  hero.className = 'relative h-[60vh] min-h-[420px] flex items-end px-lg pb-section';

  // Backdrop layer with graceful fallback (dark block) on image error.
  const bg = document.createElement('div');
  bg.className = 'absolute inset-0 bg-surface-card-dark bg-cover bg-center';
  bg.style.backgroundImage = `linear-gradient(to top, #0b0e11 10%, rgba(11,14,17,0.2)), url('${movie.backdrop}')`;
  hero.appendChild(bg);

  const content = document.createElement('div');
  content.className = 'relative max-w-content z-10';
  content.innerHTML = `
    <h1 class="text-hero-display text-on-dark mb-md">${movie.title}</h1>
    <p class="text-body-md text-body max-w-xl mb-lg line-clamp-3">${movie.synopsis}</p>
    <div class="flex gap-md">
      <a href="#/watch/${movie.id}" class="btn-primary">▶ Play</a>
      <a href="#/title/${movie.id}" class="btn-secondary-dark">More Info</a>
    </div>`;

  hero.appendChild(content);
  return hero;
}
