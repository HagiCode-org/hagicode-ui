import React, { useState, useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { FileText, GitCompare, ChevronDown, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '../../button.js'
import { countLines } from '../tool-format.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolErrorText, getToolFields } from '../tool-access.js'

interface EditResultDisplayProps {
  tool: ToolCall
}

interface DiffLine {
  lineNumber: number
  type: 'added' | 'removed' | 'unchanged'
  content: string
}

/**
 * EditResultDisplay - Specialized display for Edit tool results.
 *
 * Shows code changes with diff visualization:
 * - Side-by-side or unified diff view
 * - Syntax highlighting for code
 * - Change indicators (red for removed, green for added)
 * - File metadata (path, line number, change count)
 */
export const EditResultDisplay: React.FC<EditResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [viewMode, setViewMode] = useState<'unified' | 'side-by-side'>('unified')
  const [showFullDiff, setShowFullDiff] = useState(false)

  // Extract edit information from input
  const fields = getToolFields(tool)
  const filePath = fields.path
  const oldString = fields.oldText
  const newString = fields.newText
  const replaceAll = tool.input?.replace_all as boolean | undefined

  // Calculate change statistics
  const changeStats = useMemo(() => {
    if (!oldString || !newString) return null

    const oldLines = oldString.split('\n').length
    const newLines = newString.split('\n').length
    const lineDiff = newLines - oldLines

    return {
      oldLines,
      newLines,
      lineDiff,
      changes: replaceAll ? 'Multiple' : '1',
    }
  }, [oldString, newString, replaceAll])

  // Generate simple diff lines for unified view
  const diffLines = useMemo(() => {
    if (!oldString || !newString) return []

    const lines: DiffLine[] = []
    let lineNum = 1

    // Add removed lines (old content)
    for (const line of oldString.split('\n')) {
      lines.push({
        lineNumber: lineNum++,
        type: 'removed',
        content: line,
      })
    }

    // Add a separator for clarity
    lines.push({
      lineNumber: 0,
      type: 'unchanged',
      content: '---',
    })

    // Reset line number for new content
    lineNum = 1

    // Add added lines (new content)
    for (const line of newString.split('\n')) {
      lines.push({
        lineNumber: lineNum++,
        type: 'added',
        content: line,
      })
    }

    return lines
  }, [oldString, newString])

  // Get line class based on diff type
  const getLineClass = (type: DiffLine['type']) => {
    switch (type) {
      case 'added':
        return 'border border-primary/20 bg-primary/[0.06]'
      case 'removed':
        return 'border border-destructive/20 bg-destructive/[0.06]'
      default:
        return 'border border-border/70 bg-muted/60'
    }
  }

  // Status indicator
  const getStatusIcon = () => {
    switch (resolveToolCallStatus(tool)) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-primary-text" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-destructive" />
      default:
        return null
    }
  }

  const totalLines = useMemo(() => {
    return countLines(oldString || '') + countLines(newString || '')
  }, [oldString, newString])

  const shouldTruncate = totalLines > 20 && !showFullDiff

  // Unified diff view
  const renderUnifiedView = () => {
    const linesToRender = shouldTruncate
      ? diffLines.slice(0, 10) // Show first 10 lines when truncated
      : diffLines

    return (
      <div className="space-y-1 font-mono text-sm">
        {linesToRender.map((line, index) => (
          <div key={`${line.type}-${index}`} className={`flex items-start gap-2 px-3 py-1 rounded ${getLineClass(line.type)}`}>
            <span className="text-xs text-muted-foreground w-8 flex-shrink-0 select-none">{line.lineNumber > 0 ? line.lineNumber : ''}</span>
            <span className="flex-shrink-0 w-4 select-none">
              {line.type === 'added' && <span className="text-primary-text">+</span>}
              {line.type === 'removed' && <span className="text-destructive">-</span>}
            </span>
            <span className="flex-1 overflow-x-auto">{line.content || '\u00a0'}</span>
          </div>
        ))}
        {shouldTruncate && (
          <Button variant="ghost" size="sm" onClick={() => setShowFullDiff(true)} className="w-full text-xs text-muted-foreground hover:text-foreground">
            {t('chat.toolResults.edit.showFullDiff', { count: totalLines })}
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>
    )
  }

  // Side-by-side diff view
  const renderSideBySideView = () => {
    const oldLines = (oldString || '').split('\n')
    const newLines = (newString || '').split('\n')

    return (
      <div className="grid grid-cols-2 gap-2 font-mono text-sm">
        {/* Old content */}
        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground mb-2 px-3">{t('chat.toolResults.edit.oldValue')}</div>
          {oldLines.map((line, i) => (
            <div key={`old-${i}`} className="rounded border border-destructive/20 bg-destructive/[0.06] px-3 py-1">
              <span className="text-xs text-muted-foreground mr-2">{i + 1}</span>
              <span className="text-destructive">{line || '\u00a0'}</span>
            </div>
          ))}
        </div>

        {/* New content */}
        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground mb-2 px-3">{t('chat.toolResults.edit.newValue')}</div>
          {newLines.map((line, i) => (
            <div key={`new-${i}`} className="rounded border border-primary/20 bg-primary/[0.06] px-3 py-1">
              <span className="text-xs text-muted-foreground mr-2">{i + 1}</span>
              <span className="text-primary-text">{line || '\u00a0'}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Status Header */}
      <div
        className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${resolveToolCallStatus(tool) === 'completed' ? 'bg-primary/10 border-primary/20' : 'bg-destructive/10 border-destructive/20'}`}
      >
        {getStatusIcon()}
        <span className="font-medium text-sm">
          {resolveToolCallStatus(tool) === 'completed' ? t('chat.toolResults.edit.changesApplied', { count: Number(changeStats?.changes || '1') }) : t('chat.toolResults.edit.failed')}
        </span>
      </div>

      {/* File Metadata */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <FileText className="w-4 h-4" aria-hidden="true" />
        <span>{t('chat.toolResults.edit.file')}:</span>
        <code className="bg-muted px-2 py-0.5 rounded text-xs">{filePath || t('chat.toolResults.edit.unknown')}</code>
        {changeStats && (
          <>
            <span className="mx-2">•</span>
            <GitCompare className="w-4 h-4" aria-hidden="true" />
            <span>
              {changeStats.lineDiff > 0 ? `+${changeStats.lineDiff}` : changeStats.lineDiff} {t('chat.toolResults.edit.lineDiff', { count: Math.abs(changeStats.lineDiff) }).replace(/^\d+\s*/, '')}
            </span>
          </>
        )}
      </div>

      {/* Diff View Mode Toggle */}
      {oldString && newString && (
        <div className="flex items-center gap-2">
          <Button variant={viewMode === 'unified' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('unified')}>
            {t('chat.toolResults.edit.unified')}
          </Button>
          <Button variant={viewMode === 'side-by-side' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('side-by-side')}>
            {t('chat.toolResults.edit.sideBySide')}
          </Button>
          {showFullDiff && (
            <Button variant="ghost" size="sm" onClick={() => setShowFullDiff(false)} className="text-xs">
              {t('chat.toolResults.common.collapse')}
            </Button>
          )}
        </div>
      )}

      {/* Diff Content */}
      <div className="rounded-lg border border-border overflow-hidden">{viewMode === 'unified' ? renderUnifiedView() : renderSideBySideView()}</div>

      {/* Error Display */}
      {hasToolCallError(tool) && getToolErrorText(tool) && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-sm text-destructive font-medium mb-1">{t('chat.toolResults.common.errorDetails')}:</p>
          <pre className="text-sm text-destructive whitespace-pre-wrap overflow-auto max-h-40">{getToolErrorText(tool)}</pre>
        </div>
      )}
    </div>
  )
})

EditResultDisplay.displayName = 'EditResultDisplay'
