"use client";

import { useState } from "react";
import { useProgress } from "../hooks/useProgress";
import { topicProgress } from "../lib/progress";
import TopicList from "./TopicList";

export interface Subject {
  id: string;
  name: string;
  topics: { id: string; title: string; questionIds: string[] }[];
}

/** Title search over every subject, then a sidebar of subjects with the picked one's topics beside it. */
export default function TopicMap({ subjects }: { subjects: Subject[] }) {
  const [picked, setPicked] = useState(subjects[0]?.id);
  const [search, setSearch] = useState("");
  const saved = useProgress();
  const shown = subjects.find((subject) => subject.id === picked) ?? subjects[0];
  if (!shown) return null;

  // Every typed word must be in the title, in any order.
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const topics = (searching ? subjects : [shown]).flatMap((subject) =>
    subject.topics
      .filter(({ title }) => words.every((word) => title.toLowerCase().includes(word)))
      .map((topic) => ({ ...topic, subject })),
  );
  const heading = searching ? `${topics.length} ${topics.length === 1 ? "result" : "results"}` : shown.name;

  const pick = (id: string) => {
    setPicked(id);
    setSearch("");
  };

  return (
    <>
      <input
        type="search"
        className="search"
        placeholder="Search topics by title"
        aria-label="Search topics by title"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="map">
        <aside className="subjects">
          <h2>Subjects</h2>
          <div className="subject-list">
            {subjects.map(({ id, name, topics }) => (
              <button key={id} type="button" className="subject" aria-pressed={!searching && id === shown.id} onClick={() => pick(id)}>
                <strong>{name}</strong>
                <span>
                  {topics.length} {topics.length === 1 ? "topic" : "topics"}, {topics.reduce((sum, topic) => sum + topic.questionIds.length, 0)} questions
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="sheet" aria-label={searching ? "Search results" : shown.name}>
          <h2 aria-live="polite">{heading}</h2>
          {topics.length === 0 && <p className="no-results">No topic title matches “{search.trim()}”.</p>}
          {saved && (
            <TopicList
              showSubject={searching}
              topics={topics.map(({ id, title, subject, questionIds }) => ({
                id,
                title,
                subject,
                questions: questionIds.length,
                progress: topicProgress(questionIds, saved.progress, saved.today),
              }))}
            />
          )}
        </section>
      </div>
    </>
  );
}
