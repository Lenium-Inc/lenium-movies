# Streamvy SEO Audit — Phase 0 (read-only)

**Prepared:** 7 December 2026
**Site audited:** https://streamvy.me/
**Repository:** `lenium-movies` (audit baseline `4bc3ab5`; Phase 1 changes are uncommitted)
**Scope:** Read-only repository and live-site inspection for Phase 0. Phase 1 implementation is recorded at the end of this document.

---

## 0. Stop condition: why implementation did not proceed

The brief says: *"Stop before editing and show the audit if core catalogue/rights facts cannot be established."*

**Core catalogue/rights facts cannot be established.** The repository's own documentation states that:

- there is no rights system, no per-title rights evidence, no territory evaluation, no reviewer, and no publication gate (`docs/content-rights.md`);
- the product "is **not** a licensed streaming service… does not hold streaming rights" (`docs/prd.md`);
- the Archive.org-backed direct catalogue is "a list of identifiers with a provenance assumption, not an audited rights determination. Nothing in the code would notice if an entry were wrong" (`docs/content-rights.md`);
- everything outside that direct list resolves to third-party iframes (`vidsrc.pro`, `vidsrc.cc`, `vidsrc.me`, `2embed`, `autoembed`), some of which "are the kind of site that hosts unauthorized copies" (`docs/content-rights.md`);
- the deployed catalogue is fetched from MovieBox via `https://movie-api.streamvy.me`, not from the small Archive.org list (`client/src/services/streamvy.ts`, `client/src/services/movieboxDirect.ts`, `scripts/seoOriginPlugin.ts`).

At the same time the public site claims the opposite: the homepage meta description and `llms.txt` say the catalogue is *"public domain and openly licensed films"*. That claim is not supported by the code or documentation.

Because the master prompt forbids indexing any title whose rights basis has not been reviewed, **no film page, genre page, collection page, sitemap entry, or schema work should be implemented until the product decision below is made.** This audit is the Phase 0 deliverable.

---

## 1. Verified facts vs assumptions

### Verified by command / live request

- Live origin is served by **Cloudflare** (`server: cloudflare`), with a Worker + static assets and `not_found_handling: "single-page-application"` (`wrangler.jsonc`), not by the Vercel config.
- The deployed app is the **Vite SPA** (`client/src`, `dist/public`), not the `app/` Next.js migration.
- Raw HTML for `/` has **1 H1** (inside `<noscript>`), **0 catalogue links**, and **3 legal links** only.
- `/title/550`, `/watch/550`, `/movies/`, `/genres/horror`, `/collections/film-noir`, `/about`, `/how-we-verify-rights`, and an arbitrary unknown path all return **HTTP 200 `text/html` 13,131 bytes** — the homepage shell.
- `/sitemap.xml` returns **HTTP 200 `text/html` 13,131 bytes** — the SPA fallback, not XML.
- `/robots.txt` returns **200 `text/plain`** with no `Sitemap:` line.
- `/terms` returns 200 and is prerendered **head only**: title is "Terms of Service - Stream Vy" but the visible/raw H1 is still the homepage H1 and the body is the homepage `<noscript>`.
- `http://streamvy.me/` returns **200** (no HTTPS redirect).
- `https://www.streamvy.me/` returns **200** (no apex redirect), and its relative canonical `href="/"` self-canonicalises to the www host.
- `/terms/` → 307 `/terms`; `/index.html` → 307 `/`.
- `/title/550/` and `/Terms` return 200 (no canonical trailing-slash or case normalisation).
- Canonical, `og:url`, JSON-LD `url`, and `og:image` are all **relative**, not absolute.
- `npm run check` **fails** at `client/src/pages/Home.tsx:159` (6 TS errors).
- `npm run build:cf` **fails** at `client/src/pages/Home.tsx:159:75` (`Unexpected "}"`).
- `npx vitest run` passes **595 tests in 51 files**, including 91 SEO/plugin tests.
- `https://movie-api.streamvy.me/home` returned **502 `{"detail":"Upstream API error: 429"}`** during the audit; `/detail/550` also returned 502/429. The build plugin logged: `Could not read the catalogue for sitemap.xml… title pages will be missing`.

### Assumptions / not verified

- Server-rendered DOM **after hydration** was not independently inspected: no browser was connected to the browse relay. The external non-JS crawl's "0 words / 0 links" is consistent with the raw HTML evidence above.
- No Core Web Vitals, INP, CLS, or LCP measurement was possible without a browser/field data; no scores are claimed.
- No Search Console or GA4 access, so no indexing/click/impression baseline exists.
- The exact deployed commit is inferred from `dist/public` timestamps (18 Nov 2026) and live HTML matching `client/index.html`; Cloudflare does not expose the build SHA in the response.
- TMDB/MovieBox terms and poster reuse rights were not reviewed; no legal conclusion is drawn here.

---

## 2. Baseline evidence

### 2.1 Live URL behaviour

| URL | Status | Content-Type | Bytes | Title / note |
|---|---:|---|---:|---|
| `/` | 200 | text/html | 13,131 | `Stream Vy — Watch Free Movies Online` |
| `/robots.txt` | 200 | text/plain | 142 | no `Sitemap:` |
| `/sitemap.xml` | 200 | text/html | 13,131 | **SPA fallback, not XML** |
| `/title/550` | 200 | text/html | 13,131 | homepage title, canonical `/` |
| `/watch/550` | 200 | text/html | 13,131 | homepage title, `robots: index,follow`, canonical `/` |
| `/terms` | 200 | text/html | 11,987 | head says Terms; body/H1 is homepage shell |
| `/this-does-not-exist-xyz` | 200 | text/html | 13,131 | soft 404 |
| `/movies/` | 200 | text/html | 13,131 | route does not exist; soft 404 |
| `/genres/horror` | 200 | text/html | 13,131 | route does not exist; soft 404 |
| `/collections/film-noir` | 200 | text/html | 13,131 | route does not exist; soft 404 |
| `/about` | 200 | text/html | 13,131 | route does not exist; soft 404 |
| `/how-we-verify-rights` | 200 | text/html | 13,131 | route does not exist; soft 404 |
| `/title/550/` | 200 | text/html | 13,131 | duplicate URL shape |
| `/Terms` | 200 | text/html | 13,131 | case-variant duplicate |

### 2.2 Raw HTML on `/`

```
<h1> Stream Vy — Watch Free Movies Online </h1>   (inside <noscript>)
links: /terms, /privacy, /dmca                     (3 total)
catalogue links: 0
canonical: href="/"
og:url: "/"
og:image: "/lenium-mark.svg"
JSON-LD: WebSite + Organization (relative URLs; Organization.url = GitHub)
```

### 2.3 How the live state is produced

- `client/index.html` carries a static head and a `<noscript>` block. React mounts into `#root`.
- `scripts/seoOriginPlugin.ts` can prerender the head for `/`, `/vyteenda`, `/terms`, `/privacy`, `/dmca`, and `/title/:id`, and can emit `sitemap.xml` — **only when `VITE_SITE_URL` (or a Vercel production env) is set**.
- The deployed build has no origin configured: the `__SITE_ORIGIN__` token is visibly replaced with an empty string in live HTML, robots has no sitemap line, and no `sitemap.xml`/`title/*.html` files were emitted.
- Cloudflare's SPA fallback turns every missing path into a 200 homepage response.
- Catalogue pages are client-side only; `MovieCard` uses `<button onClick={() => navigate(...)}>` (`client/src/components/movies/MovieCard.tsx:97,130`), and the navbar uses buttons (`client/src/components/layout/Navbar.tsx:139,203`).

---

## 3. Findings

Severity: **P0** = blocks safe indexing or is a release/legal blocker; **P1** = high-impact technical/on-page defect; **P2** = important but lower urgency; **P3** = polish.

### P0-1 — Rights basis is absent while the site publicly claims public domain

**Evidence**

- `docs/content-rights.md`: "There is no rights table, no rights evaluation, no evidence store, no reviewer, no expiry job, and no policy engine… We do not verify that claim per title."
- `docs/prd.md`: "Stream Vy is **not** a licensed streaming service. It does not hold streaming rights…"
- `client/src/lib/seo.ts:65` and `client/index.html:55`: "public domain and openly licensed films".
- `client/public/llms.txt`: "the films themselves are in the public domain or released under open licences".
- Deployed catalogue IDs are TMDB/MovieBox handles (e.g. `/title/550` — a mainstream film), not a verified public-domain set.
- `scripts/seoOriginPlugin.ts` (`fetchHomeCatalogue`, `loadCatalogue`) walks the MovieBox home feed and **prerenders and sitemaps every title it receives**.

**Risk:** Indexing unlicensed/distributed-elsewhere titles as "public domain" is a factual misrepresentation, a scaled-content/rights risk, and a legal exposure. It directly violates the master prompt's indexation gate.

**Recommended fix (blocking):** Do not index film pages until a decision is made. Either (a) restrict the indexable catalogue to titles with per-title rights evidence (status, evidence URL, territory, embedding basis, image rights, attribution, last-checked) and remove the unverified claims for everything else; or (b) keep the broad catalogue non-indexed and reposition the public claims honestly. **Effort:** product + legal decision; high. **Test:** a rights record must exist and be approved before a title can appear in `sitemap.xml` or be prerendered.

---

### P0-2 — The catalogue is not crawlable: 0 film links in raw HTML

**Evidence**

- Raw `/` has only 3 `<a href>` links, all legal pages.
- Film and navigation controls are `<button onClick>`: `MovieCard.tsx:97,130`, `Navbar.tsx:139,203`; genre buttons in `Home.tsx` call `setGenre`/`setView` (state only).
- External non-JS crawl extracted 0 words, 0 H1s, 0 images, 0 internal links (matches raw HTML evidence).

**Risk:** No film page can be discovered by a non-JS crawler; internal linking is effectively absent.

**Recommended fix:** Render the catalogue as real `<a href="/title/{slug}">` links in server/static HTML; add crawlable genre/collection/pagination links; keep hydration as an enhancement. **Effort:** medium–high (requires prerender/SSR of body content, not only head). **Test:** `curl` raw HTML contains ≥N film links and resolves 200.

---

### P0-3 — Every film/player URL serves the homepage head and canonical

**Evidence**

- `/title/550` → `<title>Stream Vy — Watch Free Movies Online</title>`, `<link rel="canonical" href="/">`.
- `/watch/550` → same homepage title, `robots: index, follow`, canonical `/`.
- `seoOriginPlugin.ts` prerenders title heads only when `origin && catalogue.length > 0`; the deployed build satisfies neither.
- `RouteSeo` fixes this only after JavaScript runs.

**Risk:** All film URLs are duplicates of `/`; `/watch` pages ask to be indexed despite the code intending `noindex`; no unique title/description/H1/Movie schema in the first response.

**Recommended fix:** Emit one real HTML document per approved title with unique title/description/H1, self-canonical, and Movie JSON-LD; ensure `/watch/:id` is `noindex` in the served HTML, not only after hydration. **Effort:** medium (extends existing prerender). **Test:** raw HTML for a valid title shows its own metadata and schema; `/watch` raw HTML contains `noindex`.

---

### P0-4 — Soft 404s: unknown routes return 200

**Evidence**

- `/this-does-not-exist-xyz`, `/movies/`, `/genres/horror`, etc. return 200 with the homepage shell.
- `wrangler.jsonc` uses `not_found_handling: "single-page-application"`.

**Risk:** Search engines can index unlimited soft-404 URLs; crawl budget and quality signals suffer.

**Recommended fix:** Handle unknown paths in `cf/worker.ts` (or use an asset 404 strategy) to return a real 404 for unknown routes while still serving known SPA routes; return 410 for permanently removed content with no replacement. **Effort:** medium. **Test:** unknown URL returns 404 and a real not-found document.

---

### P0-5 — No sitemap is served, and no category/collection/guide URLs exist

**Evidence**

- `/sitemap.xml` is the HTML fallback (200 `text/html`).
- `robots.txt` has no `Sitemap:` line.
- `INDEXABLE_PATHS` is only `/`, `/vyteenda`, `/terms`, `/privacy`, `/dmca` (`client/src/lib/seo.ts`).
- Router has no `/movies`, `/genres/*`, `/collections/*`, or `/guides/*` routes (`client/src/App.tsx`).

**Risk:** Search engines have no canonical URL inventory and no genre/collection/guide entry points.

**Recommended fix:** After the rights decision, add the approved URL architecture, emit `sitemap.xml` (and an index if needed), and add the `Sitemap:` line. **Effort:** medium. **Test:** XML validates; every `<loc>` returns 200 and is indexable; no noindex/private URLs included.

---

### P0-6 — The repository does not build or typecheck

**Evidence**

- `npm run check` → 6 TS errors at `client/src/pages/Home.tsx:159` etc.
- `npm run build:cf` → `SyntaxError: Unexpected token (159:75)` / `Unexpected "}"`.
- Cause: a malformed block comment around lines 154–159 (`*/}` instead of `*/` inside a JSX comment).
- `npx vitest run` passes 595 tests because no test imports that page.

**Risk:** The current HEAD cannot produce a deployable build; any SEO change cannot ship.

**Recommended fix:** Repair the malformed comment, then rerun `npm run check`, `npm test`, and `npm run build:cf`. **Effort:** trivial (one line). **Test:** all three commands pass.

---

### P1-1 — Duplicate hosts and protocol; relative canonicals

**Evidence**

- `http://streamvy.me/` → 200 (no redirect).
- `https://www.streamvy.me/` → 200 (no redirect to apex).
- Canonical is relative `href="/"`, so each host self-canonicalises.

**Risk:** Duplicate indexation across `http`, `https`, `www`, and apex; link equity split.

**Recommended fix:** 301 `http` → `https` and `www` → apex (or the chosen canonical host); make canonicals absolute using the configured origin. **Effort:** low–medium (Cloudflare rules / Worker). **Test:** all variants 301 to one host; canonical is absolute.

---

### P1-2 — Legal pages are head-only prerenders (duplicate body, wrong H1)

**Evidence**

- `/terms`: title/canonical are Terms, but raw H1 is "Stream Vy — Watch Free Movies Online" and the body is the homepage `<noscript>`.
- Same pattern for `/privacy`, `/dmca`, `/vyteenda`.

**Risk:** Thin/duplicate pages; legal content may not be visible to non-JS crawlers.

**Recommended fix:** Prerender real route body content (H1 + policy text) or move these to static HTML. **Effort:** medium. **Test:** raw HTML for each legal page contains its own H1 and body text.

---

### P1-3 — Genre/collection/guide pages do not exist as URLs

**Evidence**

- `view === "genres"` / `"collections"` are client state on `/` (`Home.tsx`).
- `collections` currently renders "Curated collections will appear…".
- No editorial guide routes.

**Risk:** The highest-value non-film SEO surfaces from the brief are absent.

**Recommended fix:** After rights approval, create only meaningful, non-thin genre/collection pages with real catalogue depth and original introductions, plus a small set of guides tied to playable titles. **Effort:** medium–high. **Test:** each page has unique title/H1/canonical, indexable catalogue links, and enough approved titles.

---

### P1-4 — Infinite scroll only; no crawlable pagination

**Evidence**

- `InfiniteMovieGrid` and `loadMoreDiscover`; no paginated URLs.
- `/movies/` and `?page=` do not exist as crawlable routes.

**Risk:** Deep catalogue pages are unreachable by crawlers.

**Recommended fix:** Add paginated catalogue URLs with `<a rel="next/prev">` or explicit pagination links; keep infinite scroll as an enhancement. **Effort:** medium. **Test:** page 2+ is reachable by an `<a href>` and returns 200.

---

### P1-5 — Structured data is inaccurate/incomplete

**Evidence**

- Live JSON-LD: `WebSite.url` and `Organization.logo` are relative; `Organization.url` is `https://github.com/Lenium-Inc` (not the site).
- `SearchAction.target.urlTemplate` is `/?search={search_term_string}`, but the app reads `?q=` (`Home.tsx`), and search results are not a separate indexable page.
- No `BreadcrumbList`, `ItemList`, `Movie`, or `VideoObject` in live HTML.
- `movieSchema` deliberately omits `datePublished`/`aggregateRating` (good), but it is not present on live title pages.

**Risk:** Invalid/contradictory structured data; no eligibility for movie carousels or video enhancements.

**Recommended fix:** Use absolute verified URLs; point `Organization.url` at the site; remove or correct the site-search action; add `BreadcrumbList` on subpages and `ItemList`/`Movie` only on approved catalogue pages; add `VideoObject` only on genuinely playable watch pages. Validate externally. **Effort:** low–medium. **Test:** Rich Results Test / Schema validator passes; JSON-LD matches visible content.

---

### P1-6 — Sitemap generation depends on a rate-limited upstream and would index unverified titles

**Evidence**

- `loadCatalogue` calls `https://movie-api.streamvy.me/home`; observed 502/429 during this audit.
- The build warned title pages would be missing.
- Even when it succeeds, it emits every MovieBox home-feed title.

**Risk:** Sitemap can silently become empty/partial; when it works, it indexes titles that fail the rights gate.

**Recommended fix:** Generate the sitemap from an approved, local rights-reviewed catalogue snapshot, not a live third-party feed at build time; fail closed. **Effort:** medium. **Test:** build with the API offline still emits only approved URLs.

---

### P1-7 — Private/search/session indexing is inconsistently controlled

**Evidence**

- `/watch/:id` raw HTML is `index,follow` (should be noindex).
- `/login`, `/signup`, `/admin/users` are not in `ROBOTS_DISALLOW_PATHS` and ship the indexable static head until JS rewrites it.
- `?q=` search and filter/sort are client state on `/`, not separately noindexed.

**Risk:** Duplicate/thin/private URLs can enter the index.

**Recommended fix:** Serve correct `noindex` in the initial HTML for private paths and search views; disallow only paths that must not be fetched; keep `/watch` fetchable if using meta noindex. **Effort:** low–medium. **Test:** raw HTML for each private path contains `noindex`; robots and meta controls agree.

---

### P1-8 — Social preview image is SVG and URLs are relative

**Evidence**

- `OG_IMAGE = "/lenium-mark.svg"`; `og:image` and `twitter:image` are relative.
- The code comment itself notes SVG cards will show no picture on Facebook/X/LinkedIn.

**Risk:** Blank social cards; weaker CTR when shared.

**Recommended fix:** Provide a 1200×630 raster image and absolute `og:image`/`twitter:image`. **Effort:** low. **Test:** card validator renders an image.

---

### P1-9 — Public copy asserts unverified licensing

**Evidence**

- Homepage meta description, `llms.txt`, and in-page `<noscript>` all say "public domain and openly licensed".
- `docs/content-rights.md` contradicts this.

**Risk:** Misleading claims in search snippets and AI answers; trust and legal risk.

**Recommended fix:** Replace with claims that are true for the actual catalogue (after the rights decision), or narrow the catalogue to match the claim. **Effort:** low (copy) once the product decision is made. **Test:** copy review against `docs/content-rights.md`.

---

### P2-1 — Title pattern and on-page H1 are not the brief's target

**Evidence**

- Current generated title pattern: `${title}${year} - Watch Free on Stream Vy` (`seo.ts`).
- Raw homepage H1 is the site title, not a discovery statement.
- The brief suggests `[Film Title] ([Year]) – Watch Free Online | Streamvy` and a discovery-focused H1.

**Recommended fix:** Apply the pattern to approved titles; use an H1 that describes the page. **Effort:** low. **Test:** title/H1 uniqueness tests.

---

### P2-2 — Accessibility: viewport disables zoom

**Evidence**

- `client/index.html`: `maximum-scale=1`.

**Risk:** WCAG zoom/reflow issue on mobile.

**Recommended fix:** Remove `maximum-scale=1`. **Effort:** trivial. **Test:** axe/Lighthouse mobile audit.

---

### P2-3 — Crawl-noise link in footer

**Evidence**

- Hidden honeypot `<a href="/api/hp/asset-manifest.json">Sitemap</a>` (`Home.tsx:519`).

**Risk:** Confusing internal link signal; the endpoint is disallowed but the link is still crawled.

**Recommended fix:** Remove it or replace it with a real `/sitemap.html`/`/sitemap.xml` link if desired. **Effort:** trivial. **Test:** raw HTML link audit.

---

### P2-4 — No measurement baseline

**Evidence**

- Search Console/GA4 not connected; no analytics pipeline (`docs/prd.md`).
- No first-party impressions/clicks/index coverage.

**Recommended fix:** Connect GSC and (privacy-respecting) analytics, submit the canonical sitemap, inspect representative URLs. **Effort:** low (external setup). **Test:** GSC property verified; sitemap processed.

---

### P3-1 — Missing trust/provenance pages

**Evidence**

- Only `/terms`, `/privacy`, `/dmca` exist. No `/about`, `/contact`, `/how-we-verify-rights`, `/copyright`, or source/attribution page.

**Recommended fix:** Add after the rights model exists; link them from the footer and homepage. **Effort:** low–medium. **Test:** pages return 200, are linked, and are in the sitemap.

---

### P3-2 — Sitemap hints and minor metadata

**Evidence**

- `changefreq`/`priority` are emitted even though Google ignores them.
- `keywords` meta is obsolete.
- No `about`/`contact` structured data.

**Recommended fix:** Optional cleanup. **Effort:** trivial. **Test:** sitemap validation.

---

## 4. What is already working

- Static title/description/canonical/OG head exists for `/`.
- `robots.txt` is served as `text/plain` and correctly excludes machine endpoints and account routes.
- `seo.ts` is pure, tested (91 SEO/plugin tests pass), and deliberately avoids fabricated ratings/release dates.
- Legal routes are prerendered for head metadata (though not body).
- `max-image-preview:large`, `lang="en"`, and a Google verification file are present.
- Poster images use `alt={movie.title}` and lazy loading in the rendered app (`MovieCard.tsx`).
- The `not_found_handling` and Worker architecture are documented and could support real 404s.

---

## 5. Build / QA results (actual output)

| Command | Result |
|---|---|
| `npm run check` | **FAIL** — 6 TS errors at `client/src/pages/Home.tsx:159` |
| `npm run build:cf` | **FAIL** — `Unexpected "}"` at `Home.tsx:159:75`; catalogue fetch also logged 502 |
| `npx vitest run` | **PASS** — 51 files, 595 tests |
| `npx vitest run client/src/lib/seo.test.ts scripts/seoOriginPlugin.test.ts` | **PASS** — 91 tests |
| Live `curl` checks | Completed; results in §2.1 |

No rendered-DOM, Core Web Vitals, or accessibility-lab run was possible because no browser was connected.

---

## 6. Required decisions before any implementation

These are blocking. The brief says not to guess when they are unclear.

1. **Rights and catalogue scope (blocking P0-1).**
   - Which titles are cleared for streaming, embedding, promotion, and monetisation?
   - For each: rights basis, evidence URL, territory/jurisdiction, permitted playback method, poster/image rights, required attribution, and last-verified date.
   - If no such list exists: should Streamvy (a) narrow the indexable catalogue to verified public-domain/open-licence titles, or (b) keep the broad catalogue non-indexed and reposition public claims?

2. **Primary market and allowed territories.** The brief uses English/US as a planning baseline only; confirm before country-specific keyword work or territory claims.

3. **Monetisation.** Whether ads/commercial use are permitted by the licences in scope (Creative Commons NC terms differ).

4. **Metadata/image licensing.** Whether TMDB/MovieBox metadata and poster images may be reused and indexed, and under what terms.

5. **Production hosting confirmation.** Live evidence says Cloudflare Worker + `dist/public` assets. Confirm that is the intended production path (the repo also contains Vercel and Next.js configs).

6. **Canonical host.** Apex (`streamvy.me`) vs `www`; required redirects for `http` and the non-canonical host.

---

## 7. Recommended sequence after the decisions

1. Fix the `Home.tsx` syntax error; restore a green build/typecheck.
2. Implement the rights gate: a per-title approved-rights record that controls prerender, sitemap, and indexability. Fail closed.
3. Add a real 404/410 path in `cf/worker.ts` (or asset config), independent of the SPA fallback.
4. Emit body content, not only head, for approved pages: homepage discovery links, film H1/synopsis/rights panel, genre/collection/guide pages.
5. Replace button navigation for catalogue items with real `<a href>` links; add paginated catalogue URLs.
6. Enforce canonical host/protocol redirects; make canonicals absolute; add correct `noindex` for `/watch`, auth, account, and search views in the served HTML.
7. Generate and serve `sitemap.xml` from the approved catalogue; add the `Sitemap:` line; submit in GSC.
8. Add accurate JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `ItemList`/`Movie` on approved lists, `VideoObject` only on real watch pages).
9. Measure CWV/accessibility with a browser; then optimize images/player.
10. Connect GSC/GA4 and establish the measurement baseline.

---

## 8. Deployment note

Nothing in this audit was deployed, published, or written to production data. The repository working tree is clean; the only file added by this audit is `SEO_AUDIT.md`.


---

## 9. Phase 1 implementation update (7 December 2026)

The blocking product decision was taken as: **drop the per-title rights gate and reposition Streamvy as a TMDB-backed discovery guide**, not a licensed streaming service. Film and TV pages may be indexed as catalogue/detail pages; playback remains optional and is not represented as Streamvy hosting the title. The "public domain" claim is removed from the pages touched in Phase 1.

### What changed

- Repaired `Home.tsx`; added real routes and wrappers in `App.tsx` for `/movies`, `/tv`, `/trending`, `/genres`, `/genres/:genre`, `/collections`, `/collections/:slug`, `/about`, and `/show/:id`.
- Replaced button-only catalogue navigation with `<a href>` links in `Navbar`, `MovieCard`, collection cards and genre chips.
- Moved TV canonical detail URLs to `/show/:id`; `/watch/:id` remains the noindex playback route.
- Added discovery copy and static crawlable bodies. `main.tsx` clears the prerendered `#root` before React mounts.
- Added TMDB catalogue fallback for builds when `movie-api.streamvy.me` is unavailable or rate-limited.
- Added absolute canonicals/`og:url`/JSON-LD URLs with `DEFAULT_SITE_ORIGIN = https://streamvy.me`.
- Added `404.html`, real 404 handling (`not_found_handling: "404-page"`), `run_worker_first`, www/http redirects, SPA-shell `noindex`, and filtered-query `noindex`.
- Regenerated `robots.txt` with `Sitemap: https://streamvy.me/sitemap.xml`; sitemap now includes static, genre, collection, film and TV URLs.
- Added `Movie`/`TVSeries` JSON-LD per prerendered title page.
- Added `scripts/prerenderLegal.tsx`; Terms/Privacy/DMCA now ship full rendered bodies, not only heads.
- Rewrote `llms.txt` and the Terms opening to describe discovery and third-party availability.

### Verification (local build, not deployed)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run check:secrets` | PASS |
| `npx vitest run` | PASS — 51 files, 595 tests |
| `npm run build:cf` | PASS — static/title/show/genre/collection pages emitted |
| `npx wrangler deploy --dry-run` | PASS — Worker bundle reads 307 asset files |
| Sitemap XML parse | PASS — 259 URLs, no duplicate locs, no `http://` or `www.` |
| Static body spot checks | PASS — `/`, `/movies`, `/tv`, `/about`, `/genres/horror`, `/collections/classic-horror`, `/terms` |
| `/show/1396` spot check | PASS — TVSeries JSON-LD, `/show/1396` canonical, title body |

### Remaining before production

1. Deploy and verify the Worker redirects, 404 status, sitemap content type and noindex headers on the live origin.
2. Re-run a rendered browser audit (DOM after hydration, CWV, accessibility) once a browser is available.
3. Confirm TMDB attribution and image-reuse terms with the product owner.
4. Refresh the catalogue whenever the MovieBox upstream is healthy; the TMDB fallback is build-time only.
5. Submit the sitemap in Search Console and record the indexing baseline.
