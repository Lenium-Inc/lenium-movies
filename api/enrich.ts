/**
 * TMDB enrichment for the title page.
 *
 * The catalogue (`/detail`) answers no backdrop, director, cast, runtime or
 * score, and carries neither a TMDB id nor a synopsis beyond `/home`. This route
 * resolves a `title`/`year` (or a numeric `id`) to a TMDB record and returns the
 * fields the title page needs -- backdrop, overview, director, cast, runtime,
 * score, country, language, imdb id, a ranked trailer and TMDB `similar` seeds
 * -- from a single combined detail call. The API key stays server-side and the
 * answer is cached at the edge, so the client makes one small same-origin
 * request per title and repeats hit the cache.
 *
 * The response shape is the `EnrichmentRecord` the client's
 * `lookupEnrichmentApi` consumes, wrapped as `{ enrichment }`. A missing key is a
 * 503; every other failure (TMDB slow, rate-limited, title not found) is
 * `{ enrichment: null }`, which the caller falls back from to the static
 * snapshot and then MovieBox's own cover.
 */

export const config = { runtime: "edge" };

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept",
};

type TmdbVideo = {
  key?: string;
  site?: string;
  type?: string;
  official?: boolean;
  iso_639_1?: string;
};

type TmdbSearchResult = {
  id?: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
};

type TmdbCredit = {
  name?: string;
  job?: string;
};

type TmdbSimilarItem = {
  id?: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
};

type TmdbDetail = {
  title?: string;
  name?: string;
  overview?: string | null;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  runtime?: number | null;
  episode_run_time?: number[];
  production_countries?: { name?: string }[];
  spoken_languages?: { english_name?: string; name?: string }[];
  external_ids?: { imdb_id?: string | null };
  credits?: { cast?: TmdbCredit[]; crew?: TmdbCredit[] };
  videos?: { results?: TmdbVideo[] };
  recommendations?: { results?: TmdbSimilarItem[] };
};

type SimilarSeed = {
  tmdb_id: string;
  title: string;
  year: number | null;
  media_type: "movie" | "tv";
  poster_url: string | null;
  backdrop_url: string | null;
  vote_average: number | null;
};

type Enrichment = {
  tmdb_id: string;
  title: string;
  year: number | null;
  media_type: "movie" | "tv";
  poster_url: string | null;
  backdrop_url: string | null;
  overview: string | null;
  vote_average: number | null;
  runtime: number | null;
  director: string | null;
  cast: string[];
  country: string | null;
  language: string | null;
  imdb_id: string | null;
  trailer: { site: string; key: string; type: string } | null;
  native_trailer: null;
  similar: SimilarSeed[];
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS,
      "Content-Type": "application/json",
      "Cache-Control":
        status === 200
          ? "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800"
          : "no-store",
    },
  });
}

function norm(value: string | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function yearOf(result: TmdbSearchResult): string {
  return (result.release_date || result.first_air_date || "").slice(0, 4);
}

function yearNumber(date: string | undefined): number | null {
  const year = (date ?? "").slice(0, 4);
  return /^\d{4}$/.test(year) ? Number(year) : null;
}

function imageUrl(
  path: string | null | undefined,
  size: "w500" | "w1280"
): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

/**
 * Best available trailer, not merely the first video -- the same ranking the
 * `/api/trailer` route uses, so the two endpoints never disagree on which video
 * a title "has".
 */
function pickTrailer(videos: TmdbVideo[]): TmdbVideo | null {
  const playable = videos.filter(
    video =>
      video.site === "YouTube" &&
      typeof video.key === "string" &&
      (video.type === "Trailer" || video.type === "Teaser")
  );
  const rank = (video: TmdbVideo, index: number) => {
    let score = 0;
    if (video.type === "Trailer") score -= 4;
    if (video.official) score -= 2;
    if (video.iso_639_1 === "en") score -= 1;
    return score + index / 100;
  };
  return (
    playable
      .map((video, index) => ({ video, index }))
      .sort((a, b) => rank(a.video, a.index) - rank(b.video, b.index))[0]
      ?.video ?? null
  );
}

async function searchId(
  title: string,
  year: string,
  type: "movie" | "tv",
  key: string
): Promise<string | null> {
  const query = new URLSearchParams({
    api_key: key,
    query: title,
    language: "en-US",
  });
  if (year) {
    query.set(type === "tv" ? "first_air_date_year" : "year", year);
  }
  const response = await fetch(
    `${TMDB_BASE}/search/${type}?${query.toString()}`,
    { signal: AbortSignal.timeout(8_000) }
  );
  if (!response.ok) return null;
  const payload = (await response.json()) as { results?: TmdbSearchResult[] };
  const results = (payload.results ?? []).filter(
    result => typeof result.id === "number"
  );
  const wanted = norm(title);
  const exact = results.find(
    result =>
      norm(result.title ?? result.name) === wanted &&
      (!year || yearOf(result) === year)
  );
  const sameName = results.find(
    result => norm(result.title ?? result.name) === wanted
  );
  const chosen = exact ?? sameName ?? results[0];
  return chosen?.id ? String(chosen.id) : null;
}

async function fetchDetail(
  id: string,
  type: "movie" | "tv",
  key: string
): Promise<TmdbDetail | null> {
  const query = new URLSearchParams({
    api_key: key,
    language: "en-US",
    append_to_response: "external_ids,credits,videos,recommendations",
  });
  const response = await fetch(
    `${TMDB_BASE}/${type}/${id}?${query.toString()}`,
    { signal: AbortSignal.timeout(8_000) }
  );
  if (!response.ok) return null;
  return (await response.json()) as TmdbDetail;
}

function mapEnrichment(
  detail: TmdbDetail,
  type: "movie" | "tv",
  id: string
): Enrichment {
  const credits = detail.credits ?? {};
  const director =
    credits.crew?.find(person => person.job === "Director")?.name ?? null;
  const cast = (credits.cast ?? [])
    .map(person => person.name)
    .filter((name): name is string => typeof name === "string" && name.length > 0)
    .slice(0, 10);
  const country =
    (detail.production_countries ?? [])
      .map(entry => entry.name)
      .filter((name): name is string => typeof name === "string" && name.length > 0)
      .join(", ") || null;
  const language =
    (detail.spoken_languages ?? [])
      .map(entry => entry.english_name || entry.name)
      .filter((name): name is string => typeof name === "string" && name.length > 0)
      .join(", ") || null;
  const runtime =
    type === "movie"
      ? detail.runtime ?? null
      : detail.episode_run_time?.[0] ?? null;
  const trailer = pickTrailer(detail.videos?.results ?? []);
  const similar = (detail.recommendations?.results ?? [])
    .filter(item => typeof item.id === "number" && (item.title || item.name))
    .slice(0, 12)
    .map(item => ({
      tmdb_id: String(item.id),
      title: item.title || item.name || "",
      year: yearNumber(item.release_date || item.first_air_date),
      media_type: type,
      poster_url: imageUrl(item.poster_path, "w500"),
      backdrop_url: imageUrl(item.backdrop_path, "w1280"),
      vote_average: item.vote_average ?? null,
    }));

  return {
    tmdb_id: id,
    title: detail.title || detail.name || "",
    year: yearNumber(detail.release_date || detail.first_air_date),
    media_type: type,
    poster_url: imageUrl(detail.poster_path, "w500"),
    backdrop_url: imageUrl(detail.backdrop_path, "w1280"),
    overview: detail.overview || null,
    vote_average: detail.vote_average ?? null,
    runtime,
    director,
    cast,
    country,
    language,
    imdb_id: detail.external_ids?.imdb_id ?? null,
    trailer: trailer
      ? {
          site: trailer.site || "YouTube",
          key: trailer.key || "",
          type: trailer.type || "",
        }
      : null,
    native_trailer: null,
    similar,
  };
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }

  const params = new URL(request.url).searchParams;
  const type = params.get("type") === "tv" ? "tv" : "movie";
  const idParam = (params.get("id") ?? "").trim();
  const title = (params.get("title") ?? "").trim();
  const year = (params.get("year") ?? "").trim();

  let id = /^\d+$/.test(idParam) ? idParam : null;
  if (!id && !title) {
    return json({ enrichment: null });
  }

  const key = process.env.TMDB_API_KEY;
  if (!key) {
    return json({ error: "enrichment service unavailable" }, 503);
  }

  try {
    if (!id) {
      id = await searchId(title, year, type, key);
      if (!id) return json({ enrichment: null });
    }

    const detail = await fetchDetail(id, type, key);
    if (!detail) return json({ enrichment: null });

    return json({ enrichment: mapEnrichment(detail, type, id) });
  } catch {
    // TMDB being slow or rate-limited is "no enrichment" for the viewer, not an
    // error the title page should surface.
    return json({ enrichment: null });
  }
}
