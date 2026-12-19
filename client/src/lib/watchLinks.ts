export interface ExternalWatchLink {
  id: "moviebox" | "wootly";
  label: string;
  href: string;
}

export const WOOTLY_URL = "https://wootly.rest/";

/** MovieBox's web catalogue search, verified to answer at this path. */
export function movieBoxSearchUrl(title: string): string {
  return `https://movieboxhd.net/web/searchResult?keyword=${encodeURIComponent(
    title.trim()
  )}`;
}

/** Outbound watch links for a title, for viewers who prefer another site. */
export function externalWatchLinks(title: string): ExternalWatchLink[] {
  const clean = title.trim();
  if (!clean) return [];
  return [
    { id: "moviebox", label: "MovieBox", href: movieBoxSearchUrl(clean) },
    { id: "wootly", label: "Wootly", href: WOOTLY_URL },
  ];
}
