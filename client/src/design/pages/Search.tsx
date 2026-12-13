import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useCatalog } from "@/hooks/useCatalog";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, SiteHeader } from "../Layout";
import { EmptyGrid, PosterGrid, SearchInput, Segmented } from "../catalog";
import { Icon } from "../Icon";
import { movieTile } from "../movieTile";

export default function Search() {
  const mobile = useIsMobile();
  const search = useSearch();
  const [, navigate] = useLocation();
  const query = useMemo(() => new URLSearchParams(search).get("q") ?? "", [search]);

  const { filtered, loading, setSearch } = useCatalog();
  const [input, setInput] = useState(query);
  const [media, setMedia] = useState("all");

  useEffect(() => {
    setInput(query);
    setSearch(query);
  }, [query, setSearch]);

  useEffect(() => {
    return () => setSearch("");
  }, [setSearch]);

  const results = useMemo(() => {
    if (media === "movie") return filtered.filter((movie) => movie.mediaType === "movie");
    if (media === "tv") return filtered.filter((movie) => movie.mediaType === "tv");
    return filtered;
  }, [filtered, media]);

  const submit = () => navigate(`/search?q=${encodeURIComponent(input)}`);

  return (
    <div className="p" style={{ width: "100%" }}>
      {mobile ? null : <SiteHeader />}

      {mobile ? (
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            padding: "12px 16px",
          }}
        >
          <button
            type="button"
            className="ib"
            aria-label="Back"
            onClick={() => navigate("/")}
          >
            <Icon name="BACK" size={22} />
          </button>
          <SearchInput
            value={input}
            onChange={setInput}
            onSubmit={submit}
            autoFocus
          />
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            padding: "24px 56px 20px",
          }}
        >
          <SearchInput value={input} onChange={setInput} onSubmit={submit} />
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: mobile ? "8px 16px 16px" : "0 56px 20px",
        }}
      >
        <h2 className="hi" style={{ margin: 0, flex: 1 }}>
          <Icon name="SEARCH" size={18} />
          Results
          <span style={{ color: "#9B958C", fontWeight: 500 }}>
            {results.length}
          </span>
        </h2>
        <Segmented
          options={[
            { label: "All", value: "all" },
            { label: "Movies", value: "movie" },
            { label: "Shows", value: "tv" },
          ]}
          value={media}
          onChange={setMedia}
          buttonStyle={mobile ? { height: 32, padding: "0 12px", fontSize: 13 } : undefined}
        />
      </div>

      <div style={{ padding: mobile ? "0 16px 96px" : "0 56px 64px" }}>
        {!loading && results.length === 0 ? (
          <EmptyGrid>
            {query ? `No results for “${query}”.` : "Start typing to search the catalogue."}
          </EmptyGrid>
        ) : (
          <PosterGrid
            items={results.map((movie) => movieTile(movie))}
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
