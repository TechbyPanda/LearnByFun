interface Props {
  /** Files that could not be used, each with its problem. */
  errors: string[];
  /** Topics with questions left out of practice. */
  incomplete: { title: string; leftOut: number }[];
}

/** What to fix in data/questions. Opens by itself only when a whole file is missing. */
export default function QuestionIssues({ errors, incomplete }: Props) {
  if (errors.length + incomplete.length === 0) return null;
  return (
    <details className="issues" open={errors.length > 0}>
      <summary>Question files to fix</summary>
      <ul>
        {errors.map((error) => (
          <li key={error}>Not loaded. {error}</li>
        ))}
        {incomplete.map(({ title, leftOut }) => (
          <li key={title}>
            {title}: {leftOut} left out, because the answer or an option is missing.
          </li>
        ))}
      </ul>
    </details>
  );
}
