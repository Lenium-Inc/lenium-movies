import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearch } from "wouter";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { ExternalWatchLinks } from "@/components/ExternalWatchLinks";
import { EMBED_ALLOW } from "@/lib/embedSources";
import { embedOptions } from "@/lib/embedPlayback";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import { publishWatchSeo, resetWatchSeo } from "@/lib/watchSeo";
import { lookupEnrichmentApi } from "@/services/enrichment";
import { fetchMovieMeta } from "@/services/meta";

interface WatchMeta {
  title: string;
  poster: string | null;
  backdrop: string | null;
  year: number | null;
  synopsis: string;
  mediaType: "movie" | "tv";
  seasons: number;
  episodesPerSeason: number;
  tmdbId: string;
}

const FRAME_SANDBOX =
  "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox allow-forms";

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function WatchEmbed() {
  const params = useParams<{ id?: string }>();
  const rawId = params.id ? decodeURIComponent(params.id) : "";
  const search = useSearch();
  const [, navigate] = useLocation();
  const query = useMemo(() => new URLSearchParams(search || ""), [search]);
  const kind: "movie" | "tv" = query.get("type") === "tv" ? "tv" : "movie";
  const season = positiveInt(query.get("season"), 1);
  const episode = positiveInt(query.get("episode"), 1);

  const [meta, setMeta] = useState<WatchMeta | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading"
  );
  const [activeProviderId, setActiveProviderId] = useState("vidlink");
  const [frameLoaded, setFrameLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!rawId) {
      setStatus("missing");
      return;
    }

    setStatus("loading");
    setMeta(null);
    setFrameLoaded(false);

    void (async () => {
      try {
        let title = "";
        let poster: string | null = null;
        let backdrop: string | null = null;
        let year: number | null = null;
        let synopsis = "";
        let mediaType: "movie" | "tv" = kind;
        let seasons = 1;
        let episodesPerSeason = 12;
        let tmdbId = "";

        if (/^\d{1,8}$/.test(rawId)) {
          const enrichment = await lookupEnrichmentApi("", {
            mediaType: kind,
            tmdbId: rawId,
          });
          if (!enrichment) {
            if (alive) setStatus("missing");
            return;
          }
          title = enrichment.title;
          poster = enrichment.poster_url;
          backdrop = enrichment.backdrop_url;
          year = enrichment.year;
          synopsis = enrichment.overview ?? "";
          mediaType = enrichment.media_type ?? kind;
          tmdbId = enrichment.tmdb_id || rawId;
        } else {
          const result = await fetchMovieMeta(rawId, kind);
          if (!result?.movie) {
            if (alive) setStatus("missing");
            return;
          }
          const movie = result.movie;
          title = movie.title;
          poster = movie.poster;
          backdrop = movie.backdrop;
          year = movie.year;
          synopsis = movie.synopsis;
          mediaType = movie.mediaType;
          seasons = Math.max(1, movie.seasons ?? 1);
          episodesPerSeason = Math.max(1, movie.episodes_per_season ?? 12);

          const enrichment = await lookupEnrichmentApi(movie.title, {
            year: movie.year,
            mediaType: movie.mediaType,
          });
          tmdbId = enrichment?.tmdb_id ?? "";
          if (enrichment) {
            poster = poster || enrichment.poster_url;
            backdrop = backdrop || enrichment.backdrop_url;
            synopsis = synopsis || enrichment.overview || "";
          }
        }

        if (!alive) return;
        setMeta({
          title,
          poster,
          backdrop,
          year,
          synopsis,
          mediaType,
          seasons,
          episodesPerSeason,
          tmdbId,
        });
        setStatus("ready");
        publishWatchSeo({
          id: rawId,
          title,
          description: synopsis || undefined,
          image: backdrop || poster || undefined,
          year,
        });
      } catch {
        if (alive) setStatus("missing");
      }
    })();

    return () => {
      alive = false;
    };
  }, [rawId, kind]);

  useEffect(() => () => resetWatchSeo(), []);

  const options = useMemo(
    () =>
      meta ? embedOptions(meta.tmdbId, meta.mediaType, season, episode) : [],
    [meta, season, episode]
  );
  const active =
    options.find(option => option.id === activeProviderId) ?? options[0];

  const changeEpisode = (nextSeason: number, nextEpisode: number) => {
    setFrameLoaded(false);
    navigate(
      buildWatchPath(rawId, {
        mediaType: "tv",
        season: nextSeason,
        episode: nextEpisode,
      }),
      { replace: true }
    );
  };

  const titlePath = buildTitlePath(rawId, meta?.mediaType ?? kind, {
    season: kind === "tv" ? season : undefined,
    episode: kind === "tv" ? episode : undefined,
  });
  const backdrop = meta?.backdrop ? optimizedImage(meta.backdrop, 1280) : "";

  if (status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#09090b] px-5 text-white">
        <div className="flex flex-col items-center gap-3 text-sm text-white/55">
          <Loader2 className="h-7 w-7 animate-spin text-white" />
          Loading title…
        </div>
      </main>
    );
  }

  if (status === "missing" || !meta) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#09090b] px-5 py-14 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            Title unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/60">
            We couldn't load this title's details. It may no longer be in the
            catalogue.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to catalogue
          </Link>
        </div>
      </main>
    );
  }

  const isTv = meta.mediaType === "tv";
  const canPrev = isTv && (season > 1 || episode > 1);
  const canNext =
    isTv && (season < meta.seasons || episode < meta.episodesPerSeason);
  const metaLine = [meta.year, isTv ? "Series" : "Film"]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090b] text-white">
      {backdrop ? (
        <img
          src={backdrop}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-20 blur-[2px]"
        />
      ) : null}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,9,11,0.55),#09090b_70%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={titlePath}
            className="inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {meta.title}
          </Link>
          <ExternalWatchLinks title={meta.title} />
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              {meta.title}
            </h1>
            <p className="mt-1 text-sm text-white/50">
              {metaLine}
              {isTv ? ` · S${season} E${episode}` : ""}
            </p>
          </div>
        </div>

        <div className="relative mt-5 aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_30px_90px_-40px_rgba(0,0,0,0.95)]">
          {active ? (
            <>
              <iframe
                key={`${active.id}:${season}:${episode}`}
                src={active.url}
                title={`${meta.title} — ${active.label}`}
                className="absolute inset-0 h-full w-full"
                allow={EMBED_ALLOW}
                allowFullScreen
                sandbox={FRAME_SANDBOX}
                referrerPolicy="origin"
                onLoad={() => setFrameLoaded(true)}
              />
              {!frameLoaded ? (
                <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/70">
                  <div className="flex flex-col items-center gap-3 text-sm text-white/60">
                    <Loader2 className="h-7 w-7 animate-spin text-white" />
                    Loading {active.label}…
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="grid h-full place-items-center px-6 text-center text-sm leading-6 text-white/55">
              No embed source is available for this title yet. Try one of the
              links below, or pick another title.
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">
            Sources
          </span>
          {options.map(option => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setFrameLoaded(false);
                setActiveProviderId(option.id);
              }}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                active?.id === option.id
                  ? "border-white/40 bg-white text-black"
                  : "border-white/12 bg-white/[0.04] text-white/75 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              <span className="block font-semibold">{option.label}</span>
              <span
                className={`block text-[10px] ${
                  active?.id === option.id ? "text-black/55" : "text-white/40"
                }`}
              >
                {option.quality}
              </span>
            </button>
          ))}
        </div>

        {isTv ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() =>
                episode > 1
                  ? changeEpisode(season, episode - 1)
                  : changeEpisode(season - 1, meta.episodesPerSeason)
              }
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-sm text-white/80 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm text-white/60">
              Season {season} · Episode {episode}
            </span>
            <button
              type="button"
              disabled={!canNext}
              onClick={() =>
                episode < meta.episodesPerSeason
                  ? changeEpisode(season, episode + 1)
                  : changeEpisode(season + 1, 1)
              }
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-sm text-white/80 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">
            Watch on other sites
          </p>
          <div className="mt-3">
            <ExternalWatchLinks title={meta.title} />
          </div>
        </div>
      </div>
    </main>
  );
}
