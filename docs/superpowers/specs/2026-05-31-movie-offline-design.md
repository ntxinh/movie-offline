# Movie-Offline — Design Spec

**Date:** 2026-05-31
**Status:** Approved (brainstorming complete)

## Summary

A fully static, offline Netflix-style movie-watching site. Browse a catalog,
view title details, and play real local video files via HTML5 `<video>`. No
backend. The visual system strictly follows `DESIGN.md` (the Binance design
language: single yellow accent `#FCD535` on a near-black `#0b0e11` canvas),
applied to a Netflix-structured layout.

Tech stack: HTML5, CSS3, ES6 (vanilla modules), TailwindCSS (CLI build).

## Goals

- True offline playback: local `movies.json` metadata + local `.mp4` files.
- Netflix feature set: hero billboard, genre rows, detail modal, fullscreen
  player, live search, genre browse, My List, profile-select splash.
- App-like single-page feel (hash-router, no page reloads).
- Strict `DESIGN.md` token fidelity (Binance yellow-on-black cinema aesthetic).

## Non-Goals (YAGNI)

- Real auth or account management.
- Editable / multiple profiles (single chosen profile persisted only).
- Series / episode trees — movies only (`cast` kept flat, no episode model).
- Recommendation algorithm, SSR, i18n.
- Light/dark theme toggle (dark is the default surface; the light footer is the
  only light surface, per `DESIGN.md`).

## Architecture

- **Static SPA.** Single `index.html`; vanilla ES6 modules; hash-router. No
  framework, no backend.
- **Build:** Tailwind CLI compiles `src/input.css` → `dist/styles.css` (purged).
  `tailwind.config.js` encodes every `DESIGN.md` token (colors, spacing, radius,
  type scale, font families).
- **State:** in-memory catalog (loaded once from `data/movies.json`) +
  `localStorage` for: chosen profile, My List, per-title playback position.
- **Deploy:** static — serve `index.html` + `dist/` + `assets/` + `data/`.

## File Structure

```
movie-offline/
├── index.html
├── tailwind.config.js
├── package.json              # devDep: tailwindcss; scripts: build, watch, validate
├── src/
│   ├── input.css             # @tailwind base/components/utilities + @font-face
│   ├── main.js               # bootstrap: load data, init router
│   ├── router.js             # hash-router, route table
│   ├── store.js              # catalog cache + localStorage (profile, myList, positions)
│   ├── components/
│   │   ├── navbar.js         # top-nav-dark: wordmark, menu, search, profile
│   │   ├── hero.js           # billboard hero (featured title)
│   │   ├── row.js            # horizontal scroll carousel
│   │   ├── card.js           # poster card + hover preview
│   │   ├── modal.js          # detail modal overlay
│   │   ├── player.js         # fullscreen <video> + custom controls
│   │   └── footer.js         # footer-light
│   └── views/
│       ├── profiles.js       # profile-select splash
│       ├── browse.js         # hero + genre rows
│       ├── genre.js          # genre grid
│       ├── search.js         # live-filter grid
│       ├── detail.js         # title detail (modal)
│       ├── watch.js          # player view
│       └── myList.js         # saved titles grid
├── data/
│   └── movies.json
├── assets/
│   ├── video/*.mp4
│   ├── img/poster/*  img/backdrop/*
│   └── fonts/                # Inter (BinanceNova sub), JetBrains Mono (BinancePlex sub)
├── scripts/
│   └── validate-data.js      # build-time data + asset-path validation
└── dist/styles.css           # build output
```

## Routes

| Hash | View | Notes |
|---|---|---|
| `#/` | Profiles splash | If a profile is already chosen, redirect to `#/browse` |
| `#/browse` | Hero + genre rows | Core browse page |
| `#/genre/:slug` | Genre grid | All titles in one genre |
| `#/search?q=` | Live search grid | Filters catalog as the user types |
| `#/title/:id` | Detail modal over browse | Modal overlay, dismissable |
| `#/watch/:id` | Fullscreen player | Custom-control video view |
| `#/my-list` | My List grid | Titles saved to localStorage |

## Data Model — `data/movies.json`

```json
{
  "movies": [
    {
      "id": "m001",
      "title": "Example",
      "year": 2024,
      "genres": ["Action", "Sci-Fi"],
      "rating": "PG-13",
      "runtime": 128,
      "synopsis": "…",
      "cast": ["…"],
      "poster": "assets/img/poster/m001.jpg",
      "backdrop": "assets/img/backdrop/m001.jpg",
      "video": "assets/video/m001.mp4",
      "featured": true
    }
  ],
  "genres": [{ "slug": "action", "name": "Action" }]
}
```

- Browse rows are built by grouping movies per genre.
- `featured: true` titles feed the hero billboard.
- Every movie must reference existing asset paths (enforced by
  `scripts/validate-data.js`).

## Component → DESIGN.md Token Mapping

| Netflix element | DESIGN.md component / tokens |
|---|---|
| Top nav | `top-nav-dark`, 64px, `canvas-dark` bg, yellow wordmark `primary`, `nav-link` 14/500 menu |
| Search input | `search-input-on-dark`, `surface-card-dark` bg, `rounded.lg` |
| Profile / sign-in pill | `button-primary-pill`, yellow `primary` + black `on-primary` |
| Billboard hero | `hero-band-dark` over `backdrop` image; title `hero-display` 64/700; "Play" = `button-primary`, "More Info" = `button-secondary-on-dark` |
| Poster card | new `media-card`: `surface-card-dark`, `rounded.lg`, poster fill; hover → `surface-elevated-dark` lift, no heavy shadow (flat philosophy) |
| Card meta (rating/year) | `caption` 12/500 `muted`; match % in `trading-up` green |
| Row title | `title-lg` 24/600 |
| Detail modal | `markets-table-card` styling: `surface-card-dark`, `rounded.xl`, `spacing.lg` pad; synopsis `body-md`; runtime/year in BinancePlex `number-sm` |
| Genre / search grid | 12-col grid, `spacing.lg` gutters, max 1280px |
| Footer | `footer-light` `#fafafa`, 6-col — deliberate light footer closing the dark page |
| Buttons | yellow `button-primary` for the single primary action only (scarce-yellow rule honored) |

**Typography:** Inter (BinanceNova substitute) for copy/UI; JetBrains Mono
(BinancePlex substitute) for ALL numbers — runtime, year, match %, counts.
Display weight 700, no softening.

**`DESIGN.md` rules honored:**
- Single accent — yellow only, no second brand color.
- Trading green/red as text color only, never as a card background.
- Flat surfaces + color-block separation; no atmospheric gradients (the optional
  hero backdrop fade mirrors `arena-hero-gradient` and is the only exception).
- 80px `spacing.section` band rhythm.
- Black-on-yellow `button-primary` never inverted.

## Video Player (`player.js`)

- Fullscreen `<video>` on `canvas-dark`.
- Custom control bar: play/pause, seek scrubber (yellow `primary` fill), elapsed
  time in `number-sm` BinancePlex, volume, fullscreen, back.
- Scrubber + volume use the yellow accent; controls auto-hide on idle, reappear
  on mousemove.
- Keyboard: `Space` play/pause, `←`/`→` seek 10s, `F` fullscreen, `M` mute,
  `Esc` back.
- Resume: store playback position per title id in `localStorage`.

## Error Handling

- **Missing video file:** player shows a dark fallback panel with title + message
  (`body-md`, `muted`), a back button. No crash.
- **Missing poster/backdrop:** card/hero falls back to a `surface-card-dark`
  placeholder block with the title text.
- **Bad/empty `movies.json`:** boot fails gracefully to a single error message
  view; `validate-data.js` is the primary guard run at build time.
- **Unknown route / bad id:** router falls back to `#/browse`.
- **Empty My List / empty search:** views render an empty-state message, not a
  blank screen.

## Testing & Verification

- **Data validation:** `scripts/validate-data.js` asserts every movie has the
  required fields and that referenced asset paths exist. Run in the `validate`
  npm script (and before build).
- **Manual smoke (chrome-devtools MCP):** load each of the 7 routes, screenshot,
  verify tokens render (yellow accent, dark canvas, correct fonts, light footer).
- **Player:** verify play / pause / seek / keyboard shortcuts on one sample mp4,
  and that resume position persists.
- **Persistence:** verify My List and chosen profile survive a reload.

### Acceptance Criteria

1. All 7 routes render without error.
2. Hero billboard plays its featured title in the fullscreen player.
3. My List add/remove persists across reload (localStorage).
4. Search filters the catalog live as the user types.
5. Genre rows/grids group titles correctly.
6. Player keyboard shortcuts and resume position work.
7. Rendered UI matches `DESIGN.md` tokens (yellow-on-black, BinancePlex numbers,
   light footer, flat surfaces).

## Open Assumptions

- Sample data set: a small handful of movies with placeholder posters and at
  least one real sample `.mp4` is sufficient to demonstrate every feature. (Real
  catalog content is supplied later by dropping files into `assets/` + extending
  `movies.json`.)
- Fonts: Inter + JetBrains Mono self-hosted in `assets/fonts/` (the licensed
  Binance typefaces are unavailable, per `DESIGN.md` substitution note).
