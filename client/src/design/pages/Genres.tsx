import { useLocation } from "wouter";
import { useIsMobile } from "@/hooks/useMobile";
import { BottomTabs, MobileTopBar, SiteHeader } from "../Layout";
import {
  BrowseTabs,
  FilterButton,
  GenreGrid,
  SearchInput,
} from "../catalog";

export default function Genres() {
  const mobile = useIsMobile();
  const [, navigate] = useLocation();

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
        <div style={{ padding: "0 56px 24px" }}>
          <BrowseTabs active="genres" />
        </div>
      ) : null}

      <GenreGrid
        columns={mobile ? 2 : 4}
        onSelect={(slug) => navigate(`/genres/${slug}`)}
        padding={mobile ? "0 16px 96px" : "0 56px 64px"}
      />

      {mobile ? <BottomTabs /> : null}
    </div>
  );
}
