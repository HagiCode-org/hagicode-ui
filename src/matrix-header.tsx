import type { CSSProperties } from 'react'
import { Settings2 } from 'lucide-react'
import { useMatrixCue } from './use-matrix-cue.js'
import { cn } from './utils.js'

export interface MatrixHeaderColumn<C extends string = string> {
  category: C
  label: string
  count: number
}

export interface MatrixHeaderProps<C extends string = string> {
  columns: readonly MatrixHeaderColumn<C>[]
  /** Column currently highlighted, or null */
  focusedColumn: C | null
  onToggleColumn: (category: C) => void
  gridTemplateColumns: string
  /** Opens the matrix settings; the board has this one control for it. Omitted, there is no button. */
  onOpenSettings?: () => void
  /** Names the project column for assistive technology; it takes no track of its own */
  projectColumnLabel?: string
  openSettingsLabel?: string
  highlightColumnLabel?: string
}

/** The column total rolls when it changes while the board is on screen. */
function ColumnCount({ count }: { count: number }) {
  const cue = useMatrixCue(count)
  return (
    <span className="matrix-header__count" data-testid="matrix-header-count">
      <span key={count} className="matrix-header__numeral" data-dir={cue.dir ?? undefined}>
        {count}
      </span>
    </span>
  )
}

/**
 * Column headers of a matrix (`matrix.css`). Each header counts its column and toggles the column highlight.
 * The header row shares the grid template with the rows so the columns line up.
 */
export function MatrixHeader<C extends string = string>({
  columns,
  focusedColumn,
  onToggleColumn,
  gridTemplateColumns,
  onOpenSettings,
  projectColumnLabel = 'Project',
  openSettingsLabel = 'Matrix settings',
  highlightColumnLabel = 'Highlight column',
}: MatrixHeaderProps<C>) {
  return (
    <div role="row" className="matrix-row matrix-row--header" data-entry="initial" style={{ gridTemplateColumns, '--row-i': 0 } as CSSProperties}>
      {/* The project column of the table is the band above each row's cells, so its header takes no track: it keeps the name for assistive tech and holds the settings button */}
      <div role="columnheader" className="matrix-header__project">
        <span className="sr-only">{projectColumnLabel}</span>
        {onOpenSettings && (
          <button type="button" className="matrix-header__settings" data-testid="matrix-settings-button" aria-label={openSettingsLabel} title={openSettingsLabel} onClick={onOpenSettings}>
            <Settings2 aria-hidden="true" />
          </button>
        )}
      </div>
      {columns.map((column, index) => {
        const isFocused = focusedColumn === column.category
        return (
          <div key={column.category} role="columnheader" className="matrix-header__cell" style={{ '--col-i': index } as CSSProperties}>
            <button
              type="button"
              data-category={column.category}
              aria-pressed={isFocused}
              title={highlightColumnLabel}
              className={cn('matrix-header__toggle', isFocused && 'matrix-header__toggle--active')}
              onClick={() => onToggleColumn(column.category)}
            >
              <span className="matrix-header__label">{column.label}</span>
              <ColumnCount count={column.count} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
