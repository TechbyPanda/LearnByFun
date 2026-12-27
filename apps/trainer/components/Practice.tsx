"use client";

import Link from "next/link";
import { useState } from "react";
import { usePracticeSession } from "../hooks/usePracticeSession";
import { saveAnswer, useProgress } from "../hooks/useProgress";
import { LETTERS, marksText, resultOf, RIGHT, WRONG } from "../lib/marking";
import { orderQuestions, type Progress } from "../lib/progress";
import type { Question } from "../lib/questions";
import PracticeResult from "./PracticeResult";

interface Props {
  title: string;
  questions: Question[];
}

/** Waits for saved progress, then starts a run. "Try again" starts a new one, ordered by the latest answers. */
export default function Practice({ title, questions }: Props) {
  const saved = useProgress();
  const [run, setRun] = useState(1);
  if (!saved) return null;
  return <PracticeRun key={run} title={title} questions={questions} progress={saved.progress} onRestart={() => setRun(run + 1)} />;
}

function PracticeRun({ title, questions: unordered, progress, onRestart }: Props & { progress: Progress; onRestart: () => void }) {
  // Fixed when the run starts, so questions don't move as answers are saved.
  const [before] = useState(progress);
  const [questions] = useState(() => orderQuestions(unordered, progress));
  const session = usePracticeSession(questions, (item, letter) => saveAnswer(item.id, letter === item.answer));
  const { index, question, answers, isLast } = session;

  if (session.finished) return <PracticeResult title={title} questions={questions} answers={answers} onRestart={onRestart} />;

  const chosen = answers[question.id];
  const earlier = before[question.id];
  const attempted = Object.keys(answers).length;
  const goTo = (i: number) => {
    session.goTo(i);
    window.scrollTo(0, 0);
  };
  const finish = () => {
    session.finish();
    window.scrollTo(0, 0);
  };

  return (
    <main className="practice wide">
      <header className="practice-top">
        <Link href="/">Back to dashboard</Link>
        <h1>{title}</h1>
      </header>

      <div className="practice-body">
        <section className="sheet question">
          <div className="question-bar">
            <p className="question-count">
              Question {index + 1} of {questions.length}
              {earlier && `, ${earlier.right ? "right" : "wrong"} last time`}
            </p>
            <button type="button" className={chosen ? "main-button" : "open"} onClick={() => (isLast ? finish() : goTo(index + 1))}>
              {isLast ? "See result" : chosen ? "Next question" : "Skip"}
            </button>
          </div>
          <h2>{question.question}</h2>
          <div className="options">
            {question.options.map((option, i) => {
              const letter = LETTERS[i]!;
              const state = !chosen ? "" : letter === question.answer ? "right" : letter === chosen ? "wrong" : "";
              return (
                <button
                  key={letter}
                  type="button"
                  className={`option ${state}`}
                  disabled={Boolean(chosen)}
                  onClick={() => session.choose(letter)}
                >
                  <span className="bubble">{letter}</span>
                  <span>{option}</span>
                  {state && <strong>{state === "right" ? "Correct answer" : "Your answer"}</strong>}
                </button>
              );
            })}
          </div>

          <div role="status">
            {chosen && (
              <div className="explanation">
                <h3>
                  {chosen === question.answer ? `Right, +${RIGHT} marks` : `Wrong, ${marksText(WRONG)} marks`}
                </h3>
                {question.explanation && <p>{question.explanation}</p>}
              </div>
            )}
          </div>
        </section>

        <aside className="side">
          <h2>{attempted} of {questions.length} answered</h2>
          <nav className="bubbles question-nav" aria-label="Questions">
            {questions.map((item, i) => {
              const result = resultOf(item, answers);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bubble ${result}`}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Question ${i + 1}${result === "skipped" ? "" : `, ${result}`}`}
                  onClick={() => goTo(i)}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
          <p className="marking">Right +2, wrong −0.67, skipped 0. The same as UPSC Prelims.</p>
          <button type="button" className="open" onClick={finish}>Finish now</button>
        </aside>
      </div>
    </main>
  );
}
