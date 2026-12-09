import { useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  genreFilterOptions,
  INFINITE_VIEWS,
  useCatalog,
} from "@/hooks/useCatalog";
import { Navbar } from "@/components/layout/Navbar";
import {
  APPLY_SEARCH_EVENT,
  SELECT_TITLE_EVENT,
  type PaletteItem,
} from "@/components/layout/NavbarSearch";
import { buildTitlePath } from "@/lib/watchRoute";
import { COLLECTIONS, collectionPath, genrePath } from "@/lib/collections";
import { CatalogEmptyState, SearchStatusBar } from "@/components/movies/CatalogEmptyState";
import { Top10Row } from "@/components/movies/Top10Row";
import { MovieRow } from "@/components/movies/MovieRow";
import { ContinueRow } from "@/components/movies/ContinueRow";
import { SkeletonMovieGrid } from "@/components/movies/SkeletonMovieCard";
import { InfiniteMovieGrid } from "@/components/movies/InfiniteMovieGrid";
import { DiscoverDropdown } from "@/components/DiscoverDropdown";
import { TopProgressBar } from "@/components/ui/TopProgressBar";
import type { Movie } from "@/components/movies/types";
import type { View } from "@/components/layout/navigation";

const CATALOG_SECTIONS = new Set<string>([
  "home",
  "movies",
  "trending",
  "tv",
]);

export interface HomeProps {
  /** View a dedicated route such as `/movies` or `/genres` should open on. */
  initialView?: View;
  /** Genre a dedicated route such as `/genres/horror` should open with. */
  initialGenre?: string;
  /** Page-specific heading and intro rendered above the browse controls. */
  pageHeading?: {
    eyebrow: string;
    title: string;
    description: string;
  };
}

/**
 * Root catalog page: wires the top navigation, search and movie shelves around
 * the shared `useCatalog` state owner. Dedicated discovery routes (`/movies`,
 * `/genres/:genre`, `/collections/:slug`) reuse this page with an initial view
 * or genre, so browse state has one owner while the URL still identifies the
 * page a crawler is reading.
 */
export default function Home({
  initialView,
  initialGenre,
  pageHeading,
}: HomeProps) {
  const {
    view,
    search,
    genre,
    sort,
    mediaType,
    savedIds,
    configured,
    loading,
    catalogError,
    retryCatalog,
    searchLoading,
    filtered,
    rows,
    discoverItems,
    discoverHasMore,
    discoverLoading,
    discoverLoadingMore,
    discoverError,
    discoverRateLimited,
    recordAffinity,
    setView,
    setSection,
    setSearch,
    setGenre,
    setSort,
    setMediaType,
    toggleSave,
    loadMoreDiscover,
  } = useCatalog();

  const [, navigate] = useLocation();
  const routeSearch = useSearch();

  const openTitle = (movie: Movie) => {
    navigate(buildTitlePath(movie.providerId || movie.id, movie.mediaType));
  };

  useEffect(() => {
    const params = new URLSearchParams(routeSearch || "");
    const section = params.get("section");
    if (section && CATALOG_SECTIONS.has(section)) {
      setSection(section as View);
    }
    const query = params.get("q");
    if (query) setSearch(query);
    if (initialView) setSection(initialView);
    if (initialGenre) setGenre(initialGenre);
  }, [initialView, initialGenre, routeSearch, setSection, setGenre, setSearch]);

  // The navbar search can push a plain query back into the catalog grid
  // ("Show all results"), or an empty one to clear it (the input's X or
  // Escape). The view is left alone on purpose: forcing `view = "movies"`
  // used to drop every TV match from a search, and it made the post-clear
  // state jump to a browse grid the viewer had never opened.
  useEffect(() => {
    const onApply = (event: Event) => {
      const query = (event as CustomEvent<{ query?: string }>).detail?.query;
      if (typeof query !== "string") return;
      setSearch(query.trim());
    };
    window.addEventListener(APPLY_SEARCH_EVENT, onApply);
    return () => window.removeEventListener(APPLY_SEARCH_EVENT, onApply);
  }, [setSearch]);

  // A search-suggest pick carries an id, a title and a media type -- exactly
  // what a title page's URL is built from, so it navigates rather than
  // assembling a partial record for a modal that no longer exists here.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const item = (event as CustomEvent<PaletteItem | undefined>).detail;
      if (!item || typeof item.id !== "string" || !item.title) return;
      navigate(buildTitlePath(item.id, item.mediaType));
    };
    window.addEventListener(SELECT_TITLE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_TITLE_EVENT, onSelect);
  }, [navigate]);

  const isClientSearch = search.trim().length > 0;
  const isHomeView = view === "home" && !isClientSearch;
  const isBrowseView = INFINITE_VIEWS.has(view) && !isClientSearch;

  return (
    <div className="min-h-screen">
      <TopProgressBar isLoading={loading || searchLoading || discoverLoading} />
      <div className="relative z-10">
        <Navbar view={view} />
        <main className="relative z-10 mx-auto mt-8 max-w-[1480px] px-4 pb-24 sm:px-6 lg:px-8">
          {/*
            The on-screen search bar.

            The navbar field was the only query surface on a phone, and it
            shrinks to a 6.5rem pill there -- too small to hit and too narrow
            to read a title in. This bar is full width on touch and sits at the
            top of the catalogue content, while the navbar instance keeps the
            ⌘K / "/" shortcut (hence `shortcut={false}`: two copies of that
            listener would fight over focus). Both inputs speak the same
            APPLY_SEARCH_EVENT, so they stay in sync either way.

            Hidden during a search: SearchStatusBar below already owns the
            active query and its Clear control.
          */}
          {/*
            The site's own words, on the page a crawler lands on first.

            This is a real, visible H1 rather than the previous screen-reader
            copy. The homepage is a discovery page, so naming what it helps a
            visitor do is the useful content -- not a hidden paragraph repeating
            a claim. The wording deliberately avoids "watch free" and any
            public-domain assertion the catalogue cannot support for every title.
          */}
          {isHomeView ? (
            <section className="mx-auto max-w-3xl px-2 pb-2 pt-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Movie discovery
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Find a film worth watching.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
                Browse films by genre, year and rating, read the cast and
                director, and follow a link to a provider when you want to
                watch. Stream Vy is a catalogue and a guide, not a subscription
                service.
              </p>
            </section>
          ) : null}
          {pageHeading && !isClientSearch ? (
            <section className="mx-auto max-w-3xl px-2 pb-2 pt-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                {pageHeading.eyebrow}
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                {pageHeading.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
                {pageHeading.description}
              </p>
            </section>
          ) : null}
          {view === "collections" ? (
            <section className="py-12">
              <div className="mb-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Curated starting points
                </p>
                <h1 className="mt-1 text-2xl font-bold">Collections</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
                  Short, hand-picked entry points into the catalogue. Each one
                  collects titles that already exist in the catalogue; nothing
                  here is invented to fill a page.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {COLLECTIONS.map(collection => (
                  <Link
                    key={collection.slug}
                    href={collectionPath(collection.slug)}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/25 hover:bg-white/[0.06]"
                  >
                    <h2 className="text-lg font-bold text-white">
                      {collection.title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                      {collection.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ) : view === "genres" ? (
            <section className="py-8">
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Browse the catalogue
                </p>
                <h1 className="mt-1 text-2xl font-bold">Genres</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
                  Pick a genre to see matching films. Each genre page is a real
                  URL, so it can be bookmarked, shared and crawled.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {genreFilterOptions
                  .filter(item => item !== "All")
                  .map(item => (
                    <Link
                      key={item}
                      href={genrePath(item)}
                      className="rounded-md border border-white/10 px-4 py-3 text-sm font-semibold text-[var(--text-muted)] hover:border-white/30 hover:bg-white/[0.05]"
                    >
                      {item}
                    </Link>
                  ))}
              </div>
            </section>
          ) : (
            <>
              {isClientSearch ? (
                <SearchStatusBar
                  query={search}
                  count={filtered.length}
                  onClear={() =>
                    window.dispatchEvent(
                      new CustomEvent(APPLY_SEARCH_EVENT, {
                        detail: { query: "" },
                      })
                    )
                  }
                />
              ) : null}
              {!isClientSearch &&
              !isBrowseView &&
              !loading &&
              filtered.length === 0 ? (
                <CatalogEmptyState
                  loading={false}
                  configured={configured}
                  error={catalogError}
                  onRetry={retryCatalog}
                />
              ) : null}
              {isClientSearch &&
                filtered.length === 0 &&
                !loading &&
                !searchLoading && (
                  <CatalogEmptyState
                    loading={false}
                    configured={true}
                    query={search}
                    searchLoading={searchLoading}
                  />
                )}

              {/*
              Nothing here on purpose.

              The home page used to open with a "What Stream Vy is" block
              restating what the product does and, underneath it, the daily
              viewing allowance in the same words the server refuses with. It sat
              between the featured title and the shelves, so the two things a
              visitor came for -- pick something to watch, resume something --
              were separated by a paragraph of policy. A shelf does not need to
              explain itself.
            */}

              {/*
              Browse controls. On the home view the artboard's genre pill row
              replaces the dropdown: one tap re-filters the shelves underneath
              in place, with no navigation and no heading in front of them.
              Other catalogue views keep the full dropdown, which also owns
              sort, media type and the jump into the browse grid.

              Hidden entirely during a search: "Browse the catalogue /
              Discover" above a results grid is browse chrome standing between
              the query and its answer, and the dropdown's filters do not
              apply to search results anyway.
            */}
              {!isClientSearch ? (
                <section className="mt-12 flex flex-wrap items-center justify-between gap-4">
                  {isHomeView ? (
                    <div
                      role="group"
                      aria-label="Filter shelves by genre"
                      className="-mx-1 flex w-full gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {genreFilterOptions.map(item => {
                        const active = genre === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setGenre(item)}
                            aria-pressed={active}
                            className={
                              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 " +
                              (active
                                ? "scale-105 bg-[var(--accent)] px-5 font-bold text-white shadow-md"
                                : "text-[var(--text-muted)] hover:text-[var(--text)]")
                            }
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                          Browse the catalogue
                        </p>
                        {/* An h2, not an h1: the spotlight above already owns the
                        page's h1 with the featured title. Two h1s on one page
                        splits the document outline and leaves assistive tech
                        announcing the featured film twice. */}
                        <h2 className="mt-1 text-2xl font-bold">Discover</h2>
                      </div>
                      <DiscoverDropdown
                        genre={genre}
                        setGenre={setGenre}
                        sort={sort}
                        setSort={setSort}
                        mediaType={mediaType}
                        setMediaType={setMediaType}
                        setView={setView}
                        filteredCount={
                          isBrowseView ? discoverItems.length : filtered.length
                        }
                        isLoading={loading || searchLoading || discoverLoading}
                      />
                    </>
                  )}
                </section>
              ) : null}
              <div className="mt-8 overflow-x-auto">
                {loading ? (
                  <SkeletonMovieGrid count={12} />
                ) : searchLoading && isClientSearch ? (
                  <SkeletonMovieGrid count={12} />
                ) : isBrowseView ? (
                  <InfiniteMovieGrid
                    items={discoverItems}
                    savedIds={savedIds}
                    onSelect={movie => {
                      recordAffinity(movie, 0.5);
                      openTitle(movie);
                    }}
                    onSave={movie => {
                      recordAffinity(movie, 0.8);
                      toggleSave(movie);
                    }}
                    onLoadMore={loadMoreDiscover}
                    hasMore={discoverHasMore}
                    initialLoading={discoverLoading}
                    loadingMore={discoverLoadingMore}
                    error={discoverError}
                    rateLimited={discoverRateLimited}
                  />
                ) : isClientSearch ? (
                  /*
                    The results screen: one flat grid of what matched, with no
                    shelf headings borrowed from the home page. Search results
                    used to fall through to `rows` below, which capped them at
                    twenty, split them under titles like "Trending Movies" and
                    "Recently Added" that had nothing to do with the query, and
                    dropped every TV match. The empty case is handled by
                    `CatalogEmptyState` above, so an empty grid renders nothing
                    rather than a second empty state.
                  */
                  filtered.length > 0 ? (
                    <InfiniteMovieGrid
                      items={filtered}
                      savedIds={savedIds}
                      onSelect={movie => {
                        recordAffinity(movie, 0.5);
                        openTitle(movie);
                      }}
                      onSave={movie => {
                        recordAffinity(movie, 0.8);
                        toggleSave(movie);
                      }}
                      onLoadMore={() => undefined}
                      hasMore={false}
                      initialLoading={false}
                      loadingMore={false}
                      hideEndNotice
                    />
                  ) : null
                ) : (
                  <>
                    {/*
                      Nothing here on purpose.

                      The home page used to open this list with a "New Episodes"
                      shelf, grouped into one column per show. It was removed: the
                      shelf issued six season requests per page view to assemble
                      itself, repeated titles the rest of the page was already
                      showing, and pushed the catalogue rows -- the thing a
                      viewer actually came to scroll -- below the fold. "Continue
                      Watching" already answers "what should I watch next" with
                      what the viewer themselves stopped, which needs no extra
                      request at all.
                    */}
                    {rows.map((row, index) =>
                      row.kind === "continue" ? (
                        // The viewer's own queue gets the velvet treatment:
                        // wide resume cards that open the title, rather than the
                        // poster grid every curator shelf below it uses.
                        <ContinueRow
                          key={row.title}
                          title={row.title}
                          items={row.items}
                        />
                      ) : row.kind === "top10" ? (
                        <Top10Row
                          key={row.title}
                          title={row.title}
                          items={row.items}
                          savedIds={savedIds}
                          onSelect={movie => {
                            recordAffinity(movie, 0.5);
                            openTitle(movie);
                          }}
                          onSave={movie => {
                            recordAffinity(movie, 0.8);
                            toggleSave(movie);
                          }}
                        />
                      ) : (
                        <MovieRow
                          key={row.title}
                          title={row.title}
                          items={row.items}
                          savedIds={savedIds}
                          onSelect={openTitle}
                          onSave={toggleSave}
                          variant={row.kind === "score" ? "score" : "poster"}
                          grid
                          rowIndex={index}
                        />
                      )
                    )}
                  </>
                )}
              </div>

              {/* TMDB attribution. Their terms require a visible credit wherever
                their metadata and imagery appear, and every poster, backdrop,
                synopsis, rating and cast list in this catalogue comes from
                there. It was missing entirely. */}
              <p className="mt-10 text-[11px] leading-5 text-[var(--text-muted)]">
                This product uses the TMDB API but is not endorsed or certified
                by TMDB.{" "}
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 transition hover:text-[var(--text)]"
                >
                  Movie metadata &amp; artwork by TMDB
                </a>
                .
              </p>
            </>
          )}
        </main>

        <footer className="border-t border-white/5 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-xs leading-5 text-[var(--text-muted)]">
              A movie catalogue and discovery guide. Metadata and artwork come
              from TMDB; playback and availability are controlled by third-party
              providers. See the{" "}
              <a
                href="/terms"
                className="text-[var(--text-muted)] underline underline-offset-4 transition hover:text-[var(--text)]"
              >
                Terms of Service
              </a>
              .
            </p>
            <nav className="flex items-center gap-5 text-xs text-[var(--text-muted)]">
              <a href="/terms" className="transition hover:text-white">
                Terms
              </a>
              <a href="/privacy" className="transition hover:text-white">
                Privacy
              </a>
              <a href="/dmca" className="transition hover:text-white">
                Copyright &amp; DMCA
              </a>
              {/*
              Honeypot. Present in the DOM, hidden from people and from the
              accessibility tree, and harmless if followed. A crawler that
              treats the page as a link graph to walk lands here and is recorded
              as weak evidence of automated traffic. It is one signal among
              several and never blocks on its own.
            */}
              <a
                href="/api/hp/asset-manifest.json"
                aria-hidden="true"
                tabIndex={-1}
                className="sr-only pointer-events-none select-none"
              >
                Sitemap
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
