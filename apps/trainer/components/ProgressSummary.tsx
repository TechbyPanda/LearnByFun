"use client";

import { useProgress } from "../hooks/useProgress";
import { recentActivity } from "../lib/progress";

/** One line on today's and this week's practice. */
export default function ProgressSummary() {
  const saved = useProgress();
  const activity = saved && recentActivity(saved.progress, saved.today);

  return (
    <p className="summary">
      {activity &&
        (activity.week === 0
          ? "No questions attempted in the last 7 days."
          : `Today: ${activity.today} attempted. Last 7 days: ${activity.week} attempted, ${activity.weekAccuracy}% right.`)}
    </p>
  );
}
