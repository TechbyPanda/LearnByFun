import type { Letter, Question } from "./questions";

/** UPSC Prelims GS marking: 2 marks each, one-third of that lost for a wrong answer, nothing for a skip. */
export const RIGHT = 2;
export const WRONG = -RIGHT / 3;

/** Kept here because lib/questions.ts reads files, so browser code can only import its types. */
export const LETTERS: Letter[] = ["A", "B", "C", "D"];

/** Chosen option by question id. A question without one is skipped. */
export type Answers = Readonly<Record<string, Letter>>;
export type Result = "right" | "wrong" | "skipped";

export function resultOf(question: Question, answers: Answers): Result {
  const chosen = answers[question.id];
  return !chosen ? "skipped" : chosen === question.answer ? "right" : "wrong";
}

export function scoreOf(questions: Question[], answers: Answers) {
  const count = (result: Result) => questions.filter((question) => resultOf(question, answers) === result).length;
  const right = count("right");
  const wrong = count("wrong");
  return { right, wrong, skipped: count("skipped"), marks: right * RIGHT + wrong * WRONG, outOf: questions.length * RIGHT };
}

export const marksText = (marks: number) => marks.toFixed(2).replace(/\.00$/, "").replace("-", "−");
