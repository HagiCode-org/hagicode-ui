import type { UiTranslate } from '../ui-text.js'
import type { ToolCall } from './tool-types.js'
import { getPresentationKind, getToolKindPresentation } from './tool-kind.js'
import { getToolErrorText, getToolFields, getToolOutput, getToolResultText } from './tool-access.js'
import { resolveToolCallStatus } from './tool-status.js'
import { countLines, formatDuration } from './tool-format.js'
import type { ToolKind } from './tool-types.js'

/** Collapses a value to one line, so a row never grows past its fixed height. */
export const toSingleLine = (value: string | undefined): string => (value ? value.replace(/\s+/g, ' ').trim() : '')

/** What a call acted on, as one line: the path, command or pattern, otherwise the provider's argument summary. */
export function getToolLedgerTarget(tool: ToolCall): string {
  const kind = getPresentationKind(tool)
  const fromFields = getToolKindPresentation(kind).summarizeArguments(getToolFields(tool))
  return toSingleLine(fromFields) || toSingleLine(tool.argumentSummary)
}

/** First line of a failed call's error, which the row shows in place of the usual digest. */
export function getToolLedgerErrorLine(tool: ToolCall): string {
  return toSingleLine(
    getToolErrorText(tool)
      .split('\n')
      .find((line) => line.trim().length > 0),
  )
}

const readLineCount = (tool: ToolCall): number => {
  const text = getToolResultText(tool)
  return text.trim() ? countLines(text.replace(/\n+$/, '')) : 0
}

const structuredExitCode = (tool: ToolCall): number | undefined => {
  const structured = getToolOutput(tool)?.structured
  if (!structured || typeof structured !== 'object') {
    return undefined
  }
  const exitCode = (structured as Record<string, unknown>).exitCode
  return typeof exitCode === 'number' ? exitCode : undefined
}

const LINE_COUNT_KINDS: ReadonlySet<ToolKind> = new Set<ToolKind>(['read', 'search', 'glob'])

/**
 * The short result a row shows on its right: `exit 0`, `+14 −3`, `38 lines`. A running call has none yet, and a kind
 * without a meaningful digest returns undefined, so only its duration shows.
 */
export function getToolLedgerDigest(tool: ToolCall, t: UiTranslate): string | undefined {
  if (resolveToolCallStatus(tool) !== 'completed') {
    return undefined
  }

  const kind = getPresentationKind(tool)

  if (kind === 'shell') {
    const exitCode = structuredExitCode(tool)
    return exitCode === undefined ? undefined : `exit ${exitCode}`
  }

  if (kind === 'edit') {
    const fields = getToolFields(tool)
    if (fields.oldText === undefined && fields.newText === undefined) {
      return undefined
    }
    return `+${countLines(fields.newText ?? '')} −${countLines(fields.oldText ?? '')}`
  }

  if (LINE_COUNT_KINDS.has(kind)) {
    const lines = readLineCount(tool)
    return lines > 0 ? `${lines} ${t('chat.messageRenderer.linesLabel')}` : undefined
  }

  return undefined
}

/** Duration of a call that has both ends; empty while it runs or when the timestamps are missing. */
export function getToolLedgerDuration(tool: ToolCall): string {
  if (!tool.startTime || !tool.endTime) {
    return ''
  }
  const label = formatDuration(tool.startTime, tool.endTime)
  return label === 'N/A' ? '' : label
}
