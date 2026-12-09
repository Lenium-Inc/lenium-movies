/**
 * Shared SPA route definitions used by both the Cloudflare Worker and
 * the Cloudflare Pages middleware.
 *
 * Route precedence mirrors Vercel's file-based routing: specific handlers
 * win over the account catch-all. `/api/v1/playback/*`, `/api/catalog/*`,
 * `/api/movies/*` and the rest of the catalogue live on the external MovieBox
 * API and never reach this Worker / Pages function.
 */

export const SPA_ROUTES = [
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

export const isSpaRoute = (pathname: string): boolean =>
  SPA_ROUTES.some((pattern) => pattern.test(pathname));