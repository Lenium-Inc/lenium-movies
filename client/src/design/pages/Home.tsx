import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import type { Movie } from "@/components/movies/types";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  Btn,
  CircleBtn,
  HoverRow,
  MobileShelf,
  SectionHead,
  type MediaTile,
} from "../ui";
import { Icon } from "../Icon";

function href(movie: Movie): string {
  return buildTitlePath(
    movie.providerId || movie.id,
    movie.mediaType,
    movie.resumeSeason || movie.resumeEpisode
      ? { season: movie.resumeSeason, episode: movie.resumeEpisode }
      : undefined,
  );
}

function watchHref(movie: Movie): string {
  return buildWatchPath(movie.providerId || movie.id, {
    mediaType: movie.mediaType,
    season: movie.resumeSeason,
    episode: movie.resumeEpisode,
  });
}

function toTile(movie: Movie): MediaTile {
  return {
    key: movie.providerId || movie.id,
    title: movie.title,
    poster: optimizedImage(movie.poster, 500),
    href: href(movie),
    progress:
      typeof movie.resume === "number" ? Math.round(movie.resume * 100) : undefined,
  };
}

export default function Home() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const { filtered, continueWatching, loading, toggleSave } = useCatalog();
  const [muted, setMuted] = useState(true);

  const hero = useMemo(
    () =>
      filtered.find((movie) => movie.backdrop) ?? filtered[0] ?? null,
    [filtered],
  );

  const trending = useMemo(
    () =>
      [...filtered]
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        .slice(0, 6),
    [filtered],
  );
  const shows = useMemo(
    () => filtered.filter((movie) => movie.mediaType === "tv").slice(0, 6),
    [filtered],
  );

  const continueItems = continueWatching.slice(0, mobile ? 1 : 2);
  const heroArt = hero
    ? optimizedImage(hero.backdrop || hero.poster, 1280)
    : "";

  const onPlay = (item: MediaTile) => {
    const movie = filtered.find(
      (m) => String(m.providerId || m.id) === String(item.key),
    );
    if (movie) navigate(watchHref(movie));
    else if (item.href) navigate(item.href);
  };
  const onAdd = (item: MediaTile) => {
    const movie = filtered.find(
      (m) => String(m.providerId || m.id) === String(item.key),
    );
    if (movie) toggleSave(movie);
  };
  const onInfo = (item: MediaTile) => {
    if (item.href) navigate(item.href);
  };

  const body = (
    <>
      <section
        style={{
          height: mobile ? "auto" : 600,
          aspectRatio: mobile ? "16/9" : undefined,
          position: "relative",
          background: "#2A1F25",
          overflow: "hidden",
        }}
      >
        {heroArt ? (
          <img
            src={heroArt}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: mobile
              ? "linear-gradient(#0A0A0B00 40%, #0A0A0B)"
              : "linear-gradient(90deg,#0A0A0B 0%,#0A0A0B00 55%),linear-gradient(#0A0A0B00 55%,#0A0A0B 100%)",
          }}
        />
        {mobile ? (
          <div
            style={{
              position: "absolute",
              left: 16,
              bottom: 14,
              right: 16,
              display: "flex",
              alignItems: "flex-end",
              gap: 12,
            }}
          >
            <div
              className="d"
              style={{ flex: 1, fontSize: 28, lineHeight: 1 }}
            >
              {hero?.title ?? "StreamVy"}
            </div>
            {hero ? (
              <Btn
                variant="pri"
                style={{ height: 44, padding: "0 16px" }}
                onClick={() => navigate(watchHref(hero))}
              >
                <Icon name="PLAY" size={16} />
                Play
              </Btn>
            ) : null}
          </div>
        ) : (
          <>
            <div
              style={{ position: "absolute", left: 56, bottom: 72, maxWidth: 560 }}
            >
              <div className="k">NOW TRENDING</div>
              <h1
                className="d"
                style={{ fontSize: 46, lineHeight: 0.95, margin: "0 0 16px" }}
              >
                {hero?.title ?? "StreamVy"}
              </h1>
              {hero?.synopsis ? (
                <p
                  style={{
                    margin: "0 0 24px",
                    fontSize: 18,
                    lineHeight: 1.5,
                    color: "#D8D3CB",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {hero.synopsis}
                </p>
              ) : null}
              <div style={{ display: "flex", gap: 12 }}>
                {hero ? (
                  <Btn variant="pri" onClick={() => navigate(watchHref(hero))}>
                    <Icon name="PLAY" size={18} />
                    Play
                  </Btn>
                ) : null}
                {hero ? (
                  <Btn variant="sec" onClick={() => navigate(href(hero))}>
                    More info
                  </Btn>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="cb"
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => setMuted((value) => !value)}
              style={{
                position: "absolute",
                right: 56,
                bottom: 72,
                background: "#0A0A0B99",
              }}
            >
              <Icon name={muted ? "MUTE" : "SND"} size={18} />
            </button>
            <i className="tr" style={{ display: "block" }} />
          </>
        )}
      </section>

      {continueItems.length ? (
        <section
          style={{ padding: mobile ? "20px 16px 0" : "48px 56px" }}
        >
          <SectionHead
            icon="PLAY"
            style={mobile ? { fontSize: 18 } : undefined}
          >
            Continue watching
          </SectionHead>
          <div style={{ display: "flex", gap: 24 }}>
            {continueItems.map((movie) => (
              <div
                key={movie.providerId || movie.id}
                style={{ width: mobile ? 220 : 360 }}
              >
                <div
                  className="pt"
                  onClick={() => navigate(href(movie))}
                  style={{
                    aspectRatio: "16/9",
                    background: "#26232A",
                    cursor: "pointer",
                  }}
                >
                  {movie.backdrop || movie.poster ? (
                    <img
                      src={optimizedImage(movie.backdrop || movie.poster, 640)}
                      alt=""
                      loading="lazy"
                    />
                  ) : null}
                  <i
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: 0,
                      height: 3,
                      width: `${Math.round((movie.resume ?? 0) * 100)}%`,
                      background: "#FF4D2E",
                      zIndex: 2,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section
        style={{
          padding: mobile ? "20px 16px 0" : "0 56px 48px",
        }}
      >
        <SectionHead icon="NAV:Trending" style={mobile ? { fontSize: 18 } : undefined}>
          Trending
        </SectionHead>
        {mobile ? (
          <MobileShelf items={trending.map(toTile)} onInfo={onInfo} />
        ) : (
          <HoverRow
            items={trending.map(toTile)}
            onPlay={onPlay}
            onAdd={onAdd}
            onInfo={onInfo}
          />
        )}
      </section>

      {shows.length ? (
        <section
          style={{
            padding: mobile ? "20px 16px 96px" : "0 56px 48px",
          }}
        >
          <SectionHead icon="NAV:Shows" style={mobile ? { fontSize: 18 } : undefined}>
            Shows
          </SectionHead>
          {mobile ? (
            <MobileShelf items={shows.map(toTile)} onInfo={onInfo} />
          ) : (
            <HoverRow
              items={shows.map(toTile)}
              onPlay={onPlay}
              onAdd={onAdd}
              onInfo={onInfo}
            />
          )}
        </section>
      ) : null}

      {mobile ? <BottomTabs /> : null}
    </>
  );

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}
      {loading && !hero ? (
        <div
          style={{
            height: mobile ? 220 : 600,
            background: "#17161A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#9B958C",
            fontSize: 15,
          }}
        >
          Loading the catalogue…
        </div>
      ) : (
        body
      )}
    </div>
  );
}
