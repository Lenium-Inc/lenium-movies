import {
  STREAM_PROVIDERS,
  buildProviderUrl,
  type StreamProvider,
} from "./streamProviders";

/** Providers that still answer and allow being framed, in fallback order. */
const EMBED_PROVIDER_ORDER = [
  "vidlink",
  "vidsrc-me",
  "2embed",
  "autoembed",
  "vidsrc-cc",
] as const;

export interface EmbedOption {
  id: string;
  label: string;
  quality: string;
  url: string;
}

/**
 * Build the third-party embed URLs for a TMDB title.
 *
 * The web app no longer asks the media API to resolve MovieBox streams: the
 * CDN requires a player Referer and rejects the Worker egress. These embeds
 * load in the viewer's browser instead, keyed strictly by TMDB id so a title
 * can never resolve to something else.
 */
export function embedOptions(
  tmdbId: string | null | undefined,
  mediaType: "movie" | "tv",
  season = 1,
  episode = 1
): EmbedOption[] {
  const id = String(tmdbId ?? "").trim();
  if (!/^\d+$/.test(id)) return [];

  const safeSeason = Math.max(1, Math.floor(season) || 1);
  const safeEpisode = Math.max(1, Math.floor(episode) || 1);
  const options: EmbedOption[] = [];

  for (const providerId of EMBED_PROVIDER_ORDER) {
    const provider: StreamProvider | undefined = STREAM_PROVIDERS.find(
      entry => entry.id === providerId
    );
    if (!provider) continue;
    const url = buildProviderUrl(
      provider,
      id,
      mediaType,
      safeSeason,
      safeEpisode
    );
    if (!url) continue;
    options.push({
      id: provider.id,
      label: provider.name,
      quality: provider.quality,
      url,
    });
  }

  return options;
}
