import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { COLLECTIONS } from "@/lib/collections";
import { optimizedImage } from "@/lib/imageOptimize";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  BrowseTabs,
  CollectionStack,
  FilterButton,
  SearchInput,
} from "../catalog";
import { Icon } from "../Icon";

const SHADES = ["#1F3A2E", "#5A3E1B", "#4A1D22", "#1D4A52"];

export default function Collections() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const { filtered } = useCatalog();

  const cards = useMemo(
    () =>
      COLLECTIONS.map((collection) => {
        const matches = filtered.filter((movie) =>
          movie.genre.some(
            (value) =>
              value.toLowerCase() === collection.genre.toLowerCase(),
          ),
        );
        return {
          ...collection,
          count: matches.length,
          posters: matches
            .slice(0, 4)
            .map((movie) => optimizedImage(movie.poster, 300)),
        };
      }),
    [filtered],
  );

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          padding: mobile ? "0 16px 20px" : "24px 56px 20px",
        }}
      >
        <SearchInput value="" onChange={() => undefined} />
        <FilterButton onClick={() => navigate("/explore")} />
      </div>

      {!mobile ? (
        <div style={{ padding: "0 56px 32px" }}>
          <BrowseTabs active="collections" />
        </div>
      ) : null}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: mobile ? "1fr" : "repeat(3,1fr)",
          gap: mobile ? 28 : "48px 40px",
          padding: mobile ? "0 16px 96px" : "0 56px 64px",
        }}
      >
        {cards.map((card) => (
          <Link key={card.slug} href={`/collections/${card.slug}`} style={{ display: "block" }}>
            <CollectionStack
              posters={card.posters}
              colors={SHADES}
              height={mobile ? 160 : 225}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 14,
                color: "#F2EFE9",
                fontWeight: 600,
              }}
            >
              {card.title}
              <span style={{ flex: 1 }} />
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#9B958C",
                  fontWeight: 500,
                  fontSize: 14,
                }}
              >
                <Icon name="GRID" size={16} />
                {card.count}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
