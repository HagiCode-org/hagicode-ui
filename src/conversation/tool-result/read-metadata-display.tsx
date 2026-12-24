import React, { useState } from 'react'
import { useUiText } from '../../ui-text.js'
import { FileText } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../tooltip.js'
import { getFileIcon } from '../file-language.js'
import { formatLineRange } from '../read-output.js'
import type { ExtractedReadOutput } from '../read-output.js'
import { ToolResultCopyButton } from './tool-result-primitives.js'

interface ReadMetadataDisplayProps {
  /** The parsed and extracted Read tool output */
  extractedData: ExtractedReadOutput
}

/**
 * ReadMetadataDisplay - Displays Read tool-specific metadata.
 *
 * Shows file information with:
 * - File path with copy button and tooltip
 * - Line number information (range indicator)
 * - File statistics (calculated size, language detection)
 * - Theme-aware styling
 */
export const ReadMetadataDisplay: React.FC<ReadMetadataDisplayProps> = React.memo(({ extractedData }) => {
  const t = useUiText()
  const [pathCopied, setPathCopied] = useState(false)

  const { filePath, startLine, numLines, totalLines, fileSize, language, image } = extractedData

  // Format line range for display
  const lineRange = formatLineRange(startLine, numLines, totalLines)

  // Handle copy file path to clipboard
  const handleCopyPath = async () => {
    if (filePath) {
      try {
        await navigator.clipboard.writeText(filePath)
        setPathCopied(true)
        setTimeout(() => setPathCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy file path:', err)
      }
    }
  }

  return (
    <div className="space-y-3">
      {/* File Path with Copy Button */}
      {filePath && (
        <div className="flex items-center gap-2">
          {getFileIcon(filePath)}
          <span className="text-sm text-muted-foreground">{t('chat.toolResults.read.path')}:</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <code className="text-sm bg-muted px-2 py-1 rounded cursor-pointer hover:bg-muted-foreground/20 transition-colors flex-1 truncate max-w-[400px]" title={filePath}>
                  {filePath}
                </code>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-md">{filePath}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <ToolResultCopyButton copied={pathCopied} onClick={handleCopyPath} ariaLabel={t('chat.toolResults.read.copyFilePathToClipboard')} className="flex-shrink-0" />
        </div>
      )}

      {/* File Details */}
      <div className="grid gap-3 text-sm grid-cols-3">
        {/* Language */}
        {language && language !== 'text' && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('chat.toolResults.read.language')}:</span>
            <span className="font-medium text-foreground capitalize">{language}</span>
          </div>
        )}

        {/* File Size */}
        {fileSize && (
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium text-foreground">{fileSize}</span>
          </div>
        )}

        {/* Image Dimensions */}
        {image?.width && image.height && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('chat.toolResults.read.dimensions')}:</span>
            <span className="font-medium text-foreground">
              {image.width} × {image.height}
            </span>
          </div>
        )}

        {/* Line Range */}
        {lineRange && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('chat.toolResults.read.lines')}:</span>
            <span className="font-medium text-foreground">{lineRange}</span>
          </div>
        )}
      </div>
    </div>
  )
})

ReadMetadataDisplay.displayName = 'ReadMetadataDisplay'
