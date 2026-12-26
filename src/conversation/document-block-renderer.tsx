import React, { useState } from 'react'
import { ChevronDown, ChevronRight, FileText } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { createTextPreview, formatFileSize } from './tool-format.js'

/** A document the agent was given or cited. */
export interface DocumentBlockContent {
  title?: string | null
  mediaType?: string | null
  size?: number | null
  extractedText?: string | null
  citations?: readonly unknown[] | null
}

const PREVIEW_OPTIONS = { maxLines: 3, headLines: 2, tailLines: 1 }

/**
 * A document folded to its name, type, size and a short preview. The app decides whether a block is worth drawing.
 *
 * Text: `UiTextProvider`.
 */
export const DocumentBlockRenderer: React.FC<{ content: DocumentBlockContent }> = React.memo(({ content }) => {
  const t = useUiText()
  const [isOpen, setIsOpen] = useState(false)

  const title = content.title?.trim() || t('chat.messageRenderer.documentUntitled')
  const documentLabel = t('chat.messageRenderer.documentLabel')
  const extractedText = content.extractedText?.trim() ? content.extractedText : ''
  const preview = extractedText ? createTextPreview(extractedText, PREVIEW_OPTIONS) : null
  const citationCount = Array.isArray(content.citations) ? content.citations.length : 0
  const details = [content.mediaType?.trim() || null, typeof content.size === 'number' ? formatFileSize(content.size) : null].filter((part): part is string => part !== null).join(' ')

  const header = (
    <>
      {extractedText ? (
        isOpen ? (
          <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
        )
      ) : (
        <FileText className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
      )}
      <span className="shrink-0 text-[0.6875rem] font-medium leading-4 text-muted-foreground/80">{documentLabel}</span>
      <span className="min-w-0 truncate text-[0.6875rem] leading-4 text-foreground/80" title={title}>
        {title}
      </span>
      {details ? <span className="ml-auto shrink-0 pl-2 text-[0.6875rem] leading-4 text-muted-foreground/80">{details}</span> : null}
    </>
  )

  return (
    <div data-testid="document-block">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className={cn('overflow-hidden rounded-lg border border-border/40 transition-colors', isOpen ? 'bg-muted/30' : 'bg-muted/20')} role="region" aria-label={`${documentLabel}: ${title}`}>
          {extractedText ? (
            <CollapsibleTrigger asChild>
              <button type="button" className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left transition-opacity hover:opacity-80">
                {header}
              </button>
            </CollapsibleTrigger>
          ) : (
            <div className="flex w-full items-center gap-1.5 px-2.5 py-1.5">{header}</div>
          )}
          {preview && !isOpen ? (
            <div
              data-testid="document-preview"
              className="whitespace-pre-wrap break-words border-t border-border/25 px-2.5 py-1.5 text-[0.6875rem] leading-relaxed text-muted-foreground/80 line-clamp-4"
            >
              {preview.text}
            </div>
          ) : null}
          {citationCount > 0 ? (
            <div data-testid="document-citations" className="border-t border-border/25 px-2.5 py-1 text-right text-[0.6875rem] leading-4 text-muted-foreground/80">
              {t('chat.messageRenderer.documentCitations')} {citationCount}
            </div>
          ) : null}
          {extractedText ? (
            <CollapsibleContent>
              <div
                data-testid="document-full-text"
                className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words border-t border-border/25 px-2.5 py-2 text-[0.6875rem] leading-relaxed text-muted-foreground/80"
              >
                {extractedText}
              </div>
            </CollapsibleContent>
          ) : null}
        </div>
      </Collapsible>
    </div>
  )
})

DocumentBlockRenderer.displayName = 'DocumentBlockRenderer'
