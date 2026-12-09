import { isSpaRoute } from "../cf/spaRoutes";

export interface ASSETS {
  fetch(request: Request): Promise<Response>;
}

export default {
  async fetch(
    request: Request,
    env: { ASSETS: ASSETS },
    _ctx: any,
    next: () => Promise<Response>
  ): Promise<Response> {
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

    // API routes are handled by the separate API Worker; on the custom domain
    // the Workers route `streamvy.me/api/*` takes precedence. On preview domains
    // pass through to the next handler (will 404 if no API is configured).
    if (pathname.startsWith("/api/")) {
      return next();
    }

    /*
     * SPA routes: private or interactive views that must resolve to the app but
     * must not be indexed by crawlers. These keep resolving to the app shell
     * with X-Robots-Tag: noindex, nofollow.
     */
    if (isSpaRoute(pathname)) {
      const shell = await env.ASSETS.fetch(
        new Request(new URL("/index.html", url).toString(), request)
      );
      const headers = new Headers(shell.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(shell.body, {
        status: shell.status,
        statusText: shell.statusText,
        headers,
      });
    }

    /*
     * A filtered view (`/?q=…`, `/?genre=…`, `?section=…`, etc.) is the same
     * page as the unfiltered one and must not compete with it in the index. The
     * static copy still renders, but the response asks crawlers to drop the variant.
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
    if (filtered && asset.status === 200) {
      const headers = new Headers(asset.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(asset.body, {
        status: asset.status,
        statusText: asset.statusText,
        headers,
      });
    }

    return asset;
  },
}