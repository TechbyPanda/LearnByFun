"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { MainsQuestion } from "../../../data/mains";
import SettingsButton from "../../SettingsButton";
import XpBadge from "../../XpBadge";
import { Brand } from "../../brand";

/** Answers are kept in the browser per paper, so a refresh doesn't lose a long answer. */
const draftKey = (paperId: string) => `mains-draft:${paperId}`;

function loadDraft(paperId: string, count: number): string[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey(paperId)) ?? "null");
    if (!Array.isArray(saved)) return null;
    return Array.from({ length: count }, (_, i) => (typeof saved[i] === "string" ? saved[i] : ""));
  } catch {
    return null;
  }
}

function saveDraft(paperId: string, answers: string[] | null) {
  try {
    if (answers) localStorage.setItem(draftKey(paperId), JSON.stringify(answers));
    else localStorage.removeItem(draftKey(paperId));
  } catch {
    // Storage blocked (private window): answers still live in memory.
  }
}

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

function questionMeta(q: MainsQuestion) {
  return [q.marks ? `${q.marks} marks` : null, q.words ? `${q.words} words` : null].filter(Boolean).join(" · ");
}

export default function Writer({
  paperId,
  title,
  questions,
}: {
  paperId: string;
  title: string;
  questions: MainsQuestion[];
}) {
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // localStorage exists only in the browser, so restore the draft after the first render.
  useEffect(() => {
    const draft = loadDraft(paperId, questions.length);
    if (draft) setAnswers(draft);
    setLoaded(true);
  }, [paperId, questions.length]);

  useEffect(() => {
    if (loaded) saveDraft(paperId, answers);
  }, [loaded, paperId, answers]);

  function startAgain() {
    setAnswers(questions.map(() => ""));
    setIndex(0);
    setSubmitted(false);
  }

  if (questions.length === 0) {
    return (
      <div className="quiz-page">
        <MainsHeader title={title} />
        <div className="empty-state">
          <h2>No questions here yet</h2>
          <Link href="/mains" className="button">Back to Mains papers</Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="quiz-page">
        <MainsHeader title={title} />
        <MainsReview
          questions={questions}
          answers={answers}
          onEdit={() => {
            setSubmitted(false);
            setIndex(0);
          }}
          onStartAgain={startAgain}
        />
      </div>
    );
  }

  const q = questions[index]!;
  const answer = answers[index] ?? "";
  const words = countWords(answer);
  const isLast = index === questions.length - 1;
  const writtenCount = answers.filter((a) => a.trim()).length;
  const meta = questionMeta(q);

  return (
    <div className="quiz-page">
      <MainsHeader title={title} />
      <div className="quiz-progress-heading">
        <span>
          Question <strong>{index + 1}</strong>
          <span className="muted"> of {questions.length}</span>
        </span>
        <span className="muted">{writtenCount} of {questions.length} written</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={writtenCount}
      >
        <span style={{ width: `${(writtenCount / questions.length) * 100}%` }} />
      </div>

      <div className="quiz-workspace">
        <aside className="question-navigation" aria-label="Question navigation">
          <div className="navigator-heading">
            <div>
              <p className="eyebrow">PAPER OVERVIEW</p>
              <h2>Questions</h2>
            </div>
            <span className="navigator-count">{writtenCount}/{questions.length}</span>
          </div>
          <div className="navigator-legend">
            <span><i className="legend-dot attempted" /> Written</span>
            <span><i className="legend-dot" /> Not written</span>
          </div>
          <nav className="question-number-grid" aria-label="Jump to question">
            {questions.map((_, i) => {
              const isWritten = Boolean(answers[i]?.trim());
              const isCurrent = i === index;
              return (
                <button
                  key={i}
                  type="button"
                  className={["question-number-button", isWritten ? "attempted" : "", isCurrent ? "current" : ""]
                    .filter(Boolean)
                    .join(" ")}
                  aria-label={`Question ${i + 1}, ${isWritten ? "written" : "not written"}${isCurrent ? ", current question" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => setIndex(i)}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
          <p className="navigator-hint">Drafts save automatically in this browser.</p>
          <button className="button navigator-finish" onClick={() => setSubmitted(true)}>
            Submit all <span aria-hidden="true">→</span>
          </button>
        </aside>

      <section className="question-panel" aria-label={`Question ${index + 1}`}>
      <div className="question-card mains-card">
        <div className="question-card-heading">
          <span className="question-number">QUESTION {String(index + 1).padStart(2, "0")}</span>
          {meta && <span className="question-status">{meta}</span>}
        </div>
        <h2 className="question mains-question">{q.question}</h2>

        <label className="mains-answer">
          <span className="sr-only">Your answer</span>
          <textarea
            key={index}
            autoFocus
            placeholder="Write your answer here…"
            value={answer}
            onChange={(event) => {
              const text = event.target.value;
              setAnswers((current) => current.map((a, i) => (i === index ? text : a)));
            }}
          />
        </label>
        <div className={q.words && words > q.words ? "mains-words over" : "mains-words"}>
          {q.words ? (
            <span className="mains-word-track" aria-hidden="true">
              <span style={{ width: `${Math.min(100, (words / q.words) * 100)}%` }} />
            </span>
          ) : null}
          <span>
            {words} {words === 1 ? "word" : "words"}{q.words ? ` / ${q.words}` : ""}
            {q.words && words > q.words ? " · over the limit" : ""}
          </span>
        </div>

        <div className="question-actions">
          {index > 0 ? (
            <button className="button secondary" onClick={() => setIndex(index - 1)}>
              <span aria-hidden="true">← </span>Previous
            </button>
          ) : (
            <Link href="/mains" className="quit-link">← Leave practice</Link>
          )}
          {isLast ? (
            <button className="button" onClick={() => setSubmitted(true)}>
              Submit <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button className="button" onClick={() => setIndex(index + 1)}>
              Next question <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
      </section>
      </div>
    </div>
  );
}

function MainsHeader({ title }: { title: string }) {
  return (
    <header className="quiz-header">
      <Brand label="Back to all papers" />
      <div className="quiz-title">
        <span className="eyebrow">MAINS ANSWER WRITING</span>
        <h1>{title}</h1>
      </div>
      <div className="header-actions">
        <Link href="/mains" className="header-link">All Mains papers</Link>
        <XpBadge />
        <SettingsButton />
      </div>
    </header>
  );
}

/** After submit: every question with the answer written, and copy buttons. */
function MainsReview({
  questions,
  answers,
  onEdit,
  onStartAgain,
}: {
  questions: MainsQuestion[];
  answers: string[];
  onEdit: () => void;
  onStartAgain: () => void;
}) {
  // Which copy button was used last: "all", or a question index.
  const [copied, setCopied] = useState<"all" | number | null>(null);

  function entryText(i: number) {
    const q = questions[i]!;
    const meta = questionMeta(q);
    const answer = answers[i]?.trim();
    return `Q${i + 1}. ${q.question}${meta ? ` (${meta})` : ""}\n\nAnswer:\n${answer || "Not answered"}`;
  }

  function copy(which: "all" | number) {
    const text =
      which === "all" ? questions.map((_, i) => entryText(i)).join("\n\n---\n\n") : entryText(which);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(which);
      setTimeout(() => setCopied((current) => (current === which ? null : current)), 2000);
    });
  }

  const written = answers.filter((a) => a.trim()).length;

  return (
    <section className="completion-card mains-review">
      <p className="eyebrow">SUBMITTED</p>
      <h2>Your answers</h2>
      <p className="completion-score">
        You wrote <strong>{written} of {questions.length}</strong> answers. Copy them to check against a model answer.
      </p>
      <div className="row completion-actions">
        <button className="button" onClick={() => copy("all")}>{copied === "all" ? "Copied!" : "Copy all"}</button>
        <button className="button secondary" onClick={onEdit}>Edit answers</button>
        <button className="button secondary" onClick={onStartAgain}>Start again</button>
        <Link href="/mains" className="button secondary">All Mains papers</Link>
      </div>

      <ol className="review-answers mains-review-list">
        {questions.map((q, i) => {
          const answer = answers[i]?.trim();
          const meta = questionMeta(q);
          return (
            <li key={i}>
              <div className="mains-review-heading">
                <p className="review-question">
                  <strong>Q{i + 1}.</strong> {q.question}
                  {meta && <span className="muted"> ({meta})</span>}
                </p>
                <button className="button secondary review-copy" onClick={() => copy(i)}>
                  {copied === i ? "Copied!" : "Copy"}
                </button>
              </div>
              {answer ? (
                <p className="mains-review-answer">{answer}</p>
              ) : (
                <p className="mains-review-answer muted">Not answered</p>
              )}
              <p className="mains-words">
                {countWords(answer ?? "")} words{q.words ? ` / ${q.words}` : ""}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
