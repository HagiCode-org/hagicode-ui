import React from 'react'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'

/** One code run: what ran and what came out. */
export interface CodeExecutionBlockContent {
  code?: string | null
  language?: string | null
  output?: string | null
  errorOutput?: string | null
  exitCode?: number | null
  executionTimeMs?: number | null
}

export interface CodeExecutionBlockRendererProps {
  content: CodeExecutionBlockContent
  /** Draws the code, which arrives as one fenced Markdown block. */
  renderCode: (fencedCode: string) => React.ReactNode
}

const hasText = (value: string | null | undefined): value is string => typeof value === 'string' && value.trim().length > 0

/** The info string of a fence is a single word. Anything else would end the fence line early. */
const toFenceLanguage = (language: string | null | undefined): string => {
  const candidate = (language ?? '').trim()
  return /^\w+$/.test(candidate) ? candidate : ''
}

/**
 * Wraps code in a fence that is longer than every backtick run inside it, so code that itself contains
 * a triple-backtick run cannot end the block early and leak into the surrounding markdown.
 */
export const toFencedCode = (code: string, language: string | null | undefined): string => {
  const longestRun = (code.match(/`+/g) ?? []).reduce((longest, run) => Math.max(longest, run.length), 0)
  const fence = '`'.repeat(Math.max(3, longestRun + 1))
  return `${fence}${toFenceLanguage(language)}\n${code.replace(/\s+$/, '')}\n${fence}`
}

const formatExecutionTime = (milliseconds: number): string => (milliseconds < 1000 ? `${Math.round(milliseconds)}ms` : `${(milliseconds / 1000).toFixed(1)}s`)

/**
 * The code of a run over its output, error output, exit code and duration. The app decides whether a block is worth drawing.
 *
 * Text: `UiTextProvider`.
 */
export const CodeExecutionBlockRenderer: React.FC<CodeExecutionBlockRendererProps> = React.memo(({ content, renderCode }) => {
  const t = useUiText()

  const hasCode = hasText(content.code)
  const hasOutput = hasText(content.output)
  const hasErrorOutput = hasText(content.errorOutput)
  const exitCode = typeof content.exitCode === 'number' ? content.exitCode : null
  const executionTimeMs = typeof content.executionTimeMs === 'number' ? content.executionTimeMs : null
  const failed = exitCode !== null && exitCode !== 0

  const meta = [exitCode !== null ? `${t('chat.messageRenderer.codeExitCode')} ${exitCode}` : null, executionTimeMs !== null ? formatExecutionTime(executionTimeMs) : null]
    .filter((part): part is string => part !== null)
    .join(' · ')
  const metaNode = meta ? (
    <span data-testid="code-execution-meta" className={cn('shrink-0 text-[0.6875rem] leading-4', failed ? 'font-medium text-destructive' : 'text-muted-foreground/80')}>
      {meta}
    </span>
  ) : null

  const outputLabel = t('chat.messageRenderer.codeOutput')
  const errorOutputLabel = t('chat.messageRenderer.codeErrorOutput')
  const hasResultPanel = hasOutput || hasErrorOutput

  return (
    <div className="space-y-2" data-testid="code-execution-block">
      {hasCode ? renderCode(toFencedCode(content.code!, content.language)) : null}
      {hasResultPanel ? (
        <div className="overflow-hidden rounded-md border border-border/60 bg-muted/20" data-testid="code-execution-result">
          <div className="flex items-center justify-between gap-2 border-b border-border/40 px-3 py-1.5">
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">{hasOutput ? outputLabel : errorOutputLabel}</span>
            {metaNode}
          </div>
          {hasOutput ? (
            <pre data-testid="code-execution-output" className="max-h-64 overflow-auto whitespace-pre-wrap break-words px-3 py-2 font-mono text-xs leading-relaxed text-foreground/85">
              {content.output}
            </pre>
          ) : null}
          {hasErrorOutput ? (
            <div className={cn(hasOutput ? 'border-t border-border/40' : undefined)}>
              {hasOutput ? <div className="px-3 pt-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-destructive">{errorOutputLabel}</div> : null}
              <pre
                data-testid="code-execution-error-output"
                className="max-h-64 overflow-auto whitespace-pre-wrap break-words bg-destructive/5 px-3 py-2 font-mono text-xs leading-relaxed text-destructive"
              >
                {content.errorOutput}
              </pre>
            </div>
          ) : null}
        </div>
      ) : metaNode ? (
        <div className="px-1">{metaNode}</div>
      ) : null}
    </div>
  )
})

CodeExecutionBlockRenderer.displayName = 'CodeExecutionBlockRenderer'
