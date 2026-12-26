import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { BellRing } from 'lucide-react'
import { MATRIX_SETTLE_MS } from './use-matrix-cue.js'

/** Whether a row is part of the board's first paint or appeared afterwards. Decided once per row. */
export type MatrixEntryMode = 'initial' | 'arrival'

export interface MatrixRowProps<C extends string = string> {
  rowKey: string
  name: string
  /** Shown when `name` is empty */
  unnamedLabel?: string
  /** The row's mark in the band */
  avatar?: ReactNode
  /** How many things in the row wait for the user; above 0 the band shows a bell and the number */
  attentionCount?: number
  /** The sentence behind that number, for its title and assistive technology */
  attentionLabel?: string
  /** Controls at the end of the band */
  actions?: ReactNode
  categories: readonly C[]
  renderCell: (category: C) => ReactNode
  /** Position under the header, starting at 1; sets the row's step in the power-on diagonal */
  rowIndex?: number
  entryMode?: MatrixEntryMode
  gridTemplateColumns: string
}

/**
 * One row of a matrix (`matrix.css`): a band across the columns (the row header, with the attention marker and its
 * actions), then one cell per column under it. The grid template is shared with the column headers so they line up.
 */
export function MatrixRow<C extends string = string>({
  rowKey,
  name,
  unnamedLabel,
  avatar,
  attentionCount = 0,
  attentionLabel,
  actions,
  categories,
  renderCell,
  rowIndex = 1,
  entryMode = 'initial',
  gridTemplateColumns,
}: MatrixRowProps<C>) {
  // Kept from the row's first render, then settled: a re-render must not restart the entrance, and a
  // re-sort moves the row's node, which would replay any animation still attached to it.
  const [entry, setEntry] = useState<MatrixEntryMode | 'settled'>(entryMode)
  useEffect(() => {
    const timer = window.setTimeout(() => setEntry('settled'), MATRIX_SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div role="row" className="matrix-row" data-matrix-row-key={rowKey} data-entry={entry} style={{ gridTemplateColumns, '--row-i': rowIndex } as CSSProperties}>
      <div role="rowheader" className="matrix-row__header" data-attention={attentionCount > 0 ? 'true' : undefined}>
        <div className="matrix-row__identity">
          {avatar}
          <p className="matrix-row__name" title={name}>
            {name || unnamedLabel}
          </p>
          {attentionCount > 0 && (
            // A bell and the count. The sentence stays for assistive tech and the hover title.
            <p className="matrix-row__attention" data-testid="matrix-row-attention" title={attentionLabel}>
              <BellRing aria-hidden="true" className="matrix-row__attention-icon" />
              <span aria-hidden="true" className="matrix-row__attention-count">
                {attentionCount}
              </span>
              <span className="sr-only">{attentionLabel}</span>
            </p>
          )}
        </div>
        {actions && <div className="matrix-row__actions">{actions}</div>}
      </div>
      {categories.map((category, columnIndex) => (
        <div key={category} role="gridcell" className="matrix-row__cell" style={{ '--col-i': columnIndex } as CSSProperties}>
          {renderCell(category)}
        </div>
      ))}
    </div>
  )
}
