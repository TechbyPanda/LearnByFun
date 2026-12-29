# Trainer

UPSC Prelims MCQ practice, at real Prelims standard only. It shows only the topics that have a file in `data/questions`.

Run from the repo root: `npm run dev -w trainer`, then open http://localhost:3006

## Structure
- `app/`: pages and styles. `page.tsx` is the dashboard, `practice/[subject]/[topic]` the MCQ page.
- `components/`: display only. `TopicMap.tsx` has the search and subject sidebar, `TopicList.tsx` the grouped topics, `ProgressSummary.tsx` the activity line. `Practice.tsx` runs the MCQs, `PracticeResult.tsx` shows the marks.
- `hooks/`: React state. `useProgress.ts` reads and saves progress, `usePracticeSession.ts` holds one practice run, `useToday.ts` gives the date.
- `lib/`: no React. `questions.ts` reads and checks the question files, `marking.ts` has the marks, `progress.ts` the revision rules (pure functions), `progressStorage.ts` the localStorage access, `day.ts` the day number.
- `data/questions/<subject>/<topic>.json`: one file per topic.

## Revision rules
- Each answer is saved in the browser by question id: right or wrong, and the day.
- A wrong question is due after 2 days, a right one after 5. After 7 days the answer is out of date and the question counts as new.
- Dashboard order: not attempted, ready again, done for now. A topic practised today is done until at least tomorrow.
- Question order in a topic: new, then wrong, then right.

## Question format
Copy this into any AI chat with your own prompt. Save the reply as `data/questions/<subject>/<topic>.json`.

````text
Reply with only one valid JSON object of type Paper.

type Paper = {
  subject: string;    // "polity"
  topic: string;      // "fundamental-rights"
  title: string;      // "Fundamental Rights"
  questions: Question[];
};

type Question = {
  id: string;         // topic + number, never repeated
  type: "direct" | "statements" | "how-many" | "pairs" | "assertion" | "order";
  concept: string;    // the one idea tested
  source: string;     // "ai" or "pyq-2023"
  question: string;   // \n for a new line
  options: [string, string, string, string]; // no "A." in front
  answer: "A" | "B" | "C" | "D";
  explanation: string;
};

Example:
{
  "subject": "polity",
  "topic": "fundamental-rights",
  "title": "Fundamental Rights",
  "questions": [
    {
      "id": "fundamental-rights-001",
      "type": "statements",
      "concept": "rights-of-non-citizens",
      "source": "ai",
      "question": "Consider the following statements:\n1. Article 14 protects both citizens and foreigners.\n2. Article 19 protects both citizens and foreigners.\nWhich of the statements given above is/are correct?",
      "options": ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
      "answer": "A",
      "explanation": "Article 14 applies to any person. The freedoms in Article 19 belong only to citizens."
    }
  ]
}
````

## Format rules in the app
- `lib/questions.ts` checks these rules. If a type or field changes there, change the format above too.
- `id`: never change or reuse one, in any file. Saved progress depends on it. New questions take the next number.
- Every question must be at real UPSC Prelims standard, so there is no level.
- `concept` and `explanation` can be `null` for past papers that don't have them yet.
- A question with `"answer": null` or fewer than 4 options stays in the file but is left out of practice.
- A malformed file is skipped. The dashboard shows its error under "Question files to fix".
