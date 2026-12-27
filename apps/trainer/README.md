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

## Paper format
```json
{
  "subject": "history",
  "topic": "buddhism",
  "title": "Buddhism",
  "questions": [
    {
      "id": "buddhism-001",
      "type": "direct",
      "concept": "buddhist-councils",
      "source": "ai",
      "question": "Where was the First Buddhist Council held?",
      "options": ["Vaishali", "Rajagriha", "Pataliputra", "Kashmir"],
      "answer": "B",
      "explanation": "It was held at Rajagriha, soon after the Buddha's death."
    }
  ]
}
```
- `id`: never change or reuse one. New questions take the next number.
- Every question must be at real UPSC Prelims standard, so there is no level.
- `type`: `direct`, `statements`, `how-many`, `pairs`, `assertion` or `order`.
- `concept`: the one idea tested. Reuse a concept already in the file where one fits.
- `concept` and `explanation` can be `null` for past papers that don't have them yet.
- A question with `"answer": null` or fewer than 4 options stays in the file but is left out of practice.
- A malformed file is skipped. The dashboard shows its error under "Question files to fix".
