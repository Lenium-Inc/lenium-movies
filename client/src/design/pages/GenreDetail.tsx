import { useEffect } from "react";
import { useParams } from "wouter";
import { genreFilterOptions, useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { genreLabelFromSlug } from "@/lib/collections";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { EmptyGrid, FilterButton, PosterGrid, SearchInput } from "../catalog";
import { SectionHead } from "../ui";
import { movieTile } from "../movieTile";

export default function GenreDetail() {
  const mobile = useIsMobile();
  const params = useParams<{ genre?: string }>();
  const label = genreLabelFromSlug(params.genre ?? "", genreFilterOptions);
  const { filtered, loading, search, setSearch, setGenre } = useCatalog();

  useEffect(() => {
    setGenre(label && label !== "All" ? label : "All");
  }, [label, setGenre]);

  const title = label && label !== "All" ? label : "Genres";

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? <MobileTopBar /> : <SiteHeader />}

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          padding: mobile ? "0 16px 16px" : "24px 56px 20px",
        }}
      >
        <SearchInput value={search} onChange={setSearch} />
        <FilterButton />
      </div>

      <section style={{ padding: mobile ? "0 16px 20px" : "0 56px 24px" }}>
        <SectionHead style={mobile ? { fontSize: 18 } : { fontSize: 22 }}>
          {title}
        </SectionHead>
      </section>

      <div style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
        {!loading && filtered.length === 0 ? (
          <EmptyGrid>No {title.toLowerCase()} titles yet.</EmptyGrid>
        ) : (
          <PosterGrid
            items={filtered.map((movie) => movieTile(movie))}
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
