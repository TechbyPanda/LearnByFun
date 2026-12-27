import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The trainer's own questions: one file per topic, data/questions/<subject>/<topic>.json.
 * Every question is at real UPSC Prelims standard. Format and concept belong to each question, so a "paper" is only a filter.
 */
const QUESTIONS_DIR = path.join(process.cwd(), "data", "questions");

export const LETTERS = ["A", "B", "C", "D"] as const;
export type Letter = (typeof LETTERS)[number];

const TYPES = ["direct", "statements", "how-many", "pairs", "assertion", "order"] as const;

export interface Question {
  /** Never changes and is never reused, so logs can point to it. */
  id: string;
  type: (typeof TYPES)[number];
  /** The one idea it tests, e.g. "payments-banks". Past papers may not have one yet. */
  concept?: string | null;
  /** "ai", "pyq-2023", "book"… */
  source: string;
  question: string;
  options: string[];
  answer: Letter;
  /** Past papers may not have one yet. */
  explanation?: string | null;
}

export interface TopicFile {
  subject: string;
  topic: string;
  title: string;
  /** Only questions that can be marked: they have an answer and all 4 options. */
  questions: Question[];
  /** How many were left out because they can't be marked. */
  leftOut: number;
}

export interface QuestionBank {
  topics: TopicFile[];
  /** One message per file that could not be used. */
  errors: string[];
}

/** Every usable topic file. A malformed one is skipped and reported, so it can't break the others. */
export function getQuestionBank(): QuestionBank {
  const bank: QuestionBank = { topics: [], errors: [] };
  if (!existsSync(QUESTIONS_DIR)) return bank; // no topic added yet
  const files = readdirSync(QUESTIONS_DIR, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".json"));
  const usedIds = new Set<string>();
  for (const file of files) {
    const text = readFileSync(path.join(QUESTIONS_DIR, file), "utf8");
    if (text.trim() === "") continue; // created but not filled in yet
    try {
      const topic = parseTopic(text, usedIds);
      topic.questions.forEach(({ id }) => usedIds.add(id));
      bank.topics.push(topic);
    } catch (error) {
      bank.errors.push(`${file.replace(/\\/g, "/")}: ${(error as Error).message}`);
    }
  }
  return bank;
}

const canBeMarked = (question: Question) => Boolean(question.answer) && question.options.length === 4;

/** Reads one file's text. Throws the exact problem if it is malformed or reuses an id. */
export function parseTopic(text: string, usedIds: ReadonlySet<string> = new Set()): TopicFile {
  const fail = (problem: string): never => {
    throw new Error(problem);
  };
  let topic: TopicFile;
  try {
    topic = JSON.parse(text);
  } catch (error) {
    return fail(`not valid JSON (${(error as Error).message})`);
  }
  for (const key of ["subject", "topic", "title"] as const) if (!topic[key]) fail(`missing "${key}"`);
  if (!Array.isArray(topic.questions)) fail(`"questions" must be a list`);
  const ids = new Set(usedIds);
  topic.questions.forEach((q, i) => {
    const at = q.id || `question ${i + 1}`;
    for (const key of ["id", "source", "question"] as const) {
      if (typeof q[key] !== "string" || !q[key]) fail(`${at}: missing "${key}"`);
    }
    for (const key of ["concept", "explanation"] as const) {
      if (q[key] != null && typeof q[key] !== "string") fail(`${at}: "${key}" must be text`);
    }
    if (ids.has(q.id)) fail(`${at}: this id is already used`);
    ids.add(q.id);
    if (!TYPES.includes(q.type)) fail(`${at}: type must be one of ${TYPES.join(", ")}`);
    if (!Array.isArray(q.options) || q.options.length > 4) fail(`${at}: needs exactly 4 options`);
    if (q.answer != null && !LETTERS.includes(q.answer)) fail(`${at}: answer must be A, B, C or D, or null if not known`);
  });
  const questions = topic.questions.filter(canBeMarked);
  return { ...topic, questions, leftOut: topic.questions.length - questions.length };
}
