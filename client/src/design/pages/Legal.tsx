import { Link, useLocation } from "wouter";
import { useIsMobile } from "@/hooks/useMobile";
import { MobileTopBar, Page, SiteFooter, SiteHeader } from "../Layout";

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

import { LEGAL_CONTACT_EMAIL, LEGAL_EFFECTIVE_DATE } from "@/lib/legal";

type Block = { p: string } | { list: string[] };
type DocSection = { heading: string; blocks: Block[] };

const TERMS: DocSection[] = [
  {
    heading: "What this service is",
    blocks: [
      {
        p: "Stream Vy is a movie and TV catalogue and discovery guide. We hold metadata about titles, series and episode listings, and when you choose to watch we take you to a provider that offers the title. We do not ask anyone to upload a film, and we do not accept submissions.",
      },
      {
        p: "We do not host, upload or store any film or episode ourselves. Every copy you watch is served by someone else: either an external host we fetch from on your behalf, or a third-party player we embed in a frame on your browser. Those hosts operate independently of us and we do not control what they make available.",
      },
      {
        p: "Some titles are playable directly in our own player, and those are streamed through our servers as a pass-through to the host that holds the file. That relay exists so playback is same-origin, range requests and seeking work, and so we can offer a download button. It is not a copy kept on our infrastructure, but it does mean the bytes travel through our servers on their way to you.",
      },
    ],
  },
  {
    heading: "What we store",
    blocks: [
      {
        p: "To keep the service running we store only the small amount of data needed for the product to function:",
      },
      {
        list: [
          "Account details you provide, such as an email address and display name.",
          "Your watch history, ratings and My List, so they persist between sessions.",
          "Display and playback preferences, such as your selected server and subtitle language.",
          "Your taste signals — which titles you liked, saved or skipped — which is what the recommendations are built from.",
          "How many titles you have watched today, used to apply the daily viewing limit.",
        ],
      },
      { p: "We do not store media files, and we do not ask anyone to upload one." },
      {
        p: "These lists and history are attached to the viewer profile that is active when you use the service, so several people can share one account without overwriting each other's recommendations.",
      },
    ],
  },
  {
    heading: "Where playback comes from",
    blocks: [
      {
        p: "When you press play we look for a playable source, starting with titles in our own catalogue and falling back to third-party player frames when we have none. We rank and switch between sources automatically, and you can also pick one yourself. Quality therefore varies: a given title may be a clean high-quality encode on one host and a badly transcribed or wrongly labelled file on another. That variance originates with the host, not with us.",
      },
      {
        p: "Hosts are outside our control. They can change, break, or remove content at any time without notice, and their availability is frequently region-dependent.",
      },
    ],
  },
  {
    heading: "Downloads",
    blocks: [
      {
        p: "Where a title is served as a single file from an Archive.org host, we offer a download button that saves that file to your device. The file is produced by the host, not by us. We do not keep a copy once the transfer finishes.",
      },
      {
        p: "Titles served only as a stream or only as an embedded player cannot be saved, and the button will say so rather than producing a broken file.",
      },
    ],
  },
  {
    heading: "Your responsibilities",
    blocks: [
      { p: "By using this service you accept that:" },
      {
        list: [
          "Accessing or downloading media through third-party providers may be unlawful in your jurisdiction. Checking your local law is your responsibility.",
          "You will use the service only for personal, non-commercial use.",
          "You will not attempt to disrupt the service, probe it without authorisation, or use it to build another product.",
        ],
      },
    ],
  },
  {
    heading: "No warranty",
    blocks: [
      {
        p: "The service is provided as-is, without warranty of any kind. Because playback is served by third parties we do not control, we cannot promise that any title will be available, that it will be the correct title or the correct episode, or that it will play without interruption.",
      },
    ],
  },
  {
    heading: "Limitation of liability",
    blocks: [
      {
        p: "To the fullest extent permitted by law, the operators are not liable for any loss arising from your use of the service, including content provided by third parties, unavailable or mislabelled media, or any claim about the legality of material you access.",
      },
      {
        p: "These terms do not limit rights you have under mandatory consumer law in your jurisdiction, and nothing here is intended to waive them.",
      },
    ],
  },
  {
    heading: "Contact",
    blocks: [
      {
        p: "Questions about these terms, or anything else relating to the service, can be sent to [[email]].",
      },
    ],
  },
  {
    heading: "Changes",
    blocks: [
      {
        p: "These terms may be updated as the service changes. The date at the top always reflects the current version.",
      },
    ],
  },
  {
    heading: "Copyright complaints",
    blocks: [
      {
        p: "Rights holders with a concern about content reachable through this service should use the process on our [[dmca]], which sets out exactly what to send and where.",
      },
    ],
  },
];

const PRIVACY: DocSection[] = [
  {
    heading: "The short version",
    blocks: [
      {
        p: "We store your email address, your watch history, your list, and the signals about what you like. That is what lets the service remember you between visits and build recommendations for each person in a shared household. We do not sell any of it, we do not use it for advertising, and we do not run third-party analytics.",
      },
      {
        p: "You can delete individual history entries, clear your whole history, and delete your entire account — permanently, with everything attached to it.",
      },
    ],
  },
  {
    heading: "What we collect",
    blocks: [
      {
        list: [
          "Account details: the email address and display name you sign up with, and a hashed password. We cannot read your password back.",
          "Viewer profiles: the up to four profiles on your account, each with a name, an optional avatar, an optional kids flag, and an optional PIN stored only as a salted hash.",
          "Watch history: which titles you played, when, and how far through you got, so Continue Watching and your history survive a sign-out.",
          "My List: the titles you save.",
          "Taste signals: which titles and genres you liked, disliked, saved or skipped. This is what the recommendations are computed from.",
          "Play counts per day: used only to apply the daily viewing limit.",
          "Referral codes, if you use them, and which accounts redeemed them.",
          "Shared lists: if you invite someone to your list, their membership and the email you invited.",
        ],
      },
      {
        p: "History, lists, taste and play counts are recorded against the viewer profile that was active when you used the service, not just against your account. That is why people can share one account without overwriting each other's recommendations.",
      },
    ],
  },
  {
    heading: "Who else sees your activity",
    blocks: [
      {
        p: "When you play a title, your browser contacts the host that holds that copy, and that host sees the request — including your IP address — the same way it would if you visited their site directly. Some playback happens in an embedded third-party player, which gives that provider the same visibility and lets it set its own cookies.",
      },
      {
        p: "Catalogue metadata — titles, synopses, artwork, cast, ratings — comes from TMDB. We send search and title requests to their API; we do not send your account details or your watch history to them.",
      },
    ],
  },
  {
    heading: "Analytics and cookies",
    blocks: [
      {
        p: "There are no third-party analytics scripts in this product. There is no advertising network and no cross-site tracking.",
      },
      {
        p: "Essential storage in your browser holds your session, your list, your history, your preferences and your theme. Clearing your browser data removes those, and you will have to sign in again.",
      },
    ],
  },
  {
    heading: "Your choices",
    blocks: [
      {
        list: [
          "Remove a single title from your history at any time, from your account page.",
          "Clear your entire watch history from the same page.",
          "Delete your account permanently from your account page. This removes every profile, history entry, saved title, taste signal, referral code and shared-list membership attached to it, and signs out every device. It cannot be undone.",
        ],
      },
      {
        p: "Deleting your account asks you to confirm your email address and password. That is deliberate: your session is a long-lived token, and a token alone should not be enough to destroy someone's history.",
      },
    ],
  },
  {
    heading: "Security",
    blocks: [
      {
        p: "Passwords and profile PINs are stored as salted PBKDF2-SHA256 hashes and are never stored or transmitted in plain text. Session tokens are random values held in hashed form; the token itself is kept in your browser's local storage and sent with each request.",
      },
      {
        p: "Being plain about the limits: because the session token lives in local storage rather than an HttpOnly cookie, a script that manages to run on this origin could read it. Keep your device secure and do not use Stream Vy on a machine you do not trust.",
      },
    ],
  },
  {
    heading: "Retention",
    blocks: [
      {
        p: "Data is kept while your account exists. Watch history and taste signals are what make the service remember you, so they are kept until you remove them or delete your account — there is no separate expiry schedule. Deleting your account is the only event that removes them.",
      },
    ],
  },
  {
    heading: "Contact",
    blocks: [
      {
        p: "Questions about this notice, or a request about your data, can go to [[email]].",
      },
      { p: "Our [[terms]] and [[copyright]] cover the rest." },
    ],
  },
];

const TOKEN = /(\[\[(?:email|dmca|terms|copyright)\]\])/g;

function inline(text: string) {
  return text.split(TOKEN).map((part, index) => {
    const style = {
      color: "#FF4D2E",
      textDecoration: "underline",
      textUnderlineOffset: 3,
    };
    if (part === "[[email]]") {
      return (
        <a key={index} href={`mailto:${LEGAL_CONTACT_EMAIL}`} style={style}>
          {LEGAL_CONTACT_EMAIL}
        </a>
      );
    }
    if (part === "[[dmca]]") {
      return (
        <Link key={index} href="/dmca" style={style}>
          copyright and DMCA page
        </Link>
      );
    }
    if (part === "[[terms]]") {
      return (
        <Link key={index} href="/terms" style={style}>
          terms of service
        </Link>
      );
    }
    if (part === "[[copyright]]") {
      return (
        <Link key={index} href="/dmca" style={style}>
          copyright notice
        </Link>
      );
    }
    return part;
  });
}

export default function Legal() {
  const mobile = useIsMobile();
  const [pathname] = useLocation();
  const isPrivacy = pathname.startsWith("/privacy");
  const heading = isPrivacy ? "Privacy Notice" : "Terms of Service";
  const intro = isPrivacy
    ? `Last updated ${LEGAL_EFFECTIVE_DATE}. What Stream Vy records, why, how long it keeps it, and what you can do about it.`
    : `Last updated ${LEGAL_EFFECTIVE_DATE}. This is a plain description of how the service works and what you take on when you use it.`;
  const sections = isPrivacy ? PRIVACY : TERMS;

  const body = sections.map((section) => (
    <section key={section.heading} style={{ marginBottom: 32 }}>
      <h2
        className="d"
        style={{ margin: "0 0 10px", fontSize: mobile ? 18 : 19 }}
      >
        {section.heading}
      </h2>
      {section.blocks.map((block, index) =>
        "list" in block ? (
          <ul
            key={index}
            style={{
              margin: "0 0 12px",
              paddingLeft: 20,
              color: "#B9B3AA",
              fontSize: mobile ? 14.5 : 15,
              lineHeight: 1.7,
            }}
          >
            {block.list.map((item) => (
              <li key={item} style={{ marginBottom: 6 }}>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p
            key={index}
            style={{
              margin: "0 0 12px",
              color: "#B9B3AA",
              fontSize: mobile ? 14.5 : 15,
              lineHeight: 1.7,
            }}
          >
            {inline(block.p)}
          </p>
        ),
      )}
    </section>
  ));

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
              background: isPrivacy ? "#17151A" : "#F2EFE9",
              color: isPrivacy ? "#B9B3AA" : "#0A0A0B",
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
              background: isPrivacy ? "#F2EFE9" : "#17151A",
              color: isPrivacy ? "#0A0A0B" : "#B9B3AA",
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
              background: "#17151A",
              color: "#B9B3AA",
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
          <h1 className="d" style={{ fontSize: 28, margin: "0 0 4px" }}>
            {heading}
          </h1>
          <div style={{ color: "#9B958C", fontSize: 14, marginBottom: 20 }}>
            {intro}
          </div>
          {body}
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
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 44,
                color: isPrivacy ? undefined : "#F2EFE9",
                fontWeight: isPrivacy ? undefined : 600,
              }}
            >
              <DocIcon />
              Terms
            </Link>
            <Link
              href="/privacy"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 44,
                color: isPrivacy ? "#F2EFE9" : undefined,
                fontWeight: isPrivacy ? 600 : undefined,
              }}
            >
              <LockIcon />
              Privacy
            </Link>
            <Link
              href="/dmca"
              style={{ display: "flex", alignItems: "center", gap: 10, height: 44 }}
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
            {heading}
          </h1>
          <div style={{ color: "#9B958C", fontSize: 14, marginBottom: 36 }}>
            {intro}
          </div>
          {body}
        </div>
      </section>
      <SiteFooter />
    </Page>
  );
}
