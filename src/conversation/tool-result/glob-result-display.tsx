import React, { useState, useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { Search, ChevronDown, ChevronRight, File, Folder, CheckCircle } from 'lucide-react'
import { Button } from '../../button.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../collapsible.js'
import { getFileIcon } from '../file-language.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolErrorText, getToolFields, getToolParseSource } from '../tool-access.js'
import { ToolResultCopyButton } from './tool-result-primitives.js'

interface GlobResultDisplayProps {
  tool: ToolCall
}

interface GlobMatch {
  path: string
  type: 'file' | 'directory'
}

/**
 * GlobResultDisplay - Specialized display for Glob tool results.
 *
 * Shows file search results with:
 * - Search pattern display
 * - File/directory count
 * - Categorized results (files vs directories)
 * - Copy paths functionality
 * - Collapsible results for large matches
 */
export const GlobResultDisplay: React.FC<GlobResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [resultsExpanded, setResultsExpanded] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Extract pattern and results from input/result
  const pattern = getToolFields(tool).pattern
  const path = getToolFields(tool).path

  // Parse glob results
  const { matches, fileCount, directoryCount } = useMemo(() => {
    const result = getToolParseSource(tool)

    let matches: GlobMatch[] = []

    if (typeof result === 'string') {
      // Parse string result - each line is a path
      const lines = result.split('\n').filter((line) => line.trim())
      matches = lines.map((line) => ({
        path: line.trim(),
        type: line.endsWith('/') ? 'directory' : 'file',
      }))
    } else if (Array.isArray(result)) {
      // Handle array result
      matches = result.map((item) => ({
        path: String(item),
        type: String(item).endsWith('/') ? 'directory' : 'file',
      }))
    } else if (typeof result === 'object' && result !== null) {
      // Handle object result
      const obj = result as Record<string, unknown>
      if (Array.isArray(obj.results)) {
        matches = obj.results.map((item) => ({
          path: String(item),
          type: String(item).endsWith('/') ? 'directory' : 'file',
        }))
      } else if (Array.isArray(obj.files)) {
        matches = obj.files.map((item: unknown) => ({
          path: String(item),
          type: 'file',
        }))
      } else if (Array.isArray(obj.matches)) {
        matches = obj.matches.map((item: unknown) => ({
          path: String(item),
          type: 'file',
        }))
      }
    }

    // Separate files and directories
    const files = matches.filter((m) => m.type === 'file')
    const directories = matches.filter((m) => m.type === 'directory')

    return {
      matches: matches.sort((a, b) => a.path.localeCompare(b.path)),
      fileCount: files.length,
      directoryCount: directories.length,
    }
  }, [tool])

  const totalCount = matches.length
  const isLargeResult = totalCount > 20

  // Status display
  const getStatusDisplay = () => {
    const status = resolveToolCallStatus(tool)

    if (status === 'running') {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
          <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
          {t('chat.toolResults.glob.running')}
        </div>
      )
    }

    if (hasToolCallError(tool)) {
      return <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">✕ {t('chat.toolResults.glob.failed')}</div>
    }

    if (totalCount === 0) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm font-medium">
          <Search className="w-4 h-4" />
          {t('chat.toolResults.glob.noMatchesFound')}
        </div>
      )
    }

    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary-text text-sm font-medium">
        <CheckCircle className="w-4 h-4" />
        {t('chat.toolResults.glob.foundMatches', {
          count: totalCount,
          label: t('chat.toolResults.glob.match', { count: totalCount }),
        })}
      </div>
    )
  }

  // Handle copy path
  const handleCopyPath = async (path: string, index: number) => {
    try {
      await navigator.clipboard.writeText(path)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Render a single match item
  const renderMatch = (match: GlobMatch, index: number) => {
    const isCopied = copiedIndex === index

    return (
      <div key={index} className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors">
        {/* File/Folder Icon */}
        {match.type === 'directory' ? <Folder className="w-4 h-4 text-primary-text flex-shrink-0" /> : getFileIcon(match.path)}

        {/* File Path */}
        <code className="text-sm flex-1 truncate font-mono text-card-foreground">{match.path}</code>

        {/* Copy Button */}
        <ToolResultCopyButton copied={isCopied} onClick={() => handleCopyPath(match.path, index)} ariaLabel={t('chat.toolResults.glob.copyPathToClipboard', { path: match.path })} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Status Badge */}
      {getStatusDisplay()}

      {/* Search Pattern Information */}
      {(pattern || path) && (
        <div className="space-y-2">
          {pattern && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t('chat.toolResults.glob.pattern')}:</span>
              <code className="bg-accent/10 text-accent px-2 py-1 rounded text-sm">{pattern}</code>
            </div>
          )}
          {path && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t('chat.toolResults.glob.searchPath')}:</span>
              <code className="bg-muted px-2 py-1 rounded text-xs">{path}</code>
            </div>
          )}
        </div>
      )}

      {/* Statistics */}
      {totalCount > 0 && (fileCount > 0 || directoryCount > 0) && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {directoryCount > 0 && (
            <div className="flex items-center gap-1">
              <Folder className="w-4 h-4" />
              <span>{t('chat.toolResults.glob.directory', { count: directoryCount })}</span>
            </div>
          )}
          {fileCount > 0 && (
            <div className="flex items-center gap-1">
              <File className="w-4 h-4" />
              <span>{t('chat.toolResults.glob.file', { count: fileCount })}</span>
            </div>
          )}
        </div>
      )}

      {/* Results List */}
      {totalCount > 0 && (
        <Collapsible open={resultsExpanded} onOpenChange={setResultsExpanded}>
          <div className="space-y-2">
            {/* Collapsible Trigger for Large Results */}
            {isLargeResult && (
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-start text-card-foreground hover:bg-muted">
                  {resultsExpanded ? (
                    <>
                      <ChevronDown className="w-4 h-4 mr-2" />
                      {t('chat.toolResults.glob.hideAllResults', { count: totalCount })}
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-4 h-4 mr-2" />
                      {t('chat.toolResults.glob.showAllResults', { count: totalCount })}
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            )}

            {/* Results */}
            <CollapsibleContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="max-h-[400px] overflow-y-auto">
                  {/* Directories First */}
                  {directoryCount > 0 && (
                    <>
                      <div className="px-3 py-2 bg-primary/10 border-b border-border text-xs font-medium text-primary-text">
                        {t('chat.toolResults.glob.directoriesHeader', { count: directoryCount })}
                      </div>
                      {matches.filter((m) => m.type === 'directory').map((match, i) => renderMatch(match, i))}
                    </>
                  )}

                  {/* Files */}
                  {fileCount > 0 && (
                    <>
                      {directoryCount > 0 && (
                        <div className="px-3 py-2 bg-muted border-b border-border text-xs font-medium text-muted-foreground">{t('chat.toolResults.glob.filesHeader', { count: fileCount })}</div>
                      )}
                      {matches.filter((m) => m.type === 'file').map((match, i) => renderMatch(match, i + directoryCount))}
                    </>
                  )}
                </div>
              </div>
            </CollapsibleContent>

            {/* Preview (first 5 items) when collapsed */}
            {!resultsExpanded && isLargeResult && (
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="max-h-[200px] overflow-y-auto">
                  {matches.slice(0, 5).map((match, i) => renderMatch(match, i))}
                  {totalCount > 5 && (
                    <div className="px-3 py-2 text-center text-xs text-muted-foreground border-t border-border">{t('chat.toolResults.glob.moreResults', { count: totalCount - 5 })}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Collapsible>
      )}

      {/* Empty state */}
      {totalCount === 0 && resolveToolCallStatus(tool) === 'completed' && (
        <div className="text-center py-4 3xl:py-8 text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{t('chat.toolResults.glob.empty')}</p>
        </div>
      )}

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

GlobResultDisplay.displayName = 'GlobResultDisplay'
