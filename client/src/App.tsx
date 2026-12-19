import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./context/AuthContext";
import { useIdleLogout } from "./hooks/useIdleLogout";
import { RouteSeo } from "./components/layout/RouteSeo";
import { AppUpdatePrompt } from "./components/layout/AppUpdatePrompt";
import "./design/design.css";

// Route-level code splitting. Home and NotFound stay eager: they are the
// landing and catch-all, the two chunks every session touches. Everything
// else — especially Watch, which drags the player, hls.js and dash.js —
// loads only when its path is actually visited.
const Profile = lazy(() => import("./design/pages/Profile"));
const WatchPage = lazy(() => import("./pages/WatchRoute"));
const TitlePage = lazy(() => import("./design/pages/Title"));
const ShareInvite = lazy(() => import("./pages/ShareInvite"));
const SharedList = lazy(() => import("./pages/SharedList"));
const ProfilesPage = lazy(() => import("./pages/ProfilesPage"));
const SignIn = lazy(() => import("./design/pages/SignIn"));
const SignUp = lazy(() => import("./design/pages/SignUp"));
const Legal = lazy(() => import("./design/pages/Legal"));
const Dmca = lazy(() => import("./design/pages/Dmca"));
const Downloads = lazy(() => import("./design/pages/Downloads"));

const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const Vyteenda = lazy(() => import("./design/pages/Vyteenda"));
const About = lazy(() => import("./design/pages/About"));

// Relaunch design (client/src/design). Each screen mirrors a handoff frame.
const Landing = lazy(() => import("./design/pages/Landing"));
const DesignHome = lazy(() => import("./design/pages/Home"));
const Explore = lazy(() => import("./design/pages/Explore"));
const Trending = lazy(() => import("./design/pages/Trending"));
const Shows = lazy(() => import("./design/pages/Shows"));
const Genres = lazy(() => import("./design/pages/Genres"));
const GenreDetail = lazy(() => import("./design/pages/GenreDetail"));
const Collections = lazy(() => import("./design/pages/Collections"));
const CollectionDetail = lazy(() => import("./design/pages/CollectionDetail"));
const DesignMyList = lazy(() => import("./design/pages/MyList"));
const Search = lazy(() => import("./design/pages/Search"));

function RouteFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-white" />
    </div>
  );
}

/**
 * Ends an idle session and returns the viewer to the gate.
 *
 * Mounted inside the router so the redirect is a client navigation rather than a
 * reload, and driven by the same `logout` the profile menu uses so the server
 * token is revoked too. `useIdleLogout` itself bails when "keep me signed in" is
 * set or a video is playing.
 */
function SessionGuard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  useIdleLogout({
    enabled: Boolean(user),
    onIdle: () => {
      void logout().finally(() => {
        toast.message("Signed out after 10 minutes of inactivity");
        navigate("/login");
      });
    },
  });

  return null;
}

function RootPage() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <Landing />;
  return user ? <DesignHome /> : <Landing />;
}

function Router() {
  return (
    <>
      {/*
        Inside the router, above the Switch, so it sees the location before any
        page renders. Mounted in the one place every route goes through: a
        per-page call site would have made "did this page remember to set its own
        title" an open question, and the answer would have been visible only in
        a search result.
      */}
      <RouteSeo />
      <SessionGuard />
      <Suspense fallback={<RouteFallback />}>
        <Switch>
          <Route path="/" component={RootPage} />
          <Route path="/movies" component={Explore} />
          <Route path="/tv" component={Shows} />
          <Route path="/trending" component={Trending} />
          <Route path="/genres" component={Genres} />
          <Route path="/genres/:genre" component={GenreDetail} />
          <Route path="/collections" component={Collections} />
          <Route path="/collections/:slug" component={CollectionDetail} />
          <Route path="/about" component={About} />
          {/* `/hero` served a scratch design page with fifteen hardcoded fake
            titles, invented genre taxonomies and a raw `alert()` as its details
            view, on a public route with no auth guard. Removed rather than
            hidden: it looked like the real product and was not. */}
          <Route path="/profiles" component={ProfilesPage} />
          <Route path="/login" component={SignIn} />
          <Route path="/signup" component={SignUp} />
          <Route path="/profile" component={Profile} />
          <Route path="/list" component={DesignMyList} />
          <Route path="/my-list" component={DesignMyList} />
          <Route path="/explore" component={Explore} />
          <Route path="/shows" component={Shows} />
          <Route path="/search" component={Search} />
          <Route path="/vyteenda" component={Vyteenda} />
          <Route path="/downloads" component={Downloads} />
          {/* Canonical invite link shape, plus the `/list/share/...` prefix that
            links minted outside this app (and older share messages) use. Both
            resolve to the same public page, which reads the token itself. */}
          <Route path="/list/share/:token" component={ShareInvite} />
          <Route path="/list/share/shared/:ownerId" component={SharedList} />
          <Route path="/share/shared/:ownerId" component={SharedList} />
          <Route path="/share/:token" component={ShareInvite} />
          <Route path="/watch/:id" component={WatchPage} />
          <Route path="/title/:id" component={TitlePage} />
          <Route path="/show/:id" component={TitlePage} />
          {/*
            The account roster. Publicly routed, because the page itself is the
            gate: it renders a signed-out or not-allowed state rather than
            redirecting, so the reason is visible instead of the operator being
            bounced to a login page with no explanation. `/api/admin/users` makes
            its own server-side decision regardless of what this route allows.
          */}
          <Route path="/admin/users" component={AdminUsers} />
          <Route path="/terms" component={Legal} />
          <Route path="/privacy" component={Legal} />
          <Route path="/dmca" component={Dmca} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <Toaster />
        {/*
          `sv-shell` is the page's lighting, not decoration: it owns the base
          colour and a pair of violet/cyan auroras behind everything, pinned to
          the viewport so the glow stays put while the shelves scroll over it.
          Applied once here rather than per page, so no route can end up on a
          flat black background.
        */}
        <div className="sv-shell min-h-screen">
          <Router />
          <AppUpdatePrompt />
        </div>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
