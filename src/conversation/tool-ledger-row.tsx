import React, { useEffect, useRef, useState } from 'react'
import { useUiText } from '../ui-text.js'
import { Bot, Check, Download, FilePen, FilePlus, FileText, FolderSearch, ListChecks, Plug, Search, SquareTerminal, Wrench, X, type LucideIcon } from 'lucide-react'
import { cn } from '../utils.js'
import type { ToolCall } from './tool-types.js'
import type { ToolKind } from './tool-types.js'
import { getPresentationKind } from './tool-kind.js'
import { getToolFields, getToolErrorText, getToolResultText } from './tool-access.js'
import { resolveToolCallStatus } from './tool-status.js'
import { getToolDisplayName } from './tool-access.js'
import { createTextPreview } from './tool-format.js'
import { getToolLedgerDigest, getToolLedgerDuration, getToolLedgerErrorLine, getToolLedgerTarget } from './tool-ledger-digest.js'

const KIND_GLYPHS: Readonly<Record<ToolKind, LucideIcon>> = {
  shell: SquareTerminal,
  read: FileText,
  write: FilePlus,
  edit: FilePen,
  glob: FolderSearch,
  search: Search,
  fetch: Download,
  subagent: Bot,
  todo: ListChecks,
  mcp: Plug,
  other: Wrench,
}

/** One drawn glyph per canonical kind, in one stroke weight; the colour of a tool never carries its identity. */
export const ToolKindGlyph: React.FC<{ tool: ToolCall; className?: string }> = ({ tool, className }) => {
  const Glyph = KIND_GLYPHS[getPresentationKind(tool)] ?? Wrench
  return <Glyph className={cn('size-3 shrink-0 text-muted-foreground', className)} strokeWidth={1.75} aria-hidden="true" />
}

/**
 * The 12px slot at the head of a row. Only running and failed carry a mark; a finished call leaves the slot empty,
 * so "nothing here" reads as "went fine". A call that has just finished shows a check once and lets it go.
 */
export const ToolStatusMark: React.FC<{ status: ReturnType<typeof resolveToolCallStatus>; settled?: boolean }> = ({ status, settled = false }) => {
  if (status === 'running') {
    return (
      <svg viewBox="0 0 12 12" className="size-3 shrink-0 text-primary-text" aria-hidden="true">
        <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" />
      </svg>
    )
  }

  if (status === 'failed') {
    return <X className="size-3 shrink-0 text-destructive" strokeWidth={2.25} aria-hidden="true" />
  }

  if (settled) {
    return (
      <Check
        data-testid="tool-ledger-settled"
        className="size-3 shrink-0 animate-out fade-out-0 text-primary-text motion-reduce:animate-none"
        style={{ animationDelay: '900ms', animationDuration: '500ms', animationFillMode: 'forwards' }}
        strokeWidth={2.25}
        aria-hidden="true"
      />
    )
  }

  return <span className="size-3 shrink-0" aria-hidden="true" />
}

/** True for one render pass after a call goes from running to completed, for the settle cue. */
export function useJustSettled(status: ReturnType<typeof resolveToolCallStatus>): boolean {
  const previous = useRef(status)
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const justFinished = previous.current === 'running' && status === 'completed'
    previous.current = status
    if (!justFinished) {
      return undefined
    }
    setSettled(true)
    const timer = window.setTimeout(() => setSettled(false), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  return settled
}

export const ROW_BUTTON_CLASS_NAME =
  'group flex min-h-[1.375rem] w-full min-w-0 items-center gap-1.5 rounded-sm px-1 py-0.5 text-left text-[0.6875rem] leading-4 text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:min-h-8'

const PEEK_PREVIEW_OPTIONS = { maxLines: 40, headLines: 20, tailLines: 15 }
const PEEK_PRE_CLASS_NAME = 'max-h-24 overflow-auto whitespace-pre-wrap break-words font-mono text-[0.6875rem] leading-4'

interface ToolLedgerPeekProps {
  tool: ToolCall
  onOpenDetails: () => void
}

/**
 * The result of a call, shown under its row: the command in full for a shell call, then the first lines of the
 * output or the error. It stays a few lines tall; the full payload is one click away in the detail dialog.
 */
const ToolLedgerPeek: React.FC<ToolLedgerPeekProps> = ({ tool, onOpenDetails }) => {
  const t = useUiText()
  const status = resolveToolCallStatus(tool)
  const kind = getPresentationKind(tool)
  const command = kind === 'shell' ? (getToolFields(tool).command ?? '').trim() : ''
  const failed = status === 'failed'
  const body = failed ? getToolErrorText(tool) : getToolResultText(tool)
  const preview = React.useMemo(() => (body.trim() ? createTextPreview(body.replace(/\n+$/, ''), PEEK_PREVIEW_OPTIONS).text : ''), [body])

  return (
    <div
      data-testid="tool-ledger-peek"
      className="ml-[1.125rem] mt-0.5 mb-1 flex min-w-0 items-start gap-2 border-l border-border/40 pl-2 animate-in fade-in-0 duration-150 motion-reduce:animate-none"
    >
      <div className="min-w-0 flex-1 space-y-1">
        {command ? <pre className={cn(PEEK_PRE_CLASS_NAME, 'text-foreground/90')}>{`$ ${command}`}</pre> : null}
        {preview ? <pre className={cn(PEEK_PRE_CLASS_NAME, failed ? 'text-destructive' : 'text-muted-foreground')}>{preview}</pre> : null}
      </div>
      <button
        type="button"
        onClick={onOpenDetails}
        className="shrink-0 rounded-sm px-1 text-[0.6875rem] leading-4 text-foreground/80 underline underline-offset-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t('chat.toolCalls.openToolDetailAriaLabel', { tool: getToolDisplayName(tool) })}
      >
        {t('chat.toolCalls.openDetails')}
      </button>
    </div>
  )
}

interface ToolLedgerRowProps {
  tool: ToolCall
  onOpenDetails: (tool: ToolCall) => void
}

/**
 * One tool call as a single fixed-height line: status slot, kind glyph, name, what it acted on, and on the right
 * a short digest of the result and its duration. A click opens the result in place, a few lines tall.
 */
export const ToolLedgerRow: React.FC<ToolLedgerRowProps> = React.memo(({ tool, onOpenDetails }) => {
  const t = useUiText()
  const [isOpen, setIsOpen] = useState(false)
  const status = resolveToolCallStatus(tool)
  const settled = useJustSettled(status)
  const failed = status === 'failed'

  const name = getToolDisplayName(tool)
  const target = getToolLedgerTarget(tool)
  const errorLine = failed ? getToolLedgerErrorLine(tool) : ''
  const digest = getToolLedgerDigest(tool, t)
  const duration = getToolLedgerDuration(tool)
  const statusLabel = t(`session.toolStatus.${status}`)
  const shownTarget = errorLine || target

  return (
    <div data-testid="tool-ledger-row" data-status={status} className="min-w-0">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(ROW_BUTTON_CLASS_NAME, failed ? 'text-destructive hover:text-destructive' : undefined)}
        title={shownTarget ? `${name} · ${shownTarget}` : name}
      >
        <ToolStatusMark status={status} settled={settled} />
        <ToolKindGlyph tool={tool} className={failed ? 'text-destructive' : undefined} />
        <span className={cn('min-w-0 max-w-[45%] truncate font-medium', failed ? undefined : 'text-foreground/90')}>{name}</span>
        <span className="sr-only">{statusLabel}</span>
        <span className="min-w-0 flex-1 truncate font-mono">{shownTarget}</span>
        {digest ? <span className="shrink-0 tabular-nums">{digest}</span> : null}
        {duration ? <span className="shrink-0 tabular-nums @max-2xs:hidden">{duration}</span> : null}
      </button>
      {isOpen ? <ToolLedgerPeek tool={tool} onOpenDetails={() => onOpenDetails(tool)} /> : null}
    </div>
  )
})

ToolLedgerRow.displayName = 'ToolLedgerRow'
