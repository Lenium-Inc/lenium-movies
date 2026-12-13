import type { CSSProperties, ReactNode } from "react";

/**
 * The handoff's inline SVG icon set (icons.json). Every icon is a 24×24 stroke
 * glyph; callers set the size (default 22) and keep `currentColor`. No icon
 * font, no lucide on redesigned screens.
 */
const PATHS: Record<string, ReactNode> = {
  PLAY: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  PAUSE: <path d="M8 5v14M16 5v14" />,
  PLUS: <path d="M12 5v14M5 12h14" />,
  DL: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  CHEV: <path d="M6 9l6 6 6-6" />,
  SND: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 9a4 4 0 0 1 0 6" />
    </>
  ),
  MUTE: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M17 9.5l5 5M22 9.5l-5 5" />
    </>
  ),
  SEARCH: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  USER: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5" />
    </>
  ),
  BACK: <path d="M15 5l-7 7 7 7" />,
  HEART: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  GEAR: (
    <>
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  UNDO: (
    <>
      <path d="M4 8v5h5" />
      <path d="M4.5 13a8 8 0 1 0 2-6" />
    </>
  ),
  PASS: <path d="M6 6l12 12M18 6L6 18" />,
  INFO: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  CCB: (
    <>
      <path d="M4 5h16v11H11l-4 4v-4H4z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
  CC: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M10 10.5a2.2 2.2 0 1 0 0 3M16.5 10.5a2.2 2.2 0 1 0 0 3" />
    </>
  ),
  EPI: (
    <>
      <rect x="3" y="9" width="18" height="11" rx="2" />
      <path d="M6 5.5h12M8.5 2.5h7" />
    </>
  ),
  FS: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  CHK: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  AUD: <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />,
  "NAV:Home": <path d="M4 11l8-7 8 7v9H4z" />,
  "NAV:Explore": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  "NAV:Trending": (
    <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.5 1 2 2 2 0-3-1-5 1-8z" />
  ),
  "NAV:Shows": (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M8 21h8" />
    </>
  ),
  "NAV:Vyteenda": (
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  ),
  "NAV:My List": <path d="M6 4h12v16l-6-4-6 4z" />,
  "NAV:Downloads": <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  FILTER: <path d="M4 6h16M7 12h10M10 18h4" />,
  BOLT: <path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  SMILE: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.5a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  FAMILY: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M3.5 19c.5-3.5 3-5 5.5-5s5 1.5 5.5 5M15.5 14.5c2.5-.3 4.5 1 5 4.5" />
    </>
  ),
  GHOST: (
    <>
      <path d="M6 20V10a6 6 0 0 1 12 0v10l-3-2-3 2-3-2z" />
      <path d="M10 10h.01M14 10h.01" />
    </>
  ),
  QUESTION: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
    </>
  ),
  STAR: <path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z" />,
  EYE: (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  STACK: (
    <>
      <rect x="3" y="8" width="14" height="12" rx="2" />
      <path d="M7 5h14v12" />
    </>
  ),
  GRID: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1" />
      <rect x="13" y="4" width="7" height="7" rx="1" />
      <rect x="4" y="13" width="7" height="7" rx="1" />
      <rect x="13" y="13" width="7" height="7" rx="1" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

type IconProps = {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  style?: CSSProperties;
  className?: string;
};

export function Icon({
  name,
  size = 22,
  strokeWidth = 1.8,
  style,
  className,
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}

/** The ±10s circular arrows used by the player, which carry a numeral. */
export function SkipIcon({
  direction,
  size = 56,
}: {
  direction: "back" | "forward";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "back" ? (
        <>
          <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
          <path d="M3.5 4v4.5H8" />
        </>
      ) : (
        <>
          <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" />
          <path d="M20.5 4v4.5H16" />
        </>
      )}
      <text
        x="12"
        y="15"
        fontSize="7"
        fontWeight="700"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
      >
        10
      </text>
    </svg>
  );
}
