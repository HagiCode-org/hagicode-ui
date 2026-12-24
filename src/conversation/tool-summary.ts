import type { UiTranslate } from '../ui-text.js'
import { getStatusConfig, type StatusConfig, type ToolLifecycleStatus } from './tool-status-config.js'
import type { ToolCall } from './tool-types.js'
import { formatSmartTimestamp } from '../timestamp.js'
import { resolveToolCallStatus } from './tool-status.js'
import { getToolDisplayName, getToolFields, getToolInputFileName, getToolOutput } from './tool-access.js'

export type ToolCallSummarySource = 'argumentSummary' | 'resultSummary' | 'errorSummary' | 'errorMessage' | 'fallback'

export interface ToolCallTimeLabel {
  display: string
  full?: string
}

export interface ToolCallSummaryPresentation {
  toolDisplayName: string
  status: ToolLifecycleStatus
  statusLabel: string
  statusConfig: StatusConfig
  summary: string
  fullSummary: string
  summarySource: ToolCallSummarySource
  summaryRole?: 'alert'
  timeLabel: ToolCallTimeLabel
  detailHint: string
  detailSectionTitle: string
  cardAriaLabel: string
  openDetailAriaLabel: string
}

function normalizeSummary(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined
  }

  const normalized = value.replace(/\r\n/g, '\n').trim()
  return normalized.length > 0 ? normalized : undefined
}

export function getToolCallTimeLabel(tool: ToolCall, fallback: string): ToolCallTimeLabel {
  const timestamp = tool.lifecycleTimestamp || tool.endTime || tool.startTime
  if (!timestamp) {
    return { display: fallback }
  }

  return formatSmartTimestamp(timestamp) ?? { display: fallback }
}

export function getToolCallSummaryPresentation(tool: ToolCall, t: UiTranslate): ToolCallSummaryPresentation {
  const status = resolveToolCallStatus(tool) as ToolLifecycleStatus
  const statusConfig = getStatusConfig(status)
  const toolDisplayName = getToolDisplayName(tool)

  let summary = ''
  let summarySource: ToolCallSummarySource = 'fallback'
  let detailSectionTitle = t('chat.toolCalls.detailSections.result')

  if (status === 'running') {
    const argumentSummary = normalizeSummary(tool.argumentSummary)
    summary = argumentSummary ?? t('chat.toolCalls.summaryFallback.running')
    summarySource = argumentSummary ? 'argumentSummary' : 'fallback'
    detailSectionTitle = t('chat.toolCalls.detailSections.argument')
  } else if (status === 'completed') {
    // An image result has no text summary; naming the file reads better than "completed without a summary".
    const resultSummary = normalizeSummary(tool.resultSummary)
    summary = resultSummary ?? (getToolOutput(tool)?.images.length ? getToolInputFileName(getToolFields(tool)) : undefined) ?? t('chat.toolCalls.summaryFallback.completed')
    summarySource = resultSummary ? 'resultSummary' : 'fallback'
    detailSectionTitle = t('chat.toolCalls.detailSections.result')
  } else {
    const resolvedErrorSummary = normalizeSummary(tool.errorSummary)
    const resolvedErrorMessage = normalizeSummary(tool.errorMessage)
    summary = resolvedErrorSummary ?? resolvedErrorMessage ?? t('chat.toolCalls.summaryFallback.failed')
    summarySource = resolvedErrorSummary ? 'errorSummary' : resolvedErrorMessage ? 'errorMessage' : 'fallback'
    detailSectionTitle = t('chat.toolCalls.detailSections.error')
  }

  const statusLabel = t(statusConfig.i18nKey)
  const timeLabel = getToolCallTimeLabel(tool, t('chat.toolCalls.unknownTime'))

  return {
    toolDisplayName,
    status,
    statusLabel,
    statusConfig,
    summary,
    fullSummary: summary,
    summarySource,
    summaryRole: statusConfig.summaryPresentation.summaryRole,
    timeLabel,
    detailHint: t('chat.toolCalls.detailHint'),
    detailSectionTitle,
    cardAriaLabel: t('chat.toolCalls.codexCardAriaLabel', {
      tool: toolDisplayName,
      status: statusLabel,
      summary,
    }),
    openDetailAriaLabel: t('chat.toolCalls.openToolDetailAriaLabel', {
      tool: toolDisplayName,
    }),
  }
}
