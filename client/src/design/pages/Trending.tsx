import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  ChipRow,
  EmptyGrid,
  NumberedGrid,
  Segmented,
} from "../catalog";
import { HoverRow, MobileShelf, SectionHead } from "../ui";
import { movieTile, tilePlayHref } from "../movieTile";

const QUICK_LINKS = [
  { label: "Explore", value: "/explore" },
  { label: "Trending", value: "/trending" },
  { label: "Shows", value: "/shows" },
  { label: "Genres", value: "/genres" },
  { label: "Collections", value: "/collections" },
  { label: "My List", value: "/list" },
];

export default function Trending() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const { filtered } = useCatalog();
  const [range, setRange] = useState("today");

  const ranked = useMemo(() => {
    const items = [...filtered];
    if (range === "week") {
      items.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    } else {
      items.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    }
    return items;
  }, [filtered, range]);

  const top = ranked.slice(0, 10);
  const rising = ranked.slice(10, 16);
  const topTiles = top.map((movie) => movieTile(movie));
  const risingTiles = rising.map((movie) => movieTile(movie));

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      {mobile ? (
        <ChipRow
          options={QUICK_LINKS}
          active="/trending"
          hrefFor={(value) => value}
          style={{ padding: "0 16px" }}
        />
      ) : null}

      <div style={{ padding: mobile ? "14px 16px 4px" : "24px 56px 8px" }}>
        <Segmented
          options={[
            { label: "Today", value: "today" },
            { label: "This week", value: "week" },
          ]}
          value={range}
          onChange={setRange}
        />
      </div>

      <section style={{ padding: mobile ? "16px 16px 0" : "24px 56px 48px" }}>
        <SectionHead
          icon="NAV:Trending"
          style={mobile ? { fontSize: 18, marginBottom: 10 } : undefined}
        >
          Top 10
        </SectionHead>
        {topTiles.length === 0 ? (
          <EmptyGrid>No trending titles yet.</EmptyGrid>
        ) : (
          <NumberedGrid
            items={topTiles}
            columns={mobile ? 2 : 5}
            numberSize={mobile ? 64 : 104}
            posterWidth={mobile ? 100 : 170}
            gap={mobile ? "16px 8px" : "28px 24px"}
          />
        )}
      </section>

      {risingTiles.length ? (
        <section style={{ padding: mobile ? "24px 16px 96px" : "0 56px 64px" }}>
          <SectionHead
            icon="NAV:Explore"
            style={mobile ? { fontSize: 18 } : undefined}
          >
            Rising
          </SectionHead>
          {mobile ? (
            <MobileShelf items={risingTiles} onInfo={(item) => item.href && navigate(item.href)} />
          ) : (
            <HoverRow
              items={risingTiles}
              onPlay={(item) => {
                const movie = ranked.find(
                  (m) => String(m.providerId || m.id) === String(item.key),
                );
                if (movie) navigate(tilePlayHref(movie));
              }}
              onInfo={(item) => item.href && navigate(item.href)}
            />
          )}
        </section>
      ) : null}

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
