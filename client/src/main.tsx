import { createRoot } from "react-dom/client";
import App from "./App";
import { applyTheme } from "./services/settings";
import { initNative } from "./lib/native";
import { AuthProvider } from "./context/AuthContext";
import { LocalSessionProvider } from "./context/LocalSessionContext";
import { ActiveProfileProvider } from "./context/ActiveProfileContext";
import { AppSettingsProvider } from "./contexts/AppSettingsContext";
import "./index.css";

applyTheme();
void initNative();

/*
 * No tRPC provider and no react-query cache.
 *
 * The template shipped a full tRPC client pointed at `/api/trpc` with a
 * `manus-cookie` session reader, wrapping the whole app. Nothing in the product
 * used it -- every request goes through the typed services in `services/*`
 * against the Flask backend -- so it was a provider that could only fail: the
 * `/api` proxy goes to the Flask server, which serves no `/api/trpc` route, so
 * every call through it 404'd. It is removed rather than left as a dependency
 * the product does not have.
 */
const rootElement = document.getElementById("root")!;

/*
 * Prerendered routes ship a plain-HTML copy of the page inside `#root` so a
 * crawler that does not execute JavaScript still sees a heading and links.
 * React replaces the container's children on mount, but clearing first makes
 * that explicit and avoids the static copy flashing beside the app during the
 * first render.
 */
rootElement.replaceChildren();

createRoot(rootElement).render(
  <LocalSessionProvider>
    <AuthProvider>
      <ActiveProfileProvider>
        {/* Language and auto-select preferences. Outside the router because
            they describe the viewer, not a route, and the player reads them
            on whichever page it is mounted. */}
        <AppSettingsProvider>
          <App />
        </AppSettingsProvider>
      </ActiveProfileProvider>
    </AuthProvider>
  </LocalSessionProvider>
);