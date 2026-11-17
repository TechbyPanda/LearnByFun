"use client";

import Link from "next/link";
import { useState } from "react";
import { label, SUBJECT_ICONS } from "../../data/series";
import {
  focusList,
  mistakeGroups,
  overallStats,
  quizLink,
  reviewLink,
  subjectStats,
  topicGrid,
  type SubjectStats,
} from "../analytics";
import { DAILY_GOAL, dayKey, dayStreak, MASTER_PERCENT, PASS_PERCENT, useProgress, useToday, type Progress } from "../game";
import type { PaperSummary } from "../recommend";

const icon = (subject: string) => SUBJECT_ICONS[subject] ?? "📘";

export default function Analytics({ papers }: { papers: PaperSummary[] }) {
  const progress = useProgress();
  const today = useToday(); // "" on the server, where no progress exists anyway
  const stats = subjectStats(papers, progress);
  const overall = overallStats(papers, progress);
  const [picked, setPicked] = useState("");
  const subject = stats.some((row) => row.subject === picked)
    ? picked
    : (stats.find((row) => row.attempted > 0) ?? stats[0])?.subject;
  const selected = stats.find((row) => row.subject === subject);

  return (
    <>
      <dl className="stat-tiles">
        <div>
          <dt>🛡️ Secured overall</dt>
          <dd>{overall.readiness}%</dd>
          <small>best scores across all {overall.questions} questions</small>
        </div>
        <div>
          <dt>🎯 Accuracy</dt>
          <dd>{overall.accuracy === null ? "–" : `${overall.accuracy}%`}</dd>
          <small>of every answer you've given</small>
        </div>
        <div>
          <dt>✅ Solved</dt>
          <dd>{overall.solved}</dd>
          <small>different questions answered right</small>
        </div>
        <div>
          <dt>📕 Open mistakes</dt>
          <dd>{overall.mistakes}</dd>
          <small>questions still answered wrong</small>
        </div>
        <div>
          <dt>🔥 Day streak</dt>
          <dd>{today ? dayStreak(progress.activity) : 0}</dd>
          <small>best ever: {progress.bestDayStreak}</small>
        </div>
      </dl>

      <section className="library" aria-labelledby="subjects-title">
        <div className="library-heading">
          <div>
            <p className="eyebrow">SUBJECT SCORECARD</p>
            <h2 id="subjects-title">Your subjects</h2>
          </div>
          <p className="muted library-note">
            <strong>Secured</strong> = your best scores, weighted by questions. Unplayed papers count as 0.
          </p>
        </div>
        <div className="subject-cards">
          {stats.map((row) => (
            <SubjectCard key={row.subject} row={row} active={row.subject === subject} onPick={() => setPicked(row.subject)} />
          ))}
        </div>
      </section>

      {selected && (
        <section className="library" aria-labelledby="deep-dive-title">
          <div className="library-heading">
            <div>
              <p className="eyebrow">SUBJECT DEEP DIVE</p>
              <h2 id="deep-dive-title">{icon(selected.subject)} {label(selected.subject)}</h2>
            </div>
          </div>
          <div className="subject-chips" role="group" aria-label="Choose a subject">
            {stats.map((row) => (
              <button
                key={row.subject}
                className={row.subject === subject ? "chip active" : "chip"}
                aria-pressed={row.subject === subject}
                onClick={() => setPicked(row.subject)}
              >
                <span aria-hidden="true">{icon(row.subject)}</span> {label(row.subject)}
              </button>
            ))}
          </div>
          <div className="deep-dive">
            <TopicHeatmap papers={papers} subject={selected.subject} progress={progress} />
            <ScoreTrend row={selected} />
          </div>
        </section>
      )}

      <FocusSection papers={papers} progress={progress} now={today ? Date.now() : 0} />
      <MistakeNotebook papers={papers} progress={progress} />
      {today && <ActivityHeatmap activity={progress.activity} />}
    </>
  );
}

const TREND_TEXT = {
  improving: "▲ Improving",
  slipping: "▼ Slipping",
  steady: "● Steady",
  new: "Trend after 4 attempts",
};

function TrendBadge({ row }: { row: SubjectStats }) {
  const change = row.change > 0 ? `+${row.change}` : String(row.change).replace("-", "−");
  return (
    <span className={`trend-badge ${row.trend}`}>
      {TREND_TEXT[row.trend]}
      {row.trend !== "new" && <> {change} pts</>}
    </span>
  );
}

function SubjectCard({ row, active, onPick }: { row: SubjectStats; active: boolean; onPick: () => void }) {
  return (
    <button className={active ? "subject-card active" : "subject-card"} aria-pressed={active} onClick={onPick}>
      <span className="subject-card-top">
        <span className="subject-card-name">
          <span aria-hidden="true">{icon(row.subject)}</span> {label(row.subject)}
        </span>
        <TrendBadge row={row} />
      </span>
      <span className="subject-readiness">
        <strong>{row.readiness}%</strong> secured
      </span>
      <span className="progress-track" aria-hidden="true">
        <span style={{ width: `${row.readiness}%` }} />
      </span>
      <span className="subject-facts">
        <span><b>{row.attempted}</b>/{row.papers} papers tried</span>
        <span><b>{row.cleared}</b> cleared · <b>{row.mastered}</b> mastered</span>
        <span><b>{row.solved}</b>/{row.questions} questions solved</span>
        <span>
          Accuracy <b>{row.accuracy === null ? "–" : `${row.accuracy}%`}</b>
          {row.mistakes > 0 && <> · <b>{row.mistakes}</b> {row.mistakes === 1 ? "mistake" : "mistakes"}</>}
        </span>
      </span>
    </button>
  );
}

/** 0 = not played, 1 = under 30%, 2 = under the pass mark, 3 = cleared, 4 = mastered. */
function band(best: number | undefined) {
  if (best === undefined) return 0;
  return best >= MASTER_PERCENT ? 4 : best >= PASS_PERCENT ? 3 : best >= 30 ? 2 : 1;
}

const BANDS = ["Not played", "Under 30%", `30–${PASS_PERCENT - 1}%`, `${PASS_PERCENT}–${MASTER_PERCENT - 1}% cleared`, `${MASTER_PERCENT}%+ mastered`];

function HeatCell({ paper, progress, text }: { paper: PaperSummary; progress: Progress; text: string }) {
  const best = progress.papers[paper.id]?.best;
  return (
    <Link
      href={quizLink(paper.id)}
      className={`heat-cell band-${band(best)}`}
      title={`${paper.name}: ${best === undefined ? "not played yet" : `best ${best}%`}`}
      aria-label={`${text}: ${best === undefined ? "not played yet" : `best ${best}%`}`}
    >
      {best === undefined ? "·" : `${best}`}
    </Link>
  );
}

function TopicHeatmap({ papers, subject, progress }: { papers: PaperSummary[]; subject: string; progress: Progress }) {
  const { levels, topics, singles } = topicGrid(papers, subject);
  return (
    <div className="panel">
      <h3>Topics by level</h3>
      <p className="muted panel-note">Best score in each paper. Weak spots are the light cells next to dark ones.</p>
      {topics.length > 0 && (
        <div className="heatmap-scroll">
          <table className="heatmap">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Topic</span></th>
                {levels.map((level) => <th key={level} scope="col">L{level}</th>)}
              </tr>
            </thead>
            <tbody>
              {topics.map((topic) => (
                <tr key={topic.series}>
                  <th scope="row">
                    <span aria-hidden="true">{topic.icon}</span> {topic.title}
                  </th>
                  {levels.map((level) => {
                    const paper = topic.byLevel.get(level);
                    return (
                      <td key={level}>
                        {paper && <HeatCell paper={paper} progress={progress} text={`${topic.title}, Level ${level}`} />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {singles.length > 0 && (
        <div className="single-papers">
          <h4>{topics.length > 0 ? "Papers without levels" : "Papers"}</h4>
          <ul>
            {singles.map((paper) => (
              <li key={paper.id}>
                <HeatCell paper={paper} progress={progress} text={paper.name} />
                <span>{paper.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="heat-legend" aria-label="Colour key">
        {BANDS.map((text, i) => (
          <li key={text}><i className={`heat-cell band-${i}`} aria-hidden="true" /> {text}</li>
        ))}
      </ul>
    </div>
  );
}

const CHART = { width: 640, height: 240, left: 40, right: 16, top: 16, bottom: 28 };

function ScoreTrend({ row }: { row: SubjectStats }) {
  const [hover, setHover] = useState<number | null>(null);
  const attempts = row.attempts.slice(-30);
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.height - CHART.top - CHART.bottom;
  const x = (i: number) => CHART.left + (attempts.length === 1 ? plotWidth / 2 : (i / (attempts.length - 1)) * plotWidth);
  const y = (score: number) => CHART.top + ((100 - score) / 100) * plotHeight;
  const step = attempts.length > 1 ? plotWidth / (attempts.length - 1) : plotWidth;
  const shown = hover === null ? null : attempts[hover];

  return (
    <div className="panel">
      <h3>Score trend</h3>
      <p className="muted panel-note">
        Every full attempt in {label(row.subject)}, oldest to newest{row.attempts.length > 30 ? " (last 30)" : ""}.
      </p>
      {attempts.length < 2 ? (
        <p className="panel-empty">
          {attempts.length === 0 ? "No attempts saved yet." : "One attempt saved so far."} Trends start from your next
          full attempts in this subject.
        </p>
      ) : (
        <div className="trend-chart" onMouseLeave={() => setHover(null)}>
          <svg
            viewBox={`0 0 ${CHART.width} ${CHART.height}`}
            role="img"
            aria-label={`Scores of your last ${attempts.length} attempts in ${label(row.subject)}, from ${attempts[0]!.score}% to ${attempts[attempts.length - 1]!.score}%.`}
          >
            {[0, 50, 100].map((value) => (
              <g key={value}>
                <line className="grid-line" x1={CHART.left} x2={CHART.width - CHART.right} y1={y(value)} y2={y(value)} />
                <text className="axis-label" x={CHART.left - 8} y={y(value) + 4} textAnchor="end">{value}</text>
              </g>
            ))}
            <line className="pass-line" x1={CHART.left} x2={CHART.width - CHART.right} y1={y(PASS_PERCENT)} y2={y(PASS_PERCENT)} />
            <text className="axis-label" x={CHART.width - CHART.right} y={y(PASS_PERCENT) - 6} textAnchor="end">
              Pass {PASS_PERCENT}%
            </text>
            {hover !== null && (
              <line className="crosshair" x1={x(hover)} x2={x(hover)} y1={CHART.top} y2={CHART.top + plotHeight} />
            )}
            <polyline className="trend-line" points={attempts.map((attempt, i) => `${x(i)},${y(attempt.score)}`).join(" ")} />
            {attempts.map((attempt, i) => (
              <circle key={i} className={i === hover ? "trend-dot active" : "trend-dot"} cx={x(i)} cy={y(attempt.score)} r={i === hover ? 6 : 4} />
            ))}
            {attempts.map((_, i) => (
              <rect
                key={i}
                className="hit-area"
                x={x(i) - step / 2}
                y={CHART.top}
                width={step}
                height={plotHeight}
                onMouseEnter={() => setHover(i)}
                onTouchStart={() => setHover(i)}
              />
            ))}
          </svg>
          {shown && (
            <div
              className="chart-tooltip"
              style={{ left: `${(x(hover!) / CHART.width) * 100}%`, top: `${(y(shown.score) / CHART.height) * 100}%` }}
            >
              <strong>{shown.score}%</strong>
              <span>{shown.paper.name}</span>
              <small>{new Date(shown.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</small>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FocusSection({ papers, progress, now }: { papers: PaperSummary[]; progress: Progress; now: number }) {
  const items = focusList(papers, progress, now);
  return (
    <section className="library" aria-labelledby="focus-title">
      <div className="library-heading">
        <div>
          <p className="eyebrow">WHERE TO FOCUS</p>
          <h2 id="focus-title">Put your effort here next</h2>
        </div>
        <p className="muted library-note">Weak subjects and scores below the pass mark come first.</p>
      </div>
      {items.length > 0 ? (
        <div className="mission-row">
          {items.map((item) => (
            <Link key={item.paperId} href={item.href} className={`mission-card step-${item.tone}`}>
              <span className="mission-top">
                <span className="mission-badge">{item.badge}</span>
              </span>
              <span className="mission-name">{item.title}</span>
              <span className="mission-reason">{item.reason}</span>
              <span className="mission-go">{item.action} <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="panel-empty">Nothing urgent. You have mastered everything here. Replay any paper to keep it fresh!</p>
      )}
    </section>
  );
}

function MistakeNotebook({ papers, progress }: { papers: PaperSummary[]; progress: Progress }) {
  const groups = mistakeGroups(papers, progress);
  return (
    <section className="library" aria-labelledby="mistakes-title">
      <div className="library-heading">
        <div>
          <p className="eyebrow">MISTAKE NOTEBOOK</p>
          <h2 id="mistakes-title">Questions to fix</h2>
        </div>
        <p className="muted library-note">A question leaves the notebook once you answer it correctly.</p>
      </div>
      {groups.length > 0 ? (
        <div className="notebook">
          {groups.map((group) => (
            <div key={group.subject} className="panel notebook-group">
              <h3>
                <span aria-hidden="true">{icon(group.subject)}</span> {label(group.subject)}
                <span className="notebook-total">{group.total}</span>
              </h3>
              <ul>
                {group.papers.map(({ paper, count }) => (
                  <li key={paper.id}>
                    <span className="notebook-paper">{paper.name}</span>
                    <Link href={reviewLink(paper.id)} className="link-button">
                      Review {count} {count === 1 ? "mistake" : "mistakes"} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="panel-empty">
          No open mistakes. Questions you answer wrong from now on are collected here so you can fix them later.
        </p>
      )}
    </section>
  );
}

const DAYS = 60;

function ActivityHeatmap({ activity }: { activity: Progress["activity"] }) {
  const days = Array.from({ length: DAYS }, (_, i) => {
    const daysAgo = DAYS - 1 - i;
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return { key: dayKey(daysAgo), date, count: activity[dayKey(daysAgo)] ?? 0 };
  });
  const padding = days[0]!.date.getDay(); // weeks start on Sunday
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const active = days.filter((day) => day.count > 0).length;
  const goalDays = days.filter((day) => day.count >= DAILY_GOAL).length;
  const level = (count: number) => (count === 0 ? 0 : count >= DAILY_GOAL ? 3 : count >= DAILY_GOAL / 2 ? 2 : 1);

  return (
    <section className="library" aria-labelledby="activity-title">
      <div className="library-heading">
        <div>
          <p className="eyebrow">CONSISTENCY</p>
          <h2 id="activity-title">Last {DAYS} days</h2>
        </div>
        <p className="muted library-note">
          <strong>{total}</strong> questions · <strong>{active}</strong> active days · daily goal met on <strong>{goalDays}</strong>
        </p>
      </div>
      <div className="panel activity-panel">
        <div className="activity-grid" role="img" aria-label={`${total} questions on ${active} of the last ${DAYS} days`}>
          {Array.from({ length: padding }, (_, i) => <span key={`pad-${i}`} className="activity-day pad" />)}
          {days.map((day) => (
            <span
              key={day.key}
              className={`activity-day level-${level(day.count)}`}
              title={`${day.date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}: ${day.count} questions`}
            />
          ))}
        </div>
        <ul className="heat-legend">
          <li><i className="activity-day level-0" aria-hidden="true" /> None</li>
          <li><i className="activity-day level-1" aria-hidden="true" /> Under {DAILY_GOAL / 2}</li>
          <li><i className="activity-day level-2" aria-hidden="true" /> {DAILY_GOAL / 2}–{DAILY_GOAL - 1}</li>
          <li><i className="activity-day level-3" aria-hidden="true" /> Daily goal ({DAILY_GOAL}+)</li>
        </ul>
      </div>
    </section>
  );
}
