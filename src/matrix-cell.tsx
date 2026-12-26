import { Fragment, useId, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { Clock3 } from 'lucide-react'
import { toneBackgroundClass, toneDotClass, type StatusTone } from './status-tone.js'
import { useMatrixCue, useMatrixFresh } from './use-matrix-cue.js'
import { cn } from './utils.js'

/** One thing a cell counts, such as a session. */
export interface MatrixCellMember {
  id: string
  tone: StatusTone
  statusLabel: string
  /** It needs the user, so its dot glows */
  signal?: boolean
  /** Something is scheduled for it: its compact dot becomes a ring with a clock */
  scheduled?: boolean
}

export interface MatrixCellSegment {
  dotClass: string
  /** Text colour class of the status name; the segment is filled with it, so the rail holds contrast on every theme */
  textClass: string
  /** Status name of the first member wearing this colour */
  statusLabel: string
  count: number
}

/**
 * The cell's make-up as rail segments: one per status colour, in the order the members are shown
 * (most urgent first), each sized by how many members wear that colour.
 */
export function getMatrixCellComposition(members: readonly MatrixCellMember[]): MatrixCellSegment[] {
  const segments: MatrixCellSegment[] = []
  for (const member of members) {
    const dotClass = toneDotClass(member.tone)
    const segment = segments.find((candidate) => candidate.dotClass === dotClass)
    if (segment) {
      segment.count += 1
    } else {
      segments.push({ dotClass, textClass: member.tone.textClass, statusLabel: member.statusLabel, count: 1 })
    }
  }
  return segments
}

export interface MatrixCellProps<M extends MatrixCellMember = MatrixCellMember> {
  /** `data-category` of the cell; `matrix.css` lights the column header of `pending`, `in-progress` and `archived` */
  category: string
  /** Most urgent first */
  members: readonly M[]
  /** The member whose status the cell wears, or null for an empty cell */
  urgent: M | null
  attentionCount?: number
  /** Detail cells list a line per member, compact cells show dots */
  density: 'detail' | 'compact'
  /** Lines a detail cell can hold, the overflow line included. Unused in the compact tier */
  lineCapacity: number
  /** How many lines a title may take, given how much of the cell is used. One when omitted. */
  titleLines?: (shownCount: number, hasMoreLine: boolean) => number
  /** One line of a detail cell */
  renderLine: (member: M) => ReactNode
  isExpanded?: boolean
  /** Another column is highlighted, so this one is dimmed. Visual only */
  isDimmed?: boolean
  /** The grid's single Tab stop */
  isTabStop?: boolean
  /** A press opens the cell's one member instead of expanding, so it does not claim to expand */
  opensMember?: boolean
  /** The accessible name of a filled cell */
  ariaLabel: string
  /** What an empty cell says to assistive technology */
  emptyLabel?: string
  /** Says how many members are scheduled; added to the description when any is */
  scheduledLabel?: (count: number) => string
  /** The line that stands for the members that do not fit */
  moreLabel?: (count: number) => string
  /** Locale of the make-up list */
  locale?: string
  buttonRef?: Ref<HTMLButtonElement>
  /** Anchor of a demo tour. Set on a filled cell only. */
  'data-tour'?: string
  dataRowKey?: string
  onClick: () => void
  onFocus?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void
}

/**
 * One cell of a matrix (`matrix.css`). An empty cell is an inert dash. A filled cell is a button: in the detail tier it
 * lists a line per member, the last one `and N more` when they do not fit (a one-line cell puts it on a short line under
 * its member); the compact tier shows one dot per member.
 */
export function MatrixCell<M extends MatrixCellMember = MatrixCellMember>({
  category,
  members,
  urgent,
  attentionCount = 0,
  density,
  lineCapacity,
  titleLines: resolveTitleLines,
  renderLine,
  isExpanded = false,
  isDimmed = false,
  isTabStop = false,
  opensMember = false,
  ariaLabel,
  emptyLabel = 'Empty',
  scheduledLabel = (count) => `${count} scheduled`,
  moreLabel = (count) => `and ${count} more`,
  locale,
  buttonRef,
  'data-tour': dataTour,
  dataRowKey,
  onClick,
  onFocus,
  onKeyDown,
}: MatrixCellProps<M>) {
  const makeupId = useId()
  const count = members.length
  const cue = useMatrixCue(count, attentionCount)
  // Rail charge and dot pop play for a cell's first moments, and again while it takes a new member.
  const isFresh = useMatrixFresh() || cue.ring

  if (count === 0 || !urgent) {
    return (
      <span className={cn('matrix-cell matrix-cell--empty', isDimmed && 'matrix-cell--dimmed')} data-testid="matrix-cell-empty">
        <span aria-hidden="true">—</span>
        <span className="sr-only">{emptyLabel}</span>
      </span>
    )
  }

  const composition = getMatrixCellComposition(members)
  // The rail is colour; a cell of several statuses says the same in words for assistive tech.
  const makeup = composition.length > 1 ? new Intl.ListFormat(locale, { style: 'narrow', type: 'unit' }).format(composition.map((segment) => `${segment.statusLabel} ${segment.count}`)) : null
  const isDetail = density === 'detail'
  // The overflow line takes one slot, so a cell that does not fit shows capacity - 1 members. A one-line
  // cell has no slot to give: it shows its most urgent member and says `and N more` on a short line under it.
  const inlineMore = isDetail && lineCapacity < 2
  const linesFit = count <= lineCapacity
  const shownMembers = isDetail && !linesFit ? members.slice(0, Math.max(inlineMore ? 1 : lineCapacity - 1, 1)) : members
  const hiddenMembers = isDetail ? members.slice(shownMembers.length) : []
  const hasMoreLine = hiddenMembers.length > 0
  const titleLines = isDetail ? (resolveTitleLines?.(shownMembers.length, hasMoreLine) ?? 1) : 1
  const scheduledCount = members.filter((member) => member.scheduled).length
  const scheduledId = `${makeupId}-scheduled`
  const scheduledText = scheduledCount > 0 ? scheduledLabel(scheduledCount) : null
  const describedBy = [makeup ? makeupId : null, scheduledText ? scheduledId : null].filter(Boolean).join(' ') || undefined

  return (
    <button
      ref={buttonRef}
      type="button"
      tabIndex={isTabStop ? 0 : -1}
      aria-expanded={opensMember ? undefined : isExpanded}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      data-testid="matrix-cell"
      data-tour={dataTour}
      data-row-key={dataRowKey}
      data-category={category}
      data-density={density}
      style={{ '--matrix-count-digits': String(count).length } as CSSProperties}
      className={cn('matrix-cell', isFresh && 'matrix-cell--fresh', isExpanded && 'matrix-cell--expanded', isDimmed && 'matrix-cell--dimmed')}
      onClick={onClick}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      {/* Tone layers: the wash answers hover and expansion, the rail charges once on entry. Both take the urgent status color. */}
      <span aria-hidden="true" className={cn('matrix-cell__wash', toneBackgroundClass(urgent.tone))} />
      {makeup && (
        <span id={makeupId} className="sr-only" data-testid="matrix-cell-makeup">
          {makeup}
        </span>
      )}
      {scheduledText && (
        <span id={scheduledId} className="sr-only" data-testid="matrix-cell-scheduled">
          {scheduledText}
        </span>
      )}
      <span aria-hidden="true" className="matrix-cell__rail" data-testid="matrix-cell-rail">
        {composition.map((segment, index) => (
          <span key={segment.dotClass} className={cn('matrix-cell__seg', segment.textClass)} style={{ '--seg-i': index, flexGrow: segment.count } as CSSProperties} />
        ))}
      </span>
      {cue.ring && <span key={`ring-${cue.key}`} aria-hidden="true" data-testid="matrix-cell-ring" className={cn('matrix-cell__ring', toneDotClass(urgent.tone))} />}
      {/* The count floats in the top-right corner and takes no row. In the detail tier it wears the urgent colour:
          every line names its own status. */}
      <span className={cn('matrix-cell__count', isDetail && urgent.tone.textClass)}>
        <span key={count} className="matrix-cell__numeral" data-dir={cue.dir ?? undefined}>
          {count}
        </span>
      </span>
      {!isDetail && <span className={cn('matrix-cell__status', urgent.tone.textClass)}>{urgent.statusLabel}</span>}
      {isDetail ? (
        <span
          className="matrix-cell__lines"
          data-title-lines={titleLines}
          style={titleLines > 1 ? ({ '--matrix-title-lines': titleLines } as CSSProperties) : undefined}
          aria-hidden="true"
        >
          {shownMembers.map((member) => (
            <Fragment key={member.id}>{renderLine(member)}</Fragment>
          ))}
          {hasMoreLine && <span className={cn('matrix-cell__more', inlineMore && 'matrix-cell__more--short')}>{moreLabel(hiddenMembers.length)}</span>}
        </span>
      ) : (
        <span className="matrix-cell__dots" aria-hidden="true">
          {members.map((member, index) => (
            // A scheduled member's dot becomes a ring in its own status colour with a clock glyph: a shape, not a colour change.
            <span
              key={member.id}
              style={{ '--dot-i': index } as CSSProperties}
              className={cn('matrix-cell__dot', toneDotClass(member.tone), member.signal && 'matrix-cell__dot--glow', member.scheduled && ['matrix-cell__dot--scheduled', member.tone.textClass])}
            >
              {member.scheduled && <Clock3 aria-hidden="true" className="matrix-cell__dot-clock" data-testid="matrix-cell-dot-clock" />}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}
