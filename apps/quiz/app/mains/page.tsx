import Link from "next/link";
import { getMainsPapers } from "../../data/mains";
import { Brand } from "../brand";
import "./mains.css";

// Re-read data/mains on every visit so new papers show up without a rebuild.
export const dynamic = "force-dynamic";

export const metadata = { title: "Mains answer writing" };

export default function MainsPage() {
  const papers = getMainsPapers();

  return (
    <div className="dashboard">
      <header className="site-header">
        <Brand />
        <div className="header-actions">
          <Link href="/" className="header-link">Prelims</Link>
          <Link href="/progress" className="header-link">Progress</Link>
        </div>
      </header>

      <section className="progress-intro">
        <p className="eyebrow">UPSC MAINS PRACTICE</p>
        <h1>Write it out, then check yourself</h1>
        <p className="hero-description">
          One question at a time, a full page to write your answer. At the end you get every question
          with your answer, ready to copy.
        </p>
      </section>

      {papers.length === 0 ? (
        <div className="empty-state">
          <h2>No Mains papers yet</h2>
          <p>Add a JSON file to data/mains to see it here.</p>
        </div>
      ) : (
        <div className="paper-grid mains-grid">
          {papers.map((paper) => (
            <Link
              key={paper.id}
              href={`/mains/write?paper=${encodeURIComponent(paper.id)}`}
              className="card paper"
            >
              <div>
                <div className="paper-card-top">
                  <span className="paper-icon" aria-hidden="true">✍</span>
                  <span className="paper-count">{paper.questions.length} questions</span>
                </div>
                <p className="paper-name">{paper.name}</p>
                <div className="tags">
                  {paper.tags.map((tag) => <span key={tag} className="tag main">{tag}</span>)}
                  {paper.subtags.slice(0, 2).map((tag) => <span key={tag} className="tag">{tag}</span>)}
                </div>
              </div>
              <div className="paper-footer">
                <span className="paper-start">Start writing →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
