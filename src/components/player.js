import { navigate } from '../router.js';
import { getPosition, setPosition } from '../store.js';

// Fullscreen <video> with custom controls, keyboard shortcuts, resume position.
export function Player(movie) {
  const wrap = document.createElement('div');
  wrap.className = 'fixed inset-0 z-50 bg-canvas-dark flex flex-col';

  const video = document.createElement('video');
  video.className = 'flex-1 w-full h-full bg-black';
  video.src = movie.video;
  video.autoplay = true;

  // Missing-video fallback panel.
  video.addEventListener('error', () => {
    wrap.innerHTML = `<div class="flex-1 flex flex-col items-center justify-center gap-md text-center">
      <div class="text-title-md text-on-dark">${movie.title}</div>
      <div class="text-body-md text-muted">Video unavailable.</div>
      <button id="mo-back" class="btn-secondary-dark">Back</button></div>`;
    wrap.querySelector('#mo-back').addEventListener('click', () => navigate('#/browse'));
  });

  // Resume from stored position.
  video.addEventListener('loadedmetadata', () => {
    const pos = getPosition(movie.id);
    if (pos > 0 && pos < video.duration - 5) video.currentTime = pos;
  });
  video.addEventListener('timeupdate', () => setPosition(movie.id, Math.floor(video.currentTime)));

  // Control bar.
  const bar = document.createElement('div');
  bar.className = 'absolute bottom-0 left-0 right-0 p-lg flex items-center gap-md bg-gradient-to-t from-black/80 to-transparent transition-opacity';
  const fmt = (s) => isNaN(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const back = mkBtn('‹ Back', () => navigate('#/browse'));
  const play = mkBtn('❚❚', () => togglePlay());
  const time = document.createElement('span');
  time.className = 'num text-number-sm text-on-dark';
  const seek = document.createElement('input');
  seek.type = 'range'; seek.min = '0'; seek.value = '0'; seek.step = '0.1';
  seek.className = 'flex-1 accent-primary';
  seek.addEventListener('input', () => { video.currentTime = Number(seek.value); });

  video.addEventListener('timeupdate', () => {
    seek.max = String(video.duration || 0);
    seek.value = String(video.currentTime);
    time.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
  });

  function togglePlay() {
    if (video.paused) { video.play(); play.textContent = '❚❚'; }
    else { video.pause(); play.textContent = '▶'; }
  }
  function mkBtn(label, fn) {
    const b = document.createElement('button');
    b.className = 'text-on-dark text-title-md px-sm'; b.textContent = label;
    b.addEventListener('click', fn); return b;
  }

  bar.append(back, play, seek, time);

  // Auto-hide controls on idle.
  let idle;
  const show = () => { bar.style.opacity = '1'; clearTimeout(idle); idle = setTimeout(() => { bar.style.opacity = '0'; }, 2500); };
  wrap.addEventListener('mousemove', show); show();

  // Keyboard shortcuts.
  const onKey = (e) => {
    if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') video.currentTime += 10;
    else if (e.key === 'ArrowLeft') video.currentTime -= 10;
    else if (e.key.toLowerCase() === 'm') video.muted = !video.muted;
    else if (e.key.toLowerCase() === 'f') { if (wrap.requestFullscreen) wrap.requestFullscreen(); }
    else if (e.key === 'Escape') navigate('#/browse');
  };
  document.addEventListener('keydown', onKey);
  // Cleanup when removed.
  wrap.cleanup = () => document.removeEventListener('keydown', onKey);

  wrap.append(video, bar);
  return wrap;
}
