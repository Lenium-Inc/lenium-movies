import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams, useSearch } from "wouter";
import { fetchMovieMeta, type MovieMeta } from "@/services/meta";
import { savedListIds, subscribeList, toggleListSave } from "@/services/lists";
import { optimizedImage } from "@/lib/imageOptimize";
import { ExternalWatchLinks } from "@/components/ExternalWatchLinks";
import { buildTitlePath, buildWatchPath } from "@/lib/watchRoute";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { Btn, HoverRow, SectionHead, type MediaTile } from "../ui";
import { EmptyGrid } from "../catalog";
import { Icon } from "../Icon";
import type { SimilarItem } from "@/components/movies/types";

function similarTile(item: SimilarItem): MediaTile {
  return {
    key: item.providerId,
    title: item.title,
    poster: optimizedImage(item.poster, 500),
    href: buildTitlePath(item.providerId, item.mediaType),
  };
}

export default function Title() {
  const mobile = useIsMobile();
  const [location, navigate] = useLocation();
  const params = useParams<{ id?: string }>();
  const id = params?.id ?? "";
  const search = useSearch();
  const query = useMemo(() => new URLSearchParams(search || ""), [search]);
  const kind: "movie" | "tv" =
    location.startsWith("/show/") || query.get("type") === "tv"
      ? "tv"
      : "movie";

  const resumeSeason = Number.parseInt(query.get("season") ?? "", 10);
  const resumeEpisode = Number.parseInt(query.get("episode") ?? "", 10);
  const initialSeason = Number.isFinite(resumeSeason) ? resumeSeason : 1;

  const [meta, setMeta] = useState<MovieMeta | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading"
  );
  const [saved, setSaved] = useState(false);
  const [season, setSeason] = useState(initialSeason);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    let active = true;
    if (!id) {
      setStatus("missing");
      return;
    }
    setStatus("loading");
    setMeta(null);
    void fetchMovieMeta(id, kind)
      .then(result => {
        if (!active) return;
        if (!result) {
          setStatus("missing");
          return;
        }
        setMeta(result);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("missing");
      });
    return () => {
      active = false;
    };
  }, [id, kind]);

  useEffect(() => {
    const refresh = () =>
      setSaved(meta ? savedListIds().includes(meta.movie.id) : false);
    refresh();
    return subscribeList(refresh);
  }, [meta]);

  const movie = meta?.movie ?? null;
  const similar = meta?.similar ?? [];
  const art = movie ? optimizedImage(movie.backdrop || movie.poster, 1280) : "";
  const episodesPerSeason = movie?.episodes_per_season ?? 12;
  const episodeCount = Math.min(Math.max(episodesPerSeason, 1), 24);
  const episodes = Array.from(
    { length: episodeCount },
    (_, index) => index + 1
  );

  const play = () => {
    if (!movie) return;
    navigate(
      buildWatchPath(movie.providerId || movie.id, {
        mediaType: movie.mediaType,
        season: movie.mediaType === "tv" ? season : undefined,
        episode: movie.mediaType === "tv" ? resumeEpisode || 1 : undefined,
      })
    );
  };

  const toggle = () => {
    if (!movie) return;
    const { saved: next } = toggleListSave({
      id: movie.id,
      title: movie.title,
      year: movie.year,
      poster: movie.poster,
      providerId: movie.providerId,
      backdrop: movie.backdrop,
      mediaType: movie.mediaType,
      score: movie.score,
    });
    setSaved(next);
  };

  const similarTiles = similar.map(similarTile);

  const metaLine = movie
    ? [
        movie.year,
        movie.runtime
          ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
          : null,
        movie.genre?.[0],
        movie.score ? `★ ${movie.score.toFixed(2)}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      {status === "loading" ? (
        <div
          style={{
            padding: mobile ? 16 : 56,
            color: "#9B958C",
            fontSize: 15,
          }}
        >
          Loading…
        </div>
      ) : status === "missing" || !movie ? (
        <div style={{ padding: mobile ? "48px 16px" : "64px 56px" }}>
          <div className="k">NOT IN THE CATALOGUE</div>
          <h1
            className="d"
            style={{ fontSize: mobile ? 30 : 44, margin: "0 0 16px" }}
          >
            That title isn’t here.
          </h1>
          <Btn variant="sec" onClick={() => navigate("/")}>
            Back to the catalogue
          </Btn>
        </div>
      ) : (
        <>
          <section
            style={{
              display: "grid",
              gridTemplateColumns: mobile ? "1fr" : "1.5fr 1fr",
              gap: mobile ? 20 : 64,
              padding: mobile ? "8px 16px 32px" : "32px 56px 56px",
              alignItems: "start",
            }}
          >
            <div
              style={{
                aspectRatio: "16/9",
                borderRadius: 6,
                background: "#2A1F25",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {art ? (
                <img
                  src={art}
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
                onClick={() => setMuted(value => !value)}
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

            <div>
              <div className="k">
                {movie.mediaType === "tv" ? "SERIES" : "FILM"}
              </div>
              <h1
                className="d"
                style={{
                  fontSize: mobile ? 30 : movie.mediaType === "tv" ? 31 : 33,
                  lineHeight: 0.98,
                  margin: "0 0 14px",
                }}
              >
                {movie.title}
              </h1>
              <div style={{ color: "#9B958C", marginBottom: 18 }}>
                {metaLine}
              </div>
              {movie.synopsis ? (
                <p
                  style={{
                    fontSize: mobile ? 15 : 17,
                    lineHeight: 1.6,
                    margin: "0 0 26px",
                  }}
                >
                  {movie.synopsis}
                </p>
              ) : null}

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 32,
                  flexWrap: "wrap",
                }}
              >
                <Btn variant="pri" onClick={play}>
                  <Icon name="PLAY" size={18} />
                  {movie.mediaType === "tv"
                    ? `Play S${season} E${resumeEpisode || 1}`
                    : "Play"}
                </Btn>
                <Btn
                  variant="sec"
                  icon={saved ? "CHK" : "PLUS"}
                  onClick={toggle}
                >
                  My List
                </Btn>
                <Btn
                  variant="sec"
                  icon="DL"
                  onClick={() => navigate("/downloads")}
                >
                  {mobile ? "" : "Download"}
                </Btn>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div className="k" style={{ marginBottom: 8 }}>
                  WATCH ON OTHER SITES
                </div>
                <ExternalWatchLinks title={movie.title} />
              </div>

              {movie.director ? (
                <div
                  className="ln"
                  style={{ padding: "14px 0", display: "flex", gap: 24 }}
                >
                  <span className="k" style={{ width: 110, margin: 0 }}>
                    DIRECTED BY
                  </span>
                  <span>{movie.director}</span>
                </div>
              ) : null}
              {movie.cast?.length ? (
                <div
                  className="ln"
                  style={{ padding: "14px 0", display: "flex", gap: 24 }}
                >
                  <span className="k" style={{ width: 110, margin: 0 }}>
                    STARRING
                  </span>
                  <span>{movie.cast.slice(0, 4).join(", ")}</span>
                </div>
              ) : null}

              {movie.mediaType === "tv" ? (
                <div style={{ marginTop: 24 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <SectionHead icon="EPI" style={{ flex: 1, margin: 0 }}>
                      Episodes
                    </SectionHead>
                    <select
                      className="s"
                      aria-label="Season"
                      value={String(season)}
                      onChange={event => setSeason(Number(event.target.value))}
                    >
                      {Array.from(
                        { length: Math.max(1, movie.seasons ?? 1) },
                        (_, index) => index + 1
                      ).map(value => (
                        <option key={value} value={value}>
                          Season {value}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    style={{
                      maxHeight: mobile ? undefined : 420,
                      overflow: "auto",
                    }}
                  >
                    {episodes.map(episode => (
                      <button
                        key={episode}
                        type="button"
                        onClick={() =>
                          navigate(
                            buildWatchPath(movie.providerId || movie.id, {
                              mediaType: "tv",
                              season,
                              episode,
                            })
                          )
                        }
                        className="ln"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          padding: "14px 0",
                          width: "100%",
                          background: "none",
                          border: 0,
                          borderBottom: "1px solid #1E1D20",
                          color: "#F2EFE9",
                          textAlign: "left",
                        }}
                      >
                        <span
                          style={{ width: 20, color: "#9B958C", fontSize: 14 }}
                        >
                          {episode}
                        </span>
                        <div
                          style={{
                            width: 128,
                            aspectRatio: "16/9",
                            borderRadius: 4,
                            background: "#2A2528",
                            position: "relative",
                            flex: "none",
                            overflow: "hidden",
                          }}
                        >
                          {art ? (
                            <img
                              src={art}
                              alt=""
                              loading="lazy"
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                opacity: 0.6,
                              }}
                            />
                          ) : null}
                        </div>
                        <span style={{ flex: 1 }}>Episode {episode}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <section style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
            <SectionHead icon="GRID">More like this</SectionHead>
            {similarTiles.length === 0 ? (
              <EmptyGrid>No similar titles yet.</EmptyGrid>
            ) : mobile ? (
              <HoverRow
                items={similarTiles}
                onInfo={item => item.href && navigate(item.href)}
              />
            ) : (
              <HoverRow
                items={similarTiles}
                onPlay={item => item.href && navigate(item.href)}
                onInfo={item => item.href && navigate(item.href)}
              />
            )}
          </section>
        </>
      )}

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
