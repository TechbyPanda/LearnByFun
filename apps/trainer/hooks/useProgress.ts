"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dayNumber } from "../lib/day";
import { dropExpired, withAnswer, type Progress } from "../lib/progress";
import { parseProgress, readProgressText, subscribeToProgress, updateProgress } from "../lib/progressStorage";
import { useToday } from "./useToday";

/** Up-to-date saved progress, or null until the browser has loaded it. */
export function useProgress(): { progress: Progress; today: number } | null {
  const text = useSyncExternalStore(subscribeToProgress, readProgressText, () => "");
  const today = useToday();
  return useMemo(() => (today === null ? null : { progress: dropExpired(parseProgress(text), today), today }), [text, today]);
}

export function saveAnswer(questionId: string, right: boolean): void {
  updateProgress((progress) => withAnswer(progress, questionId, { right, day: dayNumber(new Date()) }));
}
