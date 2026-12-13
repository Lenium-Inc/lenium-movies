import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { optimizedImage } from "@/lib/imageOptimize";
import { buildWatchPath } from "@/lib/watchRoute";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { EmptyGrid, PosterGrid } from "../catalog";
import { Btn, HoverRow, MobileShelf, SectionHead } from "../ui";
import { Icon } from "../Icon";
import { movieTile, tileHref, tilePlayHref } from "../movieTile";

export default function Shows() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const { filtered, savedIds, toggleSave } = useCatalog();
  const [muted, setMuted] = useState(true);

  const shows = useMemo(
    () => filtered.filter((movie) => movie.mediaType === "tv"),
    [filtered],
  );
  const featured = useMemo(
    () => shows.find((movie) => movie.backdrop) ?? shows[0] ?? null,
    [shows],
  );
  const newEpisodes = shows.slice(0, 8);
  const allShows = useMemo(
    () => [...shows].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)),
    [shows],
  );

  const saved = featured
    ? savedIds.includes(featured.id)
    : false;

  const heroArt = featured
    ? optimizedImage(featured.backdrop || featured.poster, 1280)
    : "";

  const playFirst = () => {
    if (!featured) return;
    navigate(
      buildWatchPath(featured.providerId || featured.id, {
        mediaType: "tv",
        season: featured.resumeSeason ?? 1,
        episode: featured.resumeEpisode ?? 1,
      }),
    );
  };

  const newTiles = newEpisodes.map((movie) => movieTile(movie));

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      {featured ? (
        <section
          style={{
            display: mobile ? "block" : "grid",
            gridTemplateColumns: mobile ? undefined : "1.5fr 1fr",
            gap: mobile ? 16 : 64,
            padding: mobile ? "8px 16px 24px" : "32px 56px 48px",
            alignItems: "center",
          }}
        >
          <div
            style={{
              aspectRatio: "16/9",
              borderRadius: 6,
              background: "#2A2528",
              position: "relative",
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
            <span
              className="k"
              style={{ position: "absolute", left: 20, top: 18, margin: 0 }}
            >
              TRAILER
            </span>
            <button
              type="button"
              className="cb"
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => setMuted((value) => !value)}
              style={{
                position: "absolute",
                right: 20,
                bottom: 20,
                background: "#0A0A0B99",
              }}
            >
              <Icon name={muted ? "MUTE" : "SND"} size={18} />
            </button>
          </div>
          <div style={{ marginTop: mobile ? 4 : 0 }}>
            <div className="k">FEATURED</div>
            <h1
              className="d"
              style={{
                fontSize: mobile ? 28 : 36,
                lineHeight: 1,
                margin: "0 0 12px",
              }}
            >
              {featured.title}
            </h1>
            <div style={{ color: "#9B958C", marginBottom: 20 }}>
              {[
                featured.year,
                featured.score ? `★ ${featured.score.toFixed(1)}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <Btn variant="pri" onClick={playFirst}>
                <Icon name="PLAY" size={18} />
                Play S{featured.resumeSeason ?? 1} E{featured.resumeEpisode ?? 1}
              </Btn>
              <Btn
                variant="sec"
                icon={saved ? "CHK" : "PLUS"}
                onClick={() => toggleSave(featured)}
              >
                My List
              </Btn>
            </div>
          </div>
        </section>
      ) : null}

      {newTiles.length ? (
        <section
          style={{
            padding: mobile ? "0 16px 24px" : "0 56px 48px",
          }}
        >
          <SectionHead
            icon="EPI"
            style={mobile ? { fontSize: 18 } : undefined}
          >
            New episodes
          </SectionHead>
          {mobile ? (
            <MobileShelf
              items={newTiles}
              onInfo={(item) => item.href && navigate(item.href)}
            />
          ) : (
            <HoverRow
              items={newTiles}
              onPlay={(item) => {
                const movie = shows.find(
                  (m) => String(m.providerId || m.id) === String(item.key),
                );
                if (movie) navigate(tilePlayHref(movie));
              }}
              onInfo={(item) => item.href && navigate(item.href)}
            />
          )}
        </section>
      ) : null}

      <section style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
        <SectionHead
          icon="NAV:Shows"
          style={mobile ? { fontSize: 18 } : undefined}
        >
          All shows
        </SectionHead>
        {allShows.length === 0 ? (
          <EmptyGrid>No shows in the catalogue yet.</EmptyGrid>
        ) : (
          <PosterGrid
            items={allShows.map((movie) => ({
              ...movieTile(movie),
              href: tileHref(movie),
            }))}
            columns={mobile ? 3 : 6}
            gap={mobile ? 10 : 14}
            posterFontSize={mobile ? 12 : undefined}
          />
        )}
      </section>

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
