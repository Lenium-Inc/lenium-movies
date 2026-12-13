import { useIsMobile } from "@/hooks/useMobile";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal";
import { Icon } from "../Icon";
import { MobileTopBar, Page, SiteFooter, SiteHeader } from "../Layout";

function MailIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

const FEATURES = [
  { icon: "SEARCH" as const, label: "Browse" },
  { icon: "PLAY" as const, label: "Press play" },
  { icon: "DL" as const, label: "Take it with you" },
];

export default function About() {
  const mobile = useIsMobile();

  if (mobile) {
    return (
      <Page
        style={{
          width: "100%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MobileTopBar />
        <div style={{ padding: "8px 16px", flex: 1 }}>
          <h1
            className="d"
            style={{ fontSize: 32, lineHeight: 1.04, margin: "0 0 24px" }}
          >
            A fast, simple place to watch.
          </h1>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              marginBottom: 28,
            }}
          >
            {FEATURES.map((feature) => (
              <div
                key={feature.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontWeight: 600,
                }}
              >
                <Icon name={feature.icon} size={28} />
                {feature.label}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "#9B958C",
              marginBottom: 32,
            }}
          >
            <MailIcon />
            <a
              href={`mailto:${LEGAL_CONTACT_EMAIL}`}
              style={{ color: "#B9B3AA", textDecoration: "none" }}
            >
              {LEGAL_CONTACT_EMAIL}
            </a>
          </div>
          <div style={{ position: "relative", height: 200 }}>
            {[
              { left: 0, width: 120, background: "#1F3A2E" },
              { left: 62, width: 120, background: "#5A3E1B" },
              { left: 124, width: 120, background: "#4A1D22" },
              { left: 186, width: 120, background: "#1D4A52" },
              { left: 248, width: 120, background: "#2B3560" },
            ].map((tile) => (
              <div
                key={tile.left}
                className="pt"
                style={{
                  position: "absolute",
                  left: tile.left,
                  top: 0,
                  width: tile.width,
                  background: tile.background,
                  boxShadow: "-8px 0 16px #0008",
                }}
              />
            ))}
          </div>
        </div>
        <SiteFooter style={{ padding: 16, gap: "8px 20px", fontSize: 13 }} />
      </Page>
    );
  }

  return (
    <Page style={{ width: "100%" }}>
      <SiteHeader />
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 64,
          alignItems: "center",
          padding: "72px 56px 56px",
        }}
      >
        <div>
          <h1
            className="d"
            style={{ fontSize: 44, lineHeight: 1.02, margin: "0 0 32px" }}
          >
            A fast, simple place to watch.
          </h1>
          <div style={{ display: "flex", gap: 40, marginBottom: 40 }}>
            {FEATURES.map((feature) => (
              <div
                key={feature.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontWeight: 600,
                }}
              >
                <Icon name={feature.icon} size={28} />
                {feature.label}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "#9B958C",
            }}
          >
            <MailIcon />
            <a
              href={`mailto:${LEGAL_CONTACT_EMAIL}`}
              style={{ color: "#B9B3AA", textDecoration: "none" }}
            >
              {LEGAL_CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <div style={{ position: "relative", height: 340 }}>
          {[
            { left: 0, top: 0, background: "#1F3A2E" },
            { left: 110, top: 20, background: "#5A3E1B" },
            { left: 220, top: 0, background: "#4A1D22" },
            { left: 330, top: 20, background: "#1D4A52" },
            { left: 440, top: 0, background: "#2B3560" },
          ].map((tile) => (
            <div
              key={tile.left}
              className="pt"
              style={{
                position: "absolute",
                left: tile.left,
                top: tile.top,
                width: 200,
                background: tile.background,
                boxShadow: "-8px 0 16px #0008",
              }}
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </Page>
  );
}
