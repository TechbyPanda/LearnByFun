import Link from "next/link";
import type { TopicProgress, TopicStatus } from "../lib/progress";

export interface TopicItem {
  id: string;
  title: string;
  subject: { id: string; name: string };
  questions: number;
  progress: TopicProgress;
}

/** Shown in this order. */
const GROUPS: { status: TopicStatus; heading: string }[] = [
  { status: "new", heading: "Not attempted" },
  { status: "ready", heading: "Ready again" },
  { status: "resting", heading: "Done for now" },
];

function detailOf({ questions, progress }: TopicItem): string {
  if (progress.status === "new") return `${questions} questions`;
  const done = `${progress.attempted} of ${questions} done, ${progress.right} right`;
  if (progress.status === "ready") return done;
  return `${done}. Back ${progress.returnsIn === 1 ? "tomorrow" : `in ${progress.returnsIn} days`}`;
}

/** Topics grouped by what to practise next. */
export default function TopicList({ topics, showSubject }: { topics: TopicItem[]; showSubject: boolean }) {
  return GROUPS.map(({ status, heading }) => {
    const group = topics.filter((topic) => topic.progress.status === status);
    if (group.length === 0) return null;
    return (
      <div key={status}>
        <h3>{heading}</h3>
        <ul className="topics">
          {group.map((topic) => (
            <li key={`${topic.subject.id}/${topic.id}`}>
              <span className="topic-name">
                <strong>{topic.title}</strong>
                <small>
                  {showSubject && `${topic.subject.name}, `}
                  {detailOf(topic)}
                </small>
              </span>
              <Link href={`/practice/${topic.subject.id}/${topic.id}`} className="open" aria-label={`Practise ${topic.title}`}>
                Practise
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  });
}
