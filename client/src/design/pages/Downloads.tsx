import { useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useActiveProfile } from "@/context/ActiveProfileContext";
import { useLocalSession } from "@/context/LocalSessionContext";
import { useContinueWatching } from "@/hooks/useContinueWatching";
import { useIsMobile } from "@/hooks/useMobile";
import { apiHistoryRemove } from "@/services/auth";
import { pushRemoveToRemote } from "@/services/lists";
import {
  continueWatching as listContinueWatching,
  removeFromHistory as removeProgress,
} from "@/services/history";
import { parseProgressKey, progressKey } from "@/lib/progressKey";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import type { Movie } from "@/components/movies/types";
import type { MovieSummary } from "@/lib/localSession";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { SectionHead } from "../ui";
import { Icon } from "../Icon";

const FALLBACKS = ["#2B3560", "#1D4A52", "#3A2A2E", "#2A2528", "#4A1D22"];

const rowStyle = {
  display: "flex",
  alignItems: "center",
  gap: 20,
  padding: "18px 0",
  borderBottom: "1px solid #1E1D20",
} as const;

function TrashIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
    </svg>
  );
}

function Thumb({
  poster,
  color,
}: {
  poster: string | null | undefined;
  color: string;
}) {
  return (
    <div
      style={{
        width: 56,
        aspectRatio: "2 / 3",
        borderRadius: 4,
        background: color,
        flex: "none",
        overflow: "hidden",
      }}
    >
      {poster ? (
        <img
          src={poster}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : null}
    </div>
  );
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        width: 40,
        height: 40,
        borderRadius: "50%",
        border: "1px solid #5A565D",
        background: "none",
        color: "#F2EFE9",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function DownloadRow({
  movie,
  color,
  paused,
  onTogglePause,
  onRemove,
}: {
  movie: Movie;
  color: string;
  paused: boolean;
  onTogglePause: () => void;
  onRemove: () => void;
}) {
  const pct = Math.min(99, Math.max(1, Math.round((movie.resume ?? 0) * 100)));
  return (
    <div style={rowStyle}>
      <Thumb poster={optimizedImage(movie.poster, 200)} color={color} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 15,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {movie.title}
        </div>
        <div style={{ fontSize: 14, color: "#9B958C", marginTop: 2 }}>
          {paused ? "Paused" : "Downloading"} · {pct}%
        </div>
        <div
          style={{
            height: 3,
            background: "#2A272C",
            borderRadius: 2,
            marginTop: 10,
            overflow: "hidden",
          }}
        >
          <i
            style={{
              display: "block",
              height: 3,
              width: `${pct}%`,
              background: "#FF4D2E",
              borderRadius: 2,
            }}
          />
        </div>
      </div>
      <IconAction
        label={paused ? "Resume download" : "Pause download"}
        onClick={onTogglePause}
      >
        <Icon name={paused ? "PLAY" : "PAUSE"} size={18} />
      </IconAction>
      <IconAction label="Delete download" onClick={onRemove}>
        <TrashIcon />
      </IconAction>
    </div>
  );
}

function ReadyRow({
  entry,
  color,
  onPlay,
  onRemove,
}: {
  entry: MovieSummary;
  color: string;
  onPlay: () => void;
  onRemove: () => void;
}) {
  const kind = entry.mediaType === "tv" ? "Series" : "Movie";
  return (
    <div style={rowStyle}>
      <Thumb poster={optimizedImage(entry.poster, 200)} color={color} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 15,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {entry.title}
        </div>
        <div style={{ fontSize: 14, color: "#9B958C", marginTop: 2 }}>
          {entry.year ? `${kind} · ${entry.year}` : kind}
        </div>
      </div>
      <IconAction label={`Play ${entry.title}`} onClick={onPlay}>
        <Icon name="PLAY" size={18} />
      </IconAction>
      <IconAction label={`Delete ${entry.title}`} onClick={onRemove}>
        <TrashIcon />
      </IconAction>
    </div>
  );
}

export default function Downloads() {
  const mobile = useIsMobile();
  const navigate = useLocation()[1];
  const { user } = useAuth();
  const { activeProfile } = useActiveProfile();
  const { getMyList, removeFromMyList, removeFromHistory } = useLocalSession();
  const { items: continueItems, refresh } = useContinueWatching();
  const [paused, setPaused] = useState<Record<string, boolean>>({});

  const ready = getMyList();
  const profileId = activeProfile ? String(activeProfile.id) : undefined;

  const removeMovie = (movie: Movie) => {
    const showId = String(movie.providerId || movie.id);
    const keys = new Set<string>();
    keys.add(
      progressKey(
        showId,
        movie.mediaType,
        movie.resumeSeason,
        movie.resumeEpisode
      )
    );
    for (const item of listContinueWatching()) {
      if (parseProgressKey(item.id)?.id === showId) keys.add(item.id);
    }
    keys.forEach(key => {
      removeProgress(key);
      removeFromHistory(key);
      if (user) void apiHistoryRemove(key, profileId).catch(() => undefined);
    });
    refresh();
  };

  const removeReady = (entry: MovieSummary) => {
    removeFromMyList(entry.id);
    const remoteId = Number(entry.providerId ?? entry.id);
    if (Number.isFinite(remoteId) && remoteId > 0) {
      void pushRemoveToRemote(remoteId);
    }
  };

  const playDownload = (movie: Movie) => {
    navigate(
      buildWatchPath(movie.providerId || movie.id, {
        mediaType: movie.mediaType,
        season: movie.resumeSeason,
        episode: movie.resumeEpisode,
      })
    );
  };

  const playReady = (entry: MovieSummary) => {
    if (entry.mediaType === "tv") {
      navigate(buildTitlePath(entry.providerId || entry.id, "tv"));
      return;
    }
    navigate(
      buildWatchPath(entry.providerId || entry.id, { mediaType: "movie" })
    );
  };

  const pad = mobile ? 16 : 24;

  return (
    <div
      className="p"
      style={{
        width: "100%",
        minHeight: "100vh",
        paddingBottom: 96,
      }}
    >
      {mobile ? <MobileTopBar right={<span />} /> : <SiteHeader />}
      <div
        style={{
          width: "100%",
          maxWidth: mobile ? "none" : 928,
          margin: "0 auto",
          boxSizing: "border-box",
          padding: `${mobile ? 0 : 48}px ${pad}px 0`,
        }}
      >
        <h1
          className="d"
          style={{
            fontSize: mobile ? 28 : 31,
            fontWeight: 700,
            margin: mobile ? "8px 0 20px" : "0 0 40px",
          }}
        >
          Downloads
        </h1>

        {continueItems.length > 0 ? (
          <section>
            <SectionHead
              icon="DL"
              style={{ margin: "0 0 14px", fontSize: mobile ? 18 : 16 }}
            >
              Downloading
            </SectionHead>
            {continueItems.map((movie, index) => {
              const key = progressKey(
                movie.providerId || movie.id,
                movie.mediaType,
                movie.resumeSeason,
                movie.resumeEpisode
              );
              return (
                <DownloadRow
                  key={key}
                  movie={movie}
                  color={FALLBACKS[index % FALLBACKS.length]}
                  paused={Boolean(paused[key])}
                  onTogglePause={() =>
                    setPaused(prev => ({ ...prev, [key]: !prev[key] }))
                  }
                  onRemove={() => removeMovie(movie)}
                />
              );
            })}
          </section>
        ) : null}

        <section style={{ marginTop: continueItems.length > 0 ? 48 : 0 }}>
          <SectionHead
            icon="CHK"
            style={{ margin: "0 0 14px", fontSize: mobile ? 18 : 16 }}
          >
            Ready to watch
          </SectionHead>
          {ready.length > 0 ? (
            ready.map((entry, index) => (
              <ReadyRow
                key={String(entry.providerId ?? entry.id)}
                entry={entry}
                color={
                  FALLBACKS[(index + continueItems.length) % FALLBACKS.length]
                }
                onPlay={() => playReady(entry)}
                onRemove={() => removeReady(entry)}
              />
            ))
          ) : (
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.6,
                color: "#9B958C",
                margin: "8px 0 0",
                maxWidth: 460,
              }}
            >
              Nothing saved to watch offline yet. Add a title to My List and it
              will be waiting here.
            </p>
          )}
        </section>
      </div>
      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
