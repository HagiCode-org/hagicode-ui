import { Fragment, type CSSProperties, type ReactNode } from 'react'

/** Which view a preview draws. */
export type LayoutPreviewVariant = 'classic' | 'kanban-full' | 'kanban-simple' | 'kanban-matrix' | 'kanban-command' | 'backlog' | 'cadence' | 'resources'

/**
 * How a piece arrives (see layout-switcher.css): rise from below, wipe in along its length, pop up from a point, hop in from the
 * left, slide in from the right, or `still` (always there, only the spotlight ever reaches it).
 */
type PieceKind = 'rise' | 'wipe' | 'pop' | 'hop' | 'slide' | 'still'

/**
 * A piece of a preview that takes part in the storyboard. `step` is the storyboard step it arrives on (0 is there from the
 * start), `order` staggers it inside that step, and `spot` is the step whose spotlight ring it carries when that is not its
 * arrival step. A still thumbnail ignores all of it: the attributes only do something under `.lo-stage-frame`.
 */
/** A spotlight step no storyboard reaches: the piece arrives with its container's ring and carries none of its own. */
const NO_SPOT = 99

function piece(kind: PieceKind, order: number, step: number, spot?: number, extra?: CSSProperties): { 'data-lo': PieceKind; style: CSSProperties } {
  return {
    'data-lo': kind,
    style: {
      ...extra,
      ['--i' as string]: order,
      ['--s' as string]: step,
      ...(spot === undefined ? null : { ['--k' as string]: spot }),
    },
  }
}

/** The frame a preview sits in. Header and status bars are drawn only on the stage, so the stage reads as the whole screen after the switch. */
function PreviewShell({ step, direction, children }: { step?: number; direction?: 'forward' | 'back'; children: ReactNode }) {
  const staged = step !== undefined
  return (
    <div
      className="lo-preview"
      aria-hidden="true"
      data-step={staged ? step : undefined}
      data-dir={staged ? direction : undefined}
      style={staged ? ({ ['--step' as string]: step } as CSSProperties) : undefined}
    >
      <span className="lo-chrome lo-chrome--top">
        <span className="lo-dot lo-dot--sm" />
        <span className="lo-chrome-bar" />
        <span className="lo-chrome-bar lo-chrome-bar--short" />
        <span className="lo-chrome-pill" />
      </span>
      {children}
      <span className="lo-chrome lo-chrome--bottom">
        <span className="lo-chrome-bar lo-chrome-bar--short" />
        <span className="lo-chrome-bar lo-chrome-bar--short lo-chrome-bar--end" />
      </span>
    </div>
  )
}

/**
 * Miniature of each view's real skeleton. The pieces carry the differences the labels only name:
 * classic is three columns around one detail pane, full flow has three lanes plus the operations
 * panel, dashboard has the same lanes with no panel, matrix is a project grid with attention dots,
 * command is a wall of live tiles, backlog is the item list, the board and the item detail side by side.
 *
 * Without `step` it is a still thumbnail. With `step` it is the stage: each piece arrives on the storyboard step
 * named in its `piece()` call, so the same markup serves a row thumbnail (everything in place) and the stage (built up
 * step by step, in either direction). The steps' wording is in `LAYOUT_STORYBOARD` below and must follow the numbers here.
 */
export function LayoutOptionPreview({ variant, step, direction = 'forward' }: { variant: LayoutPreviewVariant; step?: number; direction?: 'forward' | 'back' }) {
  const lane = (index: number, headStep: number, cards: ReactNode) => (
    <div key={index} className="lo-col" {...piece('still', 0, 0, headStep)}>
      <div className="lo-head">
        <span className="lo-bar" {...piece('wipe', index, headStep, NO_SPOT)} />
        <span className="lo-count" {...piece('pop', index + 2, headStep, NO_SPOT)} />
      </div>
      {cards}
    </div>
  )

  if (variant === 'classic') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          <div className="lo-col lo-col--narrow">
            <span className="lo-dot lo-dot--sm" />
            <span className="lo-dot lo-dot--sm lo-dot--mute" />
            <span className="lo-dot lo-dot--sm lo-dot--mute" />
          </div>
          <div className="lo-col lo-col--mid">
            <span className="lo-card lo-card--tall lo-card--live" {...piece('rise', 0, 1)} />
            <span className="lo-card lo-card--tall" {...piece('rise', 1, 1)} />
            <span className="lo-card lo-card--tall" {...piece('rise', 2, 1)} />
            <span className="lo-card lo-card--tall" {...piece('rise', 3, 1)} />
          </div>
          <div className="lo-pane" {...piece('still', 0, 0, 2)}>
            <span className="lo-line lo-line--accent" {...piece('wipe', 0, 2, NO_SPOT)} />
            <span className="lo-line" {...piece('wipe', 1, 2, NO_SPOT)} />
            <span className="lo-line" {...piece('wipe', 2, 2, NO_SPOT)} />
            <span className="lo-line lo-line--short" {...piece('wipe', 3, 2, NO_SPOT)} />
            <span className="lo-composer" {...piece('rise', 0, 3)}>
              <span className="lo-line lo-line--accent lo-line--short" />
            </span>
          </div>
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'kanban-full') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          {lane(
            0,
            1,
            <>
              <span className="lo-card lo-card--tall" {...piece('rise', 0, 2)} />
              <span className="lo-card lo-card--fill" {...piece('rise', 1, 2)} />
            </>,
          )}
          {lane(
            1,
            1,
            <>
              <span className="lo-card lo-card--tall lo-card--live" {...piece('hop', 0, 3)} />
              <span className="lo-card lo-card--tall" {...piece('rise', 2, 2)} />
              <span className="lo-card lo-card--fill" {...piece('rise', 3, 2)} />
            </>,
          )}
          {lane(
            2,
            1,
            <>
              <span className="lo-card lo-card--tall lo-card--dim" />
              <span className="lo-card lo-card--fill lo-card--dim" />
            </>,
          )}
          <div className="lo-col lo-col--side" {...piece('slide', 0, 4)}>
            <span className="lo-quick" {...piece('pop', 1, 4, NO_SPOT)}>
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="lo-card lo-card--fill" {...piece('rise', 2, 4, NO_SPOT)} />
          </div>
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'kanban-simple') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          {lane(
            0,
            1,
            <>
              <span className="lo-card" {...piece('rise', 0, 2)} />
              <span className="lo-card" {...piece('rise', 1, 2)} />
              <span className="lo-card" {...piece('rise', 2, 2)} />
            </>,
          )}
          {lane(
            1,
            1,
            <>
              <span className="lo-card lo-card--live" {...piece('rise', 0, 2, 3)} />
              <span className="lo-card" {...piece('rise', 1, 2)} />
              <span className="lo-card" {...piece('rise', 2, 2)} />
              <span className="lo-card" {...piece('rise', 3, 2)} />
            </>,
          )}
          {lane(
            2,
            1,
            <>
              <span className="lo-card lo-card--dim" />
              <span className="lo-card lo-card--dim" />
            </>,
          )}
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'kanban-matrix') {
    // Dots per cell for three project rows by three status columns; null is an empty cell
    const rows: Array<Array<number | null>> = [
      [2, 1, null],
      [null, 3, 1],
      [1, null, null],
    ]
    const alertCell = '1:2'
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-grid">
          <span className="lo-cell lo-cell--corner" />
          {[0, 1, 2].map((column) => (
            <span key={column} className="lo-cell lo-cell--head" {...piece('wipe', column, 1)}>
              <span className="lo-bar" />
            </span>
          ))}
          {rows.map((cells, rowIndex) => (
            <Fragment key={rowIndex}>
              <span className="lo-cell lo-cell--row">
                <span className="lo-dot lo-dot--sm lo-dot--mute" />
              </span>
              {cells.map((dots, columnIndex) => {
                const isAlert = `${rowIndex}:${columnIndex}` === alertCell
                return (
                  <span
                    key={columnIndex}
                    className={dots === null ? 'lo-cell lo-cell--empty' : isAlert ? 'lo-cell lo-cell--alert' : 'lo-cell'}
                    {...(dots === null ? null : piece('still', 0, 0, isAlert ? 3 : 2))}
                  >
                    {Array.from({ length: dots ?? 0 }).map((_, dot) => (
                      <span key={dot} className="lo-dot lo-dot--sm" {...piece('pop', rowIndex + columnIndex + dot, 2, NO_SPOT)} />
                    ))}
                  </span>
                )
              })}
            </Fragment>
          ))}
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'resources') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          <div className="lo-col lo-col--mid">
            <span className="lo-card lo-card--live" {...piece('rise', 0, 1)} />
            <span className="lo-card" {...piece('rise', 1, 1)} />
          </div>
          <div className="lo-pane" {...piece('slide', 0, 2, undefined, { flex: '1.4 1 0' })}>
            <span className="lo-line lo-line--accent" {...piece('wipe', 1, 2, NO_SPOT)} />
            <span className="lo-line" {...piece('wipe', 2, 2, NO_SPOT)} />
            <span className="lo-line lo-line--short" {...piece('wipe', 3, 2, NO_SPOT)} />
          </div>
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'cadence') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          <div className="lo-col lo-col--mid">
            <span className="lo-card lo-card--live" {...piece('rise', 0, 1)} />
            <span className="lo-card" {...piece('rise', 1, 1)} />
            <span className="lo-card" {...piece('rise', 2, 1)} />
          </div>
          <div className="lo-pane" {...piece('slide', 0, 2, undefined, { flex: '1.4 1 0' })}>
            <span className="lo-line lo-line--accent" {...piece('wipe', 1, 2, NO_SPOT)} />
            <span className="lo-line" {...piece('wipe', 2, 2, NO_SPOT)} />
            <span className="lo-line lo-line--short" {...piece('wipe', 3, 2, NO_SPOT)} />
          </div>
        </div>
      </PreviewShell>
    )
  }

  if (variant === 'backlog') {
    return (
      <PreviewShell step={step} direction={direction}>
        <div className="lo-frame">
          <div className="lo-col lo-col--mid">
            <span className="lo-card lo-card--tall lo-card--live" {...piece('rise', 0, 1)} />
            <span className="lo-card lo-card--tall" {...piece('rise', 1, 1)} />
            <span className="lo-card lo-card--tall" {...piece('rise', 2, 1)} />
          </div>
          <div className="lo-frame" style={{ flex: '1.6 1 0', gap: '0.25em' }}>
            {lane(
              0,
              2,
              <>
                <span className="lo-card lo-card--tall" {...piece('rise', 1, 2, NO_SPOT)} />
                <span className="lo-card lo-card--fill" {...piece('rise', 2, 2, NO_SPOT)} />
              </>,
            )}
            {lane(
              1,
              2,
              <>
                <span className="lo-card lo-card--tall lo-card--live" {...piece('rise', 2, 2, NO_SPOT)} />
                <span className="lo-card lo-card--fill" {...piece('rise', 3, 2, NO_SPOT)} />
              </>,
            )}
          </div>
          <div className="lo-pane" {...piece('slide', 0, 3, undefined, { flex: '0.8 1 0' })}>
            <span className="lo-line lo-line--accent" {...piece('wipe', 1, 3, NO_SPOT)} />
            <span className="lo-line" {...piece('wipe', 2, 3, NO_SPOT)} />
            <span className="lo-line lo-line--short" {...piece('wipe', 3, 3, NO_SPOT)} />
          </div>
        </div>
      </PreviewShell>
    )
  }

  return (
    <PreviewShell step={step} direction={direction}>
      <div className="lo-wall">
        {[0, 1, 2, 3].map((tile) => (
          <div key={tile} className={tile === 1 ? 'lo-tile lo-tile--ask' : 'lo-tile'} {...piece('rise', tile, 1)}>
            <div className="lo-head">
              <span className="lo-dot lo-dot--sm" />
              <span className="lo-bar" />
            </div>
            <span className="lo-line" {...piece('wipe', tile + 1, 2, NO_SPOT)} />
            <span className="lo-line lo-line--short" {...piece('wipe', tile + 2, 2, NO_SPOT)} />
            {tile === 1 && (
              <span className="lo-choices" {...piece('rise', 0, 3)}>
                <span />
                <span />
              </span>
            )}
            {tile === 3 && (
              <span className="lo-composer" {...piece('rise', 1, 3)}>
                <span className="lo-line lo-line--accent lo-line--short" />
              </span>
            )}
          </div>
        ))}
      </div>
    </PreviewShell>
  )
}

/**
 * What each view does when it opens, in the order the stage plays it, as the English wording of its steps. Step N is the
 * set of pieces whose `piece()` step is N, so moving a piece to another step changes both.
 */
export const LAYOUT_STORYBOARD: Record<LayoutPreviewVariant, readonly string[]> = {
  classic: [
    'The session list fills in beside the project rail.',
    'The chosen session opens in the detail pane.',
    'The composer waits at the bottom of the pane.',
  ],
  'kanban-full': [
    'Three swimlanes open, one for each status.',
    'Session cards drop into their lanes.',
    'The running session slides into its lane.',
    'The operations panel opens on the right with quick actions.',
  ],
  'kanban-simple': [
    'Three swimlanes open, one for each status.',
    'Session cards fill every lane, and no side panel takes room.',
    'The running session stands out in its lane.',
  ],
  'kanban-matrix': [
    'Status columns line up across the top.',
    "Attention dots land in each project's row.",
    'The cell that needs you is marked.',
  ],
  'kanban-command': [
    'A wall of live tiles opens.',
    "Each tile streams its session's latest lines.",
    'A tile that asks a question shows its choices in place.',
  ],
  backlog: [
    'Backlog items line up on the left.',
    'The board lanes open beside them.',
    "The selected item's detail opens on the right.",
  ],
  cadence: [
    'Triggers list on the left.',
    'The chosen Trigger opens its schedule and firing records.',
  ],
  resources: [
    'Pools and their reserved amounts sit on the left.',
    'Running and queued work open on the right.',
  ],
}
