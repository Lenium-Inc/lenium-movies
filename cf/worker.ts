/**
 * The Cloudflare Worker entry point.
 *
 * One Worker replaces the Vercel split: the built SPA from `dist/public` is
 * served through the ASSETS binding, and every `/api/*` route that used to be a
 * file under `api/` is dispatched here.
 *
 * Route precedence mirrors Vercel's file-based routing: the specific handlers
 * win over the account catch-all. `/api/v1/playback/*`, `/api/catalog/*`,
 * `/api/movies/*` and the rest of the catalogue live on the external MovieBox
 * API and never reach this Worker.
 */

import accountHandler from "../api/[...path]";
import androidVersionHandler from "../api/android-version";
import trailerHandler from "../api/trailer";
import enrichHandler from "../api/enrich";
import streamProxyHandler from "../api/proxy/stream";
import downloadProxyHandler from "../api/proxy/download";
import { runNodeHandler } from "./adapter";
import { handleImage } from "./image";

/**
 * Minimal shapes for the Worker globals, declared locally so the Worker can be
 * type-checked without pulling `@cloudflare/workers-types` into the app's
 * TypeScript project.
 */
interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: Fetcher;
  DATABASE_URL?: string;
  TMDB_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

/**
 * Routes the SPA owns even though they have no prerendered HTML.
 *
 * These are private or interactive views: a player, account screens, saved
 * lists, shared lists and the admin roster. They must keep resolving to the
 * app, but they must not be indexed -- the Worker adds `noindex` to the shell
 * it returns instead of letting Cloudflare's SPA fallback serve the homepage's
 * indexable head for every one of them.
 */
const SPA_ROUTES = [
  /^\/watch\//,
  /^\/login$/,
  /^\/signup$/,
  /^\/profile(?:\/|$)/,
  /^\/profiles(?:\/|$)/,
  /^\/my-list$/,
  /^\/admin(?:\/|$)/,
  /^\/share(?:\/|$)/,
  /^\/list\/share(?:\/|$)/,
  /^\/404$/,
];

const isSpaRoute = (pathname: string): boolean =>
  SPA_ROUTES.some(pattern => pattern.test(pathname));

const withNoIndex = (response: Response): Response => {
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, hostname, protocol } = url;

    /*
     * One canonical host and one scheme. `www` and plain HTTP both served the
     * same page with a self-canonical URL, which splits signals across four
     * variants of every route. Preview hosts (`*.workers.dev`, localhost) are
     * left alone so a deploy preview keeps working.
     */
    if (hostname === "www.streamvy.me" || hostname === "streamvy.me") {
      const canonicalHost = "streamvy.me";
      if (hostname !== canonicalHost || protocol !== "https:") {
        return Response.redirect(
          `https://${canonicalHost}${pathname}${url.search}`,
          301
        );
      }
    }

    try {
      if (pathname === "/api/image") return await handleImage(request);
      if (pathname === "/api/trailer") return await trailerHandler(request);
      if (pathname === "/api/enrich") return await enrichHandler(request);
      if (pathname === "/api/android-version") {
        return await androidVersionHandler(request);
      }
      if (pathname === "/api/proxy/stream")
        return await streamProxyHandler(request);
      if (pathname === "/api/proxy/download") {
        return await downloadProxyHandler(request);
      }
      if (pathname === "/api" || pathname.startsWith("/api/")) {
        return await runNodeHandler(request, accountHandler);
      }
    } catch (error) {
      console.error("[worker]", pathname, error);
      return new Response(
        JSON.stringify({ error: "The service could not fulfil this request." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }
      );
    }

    if (isSpaRoute(pathname)) {
      const shell = await env.ASSETS.fetch(
        new Request(new URL("/index.html", url).toString(), request)
      );
      return withNoIndex(shell);
    }

    /*
     * A filtered view (`/?q=…`, `/?genre=…`, `?section=…`) is the same page as
     * the unfiltered one and must not compete with it in the index. The static
     * copy still renders, but the response asks crawlers to drop the variant.
     */
    const filtered =
      url.searchParams.has("q") ||
      url.searchParams.has("search") ||
      url.searchParams.has("section") ||
      url.searchParams.has("genre") ||
      url.searchParams.has("sort") ||
      url.searchParams.has("page") ||
      url.searchParams.has("type") ||
      url.searchParams.has("season") ||
      url.searchParams.has("episode");

    const asset = await env.ASSETS.fetch(request);
    return filtered && asset.status === 200 ? withNoIndex(asset) : asset;
  },
};
