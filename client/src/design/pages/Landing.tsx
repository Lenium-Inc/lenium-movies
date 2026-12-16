import { useIsMobile } from "@/hooks/useMobile";
import { Brand } from "../Layout";
import { Btn } from "../ui";

const DRIFT: { title: string; color: string; poster?: string }[] = [
  { title: "Avengers: Doomsday", color: "#1F3A2E", poster: "/posters/avengers-doomsday.jpg" },
  { title: "Dune: Part Three", color: "#5A3E1B", poster: "/posters/dune-part-three.jpg" },
  { title: "Clayface", color: "#4A1D22", poster: "/posters/clayface.jpg" },
  { title: "Bad Day", color: "#1D4A52", poster: "/posters/bad-day.jpg" },
  { title: "Wildwood", color: "#2B3560", poster: "/posters/wildwood.jpg" },
  { title: "How to Rob a Bank", color: "#4A2B55", poster: "/posters/how-to-rob-a-bank.jpg" },
];

function DriftColumns({
  width,
  fontSize,
  padding,
  gap,
  margins,
  durations,
  height,
}: {
  width: number;
  fontSize: number;
  padding: number;
  gap: number;
  margins: [number, number, number];
  durations: [number, number, number];
  height: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap,
        height,
        overflow: "hidden",
      }}
    >
      {[0, 2, 4].map((offset, col) => (
        <div
          key={offset}
          style={{
            display: "flex",
            flexDirection: "column",
            gap,
            animation: `drift ${durations[col]}s linear infinite`,
            marginTop: margins[col],
            width,
          }}
        >
          {Array.from({ length: 12 }, (_, i) => {
            const item = DRIFT[(i + offset) % DRIFT.length];
            return (
              <div
                key={`${offset}-${i}`}
                className="pt"
style={{
              backgroundImage: item.poster
                ? `url("${item.poster}")`
                : `linear-gradient(135deg, ${item.color} 0%, ${item.color} 100%)`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              color: "transparent",
              fontSize,
              padding,
              width,
            }}
            >
              {item.title}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function Landing() {
  const mobile = useIsMobile();

  if (mobile) {
    return (
      <div className="p" style={{ width: "100%", minHeight: "100vh" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 56,
            padding: "0 8px 0 16px",
            boxSizing: "border-box",
          }}
        >
          <Brand size={20} />
          <span style={{ flex: 1 }} />
          <Btn variant="sec" href="/login" style={{ height: 40, padding: "0 16px" }}>
            Sign in
          </Btn>
        </div>
        <section style={{ padding: 16 }}>
          <h1
            className="d"
            style={{ fontSize: 44, lineHeight: 0.92, margin: "0 0 16px" }}
          >
            Press
            <br />
            play.
          </h1>
          <p style={{ margin: "0 0 24px", color: "#9B958C", fontSize: 18 }}>
            Movies and shows, instantly.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Btn variant="acc" href="/signup" style={{ justifyContent: "center" }}>
              Get started
            </Btn>
            <Btn variant="sec" href="/explore" style={{ justifyContent: "center" }}>
              Browse titles
            </Btn>
          </div>
        </section>
        <div style={{ padding: "0 16px", marginTop: 8 }}>
          <DriftColumns
            width={110}
            fontSize={12}
            padding={8}
            gap={10}
            margins={[0, -40, -16]}
            durations={[50, 40, 60]}
            height={230}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p" style={{ width: "100%" }}>
      <header className="hd">
        <Brand size={22} />
        <span style={{ flex: 1 }} />
        <Btn variant="sec" href="/login">
          Sign in
        </Btn>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 520px",
          gap: 64,
          alignItems: "center",
          padding: "24px 56px 80px",
          height: 700,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div>
          <h1
            className="d"
            style={{ fontSize: 75, lineHeight: 0.92, margin: "0 0 28px" }}
          >
            Press
            <br />
            play.
          </h1>
          <p style={{ fontSize: 20, color: "#9B958C", margin: "0 0 36px" }}>
            Movies and shows, instantly.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <Btn variant="acc" href="/signup">
              Get started
            </Btn>
            <Btn variant="sec" href="/explore">
              Browse titles
            </Btn>
          </div>
        </div>
        <DriftColumns
          width={150}
          fontSize={17}
          padding={14}
          gap={14}
          margins={[0, -104, -40]}
          durations={[60, 48, 72]}
          height={620}
        />
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 56,
          padding: "48px 56px 120px",
        }}
      >
        {[
          ["01", "Instant play", "Starts the moment you tap."],
          ["02", "Your list", "Save it for later."],
          ["03", "Vyteenda", "Swipe to find your next watch."],
        ].map(([num, title, copy]) => (
          <div key={num}>
            <div className="d" style={{ fontSize: 56, color: "#3A363D" }}>
              {num}
            </div>
            <h3 className="d" style={{ fontSize: 24, margin: "8px 0" }}>
              {title}
            </h3>
            <p style={{ margin: 0, color: "#9B958C" }}>{copy}</p>
          </div>
        ))}
      </section>

      <footer
        style={{
          display: "flex",
          gap: 28,
          padding: "32px 56px",
          borderTop: "1px solid #1E1D20",
          fontSize: 14,
        }}
      >
        <span style={{ flex: 1, color: "#9B958C" }}>© StreamVy</span>
        <a href="/terms">Terms</a>
        <a href="/privacy">Privacy</a>
        <a href="/dmca">Copyright &amp; DMCA</a>
        <a href="/about">Contact</a>
      </footer>
    </div>
  );
}
