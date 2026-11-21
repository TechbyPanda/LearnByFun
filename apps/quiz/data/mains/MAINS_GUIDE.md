# Creating a Mains paper

Mains papers are written-answer practice. They live here, in `apps/quiz/data/mains/`, apart from the MCQ papers in `data/papers/`. **Don't read any other file.**

1. Create one new file: `apps/quiz/data/mains/<id>.json`. The app picks it up automatically at `/mains`.
2. `name` is a specific title, as `<Subject> – <Theme> & <Theme>` (e.g. `Polity – Federalism & Centre-State Relations`). `id` is the name in lowercase with hyphens and is also the file name without `.json`. It must not already exist (check with a file listing).
3. Format:

```json
{
  "id": "polity-federalism-centre-state-relations",
  "name": "Polity – Federalism & Centre-State Relations",
  "tags": ["gs2", "polity"],
  "subtags": ["federalism", "governor"],
  "questions": [
    {
      "question": "Discuss the role of the Governor as a link between the Centre and the States. (UPSC-style directive: discuss / examine / critically analyse)",
      "marks": 10,
      "words": 150
    }
  ]
}
```

## Rules
- All tags lowercase with hyphens. `tags`: first the paper (`essay`, `gs1`, `gs2`, `gs3`, `gs4`), then the subject (e.g. `polity`), then an optional source such as `pyq-2025`.
- `subtags`: 2-5 topics covered.
- `marks` and `words` are optional. UPSC standard: 10 marks → 150 words, 15 marks → 250 words.
- UPSC Mains style: use real directives (discuss, examine, critically analyse, comment, elucidate). Use `\n` for line breaks.
- Default to 10 questions unless told otherwise.
- After writing, don't run builds or checks. A malformed paper shows an error naming the file when the app loads it.
