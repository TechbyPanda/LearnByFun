/**
 * Revision rules. Pure functions only: saved progress and today's day number come in as arguments,
 * so nothing here touches the browser, React or the clock.
 */

/** Days before a question is due again, by how it was last answered. */
export const DUE_AFTER = { wrong: 2, right: 5 } as const;
/** An answer older than this many days is out of date, and its question counts as new. */
export const KEEP_DAYS = 7;

export interface SavedAnswer {
  right: boolean;
  /** Day number (see lib/day.ts) of the latest attempt. */
  day: number;
}

/** Latest answer by question id. A question without one is new. */
export type Progress = Readonly<Record<string, SavedAnswer>>;

/** new: nothing attempted. ready: something to practise now. resting: done for now. */
export type TopicStatus = "new" | "ready" | "resting";

export interface TopicProgress {
  status: TopicStatus;
  attempted: number;
  right: number;
  /** Days until the topic is ready again. 0 unless it is resting. */
  returnsIn: number;
}

/** Drops out-of-date answers, and any dated in the future by a changed clock. */
export function dropExpired(progress: Progress, today: number): Progress {
  return Object.fromEntries(
    Object.entries(progress).filter(([, { day }]) => day <= today && today - day <= KEEP_DAYS),
  );
}

/** Adds an answer, replacing any earlier one to the same question. */
export function withAnswer(progress: Progress, questionId: string, answer: SavedAnswer): Progress {
  return { ...dropExpired(progress, answer.day), [questionId]: answer };
}

function daysUntilDue(answer: SavedAnswer | undefined, today: number): number {
  if (!answer) return 0;
  return Math.max(0, answer.day + DUE_AFTER[answer.right ? "right" : "wrong"] - today);
}

export function topicProgress(questionIds: string[], progress: Progress, today: number): TopicProgress {
  const answers = questionIds.flatMap((id) => progress[id] ?? []);
  const counts = { attempted: answers.length, right: answers.filter(({ right }) => right).length };
  if (answers.length === 0) return { ...counts, status: "new", returnsIn: 0 };

  const nextDue = Math.min(...questionIds.map((id) => daysUntilDue(progress[id], today)));
  // A topic practised today waits until tomorrow, even if it was left halfway.
  const practisedToday = answers.some(({ day }) => day === today);
  const returnsIn = practisedToday ? Math.max(1, nextDue) : nextDue;
  return { ...counts, status: returnsIn > 0 ? "resting" : "ready", returnsIn };
}

/** New questions first, then wrong ones, then right ones. Attempted ones run from oldest to latest. */
export function orderQuestions<T extends { id: string }>(questions: T[], progress: Progress): T[] {
  const rank = ({ id }: T) => {
    const answer = progress[id];
    return !answer ? 0 : answer.right ? 2 : 1;
  };
  const day = ({ id }: T) => progress[id]?.day ?? 0;
  return [...questions].sort((a, b) => rank(a) - rank(b) || day(a) - day(b));
}

export interface RecentActivity {
  today: number;
  week: number;
  /** Share of the week's questions last answered right, 0 to 100. */
  weekAccuracy: number;
}

/** Questions attempted today and in the last 7 days, today included. Each question counts once. */
export function recentActivity(progress: Progress, today: number): RecentActivity {
  const week = Object.values(progress).filter(({ day }) => day <= today && today - day < 7);
  const right = week.filter((answer) => answer.right).length;
  return {
    today: week.filter(({ day }) => day === today).length,
    week: week.length,
    weekAccuracy: week.length ? Math.round((right / week.length) * 100) : 0,
  };
}
