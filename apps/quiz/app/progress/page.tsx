import Link from "next/link";
import { getPaperSummaries } from "../../data/papers";
import SettingsButton from "../SettingsButton";
import XpBadge from "../XpBadge";
import { Brand } from "../brand";
import Analytics from "./Analytics";

// Re-read data/papers on every visit so new papers show up without a rebuild.
export const dynamic = "force-dynamic";

export const metadata = { title: "Your progress" };

export default function ProgressPage() {
  return (
    <div className="dashboard">
      <header className="site-header">
        <Brand />
        <div className="header-actions">
          <Link href="/#papers" className="header-link">Papers</Link>
          <XpBadge />
          <SettingsButton />
        </div>
      </header>

      <section className="progress-intro">
        <p className="eyebrow">YOUR PROGRESS</p>
        <h1>How you're doing, subject by subject</h1>
        <p className="hero-description">
          See what you have secured, where your scores are heading, and where to put your effort next.
        </p>
      </section>

      <Analytics papers={getPaperSummaries()} />
    </div>
  );
}
