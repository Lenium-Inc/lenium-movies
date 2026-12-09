# Streamvy SEO Page Templates

Each template specifies the required meta fields, canonical URL, structured‑data type and SEO‑specific notes.

---
## 1. Homepage (`/`)

| Field | Value |
|-------|-------|
| **Title** | `Stream Vy — Find Movies and Shows to Watch` |
| **Description** | `Stream Vy is a discovery guide for finding movies and shows to watch. Browse by genre, year and rating. Read cast and synopsis, then follow a link to a provider.` |
| **H1** | `Stream Vy — Find Movies and Shows to Watch` (inside `<noscript>`) |
| **Canonical** | `https://streamvy.me/` |
| **Open Graph** | `og:title`, `og:description`, `og:url`, `og:type: website`, `og:image: Stream Vy logo` |
| **Twitter** | `twitter:card: summary`, `twitter:title`, `twitter:description`, `twitter:site` |
| **Structured Data** | `Organization` (name, url, logo), `WebSite` (@context, @type, name, url, description) |
| **Robots** | index, follow (default) |
| **Notes** | Static body injected at build time; React clears `#root` on mount. |

---
## 2. Movie Catalogue (`/movies`)

| Field | Value |
|-------|-------|
| **Title** | `Movies - Browse the Catalogue - Stream Vy` |
| **Description** | `Browse films by genre, year and rating. Open any title for its cast, synopsis and where‑to‑watch links.` |
| **H1** | `Movies` |
| **Canonical** | `https://streamvy.me/movies` |
| **OG / Twitter** | same as homepage but with “Movies” brand |
| **Structured Data** | `MovieList` (items limited to 20) with `Movie` schema for each item (title, year, image, rating) |
| **Robots** | index, follow |
| **Notes** | Introductory crawlable copy; link to `/genres`, `/collections`, `/vyteenda`. |

---
## 3. TV Catalogue (`/tv`)

| Field | Value |
|-------|-------|
| **Title** | `TV Shows - Browse the Catalogue - Stream Vy` |
| **Description** | `Discover television series by genre, rating and popularity. Read cast and synopsis, then follow a link to a provider.` |
| **H1** | `TV Shows` |
| **Canonical** | `https://streamvy.me/tv` |
| **OG / Twitter** | “TV Shows” brand |
| **Structured Data** | `TVSeries` list (or `ItemList` with `TVSeries` items) |
| **Robots** | index, follow |
| **Notes** | Highlight difference from movie catalogue; include “Trending TV” subset. |

---
## 4. Trending (`/trending`)

| Field | Value |
|-------|-------|
| **Title** | `Trending - Stream Vy` |
| **Description** | `The titles drawing the most attention in the catalogue right now, refreshed as viewing activity changes.` |
| **H1** | `Trending` |
| **Canonical** | `https://streamvy.me/trending` |
| **OG / Twitter** | “Trending” brand |
| **Structured Data** | `ItemList` with up to 40 movies/TV, each with `Movie` or `TVSeries` schema (whichever the entry is). |
| **Robots** | index, follow |
| **Notes** | Content pulled from TMDB fallback; static body shows first 40 items. |

---
## 5. Genre detail (`/genres/:genre` – supported only)

| Field | Value |
|-------|-------|
| **Title** | `${label} Movies - Stream Vy` (e.g. `Action Movies - Stream Vy`) |
| **Description** | `Films in the ${label} genre, with cast, synopsis and where‑to‑watch links for each title.` |
| **H1** | `${label} Movies` |
| **Canonical** | `https://streamvy.me/genres/${slug}` |
| **OG / Twitter** | `${label} Movies` |
| **Structured Data** | `Movie` schema filtered to the genre; `ItemList` of up to 20 movies. |
| **Robots** | index, follow (only for supported genres; unsupported return 404). |
| **Notes** | `catalogueDiscoveryPaths` excludes unsupported slugs (talk, kids, news, reality, soap). |

---
## 6. Collection detail (`/collections/:slug`)

| Field | Value |
|-------|-------|
| **Title** | `${collection.title} - Stream Vy` |
| **Description** | `Short, hand‑picked entry point into the catalogue, each collecting titles that already exist in it. ${collection.description}` |
| **H1** | `${collection.title}` |
| **Canonical** | `https://streamvy.me/collections/${slug}` |
| **OG / Twitter** | `${collection.title}` |
| **Structured Data** | `ItemList` of movies in the collection (up to 20) with `Movie` schema; also `Collection`‑type if Google supports. |
| **Robots** | index, follow |
| **Notes** | Intro copy explains the collection’s theme; links to individual titles. |

---
## 7. Movie detail (`/title/:id`)

| Field | Value |
|-------|-------|
| **Title** | `${movie.title} ${movie.year ? `(${movie.year})` : ``} - Stream Vy` |
| **Description** | `${movie.overview || `Synopsis, cast and where‑to‑watch links for ${movie.title}.`}`. Trim to ~155 chars for SERP. |
| **H1** | `${movie.title} (${movie.year})` |
| **Canonical** | `https://streamvy.me/title/${movie.id}` |
| **OG / Twitter** | `og:title` same as page title; `og:description` same as meta; `og:image` from `movie.posterUrl`; `og:video` only if an embedded video exists. |
| **Structured Data** | `Movie` schema with `@type: Movie`, `name`, `url`, `image`, `description`, `releaseYear`, `duration`, `genre`, `director`, `actor`, `aggregateRating` (only if rating & count are genuinely from TMDB; otherwise omit). |
| **Robots** | index, follow |
| **Internal Links** | “Similar movies”, “Relevant collections”, “Browse more movies”. |
| **Notes** | Never invent ratings, review counts or availability. Use absolute URLs for image and director/cast links. |

---
## 8. TV detail (`/show/:id`)

| Field | Value |
|-------|-------|
| **Title** | `${show.title} - Stream Vy` |
| **Description** | `${show.overview || `Synopsis, cast and where‑to‑watch links for ${show.title}.`}`. Trim to ~155 chars. |
| **H1** | `${show.title}` |
| **Canonical** | `https://streamvy.me/show/${show.id}` |
| **OG / Twitter** | `og:title` same; `og:description` same; `og:image` from `show.posterUrl`; `og:video` only if an embedded video exists. |
| **Structured Data** | `TVSeries` schema with `@type: TVSeries`, `name`, `url`, `image`, `description`, `numberOfSeasons`, `numberOfEpisodes`, `genre`, `creator`, `actor`. Omit `aggregateRating` unless real. |
| **Robots** | index, follow |
| **Notes** | Do **not** mark TV shows as movies; keep `type` consistent. Include episode/season info where available from TMDB. |

---
## 9. Vyteenda landing (`/vyteenda`)

| Field | Value |
|-------|-------|
| **Title** | `Vyteenda – Discover Movies by Swiping | Stream Vy` |
| **Description** | `Can't decide what movie to watch? Discover films through Vyteenda, Stream Vy's swipe‑based movie discovery experience.` |
| **H1** | `Vyteenda – Discover Movies by Swiping` |
| **Canonical** | `https://streamvy.me/vyteenda` |
| **OG / Twitter** | same as title/description; include Stream Vy logo. |
| **Structured Data** | `Article` or `BlogPosting` schema describing the feature (no per‑swipe states). |
| **Robots** | index, follow (landing only; individual swipe states are not URLable). |
| **Notes** | JavaScript‑dependent UI; HTML pre‑renders heading and CTA so crawlers see content. CTA “Swipe right to like, left to pass” as plain text. Links to `/movies` and `/title/:id` for further exploration. |

---
## 10. Legal pages (`/terms`, `/privacy`, `/dmca`)

| Field | `/terms` | `/privacy` | `/dmca` |
|-------|----------|-----------|--------|
| **Title** | `Terms of Service - Stream Vy` | `Privacy Policy - Stream Vy` | `Copyright & DMCA - Stream Vy` |
| **Description** | `The terms of service for Stream Vy.` | `The privacy policy for Stream Vy.` | `The DMCA notice for Stream Vy.` |
| **H1** | `Terms of Service` | `Privacy Policy` | `Copyright & DMCA` |
| **Canonical** | `https://streamvy.me/terms` etc. |
| **Structured Data** | `LegalAction` (optional) or none; keep plain text. |
| **Robots** | index, follow (intentionally indexed). |
| **Notes** | Pre‑rendered body now includes full copy (thanks to `prerenderLegal.tsx`). No `noindex` meta tag. |

---
*All templates guarantee a unique title, a meaningful description, one primary H1, an absolute canonical, and initial HTML that matches the hydrated state. Missing or invalid data falls back to site‑level defaults rather than generating misleading titles.*

---