import { Card } from './card.js';

// Horizontal carousel: title (title-lg) + scrollable strip of cards.
export function Row(name, movies) {
  const section = document.createElement('section');
  section.className = 'px-lg mb-section';

  const head = document.createElement('h2');
  head.className = 'text-title-lg text-on-dark mb-md';
  head.textContent = name;

  const strip = document.createElement('div');
  strip.className = 'row-scroll';
  for (const m of movies) strip.appendChild(Card(m));

  section.append(head, strip);
  return section;
}
