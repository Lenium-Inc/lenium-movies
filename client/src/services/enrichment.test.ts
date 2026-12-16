import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const PROXY_ORIGIN = "https://media.test/api";

async function loadModule() {
  vi.resetModules();
  return import("./enrichment");
}

function mockFetch(handler: (url: string) => unknown) {
  const spy = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const body = handler(url);
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      text: async () => JSON.stringify(body),
      json: async () => body,
    };
  });
  vi.stubGlobal("fetch", spy);
  return spy;
}

describe("lookupEnrichmentApi", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_STREAMVY_PROXY_BASE_URL", PROXY_ORIGIN);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("requests /api/enrich by title with a media type", async () => {
    const { lookupEnrichmentApi } = await loadModule();
    const spy = mockFetch(() => ({ enrichment: null }));

    await lookupEnrichmentApi("Fight Club", {
      year: 1999,
      mediaType: "movie",
    });

    const url = String(spy.mock.calls[0]?.[0]);
    expect(url).toContain(`${PROXY_ORIGIN}/enrich`);
    expect(url).toContain("title=Fight+Club");
    expect(url).toContain("year=1999");
    expect(url).toContain("type=movie");
  });

  it("requests by TMDB id when one is supplied", async () => {
    const { lookupEnrichmentApi } = await loadModule();
    const spy = mockFetch(() => ({ enrichment: null }));

    await lookupEnrichmentApi("", { tmdbId: 550, mediaType: "movie" });

    const url = String(spy.mock.calls[0]?.[0]);
    expect(url).toContain(`${PROXY_ORIGIN}/enrich`);
    expect(url).toContain("id=550");
    expect(url).not.toContain("title=");
  });

  it("returns the enrichment record on success", async () => {
    const { lookupEnrichmentApi } = await loadModule();
    const record = {
      tmdb_id: "550",
      title: "Fight Club",
      year: 1999,
      media_type: "movie",
      backdrop_url: "https://image.tmdb.org/t/p/original/b.jpg",
      overview: "A man starts a fight club.",
      director: "David Fincher",
      cast: ["Edward Norton"],
      runtime: 139,
      vote_average: 8.4,
      similar: [],
    };
    mockFetch(() => ({ enrichment: record }));

    const result = await lookupEnrichmentApi("Fight Club", {
      year: 1999,
      mediaType: "movie",
    });

    expect(result?.director).toBe("David Fincher");
    expect(result?.backdrop_url).toContain("image.tmdb.org");
  });

  it("returns null when the title is blank and no id is present", async () => {
    const { lookupEnrichmentApi } = await loadModule();
    const result = await lookupEnrichmentApi("", {});
    expect(result).toBeNull();
  });

  it("returns null when the server answers an error", async () => {
    const { lookupEnrichmentApi } = await loadModule();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 503,
        headers: new Headers(),
        text: async () => "{}",
        json: async () => ({}),
      }))
    );

    const result = await lookupEnrichmentApi("Fight Club", { mediaType: "movie" });
    expect(result).toBeNull();
  });
});
