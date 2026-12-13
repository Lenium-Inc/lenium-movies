import { useState, type CSSProperties, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/useMobile";
import { Brand, Page } from "../Layout";
import { Btn, IconBtn } from "../ui";

const DRIFT: { title: string; color: string }[] = [
  { title: "Avengers: Doomsday", color: "#1F3A2E" },
  { title: "Dune: Part Three", color: "#5A3E1B" },
  { title: "Clayface", color: "#4A1D22" },
  { title: "Bad Day", color: "#1D4A52" },
  { title: "Wildwood", color: "#2B3560" },
  { title: "How to Rob a Bank", color: "#4A2B55" },
];

const STARTS: [number, number, number] = [0, 2, 4];
const DURATIONS: [number, number, number] = [60, 48, 72];
const MARGINS: [number, number, number] = [0, -104, -40];

const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  height: 48,
  padding: "0 16px",
  borderRadius: 6,
  border: 0,
  background: "#17151A",
  color: "#F2EFE9",
  font: "500 15px Archivo, sans-serif",
  marginTop: 6,
};

function AuthArt() {
  return (
    <div
      style={{
        width: 640,
        flex: "none",
        position: "relative",
        overflow: "hidden",
        background: "#0F0E10",
      }}
    >
      <div style={{ position: "absolute", left: 56, top: 28, zIndex: 3 }}>
        <Brand size={22} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          background:
            "linear-gradient(#0F0E10 0%,#0F0E1000 18%,#0F0E1000 82%,#0F0E10 100%)",
        }}
      />
      <div
        style={{
          display: "flex",
          gap: 14,
          height: "100%",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {STARTS.map((start, col) => (
          <div
            key={start}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              animation: `drift ${DURATIONS[col]}s linear infinite`,
              marginTop: MARGINS[col],
            }}
          >
            {Array.from({ length: 12 }, (_, i) => {
              const item = DRIFT[(start + i) % DRIFT.length];
              return (
                <div
                  key={`${start}-${i}`}
                  className="pt"
                  style={{ background: item.color, width: 150 }}
                >
                  {item.title}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SignUp() {
  const mobile = useIsMobile();
  const { signup, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await signup({ name, email, password });
      navigate("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create the account. Please try again."
      );
    }
  };

  const fields = (
    <>
      <label style={{ display: "block" }}>
        <span className="k">NAME</span>
        <input
          type="text"
          placeholder="Your name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: "block" }}>
        <span className="k">EMAIL</span>
        <input
          type="email"
          placeholder="you@email.com"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: "block" }}>
        <span className="k">PASSWORD</span>
        <div style={{ position: "relative" }}>
          <input
            type={show ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={inputStyle}
          />
          <IconBtn
            label="Show password"
            icon="EYE"
            size={20}
            onClick={() => setShow((value) => !value)}
            style={{ position: "absolute", right: 2, top: 8, color: "#9B958C" }}
          />
        </div>
      </label>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 14,
          color: "#D8D3CB",
        }}
      >
        <input
          type="checkbox"
          style={{
            width: 18,
            height: 18,
            accentColor: "#FF4D2E",
            margin: 0,
          }}
        />
        I agree to the{" "}
        <Link href="/terms" style={{ color: "#F2EFE9" }}>
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" style={{ color: "#F2EFE9" }}>
          {mobile ? "Privacy" : "Privacy Policy"}
        </Link>
      </label>
      {error ? (
        <div role="alert" style={{ color: "#FF4D2E", fontSize: 14 }}>
          {error}
        </div>
      ) : null}
      <Btn
        variant="acc"
        type="submit"
        disabled={isLoading}
        style={{ width: "100%" }}
      >
        Create account
      </Btn>
    </>
  );

  const footer = (marginTop: number) => (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          color: "#9B958C",
          fontSize: 13,
          margin: "20px 0",
        }}
      >
        <i style={{ flex: 1, height: 1, background: "#1E1D20" }} />
        or
        <i style={{ flex: 1, height: 1, background: "#1E1D20" }} />
      </div>
      <button
        type="button"
        className="btn sec"
        style={{ width: "100%", justifyContent: "center" }}
      >
        Continue with Google
      </button>
      <div
        style={{
          textAlign: "center",
          marginTop,
          fontSize: 14,
          color: "#9B958C",
        }}
      >
        Have an account?{" "}
        <Link href="/login" style={{ color: "#F2EFE9" }}>
          Sign in
        </Link>
      </div>
    </>
  );

  if (mobile) {
    return (
      <Page style={{ width: "100%", minHeight: "100vh", position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 56,
            padding: "0 8px 0 16px",
            boxSizing: "border-box",
          }}
        >
          <IconBtn
            label="Back"
            icon="BACK"
            href="/"
            size={26}
            style={{ marginLeft: -12 }}
          />
          <span style={{ flex: 1 }} />
        </div>
        <div style={{ padding: "8px 16px" }}>
          <h1 className="d" style={{ fontSize: 28, margin: "0 0 24px" }}>
            Create account
          </h1>
          <form
            onSubmit={onSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            {fields}
          </form>
          {footer(24)}
        </div>
      </Page>
    );
  }

  return (
    <Page
      style={{
        display: "flex",
        height: "100vh",
        minHeight: 640,
        overflow: "hidden",
      }}
    >
      <AuthArt />
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          overflowY: "auto",
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: 400 }}>
          <h1 className="d" style={{ fontSize: 32, margin: "0 0 28px" }}>
            Create account
          </h1>
          <form
            onSubmit={onSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            {fields}
          </form>
          {footer(28)}
        </div>
      </div>
    </Page>
  );
}
