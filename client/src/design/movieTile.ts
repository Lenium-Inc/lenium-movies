import type { Movie } from "@/components/movies/types";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import type { MediaTile } from "./ui";

export function tileHref(movie: Movie): string {
  return buildTitlePath(
    movie.providerId || movie.id,
    movie.mediaType,
    movie.resumeSeason || movie.resumeEpisode
      ? { season: movie.resumeSeason, episode: movie.resumeEpisode }
      : undefined,
  );
}

export function tilePlayHref(movie: Movie): string {
  return buildWatchPath(movie.providerId || movie.id, {
    mediaType: movie.mediaType,
    season: movie.resumeSeason,
    episode: movie.resumeEpisode,
  });
}

export function movieTile(movie: Movie, width = 500): MediaTile {
  return {
    key: movie.providerId || movie.id,
    title: movie.title,
    poster: optimizedImage(movie.poster, width),
    href: tileHref(movie),
    progress:
      typeof movie.resume === "number"
        ? Math.round(movie.resume * 100)
        : undefined,
  };
}

export function findMovie(items: Movie[], key: MediaTile["key"]): Movie | undefined {
  return items.find((movie) => String(movie.providerId || movie.id) === String(key));
}
