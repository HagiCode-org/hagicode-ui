/**
 * One quiet line of what a model is known to do. The app lists only the facts it wants read at a glance in `known`;
 * `full` states every fact and is the line's tooltip and its text for screen readers. Nothing is drawn when nothing is
 * known.
 */
export function ModelCapabilitySummary({ known, full, testId = 'model-capability-summary' }: { known: readonly string[]; full: string; testId?: string }) {
  if (known.length === 0) {
    return null
  }

  return (
    <p className="truncate text-[0.6875rem] text-muted-foreground" title={full} data-testid={testId}>
      <span aria-hidden="true">{known.join(' · ')}</span>
      <span className="sr-only">{full}</span>
    </p>
  )
}
