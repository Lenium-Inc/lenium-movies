import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation, useParams } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./context/AuthContext";
import { useIdleLogout } from "./hooks/useIdleLogout";
import Home from "./pages/Home";
import { genreFilterOptions } from "./hooks/useCatalog";
import { collectionBySlug, genreLabelFromSlug } from "./lib/collections";
import { RouteSeo } from "./components/layout/RouteSeo";
import { AppUpdatePrompt } from "./components/layout/AppUpdatePrompt";

// Route-level code splitting. Home and NotFound stay eager: they are the
// landing and catch-all, the two chunks every session touches. Everything
// else — especially Watch, which drags the player, hls.js and dash.js —
// loads only when its path is actually visited.
const Profile = lazy(() => import("./pages/Profile"));
const WatchPage = lazy(() => import("./pages/WatchGate"));
const TitlePage = lazy(() => import("./pages/Title"));
const MyList = lazy(() => import("./pages/MyList"));
const ShareInvite = lazy(() => import("./pages/ShareInvite"));
const SharedList = lazy(() => import("./pages/SharedList"));
const ProfilesPage = lazy(() => import("./pages/ProfilesPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const Terms = lazy(() => import("./pages/Terms"));
const Dmca = lazy(() => import("./pages/Dmca"));
const Privacy = lazy(() => import("./pages/Privacy"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const Vyteenda = lazy(() => import("./pages/Vyteenda"));
const About = lazy(() => import("./pages/About"));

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

function HomePage() {
  return <Home />;
}

function MoviesPage() {
  return (
    <Home
      initialView="movies"
      pageHeading={{
        eyebrow: "Browse the catalogue",
        title: "Movies",
        description:
          "Every film in the catalogue, filterable by genre, year and rating. Open any title for its cast, synopsis and where-to-watch links.",
      }}
    />
  );
}

function TvPage() {
  return (
    <Home
      initialView="tv"
      pageHeading={{
        eyebrow: "Browse the catalogue",
        title: "TV shows",
        description:
          "Series in the catalogue, with season and episode details. Open a show to see its synopsis, cast and where-to-watch links.",
      }}
    />
  );
}

function TrendingPage() {
  return (
    <Home
      initialView="trending"
      pageHeading={{
        eyebrow: "What people are opening",
        title: "Trending",
        description:
          "The titles drawing the most attention in the catalogue right now, refreshed as viewing activity changes.",
      }}
    />
  );
}

function GenresPage() {
  return <Home initialView="genres" />;
}

function CollectionsPage() {
  return <Home initialView="collections" />;
}

function GenrePage() {
  const params = useParams<{ genre?: string }>();
  const label = genreLabelFromSlug(params?.genre ?? "", genreFilterOptions);
  if (!label || label === "All") return <NotFound />;
  return (
    <Home
      initialView="movies"
      initialGenre={label}
      pageHeading={{
        eyebrow: "Genre",
        title: `${label} movies`,
        description: `Films in the ${label.toLowerCase()} genre, with cast, synopsis and where-to-watch links for each title.`,
      }}
    />
  );
}

function CollectionPage() {
  const params = useParams<{ slug?: string }>();
  const collection = collectionBySlug(params?.slug ?? "");
  if (!collection) return <NotFound />;
  return (
    <Home
      initialView="movies"
      initialGenre={collection.genre}
      pageHeading={{
        eyebrow: "Collection",
        title: collection.title,
        description: collection.description,
      }}
    />
  );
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
          <Route path="/" component={HomePage} />
          <Route path="/movies" component={MoviesPage} />
          <Route path="/tv" component={TvPage} />
          <Route path="/trending" component={TrendingPage} />
          <Route path="/genres" component={GenresPage} />
          <Route path="/genres/:genre" component={GenrePage} />
          <Route path="/collections" component={CollectionsPage} />
          <Route path="/collections/:slug" component={CollectionPage} />
          <Route path="/about" component={About} />
          {/* `/hero` served a scratch design page with fifteen hardcoded fake
            titles, invented genre taxonomies and a raw `alert()` as its details
            view, on a public route with no auth guard. Removed rather than
            hidden: it looked like the real product and was not. */}
          <Route path="/profiles" component={ProfilesPage} />
          <Route path="/login" component={() => <AuthPage mode="login" />} />
          <Route path="/signup" component={() => <AuthPage mode="signup" />} />
          <Route path="/profile" component={Profile} />
          <Route path="/my-list" component={MyList} />
          <Route path="/vyteenda" component={Vyteenda} />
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
          <Route path="/terms" component={Terms} />
          <Route path="/privacy" component={Privacy} />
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
