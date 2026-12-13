import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  motion,
  useAnimation,
  useMotionValue,
  type PanInfo,
} from "framer-motion";
import { useIsMobile } from "@/hooks/useMobile";
import { useLocalSession } from "@/context/LocalSessionContext";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { CircleBtn, Poster } from "../ui";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath } from "@/lib/watchRoute";
import { toMovie } from "@/lib/media";
import {
  fetchDiscover,
  fetchPopular,
  fetchTrending,
  type CatalogItem,
  type StreamMovie,
} from "@/services/api";
import {
  isSaved,
  pushRemoveToRemote,
  setEntryTag,
  toggleListSave,
} from "@/services/lists";
import {
  decidedKeys,
  lastDecision,
  popDecision,
  recordDecision,
  resetDecisions,
} from "@/services/vyteenda";
import { tapFeedback } from "@/lib/native";
import type { Movie } from "@/components/movies/types";

/** A swipe shorter than this snaps the card back instead of deciding it. */
const SWIPE_THRESHOLD = 110;

const DESKTOP_WIDTHS = [200, 280, 360, 280, 200];
const DESKTOP_OPACITY = [0.25, 0.5, 1, 0.5, 0.25];
const DESKTOP_COLORS = ["#4A1D22", "#1D4A52", "#2B3560", "#4A2B55", "#5A3E1B"];
const MOBILE_WIDTHS = [210, 260, 210];
const MOBILE_OPACITY = [0.45, 1, 0.45];
const MOBILE_COLORS = ["#1D4A52", "#2B3560", "#4A2B55"];

function movieKey(movie: Movie): string {
  return String(movie.providerId || movie.id);
}

function posterOf(movie: Movie, width: number): string {
  return (
    optimizedImage(movie.poster, width) ||
    optimizedImage(movie.backdrop ?? movie.backdrop_url, width)
  );
}

function numericId(movie: Movie): number {
  const parsed = Number(movie.providerId);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : movie.id;
}

/** Merge every catalogue feed into one shuffled, duplicate-free deck. */
function mergeDeck(
  discover: CatalogItem[],
  trending: StreamMovie[],
  popular: StreamMovie[],
  decided: Set<string>
): Movie[] {
  const seen = new Set<string>();
  const deck: Movie[] = [];
  const push = (movie: Movie) => {
    const key = movieKey(movie);
    if (!key || seen.has(key) || decided.has(key)) return;
    if (!movie.title) return;
    if (!movie.poster && !movie.backdrop) return;
    seen.add(key);
    deck.push(movie);
  };

  discover.forEach(item => push(toMovie(item)));
  trending.forEach(item => push(toMovie(item)));
  popular.forEach(item => push(toMovie(item)));

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * The visible window around the current card. Cards already dealt stay in the
 * strip to fill the slots ahead of the deck rather than collapsing the stack.
 */
function buildSlots(
  deck: Movie[],
  index: number,
  count: number
): (Movie | null)[] {
  const radius = Math.floor(count / 2);
  const slots: (Movie | null)[] = [];
  for (let offset = -radius; offset <= radius; offset += 1) {
    slots.push(deck[index + offset] ?? null);
  }

  let ahead = index + radius + 1;
  let behind = index - radius - 1;
  for (let i = 0; i < slots.length; i += 1) {
    if (slots[i]) continue;
    if (ahead < deck.length) {
      slots[i] = deck[ahead];
      ahead += 1;
    } else if (behind >= 0) {
      slots[i] = deck[behind];
      behind -= 1;
    }
  }
  return slots;
}

export default function Vyteenda() {
  const mobile = useIsMobile();
  const navigate = useLocation()[1];
  const { getMyList, removeFromMyList } = useLocalSession();
  const [deck, setDeck] = useState<Movie[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Counts only the swipes made since this page opened, so Undo can never
  // reach back into a previous visit and silently remove a settled match.
  const [sessionSwipes, setSessionSwipes] = useState(0);

  const controls = useAnimation();
  const x = useMotionValue(0);

  const current = deck[index];

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [discoverA, discoverB, trending, popular] = await Promise.all([
        fetchDiscover({ media_type: "movie", page: 1, per_page: 24 }),
        fetchDiscover({ media_type: "movie", page: 2, per_page: 24 }),
        fetchTrending({ time_window: "week", media_type: "all" }),
        fetchPopular({ media_type: "movie" }),
      ]);
      const items = mergeDeck(
        [...discoverA.items, ...discoverB.items],
        trending,
        popular,
        decidedKeys()
      );
      setDeck(items);
      setIndex(0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The deck could not be dealt right now."
      );
      setDeck([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const commit = useCallback(
    (action: "like" | "pass", movie: Movie) => {
      const key = movieKey(movie);
      if (action === "like") {
        const id = numericId(movie);
        const already =
          isSaved(id) ||
          getMyList().some(
            entry => String(entry.providerId ?? entry.id) === key
          );
        if (!already) {
          toggleListSave({
            id,
            providerId: movie.providerId,
            title: movie.title,
            year: movie.year,
            poster: movie.poster,
            backdrop: movie.backdrop ?? movie.backdrop_url ?? null,
            mediaType: movie.mediaType,
            score: movie.score,
          });
        }
        // A match is a favourite, not a vague "plan"; My List's Favorites
        // filter is where the deck's output should collect.
        setEntryTag(id, "favorites");
        recordDecision(key, "like", !already);
        setSessionSwipes(count => count + 1);
        void tapFeedback("medium");
      } else {
        recordDecision(key, "pass");
        setSessionSwipes(count => count + 1);
        void tapFeedback("light");
      }
      setIndex(value => value + 1);
    },
    [getMyList]
  );

  const settle = useCallback(
    async (action: "like" | "pass") => {
      if (!current || busy) return;
      setBusy(true);
      const direction = action === "like" ? 1 : -1;
      try {
        await controls.start({
          x: direction * 620,
          rotate: direction * 18,
          opacity: 0,
          transition: { duration: 0.2, ease: "easeOut" },
        });
        commit(action, current);
      } finally {
        x.set(0);
        controls.set({ x: 0, rotate: 0, opacity: 1 });
        setBusy(false);
      }
    },
    [busy, commit, controls, current, x]
  );

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.x > SWIPE_THRESHOLD) void settle("like");
      else if (info.offset.x < -SWIPE_THRESHOLD) void settle("pass");
    },
    [settle]
  );

  const undo = useCallback(() => {
    if (sessionSwipes === 0 || busy) return;
    const last = lastDecision();
    if (!last) return;
    popDecision();
    setSessionSwipes(count => Math.max(0, count - 1));
    if (last.action === "like" && last.added) {
      removeFromMyList(last.key);
      const id = Number(last.key);
      if (Number.isFinite(id)) void pushRemoveToRemote(id);
    }
    x.set(0);
    controls.set({ x: 0, rotate: 0, opacity: 1 });
    // Before the first card there is nothing on screen to go back to; rebuild
    // the deck so the undone title is actually dealt again.
    if (index === 0) void load();
    else setIndex(value => Math.max(0, value - 1));
  }, [busy, controls, index, load, removeFromMyList, sessionSwipes, x]);

  const reset = useCallback(() => {
    resetDecisions();
    setSessionSwipes(0);
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        void settle("pass");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        void settle("like");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settle, undo]);

  const openTitle = (movie: Movie) => {
    const id = movie.providerId || movie.id;
    if (id) navigate(buildTitlePath(id, movie.mediaType));
  };

  const widths = mobile ? MOBILE_WIDTHS : DESKTOP_WIDTHS;
  const opacities = mobile ? MOBILE_OPACITY : DESKTOP_OPACITY;
  const colors = mobile ? MOBILE_COLORS : DESKTOP_COLORS;
  const radius = Math.floor(widths.length / 2);
  const slots = current ? buildSlots(deck, index, widths.length) : [];
  const stackHeight = mobile ? 400 : 560;

  return (
    <div
      className="p"
      style={{
        width: "100%",
        minHeight: "100vh",
        paddingBottom: mobile ? 96 : 0,
      }}
    >
      {mobile ? <MobileTopBar right={<span />} /> : <SiteHeader />}

      <section style={{ padding: mobile ? "0 0 56px" : "32px 0 56px" }}>
        {loading ? (
          <div
            style={{
              height: stackHeight,
              display: "grid",
              placeItems: "center",
              color: "#9B958C",
              fontSize: 15,
            }}
          >
            Dealing the deck…
          </div>
        ) : error ? (
          <div
            style={{
              height: stackHeight,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              padding: "0 24px",
              textAlign: "center",
            }}
          >
            <p style={{ color: "#9B958C", fontSize: 15, margin: 0 }}>{error}</p>
            <button
              type="button"
              className="btn pri"
              onClick={() => void load()}
            >
              Try again
            </button>
          </div>
        ) : !current ? (
          <div
            style={{
              height: stackHeight,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              padding: "0 24px",
              textAlign: "center",
            }}
          >
            <p style={{ color: "#9B958C", fontSize: 15, margin: 0 }}>
              You&apos;ve seen every title in this deck.
            </p>
            <button type="button" className="btn pri" onClick={reset}>
              Reset deck
            </button>
          </div>
        ) : (
          <>
            <motion.div
              drag={busy ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={handleDragEnd}
              style={{
                x,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: mobile ? 14 : 32,
                overflow: "hidden",
                height: stackHeight,
                marginTop: mobile ? 8 : 0,
                touchAction: "pan-y",
                cursor: busy ? "default" : "grab",
              }}
              animate={controls}
            >
              {slots.map((movie, slot) => {
                if (!movie) return null;
                const center = slot === radius;
                return (
                  <Poster
                    key={`${movieKey(movie)}-${slot}`}
                    title={movie.title}
                    src={posterOf(movie, widths[slot])}
                    style={{
                      width: widths[slot],
                      flex: "none",
                      background: colors[slot % colors.length],
                      opacity: opacities[slot],
                      fontSize: center ? (mobile ? 24 : 30) : undefined,
                      transform: center ? "rotate(-2deg)" : undefined,
                    }}
                  />
                );
              })}
            </motion.div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: mobile ? 16 : 20,
                marginTop: mobile ? 24 : 28,
              }}
            >
              <CircleBtn
                label="Undo"
                icon="UNDO"
                size={20}
                onClick={undo}
                style={{
                  width: 44,
                  height: 44,
                  opacity: sessionSwipes === 0 || busy ? 0.4 : 1,
                }}
              />
              <CircleBtn
                label="Pass"
                icon="PASS"
                size={28}
                onClick={() => void settle("pass")}
                style={{
                  width: 68,
                  height: 68,
                  borderColor: "#FF4D2E",
                  color: "#FF4D2E",
                  borderWidth: 2,
                }}
              />
              <CircleBtn
                label="Match"
                icon="HEART"
                size={34}
                onClick={() => void settle("like")}
                style={{
                  width: 84,
                  height: 84,
                  background: "#FF4D2E",
                  borderColor: "#FF4D2E",
                  color: "#0A0A0B",
                }}
              />
              <CircleBtn
                label="Info"
                icon="INFO"
                size={20}
                onClick={() => openTitle(current)}
                style={{ width: 44, height: 44 }}
              />
            </div>
          </>
        )}
      </section>

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
