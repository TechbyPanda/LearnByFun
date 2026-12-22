import Link from "next/link";
import SettingsButton from "./SettingsButton";
import XpBadge from "./XpBadge";
import { Brand } from "./brand";

const LINKS = [
  { key: "papers", href: "/#papers", label: "Papers" },
  { key: "progress", href: "/progress", label: "Progress" },
  { key: "mains", href: "/mains", label: "Mains" },
] as const;

/** The top navbar shared by the dashboard, progress and Mains pages. */
export default function SiteHeader({ current }: { current?: (typeof LINKS)[number]["key"] }) {
  return (
    <header className="site-header">
      <Brand />
      <nav className="header-actions" aria-label="Main">
        {LINKS.map((link) => (
          <Link
            key={link.key}
            href={link.href}
            className={link.key === current ? "header-link active" : "header-link"}
            aria-current={link.key === current ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
        <XpBadge />
        <SettingsButton />
      </nav>
    </header>
  );
}
