"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { MainsQuestion } from "../../../data/mains";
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
        aria-valuenow={index + 1}
      >
        <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>

      <section className="question-card mains-card" aria-label={`Question ${index + 1}`}>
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
        <p className={q.words && words > q.words ? "mains-words over" : "mains-words"}>
          {words} {words === 1 ? "word" : "words"}{q.words ? ` / ${q.words}` : ""}
        </p>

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
      </section>
    </div>
  );
}

function MainsHeader({ title }: { title: string }) {
  return (
    <header className="quiz-header">
      <Brand label="Back to home" />
      <div className="quiz-title">
        <span className="eyebrow">MAINS ANSWER WRITING</span>
        <h1>{title}</h1>
      </div>
      <div className="header-actions">
        <Link href="/mains" className="header-link">All Mains papers</Link>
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
  const [copied, setCopied] = useState(false);

  function copyAll() {
    const text = questions
      .map((q, i) => {
        const meta = questionMeta(q);
        const answer = answers[i]?.trim();
        return `Q${i + 1}. ${q.question}${meta ? ` (${meta})` : ""}\n\nAnswer:\n${answer || "Not answered"}`;
      })
      .join("\n\n---\n\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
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
        <button className="button" onClick={copyAll}>{copied ? "Copied!" : "Copy all"}</button>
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
              <p className="review-question">
                <strong>Q{i + 1}.</strong> {q.question}
                {meta && <span className="muted"> ({meta})</span>}
              </p>
              {answer ? (
                <p className="mains-review-answer">{answer}</p>
              ) : (
                <p className="mains-review-answer muted">Not answered</p>
              )}
              <p className="mains-words">{countWords(answer ?? "")} words</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
