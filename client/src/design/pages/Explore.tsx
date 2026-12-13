import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { genreFilterOptions, useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  BrowseTabs,
  ChipRow,
  EmptyGrid,
  FilterButton,
  PosterGrid,
  SearchInput,
  SortSelect,
  type SortKey,
  sortToCatalog,
} from "../catalog";
import { movieTile } from "../movieTile";
import type { MediaTypeFilter } from "@/hooks/useCatalog";

const QUICK_LINKS = [
  { label: "Explore", value: "/explore" },
  { label: "Trending", value: "/trending" },
  { label: "Shows", value: "/shows" },
  { label: "Genres", value: "/genres" },
  { label: "Collections", value: "/collections" },
  { label: "My List", value: "/list" },
];

export default function Explore() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();
  const {
    filtered,
    loading,
    search,
    setSearch,
    genre,
    setGenre,
    mediaType,
    setMediaType,
    setSort,
  } = useCatalog();
  const [sortKey, setSortKey] = useState<SortKey>("popular");

  const tiles = useMemo(() => filtered.map((movie) => movieTile(movie)), [filtered]);

  const genreOptions = useMemo(
    () => [
      { label: "All genres", value: "All" },
      ...genreFilterOptions.slice(1).map((label) => ({ label, value: label })),
    ],
    [],
  );

  const onSort = (value: SortKey) => {
    setSortKey(value);
    setSort(sortToCatalog(value));
  };

  const grid = (
    <PosterGrid
      items={tiles}
      columns={mobile ? 3 : 6}
      gap={mobile ? 10 : 14}
      padding={mobile ? "0 16px 96px" : "0 56px 64px"}
      posterFontSize={mobile ? 12 : undefined}
    />
  );

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? (
        <MobileTopBar />
      ) : (
        <SiteHeader />
      )}

      {mobile ? (
        <>
          <div style={{ display: "flex", gap: 8, padding: "0 16px 12px" }}>
            <SearchInput
              value={search}
              onChange={setSearch}
              onSubmit={() => navigate(`/search?q=${encodeURIComponent(search)}`)}
            />
            <FilterButton onClick={() => navigate("/genres")} />
          </div>
          <ChipRow
            options={QUICK_LINKS}
            active="/explore"
            hrefFor={(value) => value}
            style={{ padding: "0 16px" }}
          />
          <div style={{ height: 14 }} />
        </>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              padding: "24px 56px 20px",
            }}
          >
            <SearchInput
              value={search}
              onChange={setSearch}
              onSubmit={() => navigate(`/search?q=${encodeURIComponent(search)}`)}
            />
            <FilterButton onClick={() => navigate("/genres")} />
            <SortSelect value={sortKey} onChange={onSort} style={{ height: 48 }} />
          </div>
          <div style={{ padding: "0 56px 20px" }}>
            <BrowseTabs active="browse" />
          </div>
          <div style={{ padding: "0 56px 12px" }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(
                [
                  { label: "All", value: "all" },
                  { label: "Movies", value: "movie" },
                  { label: "Shows", value: "tv" },
                ] as { label: string; value: MediaTypeFilter }[]
              ).map((option) => {
                const on = mediaType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setMediaType(option.value)}
                    style={{
                      height: 36,
                      padding: "0 14px",
                      borderRadius: 6,
                      border: 0,
                      fontSize: 14,
                      background: on ? "#F2EFE9" : "#17151A",
                      color: on ? "#0A0A0B" : "#B9B3AA",
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ padding: "0 56px 24px" }}>
            <ChipRow
              options={genreOptions}
              active={genre}
              onChange={setGenre}
            />
          </div>
        </>
      )}

      {!loading && tiles.length === 0 ? (
        <EmptyGrid>No titles match those filters yet.</EmptyGrid>
      ) : (
        grid
      )}

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
