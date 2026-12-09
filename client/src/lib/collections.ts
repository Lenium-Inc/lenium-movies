/**
 * Curated discovery collections and the genre URL vocabulary.
 *
 * A collection is deliberately a small, hand-written set of filters rather than
 * a second catalogue. It exists so a visitor (and a crawler) has a stable,
 * human-readable page between the homepage and an individual film, without
 * inventing records the catalogue does not have. The build only emits a
 * collection page when at least a handful of catalogue entries match it.
 */

export type CollectionMediaType = "movie" | "tv" | "all";

export interface Collection {
  /** URL segment under `/collections/`. */
  slug: string;
  title: string;
  /** One or two sentences a search result can quote. */
  description: string;
  /** The genre label the catalogue filter understands. */
  genre: string;
  mediaType: CollectionMediaType;
  /** Display order on `/collections`; lower comes first. */
  order: number;
}

export const COLLECTIONS: readonly Collection[] = [
  {
    slug: "classic-horror",
    title: "Classic Horror",
    description:
      "Landmark horror films and the older chillers that shaped the genre, gathered in one place.",
    genre: "Horror",
    mediaType: "movie",
    order: 10,
  },
  {
    slug: "science-fiction",
    title: "Science Fiction",
    description:
      "Future worlds, space travel and speculative stories, from studio landmarks to quieter oddities.",
    genre: "Sci-fi",
    mediaType: "movie",
    order: 20,
  },
  {
    slug: "crime-and-mystery",
    title: "Crime & Mystery",
    description:
      "Detectives, heists, noir shadows and unsolved cases for viewers who like a puzzle with their popcorn.",
    genre: "Crime",
    mediaType: "movie",
    order: 30,
  },
  {
    slug: "westerns",
    title: "Westerns",
    description:
      "Frontier stories, lawmen, outlaws and the wide-open landscapes that defined a whole American genre.",
    genre: "Western",
    mediaType: "movie",
    order: 40,
  },
  {
    slug: "animation",
    title: "Animation",
    description:
      "Hand-drawn worlds, stop motion and animated features that reward a rewatch at any age.",
    genre: "Animation",
    mediaType: "movie",
    order: 50,
  },
];

export function normalizeGenre(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The URL segment for a genre label: `Sci-fi` becomes `sci-fi`. */
export function genreSlug(genre: string): string {
  return normalizeGenre(genre);
}

/** Resolve a genre URL segment back to the label the catalogue filters on. */
export function genreLabelFromSlug(
  slug: string,
  options: readonly string[]
): string | null {
  const normalized = normalizeGenre(slug);
  return (
    options.find(option => normalizeGenre(option) === normalized) ?? null
  );
}

export function collectionPath(slug: string): string {
  return `/collections/${slug}`;
}

export function genrePath(genre: string): string {
  return `/genres/${genreSlug(genre)}`;
}

export function collectionBySlug(slug: string): Collection | undefined {
  const normalized = normalizeGenre(slug);
  return COLLECTIONS.find(item => item.slug === normalized);
}
