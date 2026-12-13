import type { CSSProperties, ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";
import { HEADER_NAV, TAB_NAV, isActive } from "./nav";

export function Brand({ size = 22 }: { size?: number }) {
  return (
    <strong className="d" style={{ fontSize: size, whiteSpace: "nowrap" }}>
      Stream<span style={{ color: "#FF4D2E" }}>Vy</span>
    </strong>
  );
}

/** Root wrapper for every redesigned screen. Applies the `.p` design scope. */
export function Page({
  children,
  style,
  className,
}: {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div className={className ? `p ${className}` : "p"} style={{ width: "100%", ...style }}>
      {children}
    </div>
  );
}

/** Desktop header: 7 icon+label links, search, profile. */
export function SiteHeader() {
  const [pathname] = useLocation();
  return (
    <header className="hd">
      <Link href="/" aria-label="StreamVy home">
        <Brand size={22} />
      </Link>
      <nav style={{ display: "flex", gap: 24, flex: 1 }}>
        {HEADER_NAV.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                color: active ? "#F2EFE9" : undefined,
                borderBottom: active ? "2px solid #FF4D2E" : "2px solid transparent",
                paddingBottom: 6,
              }}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Link href="/search" className="ib" aria-label="Search">
        <Icon name="SEARCH" size={22} />
      </Link>
      <Link
        href="/profile"
        className="ib"
        aria-label="Profile"
        style={{ background: "#222124" }}
      >
        <Icon name="USER" size={22} />
      </Link>
    </header>
  );
}

/** Phone top bar: wordmark, spacer, optional right-hand controls. */
export function MobileTopBar({ right }: { right?: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: 56,
        padding: "0 8px 0 16px",
        boxSizing: "border-box",
      }}
    >
      <Link href="/" aria-label="StreamVy home">
        <Brand size={20} />
      </Link>
      <span style={{ flex: 1 }} />
      {right ?? (
        <Link href="/search" className="ib" aria-label="Search">
          <Icon name="SEARCH" size={22} />
        </Link>
      )}
    </div>
  );
}

/** Phone bottom tab bar. */
export function BottomTabs() {
  const [pathname] = useLocation();
  return (
    <nav
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: "flex",
        background: "#0A0A0B",
        borderTop: "1px solid #1E1D20",
        paddingBottom: "env(safe-area-inset-bottom, 8px)",
      }}
    >
      {TAB_NAV.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="ib"
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            style={{
              flex: 1,
              height: 56,
              borderRadius: 0,
              flexDirection: "column",
              gap: 2,
              fontSize: 11,
              fontWeight: 500,
              color: active ? "#F2EFE9" : "#9B958C",
            }}
          >
            <Icon name={item.icon} size={22} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Landing footer: legal links and copyright. */
export function SiteFooter({ style }: { style?: CSSProperties }) {
  return (
    <footer
      style={{
        display: "flex",
        gap: 28,
        padding: "32px 56px",
        borderTop: "1px solid #1E1D20",
        fontSize: 14,
        flexWrap: "wrap",
        ...style,
      }}
    >
      <span style={{ flex: 1, color: "#9B958C", minWidth: 120 }}>
        © StreamVy
      </span>
      <Link href="/terms">Terms</Link>
      <Link href="/privacy">Privacy</Link>
      <Link href="/dmca">Copyright &amp; DMCA</Link>
      <Link href="/about">Contact</Link>
    </footer>
  );
}
