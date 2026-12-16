import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import handler from "./enrich";

const KEY = "test-tmdb-key";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function call(query = ""): Promise<Response> {
  return handler(new Request(`https://example.com/api/enrich?${query}`));
}

const DETAIL = {
  id: 550,
  title: "Fight Club",
  overview: "An insomniac office worker and a devil-may-care soap maker form an underground fight club.",
  release_date: "1999-10-15",
  poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  backdrop_path: "/rr7E0NoGKxvbkb89eR1GwfoYjpA.jpg",
  vote_average: 8.4,
  runtime: 139,
  production_countries: [{ name: "United States of America" }],
  spoken_languages: [{ english_name: "English", name: "English" }],
  external_ids: { imdb_id: "tt0137523" },
  credits: {
    cast: [{ name: "Edward Norton" }, { name: "Brad Pitt" }],
    crew: [
      { job: "Director", name: "David Fincher" },
      { job: "Producer", name: "Art Linson" },
    ],
  },
  videos: {
    results: [
      {
        key: "official",
        site: "YouTube",
        type: "Trailer",
        official: true,
        iso_639_1: "en",
      },
    ],
  },
  recommendations: {
    results: [
      {
        id: 77,
        title: "Memento",
        release_date: "2000-09-05",
        poster_path: "/memento.jpg",
        backdrop_path: "/memento-bg.jpg",
        vote_average: 8.2,
      },
    ],
  },
};

beforeEach(() => {
  vi.stubEnv("TMDB_API_KEY", KEY);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("api/enrich", () => {
  it("returns the enrichment record for a numeric id in one detail call", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL) => jsonResponse(DETAIL));
    vi.stubGlobal("fetch", fetchMock);

    const response = await call("id=550&type=movie");
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      enrichment: {
        director: string;
        backdrop_url: string;
        runtime: number;
        cast: string[];
        imdb_id: string;
        trailer: { key: string };
        similar: { tmdb_id: string }[];
      };
    };
    expect(payload.enrichment.director).toBe("David Fincher");
    expect(payload.enrichment.backdrop_url).toContain("image.tmdb.org");
    expect(payload.enrichment.runtime).toBe(139);
    expect(payload.enrichment.cast).toContain("Edward Norton");
    expect(payload.enrichment.imdb_id).toBe("tt0137523");
    expect(payload.enrichment.trailer.key).toBe("official");
    expect(payload.enrichment.similar[0]?.tmdb_id).toBe("77");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const detailUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(detailUrl).toContain("/movie/550");
    expect(detailUrl).toContain("append_to_response");
  });

  it("searches by title and year when no id is supplied", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/search/movie")) {
        return jsonResponse({
          results: [
            { id: 550, title: "Fight Club", release_date: "1999-10-15" },
          ],
        });
      }
      return jsonResponse(DETAIL);
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await call("title=Fight Club&year=1999&type=movie");
    const payload = (await response.json()) as { enrichment: { tmdb_id: string } };
    expect(payload.enrichment.tmdb_id).toBe("550");

    const searchUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(searchUrl).toContain("/search/movie");
    expect(searchUrl).toContain("query=Fight+Club");
    expect(searchUrl).toContain("year=1999");
  });

  it("asks the TV endpoints and takes a series episode runtime", async () => {
    const tvDetail = {
      ...DETAIL,
      name: "Severance",
      title: undefined,
      runtime: undefined,
      first_air_date: "2022-02-18",
      release_date: undefined,
      episode_run_time: [50],
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/search/tv")) {
        return jsonResponse({
          results: [{ id: 95396, name: "Severance", first_air_date: "2022-02-18" }],
        });
      }
      return jsonResponse(tvDetail);
    });
    vi.stubGlobal("fetch", fetchMock);

    await call("title=Severance&year=2022&type=tv");

    const searchUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(searchUrl).toContain("/search/tv");
    expect(searchUrl).toContain("first_air_date_year=2022");
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("/tv/95396");
  });

  it("returns enrichment: null when the search finds nothing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ results: [] }))
    );

    const payload = (await (await call("title=Not Real")).json()) as {
      enrichment: unknown;
    };
    expect(payload.enrichment).toBeNull();
  });

  it("returns enrichment: null instead of failing when TMDB errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({}, 500))
    );

    const payload = (await (await call("id=550")).json()) as {
      enrichment: unknown;
    };
    expect(payload.enrichment).toBeNull();
  });

  it("answers the CORS preflight without touching TMDB", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handler(
      new Request("https://example.com/api/enrich", { method: "OPTIONS" })
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports unavailable rather than guessing when the key is absent", async () => {
    vi.stubEnv("TMDB_API_KEY", "");

    const response = await call("id=550");

    expect(response.status).toBe(503);
  });
});
