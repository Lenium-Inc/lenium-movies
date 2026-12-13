import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { Link } from "wouter";
import { Icon, type IconName } from "./Icon";

type ButtonVariant = "pri" | "sec" | "acc";

export function Btn({
  variant = "sec",
  children,
  icon,
  onClick,
  href,
  style,
  type = "button",
  disabled,
  title,
}: {
  variant?: ButtonVariant;
  children: ReactNode;
  icon?: IconName;
  onClick?: MouseEventHandler;
  href?: string;
  style?: CSSProperties;
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
}) {
  const className = `btn ${variant}`;
  const inner = (
    <>
      {icon ? <Icon name={icon} size={18} /> : null}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={className} style={style} title={title}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type={type}
      className={className}
      style={style}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {inner}
    </button>
  );
}

export function IconBtn({
  label,
  icon,
  active,
  onClick,
  href,
  style,
  size = 22,
  children,
}: {
  label: string;
  icon?: IconName;
  active?: boolean;
  onClick?: MouseEventHandler;
  href?: string;
  style?: CSSProperties;
  size?: number;
  children?: ReactNode;
}) {
  const merged: CSSProperties = {
    ...(active ? { background: "#FFFFFF26" } : null),
    ...style,
  };
  const inner = children ?? (icon ? <Icon name={icon} size={size} /> : null);
  if (href) {
    return (
      <Link href={href} className="ib" aria-label={label} style={merged}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className="ib"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      style={merged}
    >
      {inner}
    </button>
  );
}

export function CircleBtn({
  label,
  icon,
  filled,
  onClick,
  style,
  size = 18,
  children,
  title,
}: {
  label: string;
  icon?: IconName;
  filled?: boolean;
  onClick?: MouseEventHandler;
  style?: CSSProperties;
  size?: number;
  children?: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={filled ? "cb f" : "cb"}
      aria-label={label}
      title={title}
      onClick={onClick}
      style={style}
    >
      {children ?? (icon ? <Icon name={icon} size={size} /> : null)}
    </button>
  );
}

export function SectionHead({
  icon,
  children,
  style,
}: {
  icon?: IconName;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <h2 className="hi" style={style}>
      {icon ? <Icon name={icon} size={18} /> : null}
      {children}
    </h2>
  );
}

export function Select({
  label,
  value,
  onChange,
  children,
  style,
}: {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <select
      className="s"
      aria-label={label}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      style={style}
    >
      {children}
    </select>
  );
}

export function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange?: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={on ? "tg on" : "tg"}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange?.(!on)}
    >
      <i />
    </button>
  );
}

export function Poster({
  title,
  src,
  style,
  children,
  onClick,
}: {
  title: string;
  src?: string | null;
  style?: CSSProperties;
  children?: ReactNode;
  onClick?: MouseEventHandler;
}) {
  return (
    <div className="pt" style={style} onClick={onClick}>
      {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : null}
      <span>{title}</span>
      {children}
    </div>
  );
}

export type MediaTile = {
  key: string | number;
  title: string;
  poster?: string | null;
  href?: string;
  /** 0–100 for continue-watching progress. */
  progress?: number;
};

/**
 * The hover row: a CSS-only expanding row of poster tiles. On phone the same
 * data renders as a horizontal scroller (`MobileRow`) instead.
 */
export function HoverRow({
  items,
  onPlay,
  onAdd,
  onDownload,
  onInfo,
}: {
  items: MediaTile[];
  onPlay?: (item: MediaTile) => void;
  onAdd?: (item: MediaTile) => void;
  onDownload?: (item: MediaTile) => void;
  onInfo?: (item: MediaTile) => void;
}) {
  return (
    <div className="row">
      {items.map((item, index) => (
        <div className={index === 0 ? "it on" : "it"} key={item.key}>
          <Poster title={item.title} src={item.poster}>
            <div className="pv">
              <CircleBtn
                filled
                label="Play"
                icon="PLAY"
                onClick={() => onPlay?.(item)}
              />
              <CircleBtn
                label="Add to My List"
                icon="PLUS"
                onClick={() => onAdd?.(item)}
              />
              <CircleBtn
                label="Download"
                icon="DL"
                onClick={() => onDownload?.(item)}
              />
              <span style={{ flex: 1 }} />
              <CircleBtn
                label="More info"
                icon="CHEV"
                onClick={() => onInfo?.(item)}
              />
            </div>
            <i className="tr" />
          </Poster>
          <span className="nm">{item.title}</span>
        </div>
      ))}
    </div>
  );
}

/** Phone shelf: fixed-width tiles in a horizontal scroller. */
export function MobileShelf({
  items,
  width = 116,
  onInfo,
}: {
  items: MediaTile[];
  width?: number;
  onInfo?: (item: MediaTile) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 10, overflow: "hidden" }}>
      {items.map((item) => (
        <div key={item.key} style={{ width, flex: "none" }}>
          <Poster
            title={item.title}
            src={item.poster}
            style={{ fontSize: 13, padding: 10 }}
            onClick={() => onInfo?.(item)}
          />
        </div>
      ))}
    </div>
  );
}

/** Episode list row: number, 16:9 thumb, name, optional now-playing bars. */
export function EpisodeRow({
  number,
  name,
  thumb,
  active,
  progress,
  onClick,
}: {
  number: number;
  name: string;
  thumb?: string | null;
  active?: boolean;
  progress?: number;
  onClick?: MouseEventHandler;
}) {
  return (
    <button
      type="button"
      className="ln"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        width: "100%",
        background: "none",
        border: 0,
        borderBottom: "1px solid #1E1D20",
        padding: "14px 0",
        textAlign: "left",
        color: "#F2EFE9",
      }}
    >
      <span style={{ width: 18, color: "#9B958C", fontSize: 14 }}>{number}</span>
      <span
        style={{
          width: 120,
          aspectRatio: "16/9",
          borderRadius: 6,
          background: "#222124",
          overflow: "hidden",
          position: "relative",
          flex: "none",
        }}
      >
        {thumb ? (
          <img
            src={thumb}
            alt=""
            loading="lazy"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
        {typeof progress === "number" ? (
          <i
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              height: 3,
              width: `${Math.min(100, Math.max(0, progress))}%`,
              background: "#FF4D2E",
            }}
          />
        ) : null}
      </span>
      <span style={{ flex: 1, fontSize: 15 }}>{name}</span>
      {active ? (
        <span className="eq" aria-label="Now playing">
          <i />
          <i />
          <i />
        </span>
      ) : null}
    </button>
  );
}
