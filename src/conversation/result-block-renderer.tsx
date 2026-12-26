import React, { useState, useCallback, useMemo } from 'react'
import { CheckCircle, XCircle, ChevronDown, ChevronRight, Clock, DollarSign, Cpu } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { useUiText } from '../ui-text.js'
import { createTextPreview } from './tool-format.js'

/** How a run ended: its answer and what it took. */
export interface ResultBlockContent {
  isError?: boolean | null
  result?: string | null
  /** The usage object as JSON. */
  usage?: string | null
  numTurns?: number | null
  durationMs?: number | null
  durationApiMs?: number | null
  totalCostUsd?: number | null
}

export interface ResultBlockRendererProps {
  content: ResultBlockContent
  className?: string
  /** The newest message shows its answer whole. */
  isLastMessage?: boolean
  /** Draws the answer. */
  renderMarkdown: (markdown: string) => React.ReactNode
}

interface UsageData {
  [key: string]: unknown
}

/**
 * The summary card of a finished run: success or error, turns, duration and cost, the answer, and the details behind a fold.
 *
 * Text: `UiTextProvider`.
 */
export const ResultBlockRenderer: React.FC<ResultBlockRendererProps> = React.memo(({ content, className = '', isLastMessage = false, renderMarkdown }) => {
  const t = useUiText()
  const [isOpen, setIsOpen] = useState(false)
  const [usageData, setUsageData] = useState<UsageData | null>(null)

  // Parse usage data lazily when first expanded
  const parseUsageData = useCallback(() => {
    if (content.usage && !usageData) {
      try {
        return JSON.parse(content.usage)
      } catch (e) {
        console.error('Failed to parse usage JSON:', e)
        return null
      }
    }
    return usageData
  }, [content.usage, usageData])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open)
      if (open && !usageData) {
        const parsed = parseUsageData()
        if (parsed) {
          setUsageData(parsed)
        }
      }
    },
    [parseUsageData, usageData],
  )

  // Determine if this is an error state
  const isError = content.isError === true

  // Format duration for display
  const formatDuration = (ms: number | null | undefined): string => {
    if (ms === undefined || ms === null) return t('chat.resultBlock.notAvailable')
    return ms.toLocaleString()
  }

  // Format cost for display
  const formatCost = (cost: number | null | undefined): string | null => {
    if (cost === undefined || cost === null) return null
    return `$${cost.toFixed(4)}`
  }

  // Calculate summary values
  const summaryInfo = useMemo(() => {
    const turns = content.numTurns ?? 0
    const durationSec = content.durationMs !== undefined && content.durationMs !== null ? (content.durationMs / 1000).toFixed(1) : null
    const cost = formatCost(content.totalCostUsd)

    return { turns, durationSec, cost }
  }, [content])

  const displayUsageData = useMemo(() => {
    if (isOpen) {
      return parseUsageData()
    }
    return null
  }, [isOpen, parseUsageData])
  const resultPreview = useMemo(
    () =>
      createTextPreview(content.result ?? '', {
        maxLines: 6,
        headLines: 3,
        tailLines: 3,
      }),
    [content.result],
  )
  const resultCanCollapse = !isLastMessage && resultPreview.isTruncated
  const visibleResult = isOpen || !resultCanCollapse ? content.result : resultPreview.text
  const previewLines = useMemo(() => resultPreview.text.split('\n'), [resultPreview.text])

  // Color classes based on state
  const colorClasses = isError ? 'bg-destructive/10 border-destructive/50' : 'bg-primary/10 border-primary/30'

  const textClasses = isError ? 'text-destructive dark:text-destructive' : 'text-primary-text'

  const iconClasses = isError ? 'text-destructive' : 'text-primary-text'

  return (
    <div role="region" aria-label={isError ? t('chat.resultBlock.errorAriaLabel') : t('chat.resultBlock.successAriaLabel')} className={`w-full rounded-lg border ${colorClasses} ${className}`}>
      {/* Summary Header - Always Visible */}
      <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-2 flex-1">
              {isError ? <XCircle className={`w-5 h-5 ${iconClasses}`} aria-hidden="true" /> : <CheckCircle className={`w-5 h-5 ${iconClasses}`} aria-hidden="true" />}
              <span className={`font-medium text-sm ${textClasses}`}>{isError ? t('chat.resultBlock.errorTitle') : t('chat.resultBlock.successTitle')}</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              {summaryInfo.turns > 0 && <span>{t('chat.resultBlock.turns', { count: summaryInfo.turns })}</span>}
              {summaryInfo.durationSec && <span>{summaryInfo.durationSec}s</span>}
              {summaryInfo.cost && (
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />
                  {summaryInfo.cost}
                </span>
              )}
              {isOpen ? <ChevronDown className="w-4 h-4 ml-1" aria-hidden="true" /> : <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />}
            </div>
          </div>
        </CollapsibleTrigger>

        {/* Result Message - Always Visible (Outside Collapsible) */}
        {visibleResult && (
          <div className="px-3 pb-3">
            {!isOpen && resultCanCollapse ? (
              <div data-testid="result-preview" className="space-y-1 text-sm text-foreground" title={content.result ?? undefined}>
                {previewLines.map((line, index) => (
                  <div key={`result-preview-${index}`} className="truncate whitespace-nowrap">
                    {line}
                  </div>
                ))}
              </div>
            ) : (
              renderMarkdown(visibleResult)
            )}
          </div>
        )}

        {/* Collapsible Details Section */}
        <CollapsibleContent>
          <div className="border-t border-border px-3 py-2 space-y-3">
            {/* Duration Breakdown */}
            {content.durationMs !== undefined && content.durationMs !== null && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                  <span className="text-muted-foreground">{t('chat.resultBlock.totalDurationLabel')}</span>
                  <span className="font-medium text-foreground">{formatDuration(content.durationMs)}ms</span>
                </div>
                {content.durationApiMs !== undefined && content.durationApiMs !== null && (
                  <div className="flex items-center gap-2">
                    <Cpu className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                    <span className="text-muted-foreground">{t('chat.resultBlock.apiDurationLabel')}</span>
                    <span className="font-medium text-foreground">{formatDuration(content.durationApiMs)}ms</span>
                  </div>
                )}
              </div>
            )}

            {/* Cost Breakdown */}
            {content.totalCostUsd !== undefined && content.totalCostUsd !== null && (
              <div className="text-xs">
                <span className="text-muted-foreground">{t('chat.resultBlock.totalCostLabel')} </span>
                <span className="font-semibold text-foreground">{formatCost(content.totalCostUsd)}</span>
              </div>
            )}

            {/* Usage Statistics */}
            {displayUsageData && typeof displayUsageData === 'object' && (
              <div className="text-xs space-y-1">
                <span className="font-medium text-foreground">{t('chat.resultBlock.usageStatsTitle')}</span>
                <div className="grid grid-cols-2 gap-1 pl-2">
                  {Object.entries(displayUsageData).map(([key, value]) => {
                    if (typeof value !== 'number' && typeof value !== 'string') return null
                    return (
                      <div key={key} className="text-muted-foreground">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}: </span>
                        <span className="font-medium text-foreground">{String(value)}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
})

ResultBlockRenderer.displayName = 'ResultBlockRenderer'
