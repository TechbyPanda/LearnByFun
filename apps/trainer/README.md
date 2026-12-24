# Trainer

UPSC Prelims MCQ practice, at real Prelims standard only. It shows only the topics that have a file in `data/questions`.

Run from the repo root: `npm run dev -w trainer`, then open http://localhost:3006

## Structure
- `app/`: pages and styles. `page.tsx` is the dashboard, `practice/[subject]/[topic]` the MCQ page.
- `components/`: interactive parts. `TopicMap.tsx` has the subject sidebar and its topics. `Practice.tsx` runs the MCQs and the marking.
- `lib/`: data access. `questions.ts` reads and checks the question files.
- `data/questions/<subject>/<topic>.json`: one file per topic.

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
