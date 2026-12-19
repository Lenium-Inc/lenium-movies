import { describe, expect, it } from "vitest";
import { externalWatchLinks, movieBoxSearchUrl } from "./watchLinks";

describe("externalWatchLinks", () => {
  it("builds the MovieBox search url with an encoded title", () => {
    expect(movieBoxSearchUrl("The Dark Knight")).toBe(
      "https://movieboxhd.net/web/searchResult?keyword=The%20Dark%20Knight"
    );
  });

  it("returns MovieBox and Wootly links for a title", () => {
    const links = externalWatchLinks("Inception");
    expect(links.map(link => link.id)).toEqual(["moviebox", "wootly"]);
    expect(links[0].href).toContain("keyword=Inception");
    expect(links[1].href).toBe("https://wootly.rest/");
  });

  it("returns nothing for an empty title", () => {
    expect(externalWatchLinks("  ")).toEqual([]);
  });
});
