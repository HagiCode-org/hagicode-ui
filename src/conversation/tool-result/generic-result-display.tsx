import React from 'react'
import { useUiText } from '../../ui-text.js'
import { SyntaxHighlighter } from '../../markdown/syntax-highlighter.js'
import { OutputViewSelector } from './output-view-selector.js'
import { parseToolCommandOutput } from '../command-output.js'
import { getToolParseSource, getToolResultText } from '../tool-access.js'
import type { ToolCall } from '../tool-types.js'
import { ToolResultSection } from './tool-result-primitives.js'

interface GenericResultDisplayProps {
  tool: ToolCall
}

/**
 * Generic result display component for tools that don't have specialized displays.
 * This is a fallback component that renders the tool output in a formatted way.
 *
 * Enhanced features:
 * - Tabbed interface for formatted output and raw JSON views
 * - Extracted stdout, stderr, and exit code display
 * - Copy functionality for individual output sections
 * - Theme-aware styling
 */
export const GenericResultDisplay: React.FC<GenericResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()

  // Parse the command output to extract structured fields
  const parseSource = getToolParseSource(tool)
  const readableText = getToolResultText(tool)
  const extractedOutput = React.useMemo(() => {
    return parseToolCommandOutput(parseSource, readableText)
  }, [parseSource, readableText])

  return (
    <div className="space-y-4">
      <ToolResultSection title={t('chat.toolResults.common.parameters')} contentClassName="overflow-auto p-0">
        <SyntaxHighlighter language="json">{JSON.stringify(tool.input, null, 2)}</SyntaxHighlighter>
      </ToolResultSection>

      {getToolResultText(tool) && (
        <ToolResultSection title={t('chat.toolResults.common.output')} tone="default" contentClassName="p-4">
          <OutputViewSelector tool={tool} extractedOutput={extractedOutput} />
        </ToolResultSection>
      )}

      {tool.startTime && (
        <ToolResultSection title={t('chat.toolResults.common.executionTime')} contentClassName="p-4">
          <p className="text-sm text-foreground">
            {t('chat.toolResults.common.started', { value: new Date(tool.startTime).toLocaleString() })}
            {tool.endTime && (
              <>
                <br />
                {t('chat.toolResults.common.completed', { value: new Date(tool.endTime).toLocaleString() })}
                <br />
                {t('chat.toolResults.common.durationSeconds', {
                  value: Math.round((new Date(tool.endTime).getTime() - new Date(tool.startTime).getTime()) / 1000),
                })}
              </>
            )}
          </p>
        </ToolResultSection>
      )}
    </div>
  )
})

GenericResultDisplay.displayName = 'GenericResultDisplay'
