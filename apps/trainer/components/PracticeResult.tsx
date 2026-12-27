import Link from "next/link";
import { LETTERS, marksText, resultOf, RIGHT, scoreOf, WRONG, type Answers } from "../lib/marking";
import type { Letter, Question } from "../lib/questions";

interface Props {
  title: string;
  questions: Question[];
  answers: Answers;
  onRestart: () => void;
}

/** Marks and every answer, after a practice run. */
export default function PracticeResult({ title, questions, answers, onRestart }: Props) {
  const { right, wrong, skipped, marks, outOf } = scoreOf(questions, answers);

  return (
    <main className="practice">
      <header className="practice-top">
        <Link href="/">Back to dashboard</Link>
        <h1>{title}</h1>
      </header>

      <section className="sheet">
        <p className="score">
          <strong>{marksText(marks)}</strong> out of {outOf} marks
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
                  {question.explanation && <p className="soft">{question.explanation}</p>}
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
