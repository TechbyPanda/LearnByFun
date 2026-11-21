# CLAUDE.md

Simple UPSC MCQ quiz app: `apps/quiz` (Next.js App Router). Keep it small and simple.

## Creating a paper (most common task)
Read **only** `apps/quiz/data/papers/PAPER_GUIDE.md` and follow it. It produces one new JSON file; don't read or edit any other file.

## Layout (only for code changes)
- `data/papers/*.json` — one paper each (`id`, `name`, `tags`, `subtags`, `questions`). Auto-discovered by `data/papers.ts`, which also validates them.
- `data/types.ts` — `Paper` and `Question` shapes.
- `app/page.tsx` — dashboard; `app/PaperGrid.tsx` (client) renders the tag → subtag filters and paper cards. `app/quiz/page.tsx` — loads `?paper=<id>` and renders `Quiz.tsx` (client: one question at a time, feedback, score).
- `data/series.ts` — levels and topics: papers whose ids differ only by `-level-N` are one topic; `SYLLABUS` sets topic order and icons on the topic map.
- `app/game.ts` — all game rules and progress saved in localStorage (ranks, XP, pass marks, daily goal, attempts per paper). `app/RankPolicy.tsx` shows those rules to the student.
- `app/recommend.ts` — decides each paper's next step (retry, level-up, revise, start, later, cleared, mastered) and the list order.
- `app/analytics.ts` — per-subject stats, topic heatmap, score trend, focus list and mistake notebook, from saved progress. `app/progress/` — the `/progress` page that shows them (`Analytics.tsx`, client). `/quiz?paper=<id>&review=mistakes` plays only that paper's open mistakes.
- `app/globals.css` — all styles.
- Mains (written answers), separate from the MCQ quiz: `data/mains/*.json` (guide: `data/mains/MAINS_GUIDE.md`), loaded by `data/mains.ts`. `app/mains/` — list page, `write/Writer.tsx` (one question + textarea at a time, then all answers with copy buttons), `mains.css`.

## Commands (run from `apps/quiz`)
- `npm run dev` — http://localhost:3005
- `npm run check-types`
