import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Mains (written-answer) papers. Kept apart from the MCQ papers in data/papers.

export interface MainsQuestion {
  question: string;
  /** Optional, shown next to the question (e.g. 10 or 15). */
  marks?: number;
  /** Optional word limit (e.g. 150 or 250). */
  words?: number;
}

export interface MainsPaper {
  id: string;
  name: string;
  /** Subject first (e.g. ["gs2", "polity"]). */
  tags: string[];
  subtags: string[];
  questions: MainsQuestion[];
}

// Every .json file in data/mains is a Mains paper. No registry to update.
const MAINS_DIR = path.join(process.cwd(), "data", "mains");

export function getMainsPapers(): MainsPaper[] {
  const papers = readdirSync(MAINS_DIR)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => ({ file, text: readFileSync(path.join(MAINS_DIR, file), "utf8") }))
    .filter(({ text }) => text.trim() !== "")
    .map(({ file, text }) => parseMainsPaper(file, text));

  const seen = new Set<string>();
  for (const p of papers) {
    if (seen.has(p.id)) throw new Error(`Duplicate Mains paper id "${p.id}" in data/mains`);
    seen.add(p.id);
  }
  return papers;
}

export function getMainsPaper(id: string): MainsPaper | undefined {
  return getMainsPapers().find((p) => p.id === id);
}

/** Fails loudly with the file name, so a malformed paper is easy to find. */
function parseMainsPaper(file: string, text: string): MainsPaper {
  const fail = (msg: string): never => {
    throw new Error(`data/mains/${file}: ${msg}`);
  };
  let p: MainsPaper;
  try {
    p = JSON.parse(text) as MainsPaper;
  } catch (error) {
    return fail(`not valid JSON: ${(error as Error).message}`);
  }
  if (typeof p?.id !== "string" || !p.id) fail("missing id");
  if (typeof p.name !== "string" || !p.name) fail("missing name");
  for (const key of ["tags", "subtags"] as const) {
    p[key] ??= [];
    if (!Array.isArray(p[key]) || p[key].some((t) => typeof t !== "string")) fail(`${key} must be a list of strings`);
  }
  if (!Array.isArray(p.questions)) fail("questions must be an array");
  p.questions.forEach((q, i) => {
    const at = `question ${i + 1}`;
    if (typeof q?.question !== "string" || !q.question) fail(`${at}: missing question`);
    if (q.marks !== undefined && typeof q.marks !== "number") fail(`${at}: marks must be a number`);
    if (q.words !== undefined && typeof q.words !== "number") fail(`${at}: words must be a number`);
  });
  return p;
}
