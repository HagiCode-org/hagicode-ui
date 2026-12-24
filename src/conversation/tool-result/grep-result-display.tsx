import React, { useState, useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { Search, File, ChevronDown, ChevronRight, CheckCircle } from 'lucide-react'
import { Button } from '../../button.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../collapsible.js'
import { getFileIcon } from '../file-language.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolErrorText, getToolFields, getToolParseSource } from '../tool-access.js'
import { ToolResultCopyButton } from './tool-result-primitives.js'
import { toDisplayString } from '../../display-text.js'

interface GrepResultDisplayProps {
  tool: ToolCall
}

interface GrepMatch {
  file: string
  line: number
  content: string
}

/**
 * GrepResultDisplay - Specialized display for Grep tool results.
 *
 * Shows search results with:
 * - Search pattern display
 * - File and line number for each match
 * - Matched content with highlighting
 * - Match count statistics
 * - Copy functionality
 */
export const GrepResultDisplay: React.FC<GrepResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [resultsExpanded, setResultsExpanded] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Extract search parameters
  const pattern = getToolFields(tool).pattern
  const path = getToolFields(tool).path

  // Parse grep results
  const { matches, fileCount, totalMatches } = useMemo(() => {
    const result = getToolParseSource(tool)
    let matches: GrepMatch[] = []

    if (typeof result === 'string') {
      // Parse string result - format can vary:
      // - "path/file.ext:42: matching line content"
      // - "path/file.ext:42:matching line content" (no space after line number)
      const lines = result.split('\n').filter((line) => line.trim())

      for (const line of lines) {
        // Try to match the standard grep format: "file:line:content" or "file:line: content"
        const match = line.match(/^([^:]+):(\d+):?\s*(.*)$/)
        if (match) {
          matches.push({
            file: match[1],
            line: parseInt(match[2], 10),
            content: match[3],
          })
        } else {
          // If no standard format, treat as content only
          matches.push({
            file: 'unknown',
            line: 0,
            content: line,
          })
        }
      }
    } else if (Array.isArray(result)) {
      // Handle array result
      matches = result.map((item) => {
        if (typeof item === 'string') {
          const match = item.match(/^([^:]+):(\d+):?\s*(.*)$/)
          if (match) {
            return {
              file: match[1],
              line: parseInt(match[2], 10),
              content: match[3],
            }
          }
          return { file: 'unknown', line: 0, content: item }
        }
        return { file: 'unknown', line: 0, content: toDisplayString(item) }
      })
    } else if (typeof result === 'object' && result !== null) {
      // Handle object result
      const obj = result as Record<string, unknown>
      if (Array.isArray(obj.results)) {
        matches = obj.results.map((item: unknown) => {
          if (typeof item === 'object' && item !== null) {
            const itemObj = item as Record<string, unknown>
            return {
              file: toDisplayString(itemObj.file || itemObj.path || 'unknown'),
              line: Number(itemObj.line || itemObj.line_number || 0),
              content: toDisplayString(itemObj.content || itemObj.text || itemObj.match || ''),
            }
          }
          return { file: 'unknown', line: 0, content: toDisplayString(item) }
        })
      } else if (Array.isArray(obj.matches)) {
        matches = obj.matches.map((item: unknown) => {
          if (typeof item === 'object' && item !== null) {
            const itemObj = item as Record<string, unknown>
            return {
              file: toDisplayString(itemObj.file || 'unknown'),
              line: Number(itemObj.line || 0),
              content: toDisplayString(itemObj.content || ''),
            }
          }
          return { file: 'unknown', line: 0, content: toDisplayString(item) }
        })
      }
    }

    // Count unique files
    const uniqueFiles = new Set(matches.map((m) => m.file).filter((f) => f !== 'unknown'))
    const fileCount = uniqueFiles.size

    return {
      matches: matches.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line),
      fileCount,
      totalMatches: matches.length,
    }
  }, [tool])

  const isLargeResult = totalMatches > 20

  // Status display
  const getStatusDisplay = () => {
    const status = resolveToolCallStatus(tool)

    if (status === 'running') {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
          <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
          {t('chat.toolResults.grep.running')}
        </div>
      )
    }

    if (hasToolCallError(tool)) {
      return <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">✕ {t('chat.toolResults.grep.failed')}</div>
    }

    if (totalMatches === 0) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm font-medium">
          <Search className="w-4 h-4" />
          {t('chat.toolResults.grep.noMatchesFound')}
        </div>
      )
    }

    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary-text text-sm font-medium">
        <CheckCircle className="w-4 h-4" />
        {t('chat.toolResults.grep.foundMatches', {
          count: totalMatches,
          label: t('chat.toolResults.grep.match', { count: totalMatches }),
        })}
        {fileCount > 1 ? ` ${t('chat.toolResults.grep.inFiles', { count: fileCount })}` : ''}
      </div>
    )
  }

  // Highlight the matching pattern in content
  const highlightMatch = (content: string, pattern?: string): React.ReactNode => {
    if (!pattern) return <span>{content}</span>

    try {
      // Escape special regex characters in pattern
      const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(`(${escapedPattern})`, 'gi')

      const parts = content.split(regex)

      return (
        <span>
          {parts.map((part, index) => {
            // Check if this part matches the pattern (case-insensitive)
            if (part.toLowerCase() === pattern.toLowerCase()) {
              return (
                <mark key={index} className="bg-accent/30 text-foreground rounded px-0.5">
                  {part}
                </mark>
              )
            }
            return <span key={index}>{part}</span>
          })}
        </span>
      )
    } catch {
      return <span>{content}</span>
    }
  }

  // Handle copy line
  const handleCopyLine = async (match: GrepMatch, index: number) => {
    try {
      await navigator.clipboard.writeText(`${match.file}:${match.line}:${match.content}`)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Render a single match item
  const renderMatch = (match: GrepMatch, index: number) => {
    const isCopied = copiedIndex === index

    return (
      <div key={index} className="px-3 py-2 rounded-md hover:bg-muted transition-colors">
        <div className="flex items-start gap-2">
          {/* File Icon */}
          <div className="flex-shrink-0 mt-0.5">{getFileIcon(match.file)}</div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* File and Line */}
            <div className="flex items-center gap-2 mb-1">
              <code className="text-xs text-muted-foreground font-mono truncate">
                {match.file}:{match.line > 0 ? match.line : ''}
              </code>
            </div>

            {/* Matched Content with Highlighting */}
            <div className="font-mono text-sm text-card-foreground whitespace-pre-wrap break-words">{highlightMatch(match.content, pattern)}</div>
          </div>

          {/* Copy Button */}
          <ToolResultCopyButton copied={isCopied} onClick={() => handleCopyLine(match, index)} className="flex-shrink-0" ariaLabel={t('chat.toolResults.grep.copyMatchToClipboard')} />
        </div>
      </div>
    )
  }

  // Group matches by file
  const matchesByFile = useMemo(() => {
    const groups: Record<string, GrepMatch[]> = {}
    for (const match of matches) {
      if (!groups[match.file]) {
        groups[match.file] = []
      }
      groups[match.file].push(match)
    }
    return groups
  }, [matches])

  return (
    <div className="space-y-4">
      {/* Status Badge */}
      {getStatusDisplay()}

      {/* Search Pattern Information */}
      {pattern && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Search className="w-4 h-4 text-accent" />
            <span className="text-muted-foreground">{t('chat.toolResults.grep.searchPattern')}:</span>
            <code className="bg-accent/10 text-accent px-2 py-1 rounded text-sm">{pattern}</code>
          </div>
          {path && (
            <div className="flex items-center gap-2 text-sm ml-6">
              <span className="text-muted-foreground">{t('chat.toolResults.grep.searchWithin')}:</span>
              <code className="bg-muted px-2 py-1 rounded text-xs">{path}</code>
            </div>
          )}
        </div>
      )}

      {/* Statistics */}
      {totalMatches > 0 && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <File className="w-4 h-4" />
            <span>
              {totalMatches} {t('chat.toolResults.grep.match', { count: totalMatches })}
            </span>
          </div>
          {fileCount > 1 && <span>{t('chat.toolResults.grep.inFiles', { count: fileCount })}</span>}
        </div>
      )}

      {/* Results List */}
      {totalMatches > 0 && (
        <Collapsible open={resultsExpanded} onOpenChange={setResultsExpanded}>
          <div className="space-y-2">
            {/* Collapsible Trigger for Large Results */}
            {isLargeResult && (
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-start text-card-foreground hover:bg-muted">
                  {resultsExpanded ? (
                    <>
                      <ChevronDown className="w-4 h-4 mr-2" />
                      {t('chat.toolResults.grep.hideAllResults', { count: totalMatches })}
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-4 h-4 mr-2" />
                      {t('chat.toolResults.grep.showAllResults', { count: totalMatches })}
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            )}

            {/* Results */}
            <CollapsibleContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="max-h-[500px] overflow-y-auto">
                  {/* Group by file */}
                  {Object.entries(matchesByFile).map(([file, fileMatches]) => (
                    <div key={file}>
                      {/* File Header */}
                      {fileCount > 1 && (
                        <div className="px-3 py-2 bg-muted border-b border-border text-xs font-medium text-muted-foreground sticky top-0">
                          {t('chat.toolResults.grep.fileMatches', {
                            file,
                            count: fileMatches.length,
                            label: t('chat.toolResults.grep.match', { count: fileMatches.length }),
                          })}
                        </div>
                      )}
                      {/* Matches for this file */}
                      {fileMatches.map((match) => {
                        const globalIndex = matches.indexOf(match)
                        return renderMatch(match, globalIndex)
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </CollapsibleContent>

            {/* Preview (first 5 items) when collapsed */}
            {!resultsExpanded && isLargeResult && (
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="max-h-[300px] overflow-y-auto">
                  {matches.slice(0, 5).map((match, i) => renderMatch(match, i))}
                  {totalMatches > 5 && (
                    <div className="px-3 py-2 text-center text-xs text-muted-foreground border-t border-border">{t('chat.toolResults.grep.moreMatches', { count: totalMatches - 5 })}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Collapsible>
      )}

      {/* Empty state */}
      {totalMatches === 0 && resolveToolCallStatus(tool) === 'completed' && (
        <div className="text-center py-4 3xl:py-8 text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{t('chat.toolResults.grep.empty')}</p>
        </div>
      )}

      {/* Error Display */}
      {hasToolCallError(tool) && getToolErrorText(tool) && (
        <div className="bg-destructive/10 border bg-destructive/20 rounded-lg p-4">
          <p className="text-sm text-destructive font-medium mb-1">{t('chat.toolResults.common.errorDetails')}:</p>
          <pre className="text-sm text-destructive/90 whitespace-pre-wrap overflow-auto max-h-40">{getToolErrorText(tool)}</pre>
        </div>
      )}
    </div>
  )
})

GrepResultDisplay.displayName = 'GrepResultDisplay'
