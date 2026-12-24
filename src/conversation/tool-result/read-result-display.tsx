import React, { useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { ReadMetadataDisplay } from './read-metadata-display.js'
import { ReadOutputViewSelector } from './read-output-view-selector.js'
import { parseReadOutput, isReadError, readImageDetails } from '../read-output.js'
import { formatFileSize } from '../tool-format.js'
import { isBinaryFile } from '../file-language.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolFields, getToolOutput } from '../tool-access.js'

interface ReadResultDisplayProps {
  tool: ToolCall
}

/**
 * ReadResultDisplay - Specialized display for Read tool results.
 *
 * Shows file content with:
 * - Tabbed interface (Content View / Full JSON)
 * - File path with copy-to-clipboard functionality
 * - Language detection for syntax highlighting
 * - File size and line count with range indicator
 * - Binary file detection
 * - Inline image preview when the file read is an image
 * - Collapsible content for large files
 * - Error handling and status badge display
 */
export const ReadResultDisplay: React.FC<ReadResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  // Extract file path from input
  const filePath = getToolFields(tool).path
  const output = getToolOutput(tool)

  // Parse the typed output: its structured payload when there is one, otherwise its text. The inline image comes
  // from the output's images, never from probing the raw result.
  const extractedData = useMemo(() => {
    const source = output?.structured ?? output?.text
    const parsed = parseReadOutput(source, filePath)
    const src = output?.images[0]
    if (!src) {
      return parsed
    }
    // The envelope carries the image as a data URI; the dimensions and size come from the payload's file fields.
    const details = readImageDetails(source)
    return {
      ...parsed,
      image: { ...src, width: details.width, height: details.height, sizeBytes: details.sizeBytes },
      ...(details.sizeBytes ? { fileSizeBytes: details.sizeBytes, fileSize: formatFileSize(details.sizeBytes) } : {}),
    }
  }, [output, filePath])

  // Check if file is binary
  const isBinary = useMemo(() => {
    return isBinaryFile(extractedData.filePath || filePath || '')
  }, [extractedData.filePath, filePath])

  // Status indicator
  const getStatusBadge = () => {
    const hasError = hasToolCallError(tool) || isReadError(extractedData)
    const status = resolveToolCallStatus(tool)

    if (status === 'completed' && !hasError) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary-text text-sm font-medium">
          <CheckCircle className="w-4 h-4" />
          {t('chat.toolResults.read.completed')}
        </div>
      )
    }

    if (hasError) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
          <XCircle className="w-4 h-4" />
          {t('chat.toolResults.read.failed')}
        </div>
      )
    }

    return null
  }

  return (
    <div className="space-y-4">
      {/* Status Badge */}
      {getStatusBadge()}

      {/* Binary File Warning (images are rendered, so there is nothing to warn about) */}
      {isBinary && !extractedData.image && (
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 text-sm text-accent flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('chat.toolResults.read.binaryWarning')}</span>
        </div>
      )}

      {/* File Metadata Display */}
      <ReadMetadataDisplay extractedData={extractedData} />

      {/* Output Section with Tabbed Interface */}
      <ReadOutputViewSelector tool={tool} extractedData={extractedData} />
    </div>
  )
})

ReadResultDisplay.displayName = 'ReadResultDisplay'
