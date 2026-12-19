import { describe, expect, it } from "vitest";
import { embedOptions } from "./embedPlayback";

describe("embedOptions", () => {
  it("builds movie urls from a TMDB id", () => {
    const options = embedOptions("155", "movie");
    expect(options.map(option => option.id)).toEqual([
      "vidlink",
      "vidsrc-me",
      "2embed",
      "autoembed",
      "vidsrc-cc",
    ]);
    expect(options[0].url).toBe("https://vidlink.pro/movie/155");
    expect(options[1].url).toBe("https://vidsrc.me/embed/movie?tmdb=155");
    expect(options[2].url).toBe("https://www.2embed.cc/embed/155");
    expect(options[3].url).toBe("https://vidsrc.to/embed/movie/155");
    expect(options[4].url).toBe("https://vidsrc.cc/v2/embed/movie/155");
  });

  it("includes the season and episode for TV", () => {
    const options = embedOptions("1396", "tv", 2, 5);
    expect(options[0].url).toBe("https://vidlink.pro/tv/1396/2/5");
    expect(options[1].url).toBe(
      "https://vidsrc.me/embed/tv?tmdb=1396&season=2&episode=5"
    );
    expect(options[2].url).toBe(
      "https://www.2embed.cc/embedtv/1396&s=2&e=5"
    );
    expect(options[3].url).toBe("https://vidsrc.to/embed/tv/1396/2/5");
  });

  it("refuses non-numeric handles", () => {
    expect(embedOptions("avatar-WLDIi21IUBa", "movie")).toEqual([]);
    expect(embedOptions("", "movie")).toEqual([]);
  });
});
