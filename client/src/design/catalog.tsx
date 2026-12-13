import type { CSSProperties, ReactNode } from "react";
import { Link } from "wouter";
import { Icon, type IconName } from "./Icon";
import { Poster, Select, type MediaTile } from "./ui";

/** The search field shared by Explore, Genres, Collections and Search. */
export function SearchInput({
  value,
  onChange,
  onSubmit,
  autoFocus,
  style,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div style={{ position: "relative", flex: 1, ...style }}>
      <span
        style={{
          position: "absolute",
          left: 16,
          top: "50%",
          transform: "translateY(-50%)",
          color: "#9B958C",
          display: "flex",
        }}
      >
        <Icon name="SEARCH" size={20} />
      </span>
      <input
        aria-label="Search titles"
        placeholder="Search titles"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSubmit?.();
        }}
        style={{
          width: "100%",
          boxSizing: "border-box",
          height: 48,
          padding: "0 16px 0 46px",
          borderRadius: 6,
          border: 0,
          background: "#17151A",
          color: "#F2EFE9",
          font: "500 15px Archivo,sans-serif",
          margin: 0,
          outline: "none",
        }}
      />
    </div>
  );
}

export function FilterButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      className="ib"
      aria-label="Filters"
      onClick={onClick}
      style={{ background: "#17151A", borderRadius: 6, width: 48, height: 48 }}
    >
      <Icon name="FILTER" size={20} />
    </button>
  );
}

/** Desktop Browse / Genres / Collections tab strip. */
export function BrowseTabs({ active }: { active: "browse" | "genres" | "collections" }) {
  const tabs = [
    { key: "browse", label: "Browse", href: "/explore", icon: "NAV:Explore" as IconName },
    { key: "genres", label: "Genres", href: "/genres", icon: "BOLT" as IconName },
    { key: "collections", label: "Collections", href: "/collections", icon: "STACK" as IconName },
  ];
  return (
    <div style={{ display: "flex", gap: 28 }}>
      {tabs.map((tab) => {
        const on = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: on ? "#F2EFE9" : undefined,
              borderBottom: on ? "2px solid #FF4D2E" : "2px solid transparent",
              paddingBottom: 6,
            }}
          >
            <Icon name={tab.icon} size={18} />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

export type ChipOption = { label: string; value: string; icon?: IconName };

/** Horizontal chip row (Explore filters / phone browse shortcuts). */
export function ChipRow({
  options,
  active,
  onChange,
  hrefFor,
  style,
}: {
  options: ChipOption[];
  active: string;
  onChange?: (value: string) => void;
  hrefFor?: (value: string) => string;
  style?: CSSProperties;
}) {
  return (
    <div style={{ display: "flex", gap: 8, overflow: "hidden", ...style }}>
      {options.map((option) => {
        const on = option.value === active;
        const inner = (
          <>
            {option.icon ? <Icon name={option.icon} size={16} /> : null}
            {option.label}
          </>
        );
        const base: CSSProperties = {
          display: "flex",
          alignItems: "center",
          gap: 6,
          height: 36,
          padding: "0 12px",
          borderRadius: 6,
          flex: "none",
          fontSize: 13,
          background: on ? "#F2EFE9" : "#17151A",
          color: on ? "#0A0A0B" : "#B9B3AA",
          border: 0,
        };
        if (hrefFor) {
          return (
            <Link key={option.value} href={hrefFor(option.value)} style={base}>
              {inner}
            </Link>
          );
        }
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange?.(option.value)}
            style={base}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/** Today / This week, All / Movies / Shows, or any small two-or-three toggle. */
export function Segmented({
  options,
  value,
  onChange,
  style,
  buttonStyle,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  style?: CSSProperties;
  buttonStyle?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        gap: 4,
        padding: 4,
        background: "#17151A",
        borderRadius: 8,
        ...style,
      }}
    >
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            style={{
              border: 0,
              borderRadius: 6,
              height: 36,
              padding: "0 16px",
              fontSize: 14,
              background: on ? "#F2EFE9" : "none",
              color: on ? "#0A0A0B" : "#9B958C",
              ...buttonStyle,
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export type SortKey = "popular" | "newest" | "rating";

const SORT_TO_CATALOG: Record<SortKey, "trending" | "year" | "rating"> = {
  popular: "trending",
  newest: "year",
  rating: "rating",
};

export function sortToCatalog(value: SortKey) {
  return SORT_TO_CATALOG[value];
}

export function SortSelect({
  value,
  onChange,
  style,
}: {
  value: SortKey;
  onChange: (value: SortKey) => void;
  style?: CSSProperties;
}) {
  return (
    <Select
      label="Sort"
      value={value}
      onChange={(next) => onChange(next as SortKey)}
      style={style}
    >
      <option value="popular">Popular</option>
      <option value="newest">Newest</option>
      <option value="rating">Rating</option>
    </Select>
  );
}

/** A plain poster grid. Callers pick the column count per breakpoint. */
export function PosterGrid({
  items,
  columns = 6,
  gap = 14,
  padding,
  posterFontSize,
}: {
  items: MediaTile[];
  columns?: number;
  gap?: number;
  padding?: CSSProperties["padding"];
  posterFontSize?: number;
}) {
  const style: CSSProperties = {
    display: "grid",
    gap,
    gridTemplateColumns: `repeat(${columns},1fr)`,
    padding,
  };
  return (
    <div style={style}>
      {items.map((item) => (
        <Link key={item.key} href={item.href ?? "#"} aria-label={item.title}>
          <Poster
            title={item.title}
            src={item.poster}
            style={posterFontSize ? { fontSize: posterFontSize } : undefined}
          />
        </Link>
      ))}
    </div>
  );
}

/** Top-10 numbered grid: big outlined numerals beside the poster. */
export function NumberedGrid({
  items,
  columns = 5,
  numberSize = 104,
  posterWidth = 170,
  gap = "28px 24px",
  padding,
}: {
  items: MediaTile[];
  columns?: number;
  numberSize?: number;
  posterWidth?: number;
  gap?: string;
  padding?: CSSProperties["padding"];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns},1fr)`,
        gap,
        padding,
      }}
    >
      {items.map((item, index) => (
        <Link
          key={item.key}
          href={item.href ?? "#"}
          style={{
            display: "flex",
            alignItems: "flex-end",
            color: "inherit",
          }}
        >
          <span
            className="d"
            style={{
              fontSize: numberSize,
              lineHeight: 0.8,
              color: "transparent",
              WebkitTextStroke: "2px #4A464D",
              marginRight: -14,
            }}
          >
            {index + 1}
          </span>
          <Poster
            title={item.title}
            src={item.poster}
            style={{ width: posterWidth, flex: "none" }}
          />
        </Link>
      ))}
    </div>
  );
}

export function EmptyGrid({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        padding: "48px 16px",
        textAlign: "center",
        color: "#9B958C",
        fontSize: 15,
      }}
    >
      {children}
    </div>
  );
}

export type GenreCard = { name: string; slug: string; color: string; icon: IconName };

/** The 12 genre tiles, in handoff order and colour. */
export const GENRE_CARDS: GenreCard[] = [
  { name: "Action", slug: "action", color: "#4A1D22", icon: "BOLT" },
  { name: "Adventure", slug: "adventure", color: "#5A3E1B", icon: "NAV:Explore" },
  { name: "Animation", slug: "animation", color: "#2B3560", icon: "PLAY" },
  { name: "Comedy", slug: "comedy", color: "#5A4A1B", icon: "SMILE" },
  { name: "Crime", slug: "crime", color: "#2A2528", icon: "SEARCH" },
  { name: "Drama", slug: "drama", color: "#4A2B55", icon: "HEART" },
  { name: "Family", slug: "family", color: "#1F3A2E", icon: "FAMILY" },
  { name: "Horror", slug: "horror", color: "#2A1F25", icon: "GHOST" },
  { name: "Mystery", slug: "mystery", color: "#1D3A52", icon: "QUESTION" },
  { name: "Romance", slug: "romance", color: "#5A2B3A", icon: "HEART" },
  { name: "Sci-Fi", slug: "sci-fi", color: "#1D4A52", icon: "STAR" },
  { name: "Thriller", slug: "thriller", color: "#3A2A2E", icon: "EYE" },
];

export function GenreGrid({
  onSelect,
  columns = 4,
  padding,
}: {
  onSelect?: (slug: string) => void;
  columns?: number;
  padding?: CSSProperties["padding"];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns},1fr)`,
        gap: 14,
        padding,
      }}
    >
      {GENRE_CARDS.map((genre) => (
        <button
          key={genre.slug}
          type="button"
          onClick={() => onSelect?.(genre.slug)}
          style={{
            aspectRatio: "16/9",
            borderRadius: 6,
            background: genre.color,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "flex-start",
            color: "#F2EFE9",
            border: 0,
            textAlign: "left",
          }}
        >
          <Icon name={genre.icon} size={26} />
          <span className="d" style={{ fontSize: 22 }}>
            {genre.name}
          </span>
        </button>
      ))}
    </div>
  );
}

/** The four-poster fan used by collection cards. */
export function CollectionStack({
  posters,
  colors,
  height = 225,
}: {
  posters?: (string | null | undefined)[];
  colors?: string[];
  height?: number;
}) {
  const shades = colors ?? ["#1F3A2E", "#5A3E1B", "#4A1D22", "#1D4A52"];
  return (
    <div style={{ position: "relative", height }}>
      {shades.map((color, index) => {
        const src = posters?.[index];
        return (
          <div
            key={index}
            className="pt"
            style={{
              position: "absolute",
              left: index * 86,
              top: 0,
              width: 150,
              background: color,
              boxShadow: "-8px 0 16px #0008",
            }}
          >
            {src ? <img src={src} alt="" loading="lazy" /> : null}
          </div>
        );
      })}
    </div>
  );
}
