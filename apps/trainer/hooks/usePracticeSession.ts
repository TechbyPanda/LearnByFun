"use client";

import { useState } from "react";
import type { Answers } from "../lib/marking";
import type { Letter, Question } from "../lib/questions";

/** One run through a list of questions: where the student is, and what they chose. */
export function usePracticeSession(questions: Question[], onAnswer: (question: Question, chosen: Letter) => void) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);
  const question = questions[index]!;

  return {
    index,
    question,
    answers,
    finished,
    isLast: index === questions.length - 1,
    goTo: setIndex,
    finish: () => setFinished(true),
    choose: (letter: Letter) => {
      setAnswers({ ...answers, [question.id]: letter });
      onAnswer(question, letter);
    },
  };
}
