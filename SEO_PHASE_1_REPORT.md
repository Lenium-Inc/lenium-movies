# Streamvy SEO Phase 1 — Implementation Report

**Date:** 7 December 2026  
**Repository:** `lenium-movies`  
**Site:** https://streamvy.me  
**Status:** Implemented and verified locally; **not deployed**

---

## 1. Product decision applied

Phase 0 blocked on rights because the catalogue had no per-title rights evidence while public copy claimed "public domain and openly licensed films."

Phase 1 applies this decision:

- Streamvy is a **catalogue and discovery guide**, not a streaming service.
- Film and TV detail pages are indexable catalogue pages.
- `/watch/:id` is the playback route and is `noindex`.
- The site does not claim to host titles or that every title is free.
- Metadata and artwork are attributed to TMDB; availability and playback belong to third-party providers.

The per-title rights gate was **not** implemented. That was a scope decision, not an oversight.

---

## 2. What shipped in the code

### Crawlable routing and navigation

- `client/src/App.tsx`
  - Added `/movies`, `/tv`, `/trending`, `/genres`, `/genres/:genre`, `/collections`, `/collections/:slug`, `/about`.
  - Added `/show/:id` for TV; kept `/title/:id` for films.
- `client/src/pages/Home.tsx`
  - Repaired and given `HomeProps` (`initialView`, `initialGenre`, `pageHeading`).
  - Added visible H1/intro and real links for shelves, genres and collections.
  - Route initialisation now reacts to path params and query changes.
- `client/src/components/layout/Navbar.tsx`
  - Uses real `Link` destinations instead of callback-only buttons.
- `client/src/components/movies/MovieCard.tsx`
  - Primary tile is an `<a href>`; play/save behaviour is preserved.
- `client/src/pages/About.tsx`
  - Explains the discovery-guide position and third-party availability.
- `client/src/lib/watchRoute.ts`
  - TV URLs are `/show/:id` with optional `season`/`episode` query state.

### Metadata and structured data

- `client/src/lib/seo.ts`
  - Discovery-oriented title/description/keywords.
  - `pageSeo` for static, genre, collection and TV routes.
  - `watchIdFromPath` understands `/show/:id`.
  - `Movie` vs `TVSeries` schema driven by `mediaType`.
  - `INDEXABLE_PATHS` includes the new discovery routes.
- `client/index.html`
  - Updated title, description, keywords, noscript copy and links.
  - Organization URL points at `/about`; SearchAction uses `?q=`.
- `client/src/pages/Title.tsx`
  - Detects `/show/` as TV and publishes `mediaType` to the runtime SEO layer.
- `client/src/components/layout/RouteSeo.tsx`
  - Emits per-route title/canonical/robots/JSON-LD in the hydrated app.

### Build-time prerender and sitemap

- `scripts/seoOriginPlugin.ts`
  - TMDB fallback: popular/top-rated movie and TV pages, pages 1–3.
  - Sitemap includes static routes, supported genre pages, collections, films and shows.
  - Genre discovery is filtered to the app's supported genre slugs, so generated pages do not route to `NotFound`.
  - Static crawlable body injection for every prerendered route.
  - Absolute URLs default to `https://streamvy.me`.
- `scripts/prerenderLegal.tsx`
  - Renders Terms/Privacy/DMCA with `renderToStaticMarkup` after the Vite build.
- `package.json`
  - `build:cf` = `vite build && tsx scripts/prerenderLegal.tsx`.

### Hosting and error handling

- `wrangler.jsonc`
  - `not_found_handling: "404-page"`, `run_worker_first: ["/*"]`.
- `cf/worker.ts`
  - `www.streamvy.me` and `http://` → `https://streamvy.me` 301s.
  - SPA shell routes forced `noindex`.
  - Filtered query variants forced `noindex`.
- `client/public/404.html`
  - Real 404 page with `noindex, nofollow`.

### Copy cleanup

- `client/public/llms.txt` rewritten for discovery, `/show/:id`, noindex watch pages and TMDB attribution.
- `client/src/pages/Terms.tsx` no longer describes the site as a public-domain streaming front end.
- Footer copy describes metadata/third-party availability instead of blanket "free".

---

## 3. Verification

| Command / check | Result |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run check:secrets` | PASS |
| `npx vitest run` | PASS — 51 files, 595 tests |
| `npm run build:cf` | PASS |
| `npx wrangler deploy --dry-run` | PASS — 307 asset files, Worker bundle built |
| Sitemap XML parse | PASS — 259 URLs, all unique, no `http://` or `www.` |
| `robots.txt` | Ends with `Sitemap: https://streamvy.me/sitemap.xml` |
| `/show/1396` | `TVSeries` JSON-LD, canonical `/show/1396`, TV body |
| `/genres/talk`, `/genres/kids` | Not emitted (unsupported by app filters) |
| Static bodies | `/`, `/movies`, `/tv`, `/about`, genre, collection and legal pages contain visible headings/links |

The build was run locally against `dist/public`; nothing was deployed or published.

---

## 4. Known gaps / risks

1. **Not deployed.** The live site still serves the old build until the Worker and assets are published.
2. **MovieBox remains unreliable.** `https://movie-api.streamvy.me/home` returned `502` / upstream `429` during audit. Builds fall back to TMDB; live catalogue and playback were not re-verified.
3. **No rendered browser audit.** DOM after hydration, Core Web Vitals and accessibility were not measured.
4. **TMDB terms.** Metadata and image reuse, attribution and indexing permissions still need product-owner confirmation.
5. **No rights gate.** If the product later claims free/public-domain availability, a per-title rights record must be added before that claim ships.
6. **Search Console not connected.** No indexing baseline, sitemap submission or coverage report exists yet.

---

## 5. Production checklist

1. Deploy Worker + assets from the verified `build:cf` output.
2. Verify on the live origin:
   - `http://streamvy.me` and `https://www.streamvy.me` → 301 `https://streamvy.me`.
   - unknown paths → real 404 status.
   - `/sitemap.xml` → `application/xml`, 259 URLs.
   - `/watch/:id` and filtered catalogue URLs → `noindex`.
3. Spot-check prerendered HTML with JavaScript disabled.
4. Run a browser audit for hydration, layout and CWV.
5. Submit `https://streamvy.me/sitemap.xml` in Search Console.
6. Rebuild periodically while the MovieBox upstream is unhealthy so the TMDB fallback keeps the sitemap fresh.
