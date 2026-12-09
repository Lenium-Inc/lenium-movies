# Streamvy SEO Route Inventory

## Public Routes (indexable)

| Route | Page Type | Search Intent | Indexability | Canonical | Metadata Strategy | Structured Data | Sitemap Eligibility |
|-------|-----------|---------------|--------------|-----------|-------------------|-----------------|---------------------|
| `/` | Homepage | Movie discovery, find movies to watch | Indexable | `https://streamvy.me/` | Title: `Stream Vy — Find Movies and Shows to Watch`; Description: discovery guide; H1 same as title | Organization, WebSite schema | Yes – homepage listed |
| `/movies` | Movie catalogue | Browse movies, discover movies online | Indexable | `https://streamvy.me/movies` | Title: `Movies - Browse the Catalogue - Stream Vy`; Description: browse by genre/year/rating; H1: `Movies` | MovieList + Movie schema (where eligible) | Yes |
| `/tv` | TV catalogue | TV show discovery | Indexable | `https://streamvy.me/tv` | Title: `TV Shows - Browse the Catalogue - Stream Vy`; Description: series discovery; H1: `TV Shows` | TVSeries schema | Yes |
| `/trending` | Trending page | Trending movies/TV | Indexable | `https://streamvy.me/trending` | Title: `Trending - Stream Vy`; Description: currently trending titles; H1: `Trending` | Movie/TV schema per item | Yes |
| `/genres` | Genre list | Browse by genre | Indexable | `https://streamvy.me/genres` | Title: `Genres - Stream Vy`; Description: genre list; H1: `Genres` | Genre schema (aggregate) | Yes |
| `/genres/:genre` | Genre detail | Movies of a specific genre | Indexable (supported genres only) | `https://streamvy.me/genres/<slug>` | Title: `${label} Movies - Stream Vy`; Description: films in `<label>` genre; H1: `${label} Movies` | Movie schema filtered to genre | Yes (if genre in supported list) |
| `/collections` | Collection list | Curated collections | Indexable | `https://streamvy.me/collections` | Title: `Collections - Stream Vy`; Description: hand‑picked collections; H1: `Collections` | ItemList schema | Yes |
| `/collections/:slug` | Collection detail | Movies in a collection | Indexable | `https://streamvy.me/collections/<slug>` | Title: `${collection.title} - Stream Vy`; Description: collection intro; H1: `${collection.title}` | ItemList + Movie schema | Yes |
| `/title/:id` | Movie detail | Single movie page (high SEO priority) | Indexable | `https://streamvy.me/title/:id` | Title: `${movie.title} ${movie.year} - Stream Vy`; Description: overview + where‑to‑watch; H1: `${movie.title} (${movie.year})` | Movie schema with accurate data | Yes |
| `/show/:id` | TV detail | Single TV show page | Indexable | `https://streamvy.me/show/:id` | Title: `${show.title} - Stream Vy`; Description: overview + cast; H1: `${show.title}` | TVSeries schema | Yes |
| `/about` | About page | Site description, mission | Indexable | `https://streamvy.me/about` | Title: `About - Stream Vy`; Description: what Stream Vy is; H1: same | Organization schema | Yes |
| `/terms` | Legal | Terms of Service | Controllable – intentionally indexed | `https://streamvy.me/terms` | Title: `Terms of Service - Stream Vy`; Description: terms; H1: same | No schema (or LegalAction) | Yes (if policy allows) |
| `/privacy` | Legal | Privacy Policy | Controllable – intentionally indexed | `https://streamvy.me/privacy` | Title: `Privacy Policy - Stream Vy`; Description: privacy; H1: same | No schema | Yes |
| `/dmca` | Legal | DMCA takedown notice | Controllable – intentionally indexed | `https://streamvy.me/dmca` | Title: `Copyright & DMCA - Stream Vy`; Description: DMCA; H1: same | No schema | Yes |
| `/vyteenda` | Swipe discovery landing | Movie recommendation tool, swipe to discover | Indexable (landing only) | `https://streamvy.me/vyteenda` | Title: `Vyteenda – Discover Movies by Swiping | Stream Vy`; Description: `Can't decide what movie to watch? Discover films through Vyteenda, Stream Vy's swipe‑based movie discovery experience.`; H1: same | No per‑title schema (states not indexable) | Yes (landing page only) |

## Private / Non‑indexable Routes

| Route | Reason for exclusion |
|-------|----------------------|
| `/watch/:id` | Playback utility; duplicate of detail content; `noindex` via Worker + X‑Robots‑Tag |
| `/search*` | Internal search result combinations; `noindex` |
| `/my-list` / `/profiles` / `/login` / `/signup` / `/admin` | Auth / user‑specific; `noindex` |
| Filtered query variants (`?q=`, `?genre=`, `?section=`, `?sort=`, `?page=`, `?type=tv`) | `noindex` in Worker; avoid duplicate indexable pages |
| Any route with invalid `:id` that resolves to 404 | Real 404 page, not indexed |

---
*Generated from codebase inspection (routes in `App.tsx`, `seoOriginPlugin.ts`, `cf/worker.ts`, `seo.ts`).*