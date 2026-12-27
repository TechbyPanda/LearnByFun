/** The only file that knows progress lives in localStorage. */
import type { Progress, SavedAnswer } from "./progress";

const KEY = "trainer.progress.v1";
const listeners = new Set<() => void>();

const isSavedAnswer = (value: unknown): value is SavedAnswer => {
  const answer = value as Partial<SavedAnswer> | null;
  return typeof answer?.right === "boolean" && Number.isInteger(answer.day);
};

/** Reads saved text, ignoring anything damaged or edited by hand. */
export function parseProgress(text: string): Progress {
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== "object" || data === null) return {};
    return Object.fromEntries(Object.entries(data).filter(([, value]) => isSavedAnswer(value)));
  } catch {
    return {};
  }
}

/** The saved text as it is. A string compares by value, which useSyncExternalStore relies on. */
export function readProgressText(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return ""; // storage is blocked
  }
}

export function updateProgress(change: (progress: Progress) => Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(change(parseProgress(readProgressText()))));
  } catch {
    return; // storage is blocked or full: practice still works, this answer is just not saved
  }
  listeners.forEach((listener) => listener());
}

/** Calls back when progress changes in this tab or another one. Returns the unsubscribe function. */
export function subscribeToProgress(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
