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
  /** The one idea it tests, e.g. "payments-banks". */
  concept: string;
  /** "ai", "pyq-2023", "book"… */
  source: string;
  question: string;
  options: string[];
  answer: Letter;
  explanation: string;
}

export interface TopicFile {
  subject: string;
  topic: string;
  title: string;
  questions: Question[];
}

/** Every topic file. A malformed one stops with its file name and the exact problem. */
export function getTopicFiles(): TopicFile[] {
  if (!existsSync(QUESTIONS_DIR)) return []; // no topic added yet
  const files = readdirSync(QUESTIONS_DIR, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".json"));
  const topics = files
    .map((file) => ({ file, text: readFileSync(path.join(QUESTIONS_DIR, file), "utf8") }))
    .filter(({ text }) => text.trim() !== "") // created but not filled in yet
    .map(({ file, text }) => parseTopic(file, text));
  const ids = new Set<string>();
  for (const { id } of topics.flatMap((topic) => topic.questions)) {
    if (ids.has(id)) throw new Error(`Two questions have the id "${id}"`);
    ids.add(id);
  }
  return topics;
}

function parseTopic(file: string, text: string): TopicFile {
  const fail = (problem: string): never => {
    throw new Error(`data/questions/${file.replace(/\\/g, "/")}: ${problem}`);
  };
  let topic: TopicFile;
  try {
    topic = JSON.parse(text);
  } catch (error) {
    return fail(`not valid JSON (${(error as Error).message})`);
  }
  for (const key of ["subject", "topic", "title"] as const) if (!topic[key]) fail(`missing "${key}"`);
  if (!Array.isArray(topic.questions)) fail(`"questions" must be a list`);
  topic.questions.forEach((q, i) => {
    const at = q.id || `question ${i + 1}`;
    for (const key of ["id", "concept", "source", "question", "explanation"] as const) {
      if (typeof q[key] !== "string" || !q[key]) fail(`${at}: missing "${key}"`);
    }
    if (!TYPES.includes(q.type)) fail(`${at}: type must be one of ${TYPES.join(", ")}`);
    if (!Array.isArray(q.options) || q.options.length !== 4) fail(`${at}: needs exactly 4 options`);
    if (!LETTERS.includes(q.answer)) fail(`${at}: answer must be A, B, C or D`);
  });
  return topic;
}
