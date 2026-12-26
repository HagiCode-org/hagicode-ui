import React, { useRef } from 'react'
import { AlertCircle, Archive, FileText, Lock } from 'lucide-react'
import { Badge } from '../badge.js'
import { Button } from '../button.js'
import { FileContentSkeleton } from '../file-content-skeleton.js'
import { QuoteSelectionAction, type QuotedSelection } from '../markdown/quote-selection-action.js'
import { RenderedSourceLines } from '../markdown/rendered-source-lines.js'
import { ScrollArea } from '../scroll-area.js'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import type { OpenSpecDocumentKind } from './document-kind.js'
import { OpenSpecFoldProvider, useOpenSpecFold } from './openspec-fold-context.js'

/** Expand-all and collapse-all for a recognized OpenSpec document. Renders nothing outside a fold provider. */
export const OpenSpecFoldControls: React.FC = () => {
  const t = useUiText()
  const fold = useOpenSpecFold()
  if (!fold) {
    return null
  }

  return (
    <div className="flex items-center justify-end gap-2 border-b border-border/70 px-4 py-1.5">
      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={fold.expandAll}>
        {t('proposal.thirdArea.fileViewer.expandAll')}
      </Button>
      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={fold.collapseAll}>
        {t('proposal.thirdArea.fileViewer.collapseAll')}
      </Button>
    </div>
  )
}

export interface OpenSpecFileViewerProps {
  /** Identifies the file shown. Another file starts with its own fold and scroll state. */
  fileKey: string
  label: string
  filePath: string
  /** A Markdown file is drawn by `renderMarkdown`; any other file is shown line by line. */
  isMarkdown: boolean
  /** A recognized OpenSpec document gets the fold controls and drops the file name its own title repeats. */
  documentKind?: OpenSpecDocumentKind
  status: 'loading' | 'error' | 'empty' | 'ready'
  content?: string
  errorMessage?: string
  onRetry: () => void
  isArchived?: boolean
  isReadOnly?: boolean
  renderMarkdown: (content: string) => React.ReactNode
  /** Offers the quote action on a text selection. Never offered on an archived file. */
  quoteEnabled?: boolean
  onQuoteSelection?: (selection: QuotedSelection) => void
}

/**
 * The read-only view of one file of a proposal: its name and badges, the fold controls, and the content or the state it is in.
 *
 * Styles: `@hagicode/ui/openspec-viewer.css`, then `@hagicode/ui/openspec.css`. Text: `UiTextProvider`.
 */
export const OpenSpecFileViewer: React.FC<OpenSpecFileViewerProps> = ({
  fileKey,
  label,
  filePath,
  isMarkdown,
  documentKind = 'generic',
  status,
  content = '',
  errorMessage,
  onRetry,
  isArchived = false,
  isReadOnly = false,
  renderMarkdown,
  quoteEnabled = false,
  onQuoteSelection,
}) => {
  const t = useUiText()
  const quoteContainerRef = useRef<HTMLDivElement>(null)
  // These documents open with their own title, so the file name and path above them would only repeat it.
  const titleInDocument = documentKind !== 'generic'
  const showContent = status === 'ready'
  const contentContainerClassName = cn('mx-auto w-full px-4 py-4 3xl:px-8', isMarkdown ? 'openspec-file-content' : 'max-w-[96rem]')

  return (
    <OpenSpecFoldProvider key={fileKey}>
      <div className="flex h-full min-h-0 flex-col bg-background">
        {(!titleInDocument || isArchived || isReadOnly) && (
          <div className="border-b border-border/70 bg-muted/[0.14] px-4 py-2.5" title={filePath}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
                  {!titleInDocument && (
                    <>
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 truncate">{label}</span>
                    </>
                  )}
                  {isArchived && (
                    <Badge variant="secondary" className="h-5 shrink-0 rounded-full px-2 text-[0.6875rem]">
                      <Archive className="mr-1 h-3 w-3" />
                      {t('proposal.thirdArea.fileViewer.archived')}
                    </Badge>
                  )}
                  {isReadOnly && (
                    <Badge variant="outline" className="h-5 shrink-0 rounded-full px-2 text-[0.6875rem]">
                      <Lock className="mr-1 h-3 w-3" />
                      {t('proposal.thirdArea.fileViewer.readOnly')}
                    </Badge>
                  )}
                </div>
                {!titleInDocument && <div className="mt-1 truncate font-mono text-[0.6875rem] leading-5 text-muted-foreground">{filePath}</div>}
              </div>
            </div>
          </div>
        )}

        {titleInDocument && showContent && <OpenSpecFoldControls />}

        <div className="min-h-0 flex-1 overflow-hidden bg-gradient-to-b from-background via-background to-muted/[0.16]">
          <ScrollArea className={cn('h-full', isMarkdown && 'openspec-document-scroll')}>
            {status === 'loading' && (
              <div className={contentContainerClassName}>
                <FileContentSkeleton lineCount={15} hasHeader={false} label={t('common.skeleton.fileContent')} />
              </div>
            )}

            {status === 'error' && (
              <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center 3xl:py-16 text-center text-muted-foreground p-4">
                <AlertCircle className="mb-3 h-8 w-8" />
                <p className="text-sm font-medium text-foreground">{errorMessage}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{filePath}</p>
                <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
                  {t('common.retry')}
                </Button>
              </div>
            )}

            {showContent && (
              <div className={contentContainerClassName} ref={quoteContainerRef}>
                {isMarkdown ? (
                  renderMarkdown(content)
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border/60 bg-muted/[0.18] py-2 px-3">
                    <RenderedSourceLines content={content} className="min-w-max" />
                  </div>
                )}
              </div>
            )}

            {status === 'empty' && (
              <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center 3xl:py-16 text-center text-muted-foreground p-4">
                <FileText className="mb-3 h-8 w-8" />
                <p className="text-sm font-medium text-foreground">{t('proposal.thirdArea.fileViewer.empty')}</p>
                <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-mono text-[0.6875rem] text-muted-foreground">{filePath}</p>
              </div>
            )}
          </ScrollArea>
        </div>

        {onQuoteSelection && <QuoteSelectionAction containerRef={quoteContainerRef} enabled={quoteEnabled && !isArchived && showContent} onQuote={onQuoteSelection} />}
      </div>
    </OpenSpecFoldProvider>
  )
}
