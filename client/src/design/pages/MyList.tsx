import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { EmptyGrid, PosterGrid, Segmented, SortSelect, type SortKey } from "../catalog";
import { Icon } from "../Icon";
import { movieTile } from "../movieTile";

export default function MyList() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const { filtered, savedIds, loading } = useCatalog();
  const [media, setMedia] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");

  const saved = useMemo(() => {
    let items = filtered.filter((movie) => savedIds.includes(movie.id));
    if (media === "movie") items = items.filter((movie) => movie.mediaType === "movie");
    if (media === "tv") items = items.filter((movie) => movie.mediaType === "tv");
    items = [...items];
    if (sortKey === "rating") items.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    else if (sortKey === "popular") items.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    else items.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    return items;
  }, [filtered, savedIds, media, sortKey]);

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      <div
        style={{
          display: "flex",
          alignItems: mobile ? "flex-start" : "center",
          flexDirection: mobile ? "column" : "row",
          gap: mobile ? 14 : 16,
          padding: mobile ? "12px 16px 20px" : "32px 56px 24px",
        }}
      >
        <h2 className="hi" style={{ margin: 0, flex: 1 }}>
          <Icon name="NAV:My List" size={18} />
          My List
          <span style={{ color: "#9B958C", fontWeight: 500 }}>{saved.length}</span>
        </h2>
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            width: mobile ? "100%" : undefined,
            flexWrap: "wrap",
          }}
        >
          <Segmented
            options={[
              { label: "All", value: "all" },
              { label: "Movies", value: "movie" },
              { label: "Shows", value: "tv" },
            ]}
            value={media}
            onChange={setMedia}
          />
          <SortSelect value={sortKey} onChange={setSortKey} />
          <button
            type="button"
            className="ib"
            aria-label="Edit list"
            onClick={() => navigate("/explore")}
            style={{ background: "#17151A", borderRadius: 6 }}
          >
            <Icon name="GEAR" size={20} />
          </button>
        </div>
      </div>

      <div style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
        {!loading && saved.length === 0 ? (
          <EmptyGrid>
            Nothing saved yet.{" "}
            <Link href="/explore" style={{ color: "#FF4D2E" }}>
              Explore titles
            </Link>
          </EmptyGrid>
        ) : (
          <PosterGrid
            items={saved.map((movie) => movieTile(movie))}
            columns={mobile ? 3 : 6}
            gap={mobile ? 10 : 14}
            posterFontSize={mobile ? 12 : undefined}
          />
        )}
      </div>

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
