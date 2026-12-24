import React from 'react'
import { useUiText } from '../ui-text.js'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../dialog.js'
import { Button } from '../button.js'
import { cn } from '../utils.js'
import { getToolIcon, getToolColor } from './tool-access.js'
import { ToolResultRouter } from './tool-result/tool-result-router.js'
import type { ToolCall } from './tool-types.js'
import { getToolDisplayName } from './tool-access.js'
import { getToolCallSummaryPresentation } from './tool-summary.js'
import { hasToolCallError, resolveToolCallStatus } from './tool-status.js'
import { ToolCallSummaryStatusBadge } from './tool-status-badge.js'

interface SummarySectionProps {
  title: string
  body: string
  destructive?: boolean
}

const SummarySection: React.FC<SummarySectionProps> = ({ title, body, destructive = false }) => (
  <div className={cn('rounded-xl border p-3', destructive ? 'border-destructive/30 bg-destructive/5' : 'border-border/60')}>
    <p className={cn('mb-1 text-xs font-medium', destructive ? 'text-destructive' : 'text-muted-foreground')}>{title}</p>
    <p className={cn('whitespace-pre-wrap break-words text-sm', destructive ? 'text-destructive' : 'text-foreground')}>{body}</p>
  </div>
)

export interface ToolDetailModalProps {
  tool: ToolCall | null
  isOpen: boolean
  onClose: () => void
}

export const ToolDetailModal: React.FC<ToolDetailModalProps> = ({ tool, isOpen, onClose }) => {
  const t = useUiText()

  if (!tool) return null

  const toolServer = tool.server ?? /^mcp__(.+?)__/.exec(tool.name)?.[1]
  const argumentSummary = tool.argumentSummary?.trim()
  const resultSummary = tool.resultSummary?.trim()
  const errorSummary = tool.errorSummary?.trim() || tool.errorMessage?.trim()
  const isFailed = hasToolCallError(tool)
  const toolPresentation = getToolCallSummaryPresentation(tool, t)
  const summaryTone = toolPresentation.statusConfig.summaryPresentation
  const shouldShowArgumentSection = Boolean(argumentSummary) && toolPresentation.summarySource !== 'argumentSummary'
  const shouldShowResultSection = !isFailed && Boolean(resultSummary) && toolPresentation.summarySource !== 'resultSummary'
  const shouldShowErrorSection = isFailed && Boolean(errorSummary) && toolPresentation.summarySource !== 'errorSummary' && toolPresentation.summarySource !== 'errorMessage'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent id="conversation-tool-detail-modal" closeLabel={t('common.close')} className="max-h-[80vh] max-w-4xl min-w-0">
        <DialogHeader className="pr-8">
          <DialogTitle className="flex flex-wrap items-center gap-3 text-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded text-sm text-primary-foreground" style={{ backgroundColor: getToolColor(tool) }} aria-hidden="true">
              {getToolIcon(tool)}
            </div>
            <span className="min-w-0 flex-1 truncate">{getToolDisplayName(tool)}</span>
            {toolServer && (
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground" title={toolServer}>
                {toolServer}
              </span>
            )}
            <ToolCallSummaryStatusBadge config={toolPresentation.statusConfig} label={toolPresentation.statusLabel} className="self-start" />
          </DialogTitle>
          <DialogDescription className="sr-only">{t('chat.toolCalls.detailDialogDescription')}</DialogDescription>
        </DialogHeader>

        <div className="min-w-0 max-h-[60vh] overflow-x-auto overflow-y-auto">
          <div className={cn('mb-4 rounded-xl border p-4', summaryTone.containerClassName)}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{toolPresentation.detailSectionTitle}</p>
              </div>
              <span className={cn('text-xs', summaryTone.metaTextClassName)} title={toolPresentation.timeLabel.full}>
                {toolPresentation.timeLabel.display}
              </span>
            </div>

            <p className={cn('mt-3 whitespace-pre-wrap break-words text-sm leading-6', summaryTone.summaryClassName)} role={toolPresentation.summaryRole}>
              {toolPresentation.summary}
            </p>
          </div>

          <div className="mb-4 space-y-3">
            {resolveToolCallStatus(tool) !== 'running' && shouldShowArgumentSection ? <SummarySection title={t('chat.toolCalls.detailSections.argument')} body={argumentSummary!} /> : null}
            {shouldShowResultSection ? <SummarySection title={t('chat.toolCalls.detailSections.result')} body={resultSummary!} /> : null}
            {shouldShowErrorSection ? <SummarySection title={t('chat.toolCalls.detailSections.error')} body={errorSummary!} destructive /> : null}
          </div>

          <ToolResultRouter tool={tool} />
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button onClick={onClose}>{t('common.close')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
