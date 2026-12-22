import Link from "next/link";
import { getMainsPapers } from "../../data/mains";
import SiteHeader from "../SiteHeader";
import "./mains.css";

// Re-read data/mains on every visit so new papers show up without a rebuild.
export const dynamic = "force-dynamic";

export const metadata = { title: "Mains answer writing" };

const STEPS = [
  { icon: "📖", title: "Read", text: "One question at a time, with its marks and word limit." },
  { icon: "✍", title: "Write", text: "A full page to write. Drafts save in your browser as you type." },
  { icon: "📋", title: "Copy & check", text: "Submit to see every answer, ready to copy and compare." },
];

export default function MainsPage() {
  const papers = getMainsPapers();
  const questionCount = papers.reduce((total, paper) => total + paper.questions.length, 0);

  return (
    <div className="dashboard">
      <SiteHeader current="mains" />

      <section className="progress-intro mains-intro">
        <p className="eyebrow">UPSC MAINS PRACTICE</p>
        <h1>Write it out, then check yourself</h1>
        <p className="hero-description">
          Practise answer writing the way the exam asks for it: read, plan, write within the word limit.
        </p>
        <p className="hero-note">{papers.length} papers · {questionCount} questions · Free</p>
      </section>

      <ol className="feature-strip mains-steps" aria-label="How it works">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="feature-icon" aria-hidden="true">{step.icon}</span>
            <div>
              <strong>{i + 1}. {step.title}</strong>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mains-section-title">Papers</h2>
      {papers.length === 0 ? (
        <div className="empty-state">
          <h2>No Mains papers yet</h2>
          <p>Add a JSON file to data/mains to see it here.</p>
        </div>
      ) : (
        <div className="paper-grid mains-grid">
          {papers.map((paper) => {
            const marks = paper.questions.reduce((total, q) => total + (q.marks ?? 0), 0);
            return (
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
                  {marks > 0 && <span className="muted">{marks} marks</span>}
                  <span className="paper-start">Start writing →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
