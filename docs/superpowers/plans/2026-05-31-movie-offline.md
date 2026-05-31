# Movie-Offline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully static, offline Netflix-style movie site that browses a local catalog and plays local video files, styled strictly with the `DESIGN.md` (Binance) token system.

**Architecture:** Vanilla ES6 single-page app with a hash-router and one `index.html`. Pure data/query logic lives in DOM-free modules (`catalog.js`, `router.js`) so it is unit-testable with `node:test`; DOM components render imperatively into a root element. TailwindCSS is compiled by the CLI from a config that encodes every `DESIGN.md` token. State is the in-memory catalog plus `localStorage` (profile, My List, playback positions).

**Tech Stack:** HTML5, CSS3, ES6 modules, TailwindCSS (CLI build), `node:test`, chrome-devtools MCP for smoke verification.

---

## File Structure

| File | Responsibility |
|---|---|
| `package.json` | devDep tailwindcss; scripts: build, watch, validate, test. `"type": "module"`. |
| `tailwind.config.js` | All DESIGN.md tokens (colors, spacing, radius, type scale, fonts). ESM. |
| `src/input.css` | Tailwind directives + `@font-face` + component classes. |
| `index.html` | Shell: `<div id="app">`, stylesheet link, `main.js` module. |
| `src/catalog.js` | **Pure** query funcs over the catalog (group by genre, by id, search, featured). No DOM. |
| `src/store.js` | localStorage wrapper (profile, My List, playback positions) + catalog cache holder. |
| `src/router.js` | `parseHash()` (pure) + `startRouter()` dispatch. |
| `src/main.js` | Bootstrap: load JSON, init store, start router. |
| `src/components/navbar.js` | `top-nav-dark`. |
| `src/components/footer.js` | `footer-light`. |
| `src/components/card.js` | poster `media-card`. |
| `src/components/row.js` | horizontal carousel. |
| `src/components/hero.js` | billboard hero. |
| `src/components/modal.js` | detail modal overlay. |
| `src/components/player.js` | fullscreen `<video>` + custom controls. |
| `src/views/profiles.js` | profile-select splash. |
| `src/views/browse.js` | hero + genre rows. |
| `src/views/genre.js` | genre grid. |
| `src/views/search.js` | live search grid. |
| `src/views/detail.js` | opens detail modal over browse. |
| `src/views/watch.js` | player view. |
| `src/views/myList.js` | saved titles grid. |
| `data/movies.json` | sample catalog. |
| `scripts/validate-data.js` | data + asset-path validation. |
| `tests/*.test.js` | `node:test` unit tests for pure modules. |

---

## Task 1: Project scaffold

**Files:**
- Create: `package.json`
- Create: `tailwind.config.js`
- Create: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "movie-offline",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tailwindcss -i src/input.css -o dist/styles.css --minify",
    "watch": "tailwindcss -i src/input.css -o dist/styles.css --watch",
    "validate": "node scripts/validate-data.js",
    "test": "node --test"
  },
  "devDependencies": {
    "tailwindcss": "^3.4.0"
  }
}
```

- [ ] **Step 2: Create `.gitignore`**

```
node_modules/
dist/
```

- [ ] **Step 3: Create `tailwind.config.js` with all DESIGN.md tokens**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        'canvas-dark': '#0b0e11',
        'surface-card-dark': '#1e2329',
        'surface-elevated-dark': '#2b3139',
        'canvas-light': '#ffffff',
        'surface-soft-light': '#fafafa',
        'surface-strong-light': '#f5f5f5',
        primary: '#FCD535',
        'primary-active': '#f0b90b',
        'primary-disabled': '#3a3a1f',
        'accent-turquoise': '#2dbdb6',
        'hairline-on-light': '#eaecef',
        'hairline-on-dark': '#2b3139',
        'border-strong': '#cdd1d6',
        ink: '#181a20',
        body: '#eaecef',
        'body-on-light': '#181a20',
        muted: '#707a8a',
        'muted-strong': '#929aa5',
        'on-primary': '#181a20',
        'on-dark': '#ffffff',
        'trading-up': '#0ecb81',
        'trading-down': '#f6465d',
        info: '#3b82f6'
      },
      fontFamily: {
        nova: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        plex: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      fontSize: {
        'hero-display': ['64px', { lineHeight: '1.1', letterSpacing: '-1px', fontWeight: '700' }],
        'display-lg': ['48px', { lineHeight: '1.1', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-md': ['40px', { lineHeight: '1.15', letterSpacing: '-0.3px', fontWeight: '600' }],
        'display-sm': ['32px', { lineHeight: '1.2', fontWeight: '600' }],
        'title-lg': ['24px', { lineHeight: '1.3', fontWeight: '600' }],
        'title-md': ['20px', { lineHeight: '1.35', fontWeight: '600' }],
        'title-sm': ['16px', { lineHeight: '1.4', fontWeight: '600' }],
        'number-display': ['40px', { lineHeight: '1.1', letterSpacing: '-0.3px', fontWeight: '700' }],
        'number-md': ['16px', { lineHeight: '1.4', fontWeight: '500' }],
        'number-sm': ['14px', { lineHeight: '1.4', fontWeight: '500' }],
        'body-md': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '500' }],
        button: ['14px', { lineHeight: '1', fontWeight: '600' }],
        'nav-link': ['14px', { lineHeight: '1.4', fontWeight: '500' }]
      },
      spacing: {
        xxs: '4px', xs: '8px', sm: '12px', md: '16px',
        lg: '24px', xl: '32px', xxl: '48px', section: '80px'
      },
      borderRadius: {
        xs: '2px', sm: '4px', md: '6px', lg: '8px',
        xl: '12px', pill: '9999px'
      },
      maxWidth: { content: '1280px', product: '1440px' }
    }
  },
  plugins: []
};
```

- [ ] **Step 4: Commit**

```bash
git add package.json .gitignore tailwind.config.js
git commit -m "chore: scaffold project + tailwind token config"
```

---

## Task 2: Sample data + data validation (TDD)

**Files:**
- Create: `data/movies.json`
- Create: `scripts/validate-data.js`
- Create: `tests/validate-data.test.js`

- [ ] **Step 1: Create `data/movies.json` (sample catalog)**

```json
{
  "genres": [
    { "slug": "action", "name": "Action" },
    { "slug": "scifi", "name": "Sci-Fi" },
    { "slug": "drama", "name": "Drama" }
  ],
  "movies": [
    {
      "id": "m001",
      "title": "Neon Horizon",
      "year": 2024,
      "genres": ["action", "scifi"],
      "rating": "PG-13",
      "runtime": 128,
      "synopsis": "A pilot races to stop a collapsing orbital city.",
      "cast": ["A. Vega", "L. Ström", "R. Okafor"],
      "poster": "assets/img/poster/m001.jpg",
      "backdrop": "assets/img/backdrop/m001.jpg",
      "video": "assets/video/sample.mp4",
      "featured": true
    },
    {
      "id": "m002",
      "title": "Quiet Tide",
      "year": 2022,
      "genres": ["drama"],
      "rating": "R",
      "runtime": 102,
      "synopsis": "A fisherman confronts his past over one long season.",
      "cast": ["M. Hale", "J. Park"],
      "poster": "assets/img/poster/m002.jpg",
      "backdrop": "assets/img/backdrop/m002.jpg",
      "video": "assets/video/sample.mp4",
      "featured": false
    },
    {
      "id": "m003",
      "title": "Iron Verdict",
      "year": 2023,
      "genres": ["action", "drama"],
      "rating": "PG-13",
      "runtime": 117,
      "synopsis": "A detective uncovers corruption inside her own precinct.",
      "cast": ["S. Cole", "D. Mensah"],
      "poster": "assets/img/poster/m003.jpg",
      "backdrop": "assets/img/backdrop/m003.jpg",
      "video": "assets/video/sample.mp4",
      "featured": false
    }
  ]
}
```

- [ ] **Step 2: Create placeholder assets so validation passes**

Run:
```bash
mkdir -p assets/img/poster assets/img/backdrop assets/video
# 1x1 placeholder posters/backdrops + an empty sample video file
printf '' > assets/video/sample.mp4
for f in m001 m002 m003; do printf '' > assets/img/poster/$f.jpg; printf '' > assets/img/backdrop/$f.jpg; done
```
Expected: files exist under `assets/`. (Real media is dropped in later; validation only checks the path exists.)

- [ ] **Step 3: Write the failing test `tests/validate-data.test.js`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalog } from '../scripts/validate-data.js';

const genres = [{ slug: 'action', name: 'Action' }];
const okMovie = {
  id: 'm001', title: 'X', year: 2024, genres: ['action'], rating: 'PG-13',
  runtime: 100, synopsis: 's', cast: ['a'],
  poster: 'p.jpg', backdrop: 'b.jpg', video: 'v.mp4', featured: true
};
const fileExists = () => true;

test('valid catalog returns no errors', () => {
  const errors = validateCatalog({ genres, movies: [okMovie] }, fileExists);
  assert.deepEqual(errors, []);
});

test('missing required field is reported', () => {
  const { title, ...noTitle } = okMovie;
  const errors = validateCatalog({ genres, movies: [noTitle] }, fileExists);
  assert.ok(errors.some(e => e.includes('title')));
});

test('unknown genre slug is reported', () => {
  const bad = { ...okMovie, genres: ['nope'] };
  const errors = validateCatalog({ genres, movies: [bad] }, fileExists);
  assert.ok(errors.some(e => e.includes('genre')));
});

test('missing asset file is reported', () => {
  const errors = validateCatalog({ genres, movies: [okMovie] }, () => false);
  assert.ok(errors.some(e => e.includes('p.jpg')));
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `node --test tests/validate-data.test.js`
Expected: FAIL — cannot import `validateCatalog` (module/function missing).

- [ ] **Step 5: Create `scripts/validate-data.js`**

```js
import { existsSync, readFileSync } from 'node:fs';

const REQUIRED = ['id', 'title', 'year', 'genres', 'rating', 'runtime',
  'synopsis', 'cast', 'poster', 'backdrop', 'video'];

// Pure validator. fileExists is injected so it is testable.
export function validateCatalog(catalog, fileExists) {
  const errors = [];
  const slugs = new Set((catalog.genres || []).map(g => g.slug));
  for (const m of catalog.movies || []) {
    const tag = m.id || '(no id)';
    for (const field of REQUIRED) {
      if (m[field] === undefined || m[field] === null || m[field] === '') {
        errors.push(`${tag}: missing required field "${field}"`);
      }
    }
    for (const g of m.genres || []) {
      if (!slugs.has(g)) errors.push(`${tag}: unknown genre "${g}"`);
    }
    for (const p of [m.poster, m.backdrop, m.video]) {
      if (p && !fileExists(p)) errors.push(`${tag}: asset not found "${p}"`);
    }
  }
  return errors;
}

// CLI entry: run only when executed directly.
const isMain = process.argv[1] && process.argv[1].endsWith('validate-data.js');
if (isMain) {
  const catalog = JSON.parse(readFileSync('data/movies.json', 'utf8'));
  const errors = validateCatalog(catalog, p => existsSync(p));
  if (errors.length) {
    console.error(`Data validation failed (${errors.length}):`);
    for (const e of errors) console.error('  - ' + e);
    process.exit(1);
  }
  console.log(`movies.json OK (${catalog.movies.length} movies).`);
}
```

- [ ] **Step 6: Run tests + CLI to verify pass**

Run: `node --test tests/validate-data.test.js`
Expected: PASS (4 tests).
Run: `npm run validate`
Expected: `movies.json OK (3 movies).`

- [ ] **Step 7: Commit**

```bash
git add data/movies.json scripts/validate-data.js tests/validate-data.test.js assets/
git commit -m "feat: sample catalog + data validation"
```

---

## Task 3: Catalog query module (TDD)

**Files:**
- Create: `src/catalog.js`
- Create: `tests/catalog.test.js`

- [ ] **Step 1: Write the failing test `tests/catalog.test.js`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getById, getFeatured, byGenre, rowsByGenre, searchMovies } from '../src/catalog.js';

const genres = [{ slug: 'action', name: 'Action' }, { slug: 'drama', name: 'Drama' }];
const movies = [
  { id: 'a', title: 'Alpha', genres: ['action'], featured: true },
  { id: 'b', title: 'Bravo', genres: ['drama'], featured: false },
  { id: 'c', title: 'Alpine', genres: ['action', 'drama'], featured: false }
];
const cat = { genres, movies };

test('getById finds a movie', () => {
  assert.equal(getById(cat, 'b').title, 'Bravo');
});
test('getById returns null for unknown id', () => {
  assert.equal(getById(cat, 'zzz'), null);
});
test('getFeatured returns first featured movie', () => {
  assert.equal(getFeatured(cat).id, 'a');
});
test('byGenre filters by slug', () => {
  assert.deepEqual(byGenre(cat, 'action').map(m => m.id), ['a', 'c']);
});
test('rowsByGenre yields one row per non-empty genre', () => {
  const rows = rowsByGenre(cat);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, 'Action');
  assert.deepEqual(rows[0].movies.map(m => m.id), ['a', 'c']);
});
test('searchMovies is case-insensitive substring on title', () => {
  assert.deepEqual(searchMovies(cat, 'alp').map(m => m.id), ['a', 'c']);
});
test('searchMovies empty query returns nothing', () => {
  assert.deepEqual(searchMovies(cat, '  '), []);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/catalog.test.js`
Expected: FAIL — `src/catalog.js` not found.

- [ ] **Step 3: Create `src/catalog.js`**

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/catalog.test.js`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add src/catalog.js tests/catalog.test.js
git commit -m "feat: catalog query module"
```

---

## Task 4: Router parse (TDD)

**Files:**
- Create: `src/router.js`
- Create: `tests/router.test.js`

- [ ] **Step 1: Write the failing test `tests/router.test.js`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash } from '../src/router.js';

test('empty hash -> root', () => {
  assert.deepEqual(parseHash(''), { name: 'root', params: {} });
});
test('browse', () => {
  assert.deepEqual(parseHash('#/browse'), { name: 'browse', params: {} });
});
test('genre with slug', () => {
  assert.deepEqual(parseHash('#/genre/action'), { name: 'genre', params: { slug: 'action' } });
});
test('title with id', () => {
  assert.deepEqual(parseHash('#/title/m001'), { name: 'title', params: { id: 'm001' } });
});
test('watch with id', () => {
  assert.deepEqual(parseHash('#/watch/m001'), { name: 'watch', params: { id: 'm001' } });
});
test('search with query', () => {
  assert.deepEqual(parseHash('#/search?q=neon'), { name: 'search', params: { q: 'neon' } });
});
test('my-list', () => {
  assert.deepEqual(parseHash('#/my-list'), { name: 'my-list', params: {} });
});
test('unknown -> notfound', () => {
  assert.deepEqual(parseHash('#/nope/x'), { name: 'notfound', params: {} });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/router.test.js`
Expected: FAIL — `parseHash` not found.

- [ ] **Step 3: Create `src/router.js` (parse + dispatch)**

```js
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/router.test.js`
Expected: PASS (8 tests).

- [ ] **Step 5: Commit**

```bash
git add src/router.js tests/router.test.js
git commit -m "feat: hash router parse + dispatch"
```

---

## Task 5: Store (localStorage) + cache

**Files:**
- Create: `src/store.js`

- [ ] **Step 1: Create `src/store.js`**

```js
// Holds the loaded catalog in memory and wraps localStorage for persisted state.

const KEYS = { profile: 'mo.profile', myList: 'mo.myList', pos: 'mo.pos' };

let _catalog = { genres: [], movies: [] };
export function setCatalog(c) { _catalog = c; }
export function getCatalog() { return _catalog; }

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore quota */ }
}

export function getProfile() { return read(KEYS.profile, null); }
export function setProfile(name) { write(KEYS.profile, name); }

export function getMyList() { return read(KEYS.myList, []); }
export function isInMyList(id) { return getMyList().includes(id); }
export function toggleMyList(id) {
  const list = getMyList();
  const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  write(KEYS.myList, next);
  return next.includes(id);
}

export function getPosition(id) { return read(KEYS.pos, {})[id] || 0; }
export function setPosition(id, seconds) {
  const all = read(KEYS.pos, {});
  all[id] = seconds;
  write(KEYS.pos, all);
}
```

- [ ] **Step 2: Sanity check (no test framework for localStorage; smoke later)**

Run: `node --check src/store.js`
Expected: no output (syntax OK).

- [ ] **Step 3: Commit**

```bash
git add src/store.js
git commit -m "feat: store with localStorage profile/myList/positions"
```

---

## Task 6: CSS entry + fonts + component classes

**Files:**
- Create: `src/input.css`
- Create: `assets/fonts/.gitkeep`

- [ ] **Step 1: Create `src/input.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Self-host substitute fonts (Inter ~ BinanceNova, JetBrains Mono ~ BinancePlex).
   Drop .woff2 files into assets/fonts/. Falls back to system stack if absent. */
@font-face {
  font-family: 'Inter';
  src: url('../assets/fonts/Inter-Variable.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('../assets/fonts/JetBrainsMono-Variable.woff2') format('woff2');
  font-weight: 100 800;
  font-display: swap;
}

@layer base {
  html, body { @apply bg-canvas-dark text-body font-nova; }
}

@layer components {
  .btn-primary { @apply bg-primary text-on-primary text-button rounded-md px-lg h-10 inline-flex items-center justify-center active:bg-primary-active; }
  .btn-primary-pill { @apply bg-primary text-on-primary text-button rounded-pill px-xl h-11 inline-flex items-center justify-center active:bg-primary-active; }
  .btn-secondary-dark { @apply bg-surface-card-dark text-on-dark text-button rounded-md px-lg h-10 inline-flex items-center justify-center; }
  .num { @apply font-plex; }
  .row-scroll { @apply flex gap-lg overflow-x-auto pb-md; scrollbar-width: none; }
  .row-scroll::-webkit-scrollbar { display: none; }
}
```

- [ ] **Step 2: Create fonts placeholder**

Run: `mkdir -p assets/fonts && touch assets/fonts/.gitkeep`
Expected: directory exists. (Real `.woff2` files dropped in later; system fallback used meanwhile.)

- [ ] **Step 3: Build CSS to verify config + classes compile**

Run: `npm install && npm run build`
Expected: `dist/styles.css` created, no errors.

- [ ] **Step 4: Commit**

```bash
git add src/input.css assets/fonts/.gitkeep package-lock.json
git commit -m "feat: tailwind css entry, fonts, component classes"
```

---

## Task 7: HTML shell + bootstrap

**Files:**
- Create: `index.html`
- Create: `src/main.js`

- [ ] **Step 1: Create `index.html`**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Movie-Offline</title>
  <link rel="stylesheet" href="dist/styles.css" />
</head>
<body>
  <div id="app"></div>
  <div id="modal-root"></div>
  <script type="module" src="src/main.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create `src/main.js` (bootstrap with stub handlers)**

```js
import { startRouter, navigate } from './router.js';
import { setCatalog, getCatalog, getProfile } from './store.js';

const app = () => document.getElementById('app');

async function loadCatalog() {
  const res = await fetch('data/movies.json');
  if (!res.ok) throw new Error('catalog fetch failed');
  return res.json();
}

// Handlers are filled in by later tasks; stubs prove the wiring now.
const handlers = {
  root: () => { navigate(getProfile() ? '#/browse' : '#/profiles-none'); },
  browse: () => { app().textContent = 'browse'; },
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
```

- [ ] **Step 3: Smoke test the shell (chrome-devtools MCP)**

Serve and load: run a static server (`npx serve .` or `python3 -m http.server 8000`), then with chrome-devtools MCP `new_page` to `http://localhost:8000/#/browse`.
Expected: page shows text `browse`; no console errors; dark background renders.

- [ ] **Step 4: Commit**

```bash
git add index.html src/main.js
git commit -m "feat: html shell + bootstrap with stub route handlers"
```

---

## Task 8: Navbar component

**Files:**
- Create: `src/components/navbar.js`

- [ ] **Step 1: Create `src/components/navbar.js`**

```js
import { navigate } from '../router.js';

// Renders the top-nav-dark bar into a parent element. Returns the nav element.
export function Navbar() {
  const nav = document.createElement('nav');
  nav.className = 'h-16 bg-canvas-dark flex items-center justify-between px-lg sticky top-0 z-40';

  const left = document.createElement('div');
  left.className = 'flex items-center gap-xl';
  const brand = document.createElement('a');
  brand.href = '#/browse';
  brand.className = 'text-primary text-title-lg font-nova font-bold';
  brand.textContent = 'MOVIE';
  left.appendChild(brand);

  const menu = document.createElement('div');
  menu.className = 'hidden md:flex gap-lg';
  for (const item of [['Home', '#/browse'], ['My List', '#/my-list']]) {
    const a = document.createElement('a');
    a.href = item[1];
    a.className = 'text-nav-link text-body hover:text-on-dark';
    a.textContent = item[0];
    menu.appendChild(a);
  }
  left.appendChild(menu);

  const right = document.createElement('div');
  right.className = 'flex items-center gap-md';
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Search';
  search.className = 'bg-surface-card-dark text-on-dark rounded-lg px-md h-10 text-body-md outline-none focus:ring-2 focus:ring-info';
  search.addEventListener('input', () => {
    navigate('#/search?q=' + encodeURIComponent(search.value));
  });
  right.appendChild(search);

  nav.append(left, right);
  return nav;
}
```

- [ ] **Step 2: Syntax check**

Run: `node --check src/components/navbar.js`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/navbar.js
git commit -m "feat: navbar component (top-nav-dark)"
```

---

## Task 9: Footer component

**Files:**
- Create: `src/components/footer.js`

- [ ] **Step 1: Create `src/components/footer.js`**

```js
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
```

- [ ] **Step 2: Syntax check**

Run: `node --check src/components/footer.js`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/footer.js
git commit -m "feat: footer-light component"
```

---

## Task 10: Card component

**Files:**
- Create: `src/components/card.js`

- [ ] **Step 1: Create `src/components/card.js`**

```js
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
```

- [ ] **Step 2: Syntax check**

Run: `node --check src/components/card.js`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/card.js
git commit -m "feat: media-card component with poster fallback"
```

---

## Task 11: Row component

**Files:**
- Create: `src/components/row.js`

- [ ] **Step 1: Create `src/components/row.js`**

```js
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
```

- [ ] **Step 2: Syntax check**

Run: `node --check src/components/row.js`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/row.js
git commit -m "feat: row carousel component"
```

---

## Task 12: Hero component

**Files:**
- Create: `src/components/hero.js`

- [ ] **Step 1: Create `src/components/hero.js`**

```js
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
```

- [ ] **Step 2: Syntax check**

Run: `node --check src/components/hero.js`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add src/components/hero.js
git commit -m "feat: hero billboard component"
```

---

## Task 13: Browse view + wire navbar/footer/hero/rows

**Files:**
- Create: `src/views/browse.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/views/browse.js`**

```js
import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Hero } from '../components/hero.js';
import { Row } from '../components/row.js';
import { getFeatured, rowsByGenre } from '../catalog.js';
import { getCatalog } from '../store.js';

export function renderBrowse(root) {
  const cat = getCatalog();
  root.innerHTML = '';
  root.appendChild(Navbar());

  const featured = getFeatured(cat);
  if (featured) root.appendChild(Hero(featured));

  const main = document.createElement('main');
  main.className = 'pt-section';
  for (const row of rowsByGenre(cat)) main.appendChild(Row(row.name, row.movies));
  root.appendChild(main);

  root.appendChild(Footer());
}
```

- [ ] **Step 2: Wire it into `src/main.js`**

Replace the `browse` stub in the `handlers` object and add the import.

Add near the top imports:
```js
import { renderBrowse } from './views/browse.js';
```
Change the handler line:
```js
  browse: () => { renderBrowse(app()); },
```

- [ ] **Step 3: Smoke test (chrome-devtools MCP)**

Rebuild CSS (`npm run build`), serve, load `http://localhost:8000/#/browse`.
Expected: navbar with yellow `MOVIE` wordmark, hero with title + Play/More Info, genre rows of cards (placeholder blocks since posters are empty), light footer at bottom. No console errors.

- [ ] **Step 4: Commit**

```bash
git add src/views/browse.js src/main.js
git commit -m "feat: browse view wired with hero + rows"
```

---

## Task 14: Detail modal + detail view

**Files:**
- Create: `src/components/modal.js`
- Create: `src/views/detail.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/components/modal.js`**

```js
import { navigate } from '../router.js';
import { isInMyList, toggleMyList } from '../store.js';

// Detail modal overlay (markets-table-card styling). Dismiss -> back to browse.
export function openModal(movie) {
  const rootEl = document.getElementById('modal-root');
  rootEl.innerHTML = '';

  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-xxl';
  const close = () => { rootEl.innerHTML = ''; navigate('#/browse'); };
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  const card = document.createElement('div');
  card.className = 'bg-surface-card-dark rounded-xl w-full max-w-content mx-lg overflow-hidden';

  const backdrop = document.createElement('div');
  backdrop.className = 'h-64 bg-surface-elevated-dark bg-cover bg-center';
  backdrop.style.backgroundImage = `url('${movie.backdrop}')`;

  const body = document.createElement('div');
  body.className = 'p-lg';
  const inList = isInMyList(movie.id);
  body.innerHTML = `
    <h2 class="text-display-sm text-on-dark mb-sm">${movie.title}</h2>
    <div class="flex items-center gap-md mb-md">
      <span class="num text-number-sm text-trading-up">${movie.year}</span>
      <span class="caption text-muted">${movie.rating}</span>
      <span class="num text-number-sm text-muted">${movie.runtime} min</span>
    </div>
    <p class="text-body-md text-body mb-lg">${movie.synopsis}</p>
    <div class="text-body-sm text-muted mb-lg">Cast: ${movie.cast.join(', ')}</div>
    <div class="flex gap-md">
      <a href="#/watch/${movie.id}" class="btn-primary">▶ Play</a>
      <button id="mo-list-btn" class="btn-secondary-dark">${inList ? '✓ In My List' : '+ My List'}</button>
    </div>`;

  body.querySelector('#mo-list-btn').addEventListener('click', (e) => {
    const nowIn = toggleMyList(movie.id);
    e.target.textContent = nowIn ? '✓ In My List' : '+ My List';
  });

  card.append(backdrop, body);
  overlay.appendChild(card);
  rootEl.appendChild(overlay);
}
```

- [ ] **Step 2: Create `src/views/detail.js`**

```js
import { renderBrowse } from './browse.js';
import { openModal } from '../components/modal.js';
import { getById } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

// Render browse underneath, then open the modal over it.
export function renderDetail(root, id) {
  const movie = getById(getCatalog(), id);
  if (!movie) { navigate('#/browse'); return; }
  if (!root.firstChild) renderBrowse(root);
  openModal(movie);
}
```

- [ ] **Step 3: Wire into `src/main.js`**

Add import:
```js
import { renderDetail } from './views/detail.js';
```
Change handler:
```js
  title: (p) => { renderDetail(app(), p.id); },
```

- [ ] **Step 4: Smoke test (chrome-devtools MCP)**

Serve, load `#/browse`, click a card (or load `#/title/m001`).
Expected: modal opens over browse with title, year (green BinancePlex), runtime, synopsis, cast, Play + My List buttons. Clicking backdrop closes to browse. My List button toggles label.

- [ ] **Step 5: Commit**

```bash
git add src/components/modal.js src/views/detail.js src/main.js
git commit -m "feat: detail modal + my-list toggle"
```

---

## Task 15: Player component + watch view

**Files:**
- Create: `src/components/player.js`
- Create: `src/views/watch.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/components/player.js`**

```js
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
```

- [ ] **Step 2: Create `src/views/watch.js`**

```js
import { Player } from '../components/player.js';
import { getById } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

let current = null;

export function renderWatch(root, id) {
  const movie = getById(getCatalog(), id);
  if (!movie) { navigate('#/browse'); return; }
  if (current && current.cleanup) current.cleanup();
  root.innerHTML = '';
  document.getElementById('modal-root').innerHTML = '';
  current = Player(movie);
  root.appendChild(current);
}
```

- [ ] **Step 3: Wire into `src/main.js`**

Add import:
```js
import { renderWatch } from './views/watch.js';
```
Change handler:
```js
  watch: (p) => { renderWatch(app(), p.id); },
```

- [ ] **Step 4: Smoke test (chrome-devtools MCP)**

Put a real small `.mp4` at `assets/video/sample.mp4` (overwrite the empty placeholder) for this check. Serve, load `#/watch/m001`.
Expected: video fills screen, control bar with yellow scrubber + BinancePlex time, Space toggles play, ←/→ seek, Esc returns to browse. With the empty placeholder file, the fallback "Video unavailable" panel shows instead — also acceptable.

- [ ] **Step 5: Commit**

```bash
git add src/components/player.js src/views/watch.js src/main.js
git commit -m "feat: fullscreen player + watch view"
```

---

## Task 16: Search view

**Files:**
- Create: `src/views/search.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/views/search.js`**

```js
import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { searchMovies } from '../catalog.js';
import { getCatalog } from '../store.js';

export function renderSearch(root, q) {
  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const results = searchMovies(getCatalog(), q);

  if (!q || !q.trim()) {
    main.innerHTML = `<p class="text-body-md text-muted">Type to search.</p>`;
  } else if (results.length === 0) {
    main.innerHTML = `<p class="text-body-md text-muted">No matches for "${q}".</p>`;
  } else {
    const head = document.createElement('h1');
    head.className = 'text-title-lg text-on-dark mb-lg';
    head.textContent = `Results for "${q}"`;
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
    for (const m of results) grid.appendChild(Card(m));
    main.append(head, grid);
  }

  root.appendChild(main);
  root.appendChild(Footer());
}
```

- [ ] **Step 2: Wire into `src/main.js`**

Add import:
```js
import { renderSearch } from './views/search.js';
```
Change handler:
```js
  search: (p) => { renderSearch(app(), p.q); },
```

- [ ] **Step 3: Smoke test (chrome-devtools MCP)**

Serve, type in navbar search box (e.g. "neon").
Expected: URL becomes `#/search?q=neon`, grid shows matching titles live; empty query shows "Type to search."; no-match shows the empty-state message.

- [ ] **Step 4: Commit**

```bash
git add src/views/search.js src/main.js
git commit -m "feat: live search view"
```

---

## Task 17: Genre view

**Files:**
- Create: `src/views/genre.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/views/genre.js`**

```js
import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { byGenre } from '../catalog.js';
import { getCatalog } from '../store.js';
import { navigate } from '../router.js';

export function renderGenre(root, slug) {
  const cat = getCatalog();
  const genre = cat.genres.find(g => g.slug === slug);
  if (!genre) { navigate('#/browse'); return; }

  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const head = document.createElement('h1');
  head.className = 'text-display-sm text-on-dark mb-lg';
  head.textContent = genre.name;

  const movies = byGenre(cat, slug);
  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
  if (movies.length === 0) {
    grid.innerHTML = `<p class="text-body-md text-muted">No titles in this genre.</p>`;
  } else {
    for (const m of movies) grid.appendChild(Card(m));
  }

  main.append(head, grid);
  root.appendChild(main);
  root.appendChild(Footer());
}
```

- [ ] **Step 2: Wire into `src/main.js`**

Add import:
```js
import { renderGenre } from './views/genre.js';
```
Change handler:
```js
  genre: (p) => { renderGenre(app(), p.slug); },
```

- [ ] **Step 3: Smoke test (chrome-devtools MCP)**

Serve, load `#/genre/action`.
Expected: genre title + grid of action titles; unknown slug redirects to browse.

- [ ] **Step 4: Commit**

```bash
git add src/views/genre.js src/main.js
git commit -m "feat: genre grid view"
```

---

## Task 18: My List view

**Files:**
- Create: `src/views/myList.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/views/myList.js`**

```js
import { Navbar } from '../components/navbar.js';
import { Footer } from '../components/footer.js';
import { Card } from '../components/card.js';
import { getById } from '../catalog.js';
import { getCatalog, getMyList } from '../store.js';

export function renderMyList(root) {
  root.innerHTML = '';
  root.appendChild(Navbar());

  const main = document.createElement('main');
  main.className = 'px-lg pt-section min-h-[50vh]';
  const head = document.createElement('h1');
  head.className = 'text-display-sm text-on-dark mb-lg';
  head.textContent = 'My List';

  const cat = getCatalog();
  const movies = getMyList().map(id => getById(cat, id)).filter(Boolean);
  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-2 md:grid-cols-5 gap-lg';
  if (movies.length === 0) {
    grid.innerHTML = `<p class="text-body-md text-muted">Your list is empty. Add titles from any detail page.</p>`;
  } else {
    for (const m of movies) grid.appendChild(Card(m));
  }

  main.append(head, grid);
  root.appendChild(main);
  root.appendChild(Footer());
}
```

- [ ] **Step 2: Wire into `src/main.js`**

Add import:
```js
import { renderMyList } from './views/myList.js';
```
Change handler:
```js
  'my-list': () => { renderMyList(app()); },
```

- [ ] **Step 3: Smoke test (chrome-devtools MCP)**

Serve, add a title to My List via a detail modal, then load `#/my-list`; reload the page.
Expected: added title appears and survives reload (localStorage); empty state shows when list is empty.

- [ ] **Step 4: Commit**

```bash
git add src/views/myList.js src/main.js
git commit -m "feat: my-list view"
```

---

## Task 19: Profiles splash + entry gate

**Files:**
- Create: `src/views/profiles.js`
- Modify: `src/main.js`

- [ ] **Step 1: Create `src/views/profiles.js`**

```js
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
```

- [ ] **Step 2: Wire into `src/main.js` (add route + gate)**

Add import:
```js
import { renderProfiles } from './views/profiles.js';
```
Add a `profiles` handler entry:
```js
  profiles: () => { renderProfiles(app()); },
```
Add the route to `src/router.js` `switch` (case before `default`):
```js
    case 'profiles': return { name: 'profiles', params: {} };
```
Add to `tests/router.test.js` and verify:
```js
test('profiles', () => {
  assert.deepEqual(parseHash('#/profiles'), { name: 'profiles', params: {} });
});
```
Update the `root` handler in `src/main.js` so unauthenticated entry shows profiles:
```js
  root: () => { navigate(getProfile() ? '#/browse' : '#/profiles'); },
```

- [ ] **Step 3: Run router test**

Run: `node --test tests/router.test.js`
Expected: PASS (now 9 tests).

- [ ] **Step 4: Smoke test (chrome-devtools MCP)**

Clear localStorage, load `http://localhost:8000/#/`.
Expected: redirects to profiles splash; picking a profile navigates to browse; reloading `#/` now goes straight to browse (profile persisted).

- [ ] **Step 5: Commit**

```bash
git add src/views/profiles.js src/main.js src/router.js tests/router.test.js
git commit -m "feat: profiles splash + entry gate"
```

---

## Task 20: Full verification pass

**Files:** none (verification only)

- [ ] **Step 1: Run all unit tests**

Run: `npm test`
Expected: all suites pass (validate-data, catalog, router).

- [ ] **Step 2: Run data validation**

Run: `npm run validate`
Expected: `movies.json OK (3 movies).`

- [ ] **Step 3: Rebuild CSS**

Run: `npm run build`
Expected: `dist/styles.css` regenerated, no errors.

- [ ] **Step 4: Route smoke matrix (chrome-devtools MCP)**

Serve, then visit and screenshot each: `#/` , `#/profiles`, `#/browse`, `#/genre/action`, `#/search?q=neon`, `#/title/m001`, `#/watch/m001`, `#/my-list`.
Expected for each: renders without console errors; yellow accent + dark canvas + light footer present; numbers render in BinancePlex (JetBrains Mono / system mono fallback).

- [ ] **Step 5: Acceptance checklist (from spec)**

Confirm each:
1. All 7 routes render without error.
2. Hero "Play" opens the player for the featured title.
3. My List add/remove persists across reload.
4. Search filters live as you type.
5. Genre rows/grids group titles correctly.
6. Player keyboard shortcuts + resume position work (with a real mp4).
7. UI matches DESIGN.md tokens.

- [ ] **Step 6: Final commit (if any verification fixes were needed)**

```bash
git add -A
git commit -m "chore: verification pass fixes"
```
(If no fixes were needed, skip this commit.)
