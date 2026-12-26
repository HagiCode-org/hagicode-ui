import React, { useState } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { createTextPreview } from './tool-format.js'

export interface OrphanToolResultContent {
  toolId?: string | null
  /** The result as text. The app turns object payloads into the text it wants shown. */
  resultText?: string
  isError?: boolean | null
  errorMessage?: string | null
}

const BODY_PREVIEW_OPTIONS = { maxLines: 40, headLines: 20, tailLines: 15 }
const HEADER_PREVIEW_LENGTH = 80

/**
 * A tool result whose tool call is not part of the loaded conversation, typically because the call sits on
 * an earlier page of history. It is diagnostic, so it stays a quiet collapsed card instead of looking like a call.
 *
 * Text: `UiTextProvider`.
 */
export const OrphanToolResultBlock: React.FC<{ content: OrphanToolResultContent }> = React.memo(({ content }) => {
  const t = useUiText()
  const [isOpen, setIsOpen] = useState(false)

  const label = t('chat.messageRenderer.orphanToolResultLabel')
  const errorMessage = content.errorMessage?.trim() ? content.errorMessage : ''
  const resultText = content.resultText ?? ''
  const hasResultText = resultText.trim().length > 0
  const hasBody = hasResultText || errorMessage.length > 0
  const isError = content.isError === true || errorMessage.length > 0
  const toolId = content.toolId?.trim() || ''

  const previewSource = hasResultText ? resultText : errorMessage
  const lineCount = previewSource ? previewSource.replace(/\r\n/g, '\n').split('\n').length : 0
  const firstLine = previewSource.split(/\r?\n/, 1)[0]?.slice(0, HEADER_PREVIEW_LENGTH) ?? ''
  const bodyPreview = hasResultText ? createTextPreview(resultText, BODY_PREVIEW_OPTIONS) : null

  const header = (
    <>
      {hasBody ? (
        isOpen ? (
          <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
        )
      ) : null}
      <span className="shrink-0 text-[0.6875rem] font-medium leading-4 text-muted-foreground/80">{label}</span>
      {toolId ? (
        <span data-testid="orphan-tool-result-id" className="min-w-0 truncate font-mono text-[0.6875rem] leading-4 text-muted-foreground/80" title={toolId}>
          {toolId}
        </span>
      ) : null}
      {isError ? (
        <span data-testid="orphan-tool-result-error" className="flex shrink-0 items-center gap-0.5 text-[0.6875rem] text-destructive">
          <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
          {t('chat.messageRenderer.orphanToolResultError')}
        </span>
      ) : null}
      {!isOpen && firstLine ? <span className="ml-1 min-w-0 truncate text-[0.6875rem] leading-4 text-muted-foreground/80">{lineCount > 1 ? `${firstLine}...` : firstLine}</span> : null}
      {!isOpen && lineCount > 1 ? (
        <span className="ml-auto shrink-0 pl-2 text-[0.6875rem] leading-4 text-muted-foreground/80">
          {lineCount} {t('chat.messageRenderer.linesLabel')}
        </span>
      ) : null}
    </>
  )

  return (
    <div data-testid="orphan-tool-result">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div
          className={cn('overflow-hidden rounded-lg border transition-colors', isError ? 'border-destructive/30' : 'border-border/40', isOpen ? 'bg-muted/30' : 'bg-muted/20')}
          role="region"
          aria-label={t('chat.messageRenderer.orphanToolResultAria')}
        >
          {hasBody ? (
            <CollapsibleTrigger asChild>
              <button type="button" className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left transition-opacity hover:opacity-80">
                {header}
              </button>
            </CollapsibleTrigger>
          ) : (
            <div className="flex w-full items-center gap-1.5 px-2.5 py-1.5">{header}</div>
          )}
          {hasBody ? (
            <CollapsibleContent>
              <div className="space-y-2 border-t border-border/25 px-2.5 py-2">
                {errorMessage ? (
                  <pre data-testid="orphan-tool-result-error-message" className="max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-[0.6875rem] leading-relaxed text-destructive">
                    {errorMessage}
                  </pre>
                ) : null}
                {bodyPreview ? (
                  <pre data-testid="orphan-tool-result-body" className="max-h-64 overflow-auto whitespace-pre-wrap break-words font-mono text-[0.6875rem] leading-relaxed text-muted-foreground/80">
                    {bodyPreview.text}
                  </pre>
                ) : null}
              </div>
            </CollapsibleContent>
          ) : null}
        </div>
      </Collapsible>
    </div>
  )
})

OrphanToolResultBlock.displayName = 'OrphanToolResultBlock'
