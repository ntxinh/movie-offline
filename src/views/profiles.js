import { setProfile } from '../store.js';
import { navigate } from '../router.js';

const PROFILES = ['Guest', 'Kids'];

export function renderProfiles(root) {
  root.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'min-h-screen flex flex-col items-center justify-center gap-xxl';

  const head = document.createElement('h1');
  head.className = 'text-display-md text-on-dark';
  head.textContent = "Who's watching?";

  const list = document.createElement('div');
  list.className = 'flex gap-xl';
  for (const name of PROFILES) {
    const btn = document.createElement('button');
    btn.className = 'flex flex-col items-center gap-md';
    btn.innerHTML = `<span class="w-32 h-32 rounded-xl bg-surface-card-dark hover:bg-surface-elevated-dark flex items-center justify-center text-primary text-display-sm">${name[0]}</span>
      <span class="text-body-md text-body">${name}</span>`;
    btn.addEventListener('click', () => { setProfile(name); navigate('#/browse'); });
    list.appendChild(btn);
  }

  wrap.append(head, list);
  root.appendChild(wrap);
}
