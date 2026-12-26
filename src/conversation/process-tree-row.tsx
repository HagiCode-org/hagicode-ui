import type { CSSProperties } from 'react'
import { useUiText } from '../ui-text.js'
import { Activity, ChevronRight, CircleSlash, Ellipsis, Info, Lock, ShieldOff, Unlink } from 'lucide-react'
import { cn } from '../utils.js'
import { formatCpuPercent, formatMemoryBytes, terminateBlockReason, type ProcessNode, type ProcessStatusName, type ProcessTerminateScope, type ProcessTreeRow as ProcessTreeRowModel } from './process-tree-model.js'

export type ProcessTreeRowVariant = 'card' | 'inline'

export interface ProcessTreeRowProps {
  row: ProcessTreeRowModel
  variant: ProcessTreeRowVariant
  /** Position in its list. Only the entrance stagger reads it, and it stops counting at the stagger limit. */
  index?: number
  /** Whether this row's action list is open. The host owns it, so one list is open at a time. */
  menuOpen: boolean
  onToggleMenu: (key: string) => void
  /** Shows or hides the children of this row. */
  onToggleChildren: (key: string) => void
  onRequestTerminate: (node: ProcessNode, scope: ProcessTerminateScope) => void
}

const INDENT_STEP_REM = 0.75
/** Deeper rows stop indenting here, so a deep tree keeps a readable name column in a narrow card. */
const MAX_INDENT_DEPTH = 5

/** Icon plus short label for a status. The text carries the meaning; the icon only reinforces it. */
export function ProcessStatus({ status, orphan }: { status: ProcessStatusName; orphan: boolean }) {
  const t = useUiText()
  const Icon = status === 'inaccessible' ? ShieldOff : status === 'exited' ? CircleSlash : Activity
  const label = t(`chat.processTree.status.${status}`)
  return (
    <span className="process-tree-status" data-status={status} data-testid={`process-status-${status}`}>
      <Icon className="process-tree-status-icon" width={12} height={12} aria-hidden="true" />
      <span>{label}</span>
      {orphan ? (
        <span className="process-tree-orphan-badge" data-testid="process-orphan-marker">
          <Unlink className="process-tree-status-icon" width={11} height={11} aria-hidden="true" />
          {t('chat.processTree.status.orphan')}
        </span>
      ) : null}
    </span>
  )
}

/** Row action button. A process that cannot be terminated shows why instead; the action list itself is `ProcessActionTray`. */
function RowActions({ row, menuOpen, onToggleMenu }: Pick<ProcessTreeRowProps, 'row' | 'menuOpen' | 'onToggleMenu'>) {
  const t = useUiText()
  const { node, key } = row
  const blocked = terminateBlockReason(node)
  const pid = node.pid

  if (blocked) {
    const reason = t(`chat.processTree.reason.${blocked}`)
    return (
      <span className="process-tree-blocked" tabIndex={0} title={reason} aria-label={reason} data-testid={`process-row-blocked-${pid}`} data-reason={blocked}>
        <Info width={14} height={14} aria-hidden="true" />
        <span className="sr-only">{t(`chat.processTree.status.${blocked === 'inaccessible' ? 'inaccessible' : 'exited'}`)}</span>
      </span>
    )
  }

  return (
    <button
      type="button"
      className="process-tree-action-toggle"
      aria-haspopup="true"
      aria-expanded={menuOpen}
      aria-label={t('chat.processTree.actions.menu')}
      title={t('chat.processTree.actions.menu')}
      data-testid={`process-row-actions-${pid}`}
      onClick={() => onToggleMenu(key)}
    >
      <Ellipsis width={14} height={14} aria-hidden="true" />
    </button>
  )
}

/**
 * The two termination choices, in a tray that opens under the row. It is part of the row, not a floating layer, so a
 * narrow card or a last row never clips it, and the tray pushes the rows below it down instead of covering them.
 */
function ProcessActionTray({ row, onToggleMenu, onRequestTerminate }: Pick<ProcessTreeRowProps, 'row' | 'onToggleMenu' | 'onRequestTerminate'>) {
  const t = useUiText()
  const { node, key } = row
  const pid = node.pid
  return (
    <div className="process-tree-tray" data-testid={`process-row-tray-${pid}`}>
      <div className="process-tree-tray-inner">
        <div
          className="process-tree-menu"
          role="group"
          aria-label={t('chat.processTree.actions.menu')}
          data-testid={`process-row-menu-${pid}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              onToggleMenu(key)
            }
          }}
        >
          <button type="button" className="process-tree-menu-item" data-testid={`process-row-terminate-process-${pid}`} onClick={() => onRequestTerminate(node, 'process')}>
            {t('chat.processTree.actions.terminateProcess')}
          </button>
          <button type="button" className="process-tree-menu-item" data-testid={`process-row-terminate-subtree-${pid}`} onClick={() => onRequestTerminate(node, 'subtree')}>
            {t('chat.processTree.actions.terminateSubtree')}
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * One process of the tree, as a list item. The two variants share one markup and the width of the `ptree` container
 * (see `process-tree.css`) decides the layout: wide, one
 * line of columns; narrow, the name on top with PID, CPU, memory and status as labelled pairs under it. `card` and
 * `inline` differ only in the chrome around the list. Both show the command line as received, with a marker when part
 * of it was hidden.
 */
export function ProcessTreeRow({ row, variant, index = 0, menuOpen, onToggleMenu, onToggleChildren, onRequestTerminate }: ProcessTreeRowProps) {
  const t = useUiText()
  const { node, depth, hasChildren, expanded, isMain, key } = row
  const orphan = node.isOrphan
  const commandLine = node.commandLine?.trim() ? node.commandLine : null
  const commandLineText = commandLine ?? t('chat.processTree.commandLineUnavailable')
  const indent = { paddingInlineStart: `${Math.min(depth, MAX_INDENT_DEPTH) * INDENT_STEP_REM}rem` }
  const blocked = terminateBlockReason(node)

  const toggle = hasChildren ? (
    <button
      type="button"
      className="process-tree-children-toggle"
      aria-expanded={expanded}
      aria-label={t('chat.processTree.actions.toggleRow')}
      data-testid={`process-row-toggle-${node.pid}`}
      onClick={() => onToggleChildren(key)}
    >
      <ChevronRight className="process-tree-children-chevron" width={14} height={14} aria-hidden="true" />
    </button>
  ) : (
    <span className="process-tree-children-spacer" aria-hidden="true" />
  )

  return (
    <li
      className={cn('process-tree-row', variant === 'card' ? 'process-tree-row-card' : 'process-tree-row-inline')}
      style={{ '--row-index': Math.min(index, 8), '--ptree-row-indent': indent.paddingInlineStart } as CSSProperties}
      data-testid={`process-row-${node.pid}`}
      data-status={node.status}
      data-orphan={orphan || undefined}
      data-tray-open={menuOpen && !blocked ? 'true' : undefined}
    >
      <div className="process-tree-cell process-tree-cell-name" style={indent}>
        <div className="process-tree-ident">
          {toggle}
          <span className="process-tree-name" title={node.name} data-testid={`process-name-${node.pid}`}>
            {node.name}
          </span>
          {isMain ? (
            <span className="process-tree-main-badge" data-testid={`process-main-marker-${node.pid}`}>
              {t('chat.processTree.mainBadge')}
            </span>
          ) : null}
          {node.commandLineRedacted ? (
            <span className="process-tree-redacted" title={t('chat.processTree.commandLineHidden')} data-testid={`process-redacted-${node.pid}`}>
              <Lock width={11} height={11} aria-hidden="true" />
              <span className="sr-only">{t('chat.processTree.commandLineHidden')}</span>
            </span>
          ) : null}
        </div>
        <span className={cn('process-tree-command', !commandLine && 'process-tree-command-missing')} title={commandLineText} data-testid={`process-command-${node.pid}`}>
          {commandLineText}
        </span>
      </div>
      <div className="process-tree-cell process-tree-cell-actions">
        <RowActions row={row} menuOpen={menuOpen} onToggleMenu={onToggleMenu} />
      </div>
      <div className="process-tree-meta">
        <div className="process-tree-cell process-tree-cell-pid" data-label={t('chat.processTree.columns.pid')} data-testid={`process-pid-${node.pid}`}>
          {node.pid}
        </div>
        <div className="process-tree-cell process-tree-cell-cpu" data-label={t('chat.processTree.columns.cpu')} title={t('chat.processTree.columns.cpu')} data-testid={`process-cpu-${node.pid}`}>
          {formatCpuPercent(node.cpuPercent)}
        </div>
        <div
          className="process-tree-cell process-tree-cell-memory"
          data-label={t('chat.processTree.columns.memory')}
          title={t('chat.processTree.columns.memory')}
          data-testid={`process-memory-${node.pid}`}
        >
          {formatMemoryBytes(node.memoryBytes)}
        </div>
        <div className="process-tree-cell process-tree-cell-status">
          <ProcessStatus status={node.status} orphan={orphan} />
        </div>
      </div>
      {menuOpen && !blocked ? <ProcessActionTray row={row} onToggleMenu={onToggleMenu} onRequestTerminate={onRequestTerminate} /> : null}
    </li>
  )
}
