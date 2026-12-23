import TopicMap from "../components/TopicMap";
import { getSubjects } from "../lib/papers";

// Read the papers on every visit, so new ones show up without a restart.
export const dynamic = "force-dynamic";

export default function Dashboard() {
  const { subjects, broken } = getSubjects();
  const topics = subjects.flatMap((subject) => subject.topics);
  const ready = topics.filter((topic) => topic.href);
  const questions = ready.reduce((sum, topic) => sum + topic.questions, 0);

  return (
    <main>
      <header className="top">
        <h1>UPSC Trainer</h1>
        <p>
          {questions.toLocaleString("en-IN")} UPSC-level questions in {ready.length} of {topics.length} topics. Pick a topic to start.
        </p>
      </header>
      {broken.length > 0 && (
        <p className="notice" role="alert">These quiz papers could not be read and are left out: {broken.join(", ")}</p>
      )}
      <TopicMap subjects={subjects} />
    </main>
  );
}
