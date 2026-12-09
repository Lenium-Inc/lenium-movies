/**
 * Put the real legal copy inside the prerendered HTML shell.
 *
 * `vite build` writes `terms.html`, `privacy.html` and `dmca.html` with the
 * correct head but only a placeholder body, because the React pages are
 * client-only. A crawler that does not execute JavaScript therefore sees the
 * title and nothing else. Rendering the same components with
 * `renderToStaticMarkup` after the build closes that gap without adding a second
 * copy of the copy. `main.tsx` clears `#root` before React mounts, so the static
 * markup is replaced, not duplicated.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Terms from "../client/src/pages/Terms";
import Privacy from "../client/src/pages/Privacy";
import Dmca from "../client/src/pages/Dmca";

const pages: Array<{ file: string; element: ReturnType<typeof createElement> }> = [
  { file: "terms.html", element: createElement(Terms) },
  { file: "privacy.html", element: createElement(Privacy) },
  { file: "dmca.html", element: createElement(Dmca) },
];

const outDir = join(process.cwd(), "dist", "public");

for (const page of pages) {
  const path = join(outDir, page.file);
  if (!existsSync(path)) {
    console.warn(`[prerender-legal] ${page.file} not found; skipped.`);
    continue;
  }
  const html = readFileSync(path, "utf8");
  const markup = renderToStaticMarkup(page.element);
  const open = html.indexOf('<div id="root">');
  const bodyEnd = html.indexOf("</body>", open);
  const close = html.lastIndexOf("</div>", bodyEnd);
  if (open < 0 || bodyEnd < 0 || close < open) {
    console.warn(`[prerender-legal] ${page.file}: #root not found; skipped.`);
    continue;
  }
  const next =
    html.slice(0, open) +
    `<div id="root">${markup}</div>` +
    html.slice(close + "</div>".length);
  writeFileSync(path, next);
}
console.log("[prerender-legal] legal pages rendered.");
