import TopicMap from "../components/TopicMap";
import { getTopicFiles } from "../lib/questions";

// Read the files on every visit, so new ones show up without a restart.
export const dynamic = "force-dynamic";

/** "science-tech" → "Science tech" */
const subjectName = (id: string) => (id.charAt(0).toUpperCase() + id.slice(1)).replace(/-/g, " ");

export default function Dashboard() {
  const files = getTopicFiles().filter((file) => file.questions.length > 0);
  const subjects = [...new Set(files.map((file) => file.subject))].sort().map((id) => ({
    id,
    name: subjectName(id),
    topics: files
      .filter((file) => file.subject === id)
      .map(({ topic, title, questions }) => ({ id: topic, title, questions: questions.length })),
  }));

  return (
    <main>
      <header className="top">
        <h1>UPSC Trainer</h1>
        <p>{subjects.length ? "Pick a topic to start." : "No questions yet. Add a file in data/questions."}</p>
      </header>
      <TopicMap subjects={subjects} />
    </main>
  );
}
