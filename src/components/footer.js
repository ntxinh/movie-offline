// footer-light: deliberate light footer closing the dark page (DESIGN.md).
export function Footer() {
  const footer = document.createElement('footer');
  footer.className = 'bg-surface-soft-light text-body-on-light mt-section';
  footer.innerHTML = `
    <div class="max-w-content mx-auto px-lg py-16 grid grid-cols-2 md:grid-cols-6 gap-md text-body-sm">
      ${['Community', 'About', 'Products', 'Business', 'Service', 'Learn'].map(col => `
        <div>
          <div class="text-title-sm mb-sm">${col}</div>
          <a href="#/browse" class="block text-muted hover:text-ink py-xxs">Link</a>
          <a href="#/browse" class="block text-muted hover:text-ink py-xxs">Link</a>
        </div>`).join('')}
    </div>`;
  return footer;
}
