"use client";

import { useState } from "react";
import type { Subject } from "../lib/papers";

export default function TopicMap({ subjects }: { subjects: Subject[] }) {
  const ready = subjects.filter((subject) => subject.topics.length > 0);
  const missing = subjects.filter((subject) => subject.topics.length === 0);
  const [picked, setPicked] = useState(ready[0]?.id);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  // A search looks through every subject; otherwise only the picked one is shown.
  const shown = ready
    .filter((subject) => query || subject.id === picked)
    .map((subject) => ({ ...subject, topics: subject.topics.filter((topic) => topic.title.toLowerCase().includes(query)) }))
    .filter((subject) => subject.topics.length > 0);

  return (
    <div className="map">
      <aside className="subjects">
        <h2>Subjects</h2>
        <div className="subject-list">
          {ready.map((subject) => (
            <button
              key={subject.id}
              type="button"
              className="subject"
              aria-pressed={!query && subject.id === picked}
              onClick={() => {
                setPicked(subject.id);
                setSearch("");
              }}
            >
              <strong>{subject.name}</strong>
              <span>{subject.topics.length} topics, {subject.questions} questions</span>
            </button>
          ))}
        </div>
        {missing.length > 0 && (
          <div className="missing">
            <h3>No papers yet</h3>
            <p>{missing.map((subject) => subject.name).join(", ")}</p>
          </div>
        )}
      </aside>

      <div>
        <label className="search">
          <span>Find a topic</span>
          <input type="search" value={search} placeholder="Buddhism, monsoon, banking…" onChange={(event) => setSearch(event.target.value)} />
        </label>
        {shown.length === 0 && <p className="empty">No topic matches “{search.trim()}”. Try a shorter word.</p>}
        {shown.map((subject) => (
          <SubjectTopics key={subject.id} subject={subject} />
        ))}
        <ul className="legend">
          <li><i className="swatch here" /> Opens here</li>
          <li><i className="swatch" /> Opens in the quiz app</li>
        </ul>
      </div>
    </div>
  );
}

function SubjectTopics({ subject }: { subject: Subject }) {
  return (
    <section className="sheet" aria-label={subject.name}>
      <h2>{subject.name}</h2>
      <ul className="topics">
        {subject.topics.map((topic) => (
          <li key={topic.title}>
            <span className="topic-name">
              <strong>{topic.title}</strong>
              <small>{topic.href ? `${topic.questions} questions` : "No UPSC-level questions yet"}</small>
            </span>
            {topic.href && (
              <a
                href={topic.href}
                className={topic.here ? "open here" : "open"}
                aria-label={`Practise ${topic.title}${topic.here ? "" : " (quiz app)"}`}
                target="_blank"
                rel="noreferrer"
              >
                Practise
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
