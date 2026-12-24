import React, { useState } from 'react'
import { useUiText } from '../../ui-text.js'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../tabs.js'
import { SyntaxHighlighter } from '../../markdown/syntax-highlighter.js'
import { Button } from '../../button.js'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleTrigger } from '../../collapsible.js'
import { FormattedJsonDisplay } from './formatted-json-display.js'
import { ReadImagePreview } from './read-image-preview.js'
import type { ToolCall } from '../tool-types.js'
import type { ExtractedReadOutput } from '../read-output.js'
import { ToolResultCopyButton, ToolResultSection, getToolResultPanelClassName } from './tool-result-primitives.js'

interface ReadOutputViewSelectorProps {
  /** The tool call containing the result to display */
  tool: ToolCall
  /** The parsed and extracted Read tool output */
  extractedData: ExtractedReadOutput
}

/**
 * ReadOutputViewSelector - Tabbed interface for switching between file content view and raw JSON view.
 *
 * Provides two views:
 * - "Content View": Shows syntax-highlighted file content with line numbers
 * - "Full JSON": Shows the complete, formatted JSON output
 *
 * Features:
 * - Defaults to content view tab
 * - Maintains tab selection during modal session
 * - ARIA attributes for accessibility
 * - Keyboard navigation support
 * - Collapsible content for large files
 */
export const ReadOutputViewSelector: React.FC<ReadOutputViewSelectorProps> = React.memo(({ tool, extractedData }) => {
  const t = useUiText()
  const [contentExpanded, setContentExpanded] = useState(false)
  const [contentCopied, setContentCopied] = useState(false)

  const { content, language, numLines, startLine, fileSize, image } = extractedData

  // Determine if content should be collapsible
  const isLargeFile = (numLines || 0) > 50 || (content?.length || 0) > 5000

  // Get preview content (first few lines)
  const previewContent = React.useMemo(() => {
    if (!content) return ''
    const lines = content.split('\n')
    return lines.slice(0, 5).join('\n') + (lines.length > 5 ? '\n...' : '')
  }, [content])

  // Handle copy content to clipboard
  const handleCopyContent = async () => {
    if (content) {
      try {
        await navigator.clipboard.writeText(content)
        setContentCopied(true)
        setTimeout(() => setContentCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy content:', err)
      }
    }
  }

  return (
    <Tabs defaultValue="content" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="content">{t('chat.toolResults.read.contentView')}</TabsTrigger>
        <TabsTrigger value="json">{t('chat.toolResults.read.fullJson')}</TabsTrigger>
      </TabsList>

      {/* Content View Tab */}
      <TabsContent value="content" className="mt-0">
        {image ? (
          <ToolResultSection title={t('chat.toolResults.read.imagePreview')} tone="default" contentClassName="overflow-hidden p-0">
            <ReadImagePreview image={image} alt={extractedData.filePath?.split(/[\\/]/).pop() || t('chat.toolResults.read.imagePreview')} />
          </ToolResultSection>
        ) : (
          <ToolResultSection
            title={(() => {
              const details = numLines ? ` (${t('chat.toolResults.common.line', { count: numLines })}${fileSize ? `, ~${fileSize}` : ''})` : ''
              return `${t('chat.toolResults.read.fileContent')}${details}`
            })()}
            tone="default"
            contentClassName="overflow-hidden p-0"
            action={
              <div className="flex items-center gap-2">
                <ToolResultCopyButton copied={contentCopied} onClick={handleCopyContent} ariaLabel={t('chat.toolResults.read.copyFileContentToClipboard')} />
                {isLargeFile && (
                  <Collapsible open={contentExpanded} onOpenChange={setContentExpanded}>
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-9 px-3">
                        {contentExpanded ? (
                          <>
                            <ChevronDown className="mr-1 w-4 h-4" />
                            {t('chat.toolResults.common.collapse')}
                          </>
                        ) : (
                          <>
                            <ChevronRight className="mr-1 w-4 h-4" />
                            {t('chat.toolResults.read.expandFullContent')}
                          </>
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  </Collapsible>
                )}
              </div>
            }
          >
            <div className={`${getToolResultPanelClassName('default')} overflow-hidden border-0 rounded-none`}>
              {isLargeFile && !contentExpanded ? (
                <div className="bg-muted">
                  <SyntaxHighlighter language={language || 'text'} startLine={startLine}>
                    {previewContent}
                  </SyntaxHighlighter>
                  {(numLines || 0) > 5 && <div className="text-center text-xs text-muted-foreground py-2 border-t border-border">{t('chat.toolResults.read.showingPreview', { count: numLines })}</div>}
                </div>
              ) : (
                <div className={`max-h-[500px] overflow-auto ${isLargeFile ? 'bg-muted' : ''}`}>
                  <SyntaxHighlighter language={language || 'text'} startLine={startLine}>
                    {content || ''}
                  </SyntaxHighlighter>
                </div>
              )}
            </div>
          </ToolResultSection>
        )}

        {extractedData.error && (
          <div className={`${getToolResultPanelClassName('destructive')} p-4`}>
            <p className="text-sm text-destructive font-medium mb-1">{t('chat.toolResults.read.error')}:</p>
            <p className="text-sm text-destructive/90">{extractedData.error}</p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="json" className="mt-0">
        <FormattedJsonDisplay tool={tool} />
      </TabsContent>
    </Tabs>
  )
})

ReadOutputViewSelector.displayName = 'ReadOutputViewSelector'
