import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useLocalSession } from "@/context/LocalSessionContext";
import { useContinueWatching } from "@/hooks/useContinueWatching";
import {
  LANGUAGE_OPTIONS,
  useAppSettings,
  type PreferredLanguage,
} from "@/contexts/AppSettingsContext";
import { getSettings, setSettings, type Settings } from "@/services/settings";
import { toggleListSave } from "@/services/lists";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import type { Movie } from "@/components/movies/types";
import type { MovieSummary } from "@/lib/localSession";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  Btn,
  HoverRow,
  MobileShelf,
  SectionHead,
  Select,
  Toggle,
  type MediaTile,
} from "../ui";
import { Icon } from "../Icon";
import { findMovie, movieTile, tilePlayHref } from "../movieTile";

const HAIRLINE = "#1E1D20";

function ClockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function Avatar({ size, src }: { size: number; src?: string }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#222124",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
        overflow: "hidden",
      }}
    >
      {src ? (
        <img
          src={src}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Icon name="USER" size={Math.round(size * 0.46)} strokeWidth={1.5} />
      )}
    </div>
  );
}

function summaryHref(entry: MovieSummary): string {
  return buildTitlePath(
    entry.providerId || entry.id,
    entry.mediaType === "tv" ? "tv" : "movie"
  );
}

function summaryPlayHref(entry: MovieSummary): string {
  if (entry.mediaType === "tv") return summaryHref(entry);
  return buildWatchPath(entry.providerId || entry.id, { mediaType: "movie" });
}

function summaryTile(entry: MovieSummary): MediaTile {
  return {
    key: entry.providerId || entry.id,
    title: entry.title,
    poster: optimizedImage(entry.poster, 500),
    href: summaryHref(entry),
  };
}

function PrefRow({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 0",
        borderBottom: `1px solid ${HAIRLINE}`,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 600 }}>{title}</div>
        {subtitle ? (
          <div style={{ fontSize: 13, color: "#9B958C", marginTop: 2 }}>
            {subtitle}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function AccountRow({
  href,
  label,
  onSelect,
}: {
  href?: string;
  label: string;
  onSelect?: () => void;
}) {
  const style: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: "100%",
    padding: "16px 0",
    border: 0,
    borderBottom: `1px solid ${HAIRLINE}`,
    background: "none",
    color: "#F2EFE9",
    font: "inherit",
    textAlign: "left",
    textDecoration: "none",
    cursor: "pointer",
  };
  const inner = (
    <>
      <span style={{ fontSize: 15, fontWeight: 500 }}>{label}</span>
      <span style={{ flex: 1 }} />
      <span
        style={{
          display: "flex",
          transform: "rotate(-90deg)",
          color: "#9B958C",
        }}
      >
        <Icon name="CHEV" size={18} />
      </span>
    </>
  );
  if (href) {
    return (
      <Link href={href} style={style}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onSelect} style={style}>
      {inner}
    </button>
  );
}

export default function Profile() {
  const mobile = useIsMobile();
  const navigate = useLocation()[1];
  const { user, logout } = useAuth();
  const { getMyList } = useLocalSession();
  const { items: recently } = useContinueWatching();
  const {
    settings: appSettings,
    setPreferredLanguage,
    toggleAutoSelect,
  } = useAppSettings();
  const [prefs, setPrefs] = useState<Settings>(() => getSettings());

  const myList = getMyList();
  const matches = myList.filter(entry => entry.tag === "favorites");
  const myListTiles = myList.map(summaryTile);
  const recentTiles = recently.map(movie => movieTile(movie));
  const matchTiles = matches.map(summaryTile);

  const updatePrefs = (patch: Partial<Settings>) => {
    setPrefs(setSettings(patch));
  };

  const toggleSaved = (entry: MovieSummary) => {
    const id =
      typeof entry.id === "number"
        ? entry.id
        : Number(entry.providerId ?? entry.id);
    if (!Number.isFinite(id)) return;
    toggleListSave({
      id,
      providerId: entry.providerId ?? undefined,
      title: entry.title,
      year: entry.year ?? null,
      poster: entry.poster ?? null,
      backdrop: entry.backdrop ?? null,
      mediaType: entry.mediaType,
      score: entry.score ?? null,
    });
  };

  const toggleMovie = (movie: Movie) => {
    toggleListSave({
      id: movie.id,
      providerId: movie.providerId,
      title: movie.title,
      year: movie.year,
      poster: movie.poster,
      backdrop: movie.backdrop,
      mediaType: movie.mediaType,
      score: movie.score,
    });
  };

  const lookup = (item: MediaTile) => {
    const summary = myList.find(
      entry => String(entry.providerId ?? entry.id) === String(item.key)
    );
    const movie = findMovie(recently, item.key);
    return { summary, movie };
  };

  const play = (item: MediaTile) => {
    const { summary, movie } = lookup(item);
    if (summary) {
      navigate(summaryPlayHref(summary));
      return;
    }
    if (movie) {
      navigate(tilePlayHref(movie));
      return;
    }
    if (item.href) navigate(item.href);
  };

  const add = (item: MediaTile) => {
    const { summary, movie } = lookup(item);
    if (summary) toggleSaved(summary);
    else if (movie) toggleMovie(movie);
  };

  const info = (item: MediaTile) => {
    if (item.href) navigate(item.href);
  };

  const signOut = () => {
    void logout().then(() => navigate("/login"));
  };

  const name = user?.name || "Guest";

  const sectionPad: CSSProperties = mobile
    ? { padding: "0 16px 20px" }
    : { padding: "0 56px 48px" };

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

      <section
        style={{
          display: "flex",
          alignItems: "center",
          gap: mobile ? 16 : 28,
          padding: mobile ? "8px 16px 20px" : "40px 56px 32px",
        }}
      >
        <Avatar size={mobile ? 64 : 96} src={user?.avatar_url} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            className="d"
            style={{
              fontSize: 28,
              margin: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </h1>
        </div>
        {user ? (
          <Btn
            variant="sec"
            href="/profiles"
            style={
              mobile
                ? { height: 40, padding: "0 14px", flex: "none" }
                : { flex: "none" }
            }
          >
            {mobile ? "Edit" : "Edit profile"}
          </Btn>
        ) : (
          <Btn
            variant="acc"
            href="/login"
            style={
              mobile
                ? { height: 40, padding: "0 14px", flex: "none" }
                : { flex: "none" }
            }
          >
            Sign in
          </Btn>
        )}
      </section>

      {myListTiles.length > 0 ? (
        <section style={sectionPad}>
          <SectionHead
            icon="NAV:My List"
            style={{ margin: "0 0 16px", fontSize: mobile ? 18 : 16 }}
          >
            My List
          </SectionHead>
          {mobile ? (
            <MobileShelf items={myListTiles} onInfo={info} />
          ) : (
            <HoverRow
              items={myListTiles}
              onPlay={play}
              onAdd={add}
              onDownload={() => navigate("/downloads")}
              onInfo={info}
            />
          )}
        </section>
      ) : null}

      {recentTiles.length > 0 ? (
        <section style={sectionPad}>
          <h2
            className="hi"
            style={{ margin: "0 0 16px", fontSize: mobile ? 18 : 16 }}
          >
            <ClockIcon />
            Recently watched
          </h2>
          {mobile ? (
            <MobileShelf items={recentTiles} onInfo={info} />
          ) : (
            <HoverRow
              items={recentTiles}
              onPlay={play}
              onAdd={add}
              onDownload={() => navigate("/downloads")}
              onInfo={info}
            />
          )}
        </section>
      ) : null}

      {!mobile && matchTiles.length > 0 ? (
        <section style={sectionPad}>
          <SectionHead icon="NAV:Vyteenda" style={{ margin: "0 0 16px" }}>
            Vyteenda matches
          </SectionHead>
          <HoverRow
            items={matchTiles}
            onPlay={play}
            onAdd={add}
            onDownload={() => navigate("/downloads")}
            onInfo={info}
          />
        </section>
      ) : null}

      <section style={sectionPad}>
        <SectionHead
          icon="GEAR"
          style={{ margin: "0 0 8px", fontSize: mobile ? 18 : 16 }}
        >
          Settings
        </SectionHead>
        <PrefRow
          title="Autoplay previews"
          subtitle="Play trailers while browsing"
        >
          <Toggle
            label="Autoplay previews"
            on={prefs.autoplayPreviews}
            onChange={next => updatePrefs({ autoplayPreviews: next })}
          />
        </PrefRow>
        <PrefRow
          title="Auto-select audio & subtitles"
          subtitle="Match audio and subtitles to your language"
        >
          <Toggle
            label="Auto-select audio and subtitles"
            on={appSettings.autoSelectAudioSubtitles}
            onChange={() => toggleAutoSelect()}
          />
        </PrefRow>
        <PrefRow title="Preferred language" subtitle="Audio and subtitles">
          <Select
            label="Preferred language"
            value={appSettings.preferredLanguage}
            onChange={value => setPreferredLanguage(value as PreferredLanguage)}
            style={{ maxWidth: 220 }}
          >
            {LANGUAGE_OPTIONS.map(option => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </Select>
        </PrefRow>
        <PrefRow title="Watch history" subtitle="Remember where you left off">
          <Toggle
            label="Watch history"
            on={prefs.historyEnabled}
            onChange={next => updatePrefs({ historyEnabled: next })}
          />
        </PrefRow>
      </section>

      <section
        style={mobile ? { padding: "0 16px 32px" } : { padding: "0 56px 64px" }}
      >
        <SectionHead
          icon="USER"
          style={{ margin: "0 0 8px", fontSize: mobile ? 18 : 16 }}
        >
          Account
        </SectionHead>
        <AccountRow href="/list" label="My List" />
        <AccountRow href="/downloads" label="Downloads" />
        <AccountRow href="/profiles" label="Profiles" />
        {user?.is_admin ? (
          <AccountRow href="/admin/users" label="Admin" />
        ) : null}
        <div style={{ padding: "24px 0 0" }}>
          {user ? (
            <Btn variant="sec" onClick={signOut} style={{ height: 44 }}>
              Sign out
            </Btn>
          ) : (
            <Btn variant="acc" href="/login" style={{ height: 44 }}>
              Sign in
            </Btn>
          )}
        </div>
      </section>

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
