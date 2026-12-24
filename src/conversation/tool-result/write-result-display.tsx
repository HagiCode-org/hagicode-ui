import React, { useState } from 'react'
import { useUiText } from '../../ui-text.js'
import { FileText, Clock, Zap, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../tooltip.js'
import { formatFileSize, formatTimestamp, formatDuration, calculateContentSize } from '../tool-format.js'
import { getFileIcon } from '../file-language.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolErrorText, getToolFields, getToolResultText } from '../tool-access.js'
import { ToolResultCopyButton, getToolResultPanelClassName } from './tool-result-primitives.js'

interface WriteResultDisplayProps {
  tool: ToolCall
}

/**
 * WriteResultDisplay - Specialized display for Write tool results.
 *
 * Shows file information including:
 * - File path with copy-to-clipboard functionality
 * - File size (calculated from content or estimated)
 * - Creation timestamp
 * - Execution duration
 * - Success/error status
 */
export const WriteResultDisplay: React.FC<WriteResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [copied, setCopied] = useState(false)

  // Extract file path from input
  const filePath = getToolFields(tool).path

  // Calculate file size from result if available, or from content
  const resultText = getToolResultText(tool)
  const fileSize = resultText ? calculateContentSize(resultText) : undefined

  // Handle copy to clipboard
  const handleCopyPath = async () => {
    if (filePath) {
      try {
        await navigator.clipboard.writeText(filePath)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy:', err)
      }
    }
  }

  // Status indicator
  const getStatusIcon = () => {
    switch (resolveToolCallStatus(tool)) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-primary-text" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-destructive" />
      case 'running':
        return <Loader2 className="w-5 h-5 text-accent animate-spin" />
      default:
        return null
    }
  }

  const getStatusText = () => {
    switch (resolveToolCallStatus(tool)) {
      case 'completed':
        return t('chat.toolResults.write.completed')
      case 'failed':
        return t('chat.toolResults.write.failed')
      case 'running':
        return t('chat.toolResults.write.running')
      default:
        return t('chat.toolResults.write.unknownStatus')
    }
  }

  const getStatusBgClass = () => {
    switch (resolveToolCallStatus(tool)) {
      case 'completed':
        return 'bg-primary/10 border-primary/20'
      case 'failed':
        return 'bg-destructive/10 border-destructive/20'
      case 'running':
        return 'bg-accent/10 border-accent/20'
      default:
        return 'bg-muted/20 border-border'
    }
  }

  // Truncate file path for display
  const displayPath = filePath && filePath.length > 60 ? filePath.substring(0, 30) + '...' + filePath.substring(filePath.length - 27) : filePath || t('chat.toolResults.write.unknownPath')

  return (
    <div className="space-y-4">
      {/* Status Header */}
      <div className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${getStatusBgClass()}`}>
        {getStatusIcon()}
        <span className="font-medium text-sm">{getStatusText()}</span>
      </div>

      {/* File Information */}
      <div className="space-y-3">
        {/* File Path with Copy Button */}
        <div className="flex items-center gap-2">
          {getFileIcon(filePath || '')}
          <span className="text-sm text-muted-foreground">{t('chat.toolResults.write.filePath')}:</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <code
                  className="text-sm bg-muted px-2 py-1 rounded cursor-pointer hover:bg-muted-foreground/20 transition-colors flex-1 truncate"
                  onClick={handleCopyPath}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      void handleCopyPath()
                    }
                  }}
                  aria-label={t('chat.toolResults.write.copyFilePath')}
                >
                  {displayPath}
                </code>
              </TooltipTrigger>
              <TooltipContent>
                <p>{filePath || t('chat.toolResults.write.unknownPath')}</p>
                <p className="text-xs text-muted-foreground">{t('chat.toolResults.write.clickToCopy')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <ToolResultCopyButton copied={copied} onClick={handleCopyPath} ariaLabel={t('chat.toolResults.write.copyFilePathToClipboard')} />
        </div>

        {/* File Details Grid */}
        <div className="grid gap-3 grid-cols-2">
          {/* File Size */}
          {fileSize !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <span className="text-muted-foreground">{t('chat.toolResults.write.fileSize')}:</span>
              <span className="font-medium text-foreground">{formatFileSize(fileSize)}</span>
            </div>
          )}

          {/* Creation Time */}
          {tool.startTime && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <span className="text-muted-foreground">{t('chat.toolResults.write.created')}:</span>
              <span className="font-medium text-foreground text-xs">{formatTimestamp(tool.startTime)}</span>
            </div>
          )}

          {/* Execution Duration */}
          {tool.startTime && (
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <span className="text-muted-foreground">{t('chat.toolResults.write.execution')}:</span>
              <span className="font-medium text-foreground">{formatDuration(tool.startTime, tool.endTime)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Error Message if Error Status */}
      {hasToolCallError(tool) && getToolErrorText(tool) && (
        <div className={`${getToolResultPanelClassName('destructive')} p-4`}>
          <p className="text-sm text-destructive font-medium mb-1">{t('chat.toolResults.common.errorDetails')}:</p>
          <pre className="text-sm text-destructive/90 whitespace-pre-wrap overflow-auto max-h-40">{getToolErrorText(tool)}</pre>
        </div>
      )}
    </div>
  )
})

WriteResultDisplay.displayName = 'WriteResultDisplay'
