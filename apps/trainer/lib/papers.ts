import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getTopicFiles } from "./questions";

/** The quiz app owns the papers. The trainer only reads them, except topics that have their own file in data/questions. */
const PAPERS_DIR = path.join(process.cwd(), "..", "quiz", "data", "papers");
const QUIZ_URL = "http://localhost:3005";
/** The quiz app's levels run from 1 to 8, and 8 is the real exam. */
const UPSC_LEVEL = 8;

/** Prelims subjects, in the order they are shown. Subjects without papers are shown as gaps. */
const SUBJECTS: Record<string, string> = {
  polity: "Polity",
  history: "History",
  geography: "Geography",
  economy: "Economy",
  environment: "Environment",
  "science-tech": "Science & Tech",
  "art-culture": "Art & Culture",
  "international-relations": "International Relations",
  "current-affairs": "Current Affairs",
};

export interface Topic {
  title: string;
  questions: number;
  /** Where to practise it, or null when it has no UPSC-level paper yet. */
  href: string | null;
  /** True when it opens in the trainer, false when it opens in the quiz app. */
  here: boolean;
}

export interface Subject {
  id: string;
  name: string;
  questions: number;
  topics: Topic[];
}

/** All subjects with their topics, plus the names of files that could not be read. */
export function getSubjects(): { subjects: Subject[]; broken: string[] } {
  const broken: string[] = [];
  const bySubject = new Map<string, Map<string, Topic>>(Object.keys(SUBJECTS).map((id) => [id, new Map()]));

  for (const file of readdirSync(PAPERS_DIR).filter((name) => name.endsWith(".json"))) {
    const text = readFileSync(path.join(PAPERS_DIR, file), "utf8");
    if (!text.trim()) continue; // created but not filled in yet
    try {
      const { id, name, tags, questions } = JSON.parse(text);
      if (!id || !name || !Array.isArray(questions)) throw new Error("incomplete paper");
      const subject: string = tags?.[0] ?? "other";
      const [, title, level] = /^(.*?)(?:\s*\(Level (\d+)\))?$/.exec(name)!;

      const topics = bySubject.get(subject) ?? new Map<string, Topic>();
      bySubject.set(subject, topics);
      const topic = topics.get(title!) ?? { title: shortTitle(title!, subject), questions: 0, href: null, here: false };
      topics.set(title!, topic);
      // Only real Prelims standard is used: level 8, or a paper without a level. Easier levels stay in the quiz app.
      if (!level || Number(level) === UPSC_LEVEL) {
        topic.questions = questions.length;
        topic.href = `${QUIZ_URL}/quiz?paper=${encodeURIComponent(id)}`;
      }
    } catch {
      broken.push(file);
    }
  }

  // Topics with their own file replace the quiz papers of the same name.
  for (const { subject, topic, title, questions } of getTopicFiles()) {
    const topics = bySubject.get(subject) ?? new Map<string, Topic>();
    bySubject.set(subject, topics);
    const old = [...topics].find(([, item]) => item.title === title)?.[0] ?? title;
    topics.set(old, { title, questions: questions.length, href: `/practice/${subject}/${topic}`, here: true });
  }

  const subjects = [...bySubject].map(([id, topics]): Subject => {
    const list = [...topics.values()].sort((a, b) => a.title.localeCompare(b.title));
    return {
      id,
      name: SUBJECTS[id] ?? id,
      topics: list,
      questions: list.reduce((sum, topic) => sum + topic.questions, 0),
    };
  });
  return { subjects, broken };
}

/** "History – Buddhism" → "Buddhism". Keeps a prefix that isn't the subject: "Parliament: Paper 1". */
function shortTitle(name: string, subject: string) {
  const [prefix, ...rest] = name.split(" – ");
  if (!rest.length) return name;
  return prefix!.toLowerCase() === subject ? rest.join(" – ") : `${prefix}: ${rest.join(" – ")}`;
}
