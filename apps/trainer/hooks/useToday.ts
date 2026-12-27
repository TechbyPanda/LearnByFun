"use client";

import { useSyncExternalStore } from "react";
import { dayNumber } from "../lib/day";

/** Checks the date again when the tab is reopened, in case it was left open overnight. */
const subscribe = (listener: () => void) => {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
};

/** Today's day number, or null while rendering on the server, which can't know the student's date. */
export const useToday = () => useSyncExternalStore<number | null>(subscribe, () => dayNumber(new Date()), () => null);
