/**
 * The Cloudflare Worker serving only the Account API routes.
 *
 * This Worker replaced the previous combined Worker that served both the
 * SPA (via `ASSETS` binding) and the API routes. The new architecture
 * splits: frontend on Cloudflare Pages, backend on this API Worker.
 *
 * Route precedence mirrors the previous file-based routing: specific handlers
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

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  DATABASE_URL?: string;
  TMDB_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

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
      console.error("[api-worker]", pathname, error);
      return new Response(
        JSON.stringify({ error: "The service could not fulfil this request." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }
      );
    }

    // API Worker only serves JSON; no SPA routing or asset serving.
    return new Response(
      JSON.stringify({ error: "Not found" }),
      {
        status: 404,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  },
};