import { useEffect } from "react";
import { useParams } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { collectionBySlug } from "@/lib/collections";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import { EmptyGrid, FilterButton, PosterGrid, SearchInput } from "../catalog";
import { movieTile } from "../movieTile";

export default function CollectionDetail() {
  const mobile = useIsMobile();
  const params = useParams<{ slug?: string }>();
  const collection = collectionBySlug(params.slug ?? "");
  const { filtered, loading, search, setSearch, setGenre, setMediaType } = useCatalog();

  useEffect(() => {
    if (!collection) return;
    setGenre(collection.genre);
    setMediaType(collection.mediaType === "all" ? "all" : collection.mediaType);
  }, [collection, setGenre, setMediaType]);

  if (!collection) {
    return (
      <div className="p" style={{ width: "100%" }}>
        {mobile ? <MobileTopBar /> : <SiteHeader />}
        <EmptyGrid>Collection not found.</EmptyGrid>
        {mobile ? <BottomTabs /> : null}
      </div>
    );
  }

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

      <header
        style={{
          padding: mobile ? "0 16px 20px" : "0 56px 28px",
          maxWidth: 760,
        }}
      >
        <div className="k">COLLECTION</div>
        <h1
          className="d"
          style={{
            fontSize: mobile ? 28 : 40,
            lineHeight: 1,
            margin: "0 0 12px",
          }}
        >
          {collection.title}
        </h1>
        <p style={{ margin: 0, color: "#9B958C", fontSize: 15, lineHeight: 1.5 }}>
          {collection.description}
        </p>
      </header>

      <div style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
        {!loading && filtered.length === 0 ? (
          <EmptyGrid>No titles in this collection yet.</EmptyGrid>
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
