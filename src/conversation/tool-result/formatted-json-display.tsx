import React from 'react'
import { useUiText } from '../../ui-text.js'
import { SyntaxHighlighter } from '../../markdown/syntax-highlighter.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError } from '../tool-status.js'
import { ToolResultCopyButton, getToolResultPanelClassName } from './tool-result-primitives.js'
import { toDisplayString } from '../../display-text.js'

interface FormattedJsonDisplayProps {
  /** The tool call containing the result to display */
  tool: ToolCall
}

export interface FormattedRawResult {
  content: string
  isJson: boolean
}

export function formatRawToolResult(result: ToolCall['result']): FormattedRawResult {
  if (!result) {
    return {
      content: '',
      isJson: false,
    }
  }

  try {
    if (typeof result === 'string') {
      try {
        const parsed = JSON.parse(result)
        return {
          content: JSON.stringify(parsed, null, 2),
          isJson: true,
        }
      } catch {
        return {
          content: result,
          isJson: false,
        }
      }
    }

    return {
      content: JSON.stringify(result, null, 2),
      isJson: true,
    }
  } catch {
    return {
      content: toDisplayString(result),
      isJson: false,
    }
  }
}

/**
 * FormattedJsonDisplay - Displays raw JSON output with formatting and copy functionality.
 *
 * Shows the complete tool result as formatted JSON with:
 * - Syntax highlighting for JSON
 * - Copy button for entire JSON
 * - Scrollable container for large outputs
 * - Theme-aware styling
 */
export const FormattedJsonDisplay: React.FC<FormattedJsonDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [copied, setCopied] = React.useState(false)

  // Format the result as JSON string
  const formattedResult = React.useMemo(() => {
    return formatRawToolResult(tool.result)
  }, [tool.result])

  // Handle copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedResult.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (!formattedResult.content) {
    return <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground italic">{t('chat.toolResults.json.empty')}</div>
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <ToolResultCopyButton copied={copied} onClick={handleCopy} ariaLabel={t('chat.toolResults.json.copyJsonToClipboard')} />
      </div>

      <div className={`${getToolResultPanelClassName(hasToolCallError(tool) ? 'destructive' : 'muted')} overflow-auto max-h-[500px]`}>
        <SyntaxHighlighter language={formattedResult.isJson ? 'json' : 'text'}>{formattedResult.content}</SyntaxHighlighter>
      </div>
    </div>
  )
})

FormattedJsonDisplay.displayName = 'FormattedJsonDisplay'
