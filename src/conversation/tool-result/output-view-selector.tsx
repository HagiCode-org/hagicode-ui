import React from 'react'
import { useUiText } from '../../ui-text.js'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../tabs.js'
import { ExtractedOutputSection } from './extracted-output-section.js'
import { FormattedJsonDisplay } from './formatted-json-display.js'
import type { ToolCall } from '../tool-types.js'
import type { ExtractedOutput } from '../command-output.js'
import { hasToolCallError } from '../tool-status.js'

interface OutputViewSelectorProps {
  /** The tool call containing the result to display */
  tool: ToolCall
  /** The parsed and extracted output fields */
  extractedOutput: ExtractedOutput | null
}

/**
 * OutputViewSelector - Tabbed interface for switching between formatted output and raw JSON views.
 *
 * Provides two views:
 * - "Formatted Output": Shows extracted stdout, stderr, exitCode in separate sections
 * - "Raw JSON": Shows the complete, formatted JSON output
 *
 * Features:
 * - Defaults to formatted output tab
 * - Maintains tab selection during modal session
 * - ARIA attributes for accessibility
 * - Keyboard navigation support
 */
export const OutputViewSelector: React.FC<OutputViewSelectorProps> = React.memo(({ tool, extractedOutput }) => {
  const t = useUiText()

  // Determine if formatted output should be shown (has extractable fields)
  const hasFormattedOutput = React.useMemo(() => {
    return extractedOutput && (extractedOutput.stdout || extractedOutput.stderr || extractedOutput.exitCode !== undefined)
  }, [extractedOutput])

  return (
    <Tabs defaultValue="formatted" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="formatted">{t('chat.toolResults.common.formattedOutput')}</TabsTrigger>
        <TabsTrigger value="raw">{t('chat.toolResults.common.rawJson')}</TabsTrigger>
      </TabsList>

      <TabsContent value="formatted" className="mt-0">
        {hasFormattedOutput && extractedOutput ? (
          <ExtractedOutputSection extractedOutput={extractedOutput} isError={hasToolCallError(tool)} />
        ) : (
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground italic">{t('chat.toolResults.common.noStructuredOutput')}</div>
        )}
      </TabsContent>

      <TabsContent value="raw" className="mt-0">
        <FormattedJsonDisplay tool={tool} />
      </TabsContent>
    </Tabs>
  )
})

OutputViewSelector.displayName = 'OutputViewSelector'
