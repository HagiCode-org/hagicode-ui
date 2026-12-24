import React, { useState } from 'react'
import { AlertTriangle, ShieldCheck, ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '../utils.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { Markdown } from '../markdown/markdown.js'
import { useUiText } from '../ui-text.js'
import { getThinkingPreview } from './thinking-preview.js'

export interface ThinkingProcessBlockProps {
  content: string
  isRedacted?: boolean
  hasSignature?: boolean
  /** Overrides the UI text for an app that resolves its own fallbacks. */
  resolveText?: (key: string, fallback: string) => string
  /** Draws the expanded body, for an app with its own Markdown renderer. */
  renderContent?: (content: string) => React.ReactNode
  debugMetadata?: React.ReactNode
}

export { THINKING_PREVIEW_CHAR_CAP, getThinkingPreview } from './thinking-preview.js'

export const ThinkingProcessBlock: React.FC<ThinkingProcessBlockProps> = React.memo(({ content, isRedacted = false, hasSignature = false, resolveText: resolveOverride, renderContent, debugMetadata }) => {
  const t = useUiText()
  const resolveText = resolveOverride ?? ((key: string) => t(key))
  const [isOpen, setIsOpen] = useState(false)

  const { previewLine, lineCount: contentLineCount } = getThinkingPreview(content)

  return (
    <div>
      {debugMetadata}
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div
          className={cn('overflow-hidden rounded-lg border border-border/40 transition-colors', isOpen ? 'bg-muted/30' : 'bg-muted/20')}
          role="region"
          aria-label={resolveText('chat.messageRenderer.thinkingProcess', 'Thinking Process')}
        >
          <CollapsibleTrigger asChild>
            <button type="button" className="group flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left transition-opacity hover:opacity-80">
              {isOpen ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/80" aria-hidden="true" />
              )}
              <span className="shrink-0 whitespace-nowrap text-[0.6875rem] font-semibold leading-4 text-muted-foreground/80">
                {resolveText('chat.messageRenderer.thinkingProcess', 'Thinking Process')}
              </span>
              {isRedacted ? (
                <span className="flex items-center gap-0.5 text-[0.6875rem] text-warning" title={resolveText('chat.messageRenderer.redactedTitle', 'Content has been redacted')}>
                  <AlertTriangle className="h-2.5 w-2.5" />
                  {resolveText('chat.messageRenderer.redactedLabel', 'Redacted')}
                </span>
              ) : null}
              {hasSignature ? (
                <span className="flex items-center gap-0.5 text-[0.6875rem] text-primary-text" title={resolveText('chat.messageRenderer.verifiedTitle', 'Content signature verified')}>
                  <ShieldCheck className="h-2.5 w-2.5" />
                  {resolveText('chat.messageRenderer.verifiedLabel', 'Verified')}
                </span>
              ) : null}
              {!isOpen && !isRedacted && previewLine.length > 0 && (
                <span className="ml-1 min-w-0 flex-1 truncate text-[0.6875rem] leading-4 text-muted-foreground/80" title={previewLine}>
                  {previewLine}
                </span>
              )}
              {!isOpen && !isRedacted && contentLineCount > 1 && (
                <span className="ml-auto shrink-0 text-[0.6875rem] leading-4 text-muted-foreground/80">
                  {contentLineCount} {resolveText('chat.messageRenderer.linesLabel', 'lines')}
                </span>
              )}
            </button>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <div className="border-t border-border/25 px-2.5 py-2">
              {isRedacted ? (
                <div className="text-[0.6875rem] italic leading-relaxed text-muted-foreground/80">{resolveText('chat.messageRenderer.redactedBody', 'This content has been redacted or hidden.')}</div>
              ) : (
                <div
                  className={cn(
                    'max-h-48 overflow-y-auto text-[0.6875rem] leading-relaxed text-muted-foreground/80',
                    // The shared renderer wraps in `prose prose-sm`; hold it at the Micro step and the
                    // quiet colour so thinking stays chrome (DESIGN.md, Transcript Chrome).
                    '[&_.markdown-content]:text-[0.6875rem] [&_.markdown-content]:leading-relaxed [&_.markdown-content]:text-inherit',
                    '[&_.markdown-content_*]:text-[length:inherit] [&_strong]:font-semibold [&_strong]:text-inherit',
                    '[&_h1]:mb-1 [&_h1]:mt-2 [&_h1]:border-0 [&_h1]:pb-0 [&_h2]:mb-1 [&_h2]:mt-2 [&_h2]:border-0 [&_h2]:pb-0 [&_h3]:mb-1 [&_h3]:mt-2',
                    '[&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h1]:text-inherit [&_h2]:text-inherit [&_h3]:text-inherit',
                    '[&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_pre]:my-1 [&_pre]:p-2 [&_pre]:text-[length:inherit] [&_code]:text-[length:inherit]',
                  )}
                >
                  {renderContent ? renderContent(content) : <Markdown content={content} />}
                </div>
              )}
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </div>
  )
})

ThinkingProcessBlock.displayName = 'ThinkingProcessBlock'
