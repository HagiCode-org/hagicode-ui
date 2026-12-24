/**
 * Class names that opt a rendered Markdown list into the marker treatment in `markdown-lists.css`.
 *
 * A list that already has its own treatment gets no class and keeps it: the Next step rail (`data-final-steps`), the
 * Assumptions ledger and its parts (`data-final-ledger`, `data-assumption-parts`) and GFM task lists
 * (`contains-task-list`).
 */
const OWN_TREATMENT_ATTRIBUTES = ['data-final-steps', 'data-final-ledger', 'data-assumption-parts']

export function markdownListClassName(kind: 'ul' | 'ol', props: Record<string, unknown>): string | undefined {
  if (OWN_TREATMENT_ATTRIBUTES.some((name) => props[name] !== undefined)) return undefined
  const className = props.className
  if (typeof className === 'string' && className.split(/\s+/).includes('contains-task-list')) return undefined
  return `md-list md-list-${kind}`
}

/**
 * The CSS variable that starts an ordered list's counter. `<ol start="3">` names the first number, and the counter
 * is set to one less, because it is incremented before it is drawn. Returns undefined when the list starts at 1.
 */
export function markdownListStartStyle(props: Record<string, unknown>): Record<string, number> | undefined {
  const start = props.start
  if (typeof start !== 'number' || !Number.isInteger(start) || start === 1) return undefined
  return { '--md-ol-start': start - 1 }
}
