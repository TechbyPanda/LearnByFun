# Trainer

UPSC dashboard: every subject and topic at a glance, at real Prelims standard only (level 8 in the quiz app). Topics with a file in `data/questions` are practised here. The rest are read from `../quiz/data/papers` (never changed) and open in the quiz app.

Run both from the repo root, each in its own terminal:

- `npm run dev -w trainer`: http://localhost:3006
- `npm run dev -w quiz`: http://localhost:3005

## Structure
- `app/`: pages and styles. `page.tsx` is the dashboard, `practice/[subject]/[topic]` the MCQ page.
- `components/`: interactive parts. `TopicMap.tsx` has the subject list and search. `Practice.tsx` runs the MCQs and the marking.
- `lib/`: data access. `papers.ts` reads the quiz papers and groups them into subjects and topics. `questions.ts` reads and checks the trainer's own questions.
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
