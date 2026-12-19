import { ExternalLink } from "lucide-react";
import { externalWatchLinks } from "@/lib/watchLinks";

export function ExternalWatchLinks({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  const links = externalWatchLinks(title);
  if (links.length === 0) return null;

  return (
    <div
      className={className}
      style={{ display: "flex", gap: 12, flexWrap: "wrap" }}
    >
      {links.map(link => (
        <a
          key={link.id}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="btn sec"
          style={{ textDecoration: "none" }}
        >
          <ExternalLink size={16} aria-hidden />
          {link.label}
        </a>
      ))}
    </div>
  );
}
