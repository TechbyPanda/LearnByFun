"use client";

import Link from "next/link";
import { useState } from "react";
import type { Letter, Question } from "../lib/questions";

/** UPSC Prelims GS marking: 2 marks each, one-third of that lost for a wrong answer, nothing for a skip. */
const RIGHT = 2;
const WRONG = -RIGHT / 3;

const LETTERS: Letter[] = ["A", "B", "C", "D"];
const marksText = (marks: number) => marks.toFixed(2).replace(/\.00$/, "").replace("-", "−");

type Answers = Record<string, Letter>;

const resultOf = (question: Question, answers: Answers) => {
  const chosen = answers[question.id];
  return !chosen ? "skipped" : chosen === question.answer ? "right" : "wrong";
};

export default function Practice({ title, questions }: { title: string; questions: Question[] }) {
  const [index, setIndex] = useState(0);
  /** Chosen option by question id. A question without one is skipped. */
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);

  if (finished) {
    return (
      <Result
        title={title}
        questions={questions}
        answers={answers}
        onRestart={() => {
          setAnswers({});
          setIndex(0);
          setFinished(false);
        }}
      />
    );
  }

  const question = questions[index]!;
  const chosen = answers[question.id];
  const isLast = index === questions.length - 1;
  const attempted = questions.filter((item) => answers[item.id]).length;
  const goTo = (i: number) => {
    setIndex(i);
    window.scrollTo(0, 0);
  };
  const finish = () => {
    setFinished(true);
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
            <p className="question-count">Question {index + 1} of {questions.length}</p>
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
                  onClick={() => setAnswers({ ...answers, [question.id]: letter })}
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
                <p>{question.explanation}</p>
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

function Result({ title, questions, answers, onRestart }: { title: string; questions: Question[]; answers: Answers; onRestart: () => void }) {
  const count = (result: string) => questions.filter((question) => resultOf(question, answers) === result).length;
  const right = count("right");
  const wrong = count("wrong");
  const skipped = count("skipped");

  return (
    <main className="practice">
      <header className="practice-top">
        <Link href="/">Back to dashboard</Link>
        <h1>{title}</h1>
      </header>

      <section className="sheet">
        <p className="score">
          <strong>{marksText(right * RIGHT + wrong * WRONG)}</strong> out of {questions.length * RIGHT} marks
        </p>
        <ul className="breakdown">
          <li><b>{right}</b> right, +{right * RIGHT} marks</li>
          <li><b>{wrong}</b> wrong, {wrong ? marksText(wrong * WRONG) : 0} marks</li>
          <li><b>{skipped}</b> skipped, 0 marks</li>
        </ul>
        <button type="button" className="main-button" onClick={onRestart}>Try again</button>
      </section>

      <section className="sheet">
        <h2>Your answers</h2>
        <ol className="answers">
          {questions.map((question, i) => {
            const result = resultOf(question, answers);
            const textOf = (letter: Letter) => `${letter}. ${question.options[LETTERS.indexOf(letter)]}`;
            const chosen = answers[question.id];
            return (
              <li key={question.id}>
                <details>
                  <summary>
                    <span className={`bubble ${result}`}>{i + 1}</span>
                    <span>{question.question.split("\n")[0]}</span>
                    <strong>{result === "right" ? "Right" : result === "wrong" ? "Wrong" : "Skipped"}</strong>
                  </summary>
                  {question.question.includes("\n") && <p>{question.question}</p>}
                  {chosen && result === "wrong" && <p>Your answer: {textOf(chosen)}</p>}
                  <p>Correct answer: {textOf(question.answer)}</p>
                  <p className="soft">{question.explanation}</p>
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
