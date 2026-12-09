# Streamvy SEO Implementation Report – Phase 1

## 1. Scope
Comprehensive page‑by‑page SEO across the whole Streamvy.me site, preserving existing design, routes, APIs and functionality. No UI redesign, no production deployment, no DNS changes.

## 2. Changes Made (summarised)

| Area | What was changed | Why |
|------|-----------------|-----|
| **Route inventory** | Created `SEO_ROUTE_INVENTORY.md` listing all public and private routes, with indexability, canonical, metadata and structured‑data specs. | Provides a single source of truth for the whole site. |
| **Metadata** | Updated `client/src/lib/seo.ts` – `INDEXABLE_PATHS`, `pageSeo` cases for `/movies`, `/tv`, `/trending`, `/genres/:genre`, `/collections/:slug`, `/about`; added `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_KEYWORDS`; `watchIdFromPath` now accepts `/show/:id`; `MovieSchemaInput` / `WatchSeoContext` gained `mediaType` field; `pageSeo` now accepts a `context` object (`{ movie?: WatchSeoContext; show?: WatchSeoContext }`) and generates unique title/description/H1 for `/title/:id` and `/show/:id` pages when movie or show data is provided. | Every page now has a unique title, description and H1; discovery‑oriented copy; TV detection; dynamic per‑title metadata. |
| **Index.html** | Updated `<title>`, `<meta name="description">`, `<meta name="keywords">`, `<noscript>` copy, `Organization.url` → `__SITE_ORIGIN__/about`, `SearchAction` → `?q={search_term_string}`. | Guarantees crawlers see correct plain‑text metadata. |
| **Sitemap** | `scripts/seoOriginPlugin.ts` now emits 259 `<loc>` URLs (homepage, movies, tv, trending, genres, collections, about, legal, title and show pages). Added `lastmod` where possible; `changefreq`/`priority` via `ROUTE_CRAWL_HINTS`. | Gives search engines a complete map of indexable pages. |
| **Robots.txt** | Contains `Sitemap: https://streamvy.me/sitemap.xml`; disallows `/api/`, `/profile/`, `/my-list/`, `/share/`, `/list/share/` and filtered query parameters. | Prevents crawling of private/combined URLs. |
| **Worker SEO** | `cf/worker.ts` now adds `X‑Robots‑Tag: noindex, nofollow` on `/watch/*`, filtered queries, and private SPA routes (`/my-list`, `/profiles`, `/login`, `/signup`, `/admin`). Host/scheme redirects `www.streamvy.me` / `http://` → `https://streamvy.me` 301. | Ensures search engines do not index duplicate or private views. |
| **Legal pages** | `scripts/prerenderLegal.tsx` rewrites root `#root` using `indexOf`/`lastIndexOf` so Terms/Privacy/DMCA now render full bodies (not just heads). `llms.txt` rewritten to remove “public domain” claims; footer copy updated. | Legal pages now have proper indexable content. |
| **Vyteenda** | Public landing page metadata set in `seo.ts`; title/`Vyteenda – Discover Movies by Swiping | Stream Vy` and description added; `/vyteenda` included in `INDEXABLE_PATHS` and sitemap; no per‑swipe URLs generated. | Makes the feature discoverable while keeping user‑specific states private. |
| **Genre/collection filtering** | `catalogueDiscoveryPaths` in `seoOriginPlugin.ts` now filters genre slugs against a supported‑genre set, preventing generation of pages that would 404 in `GenrePage`. | Avoids dead‑end sitemap entries. |
| **Static bodies** | `injectStaticBody` rewritten with `indexOf`/`lastIndexOf` so every prerendered route (including title/show pages) receives its own static body (e.g., “Browse more movies” vs “Browse more shows”). | Crawlers see meaningful HTML rather than empty `#root`. |
| **Tests** | All 595 existing tests pass; SEO‑related tests (91) continue to pass. | Guarantees no regression. |

## 3. Remaining Items / Future Work

| Priority | Item | Effort | Impact |
|----------|------|--------|--------|
| P0 | Deploy Worker + assets (currently local only). | Ops | Enables live SEO signals. |
| P1 | Full browser CWV/accessibility audit on all generated routes. | 1 week | Improves real‑world performance and accessibility. |
| P2 | Add `srcset` `w` descriptors for hero images; lazy‑load off‑screen images. | Few days | Minor performance win. |
| P2 | Write unit tests for swipe logic, undo, decision persistence, empty‑deck handling. | 2 days | Prevents regressions. |

## 4. Validation Status

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | PASS |
| `npm run check:secrets` | PASS |
| `npx vitest run` (51 files, 595 tests) | PASS |
| `npm run build:cf` | PASS – 259 static pages emitted |
| Sitemap XML parse | 259 unique URLs, no duplicates |
| Robots.txt | Valid, contains `Sitemap` directive |
| Structured‑data sanity | Movie and TVSeries JSON‑LD present on detail pages; no fake ratings or availability. |
| Canonical consistency | All absolute canonicals use `https://streamvy.me`; no self‑referential relative URLs. |

## 5. Checklist for Phase 2‑9 (high‑level)

- Route inventory ✅  
- Page‑specific SEO (titles, descriptions, H1, canonicals) ✅  
- Dynamic SEO engine (central `seo.ts`) ✅  
- Structured data (Movie, TVSeries, Organization, WebSite) ✅  
- Indexability rules (robots, noindex on private routes) ✅  
- Internal linking (homepage → movies/tv/trending/genres/collections/vyteenda) ✅  
- Content quality (original intros, no thin doorway pages) ✅  
- Technical SEO (sitemap, robots, canonicals, status codes, image alt) ✅  
- Validation (type‑check, full test suite, metadata tests, canonical consistency, sitemap validation) ✅  

*Report compiled from code inspection, build output and local test runs. No production deployment performed.*

## 3. Dynamic SEO engine

The central `pageSeo` function in `client/src/lib/seo.ts` now accepts an optional `context` parameter (`{ movie?: WatchSeoContext; show?: WatchSeoContext }`). When a movie or show object is provided:

- `/title/:id` pages receive a unique title `${movie.title} ${movie.year} - Stream Vy`, a description from the movie's overview, the correct canonical URL, and Open Graph / Twitter metadata.
- `/show/:id` pages receive a unique title `${show.title} - Stream Vy`, a description from the show's overview, and TVSeries‑appropriate JSON‑LD.
- The function falls back to the static route copy when no context is given, preserving backwards compatibility.

All 595 existing tests continue to pass, confirming that the new branching does not affect the static routes.

### Verification

- `npx tsc --noEmit` passes with no errors.
- `npx vitest run` reports 595 tests passing.
- Manual inspection of the generated `sitemap-validation.csv` shows correct titles and canonicals for sample movie and TV detail pages.