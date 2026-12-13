import { Link } from "wouter";
import { useIsMobile } from "@/hooks/useMobile";
import { LEGAL_CONTACT_EMAIL, LEGAL_EFFECTIVE_DATE } from "@/lib/legal";
import { MobileTopBar, Page, SiteFooter, SiteHeader } from "../Layout";
import { Btn } from "../ui";

function DocIcon({ size = 20 }: { size?: number }) {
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
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10 12h5M10 16h5" />
    </svg>
  );
}

function LockIcon({ size = 20 }: { size?: number }) {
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
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function CopyrightIcon({ size = 20 }: { size?: number }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9.5a3.5 3.5 0 1 0 0 5" />
    </svg>
  );
}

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

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  height: 48,
  padding: "0 16px",
  borderRadius: 6,
  border: 0,
  background: "#17151A",
  color: "#F2EFE9",
  font: "500 15px Archivo, sans-serif",
  marginTop: 6,
};

const checkStyle = {
  width: 18,
  height: 18,
  accentColor: "#FF4D2E",
  margin: 0,
};

export default function Dmca() {
  const mobile = useIsMobile();

  const fields = (textareaHeight: number) => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <label style={{ display: "block" }}>
          <span className="k">YOUR NAME</span>
          <input
            type="text"
            name="name"
            placeholder="Full name"
            autoComplete="name"
            style={inputStyle}
          />
        </label>
        <label style={{ display: "block" }}>
          <span className="k">EMAIL</span>
          <input
            type="email"
            name="email"
            placeholder="you@email.com"
            autoComplete="email"
            style={inputStyle}
          />
        </label>
      </div>
      <label style={{ display: "block" }}>
        <span className="k">LINK TO THE CONTENT</span>
        <input type="url" name="content_url" placeholder="https://" style={inputStyle} />
      </label>
      <label style={{ display: "block" }}>
        <span className="k">DESCRIPTION</span>
        <textarea
          style={{
            width: "100%",
            boxSizing: "border-box",
            height: textareaHeight,
            padding: "14px 16px",
            borderRadius: 6,
            border: 0,
            background: "#17151A",
            color: "#F2EFE9",
            font: "500 15px Archivo, sans-serif",
            marginTop: 6,
            resize: "none",
          }}
        />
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
        <input type="checkbox" name="accurate" value="yes" style={checkStyle} />
        I confirm this notice is accurate
      </label>
    </>
  );

  if (mobile) {
    return (
      <Page style={{ width: "100%", minHeight: "100vh" }}>
        <MobileTopBar />
        <div
          style={{
            display: "flex",
            gap: 8,
            overflow: "hidden",
            padding: "0 16px 16px",
          }}
        >
          <Link
            href="/terms"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 36,
              padding: "0 12px",
              borderRadius: 6,
              flex: "none",
              fontSize: 13,
              background: "#17151A",
              color: "#B9B3AA",
            }}
          >
            <DocIcon size={16} />
            Terms
          </Link>
          <Link
            href="/privacy"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 36,
              padding: "0 12px",
              borderRadius: 6,
              flex: "none",
              fontSize: 13,
              background: "#17151A",
              color: "#B9B3AA",
            }}
          >
            <LockIcon size={16} />
            Privacy
          </Link>
          <Link
            href="/dmca"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 36,
              padding: "0 12px",
              borderRadius: 6,
              flex: "none",
              fontSize: 13,
              background: "#F2EFE9",
              color: "#0A0A0B",
            }}
          >
            <CopyrightIcon size={16} />
            Copyright &amp; DMCA
          </Link>
          <Link
            href="/about"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 36,
              padding: "0 12px",
              borderRadius: 6,
              flex: "none",
              fontSize: 13,
              background: "#17151A",
              color: "#B9B3AA",
            }}
          >
            <MailIcon size={16} />
            Contact
          </Link>
        </div>
        <div style={{ padding: "0 16px" }}>
          <h1 className="d" style={{ fontSize: 28, margin: "0 0 20px" }}>
            Copyright &amp; DMCA
          </h1>
          <form
            action={`mailto:${LEGAL_CONTACT_EMAIL}`}
            method="post"
            encType="text/plain"
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            {fields(96)}
            <Btn
              type="submit"
              variant="acc"
              style={{ width: "100%", justifyContent: "center" }}
            >
              Send notice
            </Btn>
          </form>
        </div>
      </Page>
    );
  }

  return (
    <Page style={{ width: "100%" }}>
      <SiteHeader />
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "240px 1fr",
          gap: 96,
          maxWidth: 1040,
          margin: "0 auto",
          padding: "56px 0 80px",
        }}
      >
        <div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <Link
              href="/terms"
              style={{ display: "flex", alignItems: "center", gap: 10, height: 44 }}
            >
              <DocIcon />
              Terms
            </Link>
            <Link
              href="/privacy"
              style={{ display: "flex", alignItems: "center", gap: 10, height: 44 }}
            >
              <LockIcon />
              Privacy
            </Link>
            <Link
              href="/dmca"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 44,
                color: "#F2EFE9",
                fontWeight: 600,
              }}
            >
              <CopyrightIcon />
              Copyright &amp; DMCA
            </Link>
            <Link
              href="/about"
              style={{ display: "flex", alignItems: "center", gap: 10, height: 44 }}
            >
              <MailIcon />
              Contact
            </Link>
          </nav>
        </div>
        <div style={{ maxWidth: 640 }}>
          <h1 className="d" style={{ fontSize: 32, margin: "0 0 6px" }}>
            Copyright &amp; DMCA
          </h1>
          <div
            style={{ color: "#9B958C", fontSize: 14, marginBottom: 36 }}
          >
            {`Last updated ${LEGAL_EFFECTIVE_DATE}`}
          </div>
          <form
            action={`mailto:${LEGAL_CONTACT_EMAIL}`}
            method="post"
            encType="text/plain"
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            {fields(120)}
            <div>
              <Btn type="submit" variant="acc">
                Send notice
              </Btn>
            </div>
          </form>
        </div>
      </section>
      <SiteFooter />
    </Page>
  );
}
