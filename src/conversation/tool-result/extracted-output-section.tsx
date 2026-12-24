import React, { useState } from 'react'
import { useUiText } from '../../ui-text.js'
import { ChevronDown, ChevronRight, Clock, Terminal } from 'lucide-react'
import { Button } from '../../button.js'
import { Badge } from '../../badge.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../collapsible.js'
import { countLines } from '../tool-format.js'
import type { ExtractedOutput } from '../command-output.js'
import { ToolResultCopyButton, ToolResultSection, getToolResultPanelClassName } from './tool-result-primitives.js'

interface ExtractedOutputSectionProps {
  /** The parsed and extracted output fields */
  extractedOutput: ExtractedOutput
  /** Whether the command execution resulted in an error */
  isError?: boolean
}

/**
 * ExtractedOutputSection - Displays extracted output fields with appropriate formatting.
 *
 * Shows parsed command output with:
 * - Separate sections for stdout, stderr, and exit code
 * - Individual copy buttons for each section
 * - Exit code badge with color coding
 * - Collapsible sections for long outputs
 * - Metadata display (duration, working directory)
 * - Theme-aware styling
 */
export const ExtractedOutputSection: React.FC<ExtractedOutputSectionProps> = React.memo(({ extractedOutput, isError = false }) => {
  const t = useUiText()
  const [stdoutExpanded, setStdoutExpanded] = useState(false)
  const [stderrExpanded, setStderrExpanded] = useState(false)
  const [stdoutCopied, setStdoutCopied] = useState(false)
  const [stderrCopied, setStderrCopied] = useState(false)
  const [exitCodeCopied, setExitCodeCopied] = useState(false)

  const { stdout, stderr, exitCode, metadata } = extractedOutput

  // Calculate output lines for collapsible logic
  const stdoutLines = stdout ? countLines(stdout) : 0
  const stderrLines = stderr ? countLines(stderr) : 0
  const isLargeStdout = stdoutLines > 20 || (stdout?.length || 0) > 2000
  const isLargeStderr = stderrLines > 20 || (stderr?.length || 0) > 2000

  // Get exit code display styling
  const getExitCodeDisplay = () => {
    if (exitCode === undefined) {
      return null
    }

    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-muted-foreground">{t('chat.toolResults.output.exitCode')}:</span>
        <Badge
          variant={isError ? 'destructive' : 'default'}
          className={!isError ? 'bg-primary/10 text-primary-text hover:bg-primary/20 border-primary' : 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive'}
        >
          {exitCode}
        </Badge>
        <ToolResultCopyButton copied={exitCodeCopied} onClick={() => copyToClipboard(String(exitCode), setExitCodeCopied)} ariaLabel={t('chat.toolResults.output.copyExitCode')} />
      </div>
    )
  }

  // Copy to clipboard helper
  const copyToClipboard = async (text: string, setCopied: React.Dispatch<React.SetStateAction<boolean>>) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="space-y-4">
      {/* Exit Code Display */}
      {getExitCodeDisplay()}

      {/* Metadata Display */}
      {metadata && (
        <div className="space-y-1">
          {metadata.duration !== undefined && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>
                {t('chat.toolResults.common.duration')}: {formatDuration(metadata.duration)}
              </span>
            </div>
          )}
          {metadata.workingDirectory && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Terminal className="w-4 h-4" aria-hidden="true" />
              <span className="truncate">{metadata.workingDirectory}</span>
            </div>
          )}
        </div>
      )}

      {/* Stdout Section */}
      {stdout && (
        <Collapsible open={stdoutExpanded} onOpenChange={setStdoutExpanded}>
          <ToolResultSection
            title={t('chat.toolResults.output.standardOutput')}
            tone="muted"
            contentClassName="p-0"
            action={
              <div className="flex items-center gap-1">
                {stdoutLines > 0 && <span className="text-xs text-muted-foreground">({t('chat.toolResults.common.line', { count: stdoutLines })})</span>}
                <ToolResultCopyButton copied={stdoutCopied} onClick={() => copyToClipboard(stdout, setStdoutCopied)} ariaLabel={t('chat.toolResults.output.copyStdoutToClipboard')} />
                {(isLargeStdout || stdoutLines > 10) && (
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-9 px-3">
                      {stdoutExpanded ? (
                        <>
                          <ChevronDown className="mr-1 h-4 w-4" />
                          {t('chat.toolResults.common.collapse')}
                        </>
                      ) : (
                        <>
                          <ChevronRight className="mr-1 h-4 w-4" />
                          {t('chat.toolResults.common.expand')}
                        </>
                      )}
                    </Button>
                  </CollapsibleTrigger>
                )}
              </div>
            }
          >
            <div className="space-y-2 p-0">
              <CollapsibleContent>
                <div className={`${getToolResultPanelClassName('muted')} max-h-[400px] overflow-auto border-0 rounded-none`}>
                  <pre className="whitespace-pre-wrap p-4 font-mono text-sm text-foreground">{stdout}</pre>
                </div>
              </CollapsibleContent>

              {!stdoutExpanded && stdoutLines <= 10 && (
                <div className={`${getToolResultPanelClassName('muted')} overflow-auto border-0 rounded-none`}>
                  <pre className="whitespace-pre-wrap p-4 font-mono text-sm text-foreground">{stdout}</pre>
                </div>
              )}
            </div>
          </ToolResultSection>
        </Collapsible>
      )}

      {/* Stderr Section */}
      {stderr && (
        <Collapsible open={stderrExpanded} onOpenChange={setStderrExpanded}>
          <ToolResultSection
            title={t('chat.toolResults.output.standardError')}
            tone="destructive"
            contentClassName="p-0"
            action={
              <div className="flex items-center gap-1">
                {stderrLines > 0 && <span className="text-xs text-muted-foreground">({t('chat.toolResults.common.line', { count: stderrLines })})</span>}
                <ToolResultCopyButton copied={stderrCopied} onClick={() => copyToClipboard(stderr, setStderrCopied)} ariaLabel={t('chat.toolResults.output.copyStderrToClipboard')} />
                {(isLargeStderr || stderrLines > 10) && (
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-9 px-3">
                      {stderrExpanded ? (
                        <>
                          <ChevronDown className="mr-1 h-4 w-4" />
                          {t('chat.toolResults.common.collapse')}
                        </>
                      ) : (
                        <>
                          <ChevronRight className="mr-1 h-4 w-4" />
                          {t('chat.toolResults.common.expand')}
                        </>
                      )}
                    </Button>
                  </CollapsibleTrigger>
                )}
              </div>
            }
          >
            <div className="space-y-2 p-0">
              <CollapsibleContent>
                <div className={`${getToolResultPanelClassName('destructive')} max-h-[400px] overflow-auto border-0 rounded-none`}>
                  <pre className="whitespace-pre-wrap p-4 font-mono text-sm text-destructive/90">{stderr}</pre>
                </div>
              </CollapsibleContent>

              {!stderrExpanded && stderrLines <= 10 && (
                <div className={`${getToolResultPanelClassName('destructive')} overflow-auto border-0 rounded-none`}>
                  <pre className="whitespace-pre-wrap p-4 font-mono text-sm text-destructive/90">{stderr}</pre>
                </div>
              )}
            </div>
          </ToolResultSection>
        </Collapsible>
      )}

      {!stdout && !stderr && exitCode === undefined && (
        <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-4 text-sm text-muted-foreground italic">{t('chat.toolResults.common.noOutput')}</div>
      )}
    </div>
  )
})

ExtractedOutputSection.displayName = 'ExtractedOutputSection'

/**
 * Format duration in milliseconds to human-readable string.
 */
function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}s`
  } else {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}m ${seconds}s`
  }
}
