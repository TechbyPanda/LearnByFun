import { label, SUBJECT_ICONS, SYLLABUS, topicTitle } from "../data/series";
import { MASTER_PERCENT, PASS_PERCENT, splitKey, type Attempt, type Progress } from "./game";
import { planPapers, type PaperSummary, type Planned, type Step } from "./recommend";

/** Progress analytics, worked out from the saved progress in game.ts. Shown on /progress. */

export type Trend = "improving" | "slipping" | "steady" | "new";

export interface SubjectStats {
  subject: string;
  papers: number;
  attempted: number;
  cleared: number;
  mastered: number;
  questions: number;
  solved: number;
  /** Percent of answers correct, or null before any answer was tracked. */
  accuracy: number | null;
  mistakes: number;
  /** Share of the subject secured: best score weighted by question count, unplayed papers count as 0. */
  readiness: number;
  /** Full attempts in this subject, oldest first. */
  attempts: Array<Attempt & { paper: PaperSummary }>;
  trend: Trend;
  /** Points between the recent and the earlier attempts (see trendOf). */
  change: number;
}

const average = (values: number[]) => values.reduce((total, value) => total + value, 0) / values.length;

/** Compares the latest attempts (up to 5) with the same number before them. Needs 4 attempts. */
export function trendOf(scores: number[]): { trend: Trend; change: number } {
  if (scores.length < 4) return { trend: "new", change: 0 };
  const half = Math.min(5, Math.floor(scores.length / 2));
  const change = Math.round(average(scores.slice(-half)) - average(scores.slice(-2 * half, -half)));
  return { trend: change >= 5 ? "improving" : change <= -5 ? "slipping" : "steady", change };
}

/** Best score weighted by question count, as a percent of all questions (unplayed = 0). */
function readinessOf(papers: PaperSummary[], progress: Progress) {
  const questions = papers.reduce((total, paper) => total + paper.count, 0);
  if (!questions) return 0;
  const secured = papers.reduce((total, paper) => total + ((progress.papers[paper.id]?.best ?? 0) * paper.count) / 100, 0);
  return Math.round((secured / questions) * 100);
}

/** Paper id → paper, and how many keys (e.g. solved or missed questions) belong to each subject. */
function countBySubject(keys: string[], byId: Map<string, PaperSummary>) {
  const counts = new Map<string, number>();
  for (const key of keys) {
    const paper = byId.get(splitKey(key).paperId);
    if (paper) counts.set(paper.subject, (counts.get(paper.subject) ?? 0) + 1);
  }
  return counts;
}

export function overallStats(papers: PaperSummary[], progress: Progress) {
  const ids = new Set(papers.map((paper) => paper.id));
  return {
    readiness: readinessOf(papers, progress),
    accuracy: progress.answered ? Math.round((progress.correct / progress.answered) * 100) : null,
    solved: progress.solved.length,
    questions: papers.reduce((total, paper) => total + paper.count, 0),
    mistakes: progress.missed.filter((key) => ids.has(splitKey(key).paperId)).length,
  };
}

/** One row per subject, in alphabetical order. */
export function subjectStats(papers: PaperSummary[], progress: Progress): SubjectStats[] {
  const byId = new Map(papers.map((paper) => [paper.id, paper]));
  const solved = countBySubject(progress.solved, byId);
  const missed = countBySubject(progress.missed, byId);
  const subjects = [...new Set(papers.map((paper) => paper.subject))].sort();

  return subjects.map((subject) => {
    const inSubject = papers.filter((paper) => paper.subject === subject);
    const records = inSubject.flatMap((paper) => (progress.papers[paper.id] ? [progress.papers[paper.id]!] : []));
    const tallies = inSubject.flatMap((paper) => (progress.paperAnswers[paper.id] ? [progress.paperAnswers[paper.id]!] : []));
    const answered = tallies.reduce((total, tally) => total + tally.answered, 0);
    const correct = tallies.reduce((total, tally) => total + tally.correct, 0);
    const attempts = progress.history.flatMap((attempt) => {
      const paper = byId.get(attempt.id);
      return paper?.subject === subject ? [{ ...attempt, paper }] : [];
    });
    return {
      subject,
      papers: inSubject.length,
      attempted: records.length,
      cleared: records.filter((record) => record.best >= PASS_PERCENT).length,
      mastered: records.filter((record) => record.best >= MASTER_PERCENT).length,
      questions: inSubject.reduce((total, paper) => total + paper.count, 0),
      solved: solved.get(subject) ?? 0,
      accuracy: answered ? Math.round((correct / answered) * 100) : null,
      mistakes: missed.get(subject) ?? 0,
      readiness: readinessOf(inSubject, progress),
      attempts,
      ...trendOf(attempts.map((attempt) => attempt.score)),
    };
  });
}

export interface TopicRow {
  series: string;
  icon: string;
  title: string;
  /** Paper per level (sparse: a topic may not have every level). */
  byLevel: Map<number, PaperSummary>;
}

/** A subject's topics in syllabus order with their levels, plus the papers that have no levels. */
export function topicGrid(papers: PaperSummary[], subject: string) {
  const inSubject = papers.filter((paper) => paper.subject === subject);
  const order = SYLLABUS[subject] ?? [];
  const position = (series: string) => {
    const index = order.findIndex((topic) => topic.series === series);
    return index === -1 ? order.length : index;
  };
  const rows = new Map<string, TopicRow>();
  for (const paper of inSubject) {
    if (!paper.series || !paper.level) continue;
    const row = rows.get(paper.series) ?? {
      series: paper.series,
      icon: order.find((topic) => topic.series === paper.series)?.icon ?? SUBJECT_ICONS[subject] ?? "📘",
      title: topicTitle(paper.name),
      byLevel: new Map(),
    };
    row.byLevel.set(paper.level, paper);
    rows.set(paper.series, row);
  }
  return {
    levels: [...new Set([...rows.values()].flatMap((row) => [...row.byLevel.keys()]))].sort((a, b) => a - b),
    topics: [...rows.values()].sort((a, b) => position(a.series) - position(b.series) || a.title.localeCompare(b.title)),
    singles: inSubject.filter((paper) => !paper.series || !paper.level),
  };
}

export interface MistakeGroup {
  subject: string;
  total: number;
  papers: Array<{ paper: PaperSummary; count: number }>;
}

/** Open mistakes per subject and paper, most mistakes first. */
export function mistakeGroups(papers: PaperSummary[], progress: Progress): MistakeGroup[] {
  const byId = new Map(papers.map((paper) => [paper.id, paper]));
  const perPaper = new Map<string, number>();
  for (const key of progress.missed) {
    const { paperId } = splitKey(key);
    if (byId.has(paperId)) perPaper.set(paperId, (perPaper.get(paperId) ?? 0) + 1);
  }
  const groups = new Map<string, MistakeGroup>();
  for (const [id, count] of perPaper) {
    const paper = byId.get(id)!;
    const group = groups.get(paper.subject) ?? { subject: paper.subject, total: 0, papers: [] };
    group.total += count;
    group.papers.push({ paper, count });
    groups.set(paper.subject, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, papers: group.papers.sort((a, b) => b.count - a.count) }))
    .sort((a, b) => b.total - a.total);
}

export interface FocusItem {
  paperId: string;
  /** Card colour, reusing the dashboard's step colours. */
  tone: Step;
  badge: string;
  title: string;
  reason: string;
  action: string;
  href: string;
}

export const quizLink = (id: string) => `/quiz?paper=${encodeURIComponent(id)}`;
export const reviewLink = (id: string) => `${quizLink(id)}&review=mistakes`;

const USEFUL: Step[] = ["retry", "level-up", "revise", "start"];

/**
 * Where to put effort next, most important first (at most `max`):
 * weakest subject, papers below the pass mark, papers with the most mistakes,
 * papers close to 3 stars, revision due, then subjects not started yet.
 */
export function focusList(papers: PaperSummary[], progress: Progress, now: number, max = 6): FocusItem[] {
  const planned = planPapers(papers, progress, now);
  const stats = subjectStats(papers, progress);
  const mistakes = mistakeGroups(papers, progress).flatMap((group) => group.papers).sort((a, b) => b.count - a.count);
  const items: FocusItem[] = [];
  const add = (item: FocusItem) => {
    if (!items.some((other) => other.paperId === item.paperId)) items.push(item);
  };
  const nextIn = (subject: string) => planned.find((item) => item.paper.subject === subject && USEFUL.includes(item.step));
  const fromPlan = (item: Planned, badge: string, reason = item.reason, action = "Play now"): FocusItem => ({
    paperId: item.paper.id,
    tone: item.step,
    badge,
    title: item.paper.name,
    reason,
    action,
    href: quizLink(item.paper.id),
  });

  // 1. Weakest subject the student has started, when more than one subject is started.
  const started = stats.filter((row) => row.attempted > 0);
  const weakest = [...started].sort((a, b) => a.readiness - b.readiness)[0];
  const weakestNext = weakest && started.length > 1 && weakest.readiness < PASS_PERCENT ? nextIn(weakest.subject) : undefined;
  if (weakest && weakestNext) {
    add({
      ...fromPlan(weakestNext, "WEAKEST SUBJECT", `${label(weakest.subject)} is only ${weakest.readiness}% secured. This is the best next paper there.`),
      tone: "retry",
    });
  }

  // 2. Papers below the pass mark.
  for (const item of planned.filter((item) => item.step === "retry").slice(0, 2)) add(fromPlan(item, "BELOW PASS MARK", item.reason, "Try again"));

  // 3. Papers with the most open mistakes.
  for (const { paper, count } of mistakes.slice(0, 2)) {
    add({
      paperId: paper.id,
      tone: "retry",
      badge: "MISTAKES",
      title: paper.name,
      reason: `${count === 1 ? "1 question is" : `${count} questions are`} still answered wrong. Fix ${count === 1 ? "it" : "them"} in a short practice round.`,
      action: `Review ${count} ${count === 1 ? "mistake" : "mistakes"}`,
      href: reviewLink(paper.id),
    });
  }

  // 4. Close to 3 stars.
  const close = planned
    .filter((item) => item.step === "cleared" && (item.record?.best ?? 0) >= 75)
    .sort((a, b) => (b.record?.best ?? 0) - (a.record?.best ?? 0))[0];
  if (close) add(fromPlan(close, "CLOSE TO 3 STARS", `Best ${close.record!.best}%. Just ${MASTER_PERCENT - close.record!.best} points from mastering it.`, "Go for 3 stars"));

  // 5. Revision due.
  const revise = planned.find((item) => item.step === "revise");
  if (revise) add(fromPlan(revise, "REVISION DUE", revise.reason, "Revise now"));

  // 6. Subjects not started yet.
  for (const row of stats.filter((row) => row.attempted === 0)) {
    const next = nextIn(row.subject);
    if (next) add(fromPlan(next, "NOT STARTED", `You haven't practised ${label(row.subject)} yet (${row.papers} papers). Start here.`, "Start mission"));
  }

  return items.slice(0, max);
}
