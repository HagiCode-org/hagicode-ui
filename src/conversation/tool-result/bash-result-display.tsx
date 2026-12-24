import React, { useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { Terminal, CheckCircle, XCircle, Clock } from 'lucide-react'
import { OutputViewSelector } from './output-view-selector.js'
import { parseToolCommandOutput } from '../command-output.js'
import { formatDuration } from '../tool-format.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolFields, getToolOutput, getToolParseSource, getToolResultText } from '../tool-access.js'
import { ToolResultCopyButton } from './tool-result-primitives.js'

interface BashResultDisplayProps {
  tool: ToolCall
}

/**
 * BashResultDisplay - Specialized display for Bash tool results.
 *
 * Shows command execution with:
 * - Command syntax highlighting
 * - Execution duration
 * - Working directory display
 * - Tabbed output view (Formatted Output / Raw JSON)
 * - Copy command functionality
 */
export const BashResultDisplay: React.FC<BashResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [copied, setCopied] = React.useState(false)

  // Canonical command; the working directory is an extra input key.
  const command = getToolFields(tool).command
  const cwd = typeof tool.input?.cwd === 'string' ? tool.input.cwd : undefined

  // Parse the typed output (its structured payload, or its text) with the shared parser
  const parseSource = getToolParseSource(tool)
  const readableText = getToolResultText(tool)
  const extractedOutput = useMemo(() => {
    return parseToolCommandOutput(parseSource, readableText)
  }, [parseSource, readableText])

  // The exit code comes from the normalized structured result when it carries one, otherwise from the parsed output.
  const structured = getToolOutput(tool)?.structured
  const structuredExitCode = structured && typeof structured === 'object' ? (structured as Record<string, unknown>).exitCode : undefined
  const exitCode = typeof structuredExitCode === 'number' ? structuredExitCode : extractedOutput.exitCode

  // Parse command for syntax highlighting
  const parsedCommand = useMemo(() => {
    if (!command) return null

    // Command variant types for theme-based coloring
    type CommandVariant = 'primary' | 'secondary' | 'accent' | 'muted'

    // Simplified command patterns using theme variants
    const commandPatterns: Record<string, { variant: CommandVariant }> = {
      npm: { variant: 'secondary' },
      yarn: { variant: 'primary' },
      pnpm: { variant: 'accent' },
      git: { variant: 'accent' },
      docker: { variant: 'primary' },
      kubectl: { variant: 'primary' },
      python: { variant: 'primary' },
      python3: { variant: 'primary' },
      node: { variant: 'primary' },
      curl: { variant: 'primary' },
      wget: { variant: 'primary' },
      go: { variant: 'accent' },
      rustc: { variant: 'accent' },
      cargo: { variant: 'accent' },
      // Default to muted for shell commands
      shell: { variant: 'muted' },
      bash: { variant: 'muted' },
      sh: { variant: 'muted' },
      zsh: { variant: 'muted' },
      fish: { variant: 'muted' },
      powershell: { variant: 'primary' },
      pwsh: { variant: 'primary' },
    }

    // Helper function to get color classes from variant
    const getVariantStyle = (variant: CommandVariant) => {
      const variantMap = {
        primary: { color: 'text-primary-text', bg: 'bg-primary/10' },
        secondary: { color: 'text-secondary', bg: 'bg-secondary/10' },
        accent: { color: 'text-accent', bg: 'bg-accent/10' },
        muted: { color: 'text-muted-foreground', bg: 'bg-muted' },
      }
      return variantMap[variant]
    }

    // Find the command (first word)
    const parts = command.trim().split(/\s+/)
    const cmd = parts[0]?.toLowerCase()
    const variant = commandPatterns[cmd]?.variant || 'muted'

    return {
      command: cmd || '',
      args: parts.slice(1).join(' '),
      style: getVariantStyle(variant),
    }
  }, [command])

  // Handle copy command
  const handleCopyCommand = async () => {
    if (command) {
      try {
        await navigator.clipboard.writeText(command)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy:', err)
      }
    }
  }

  // Status display
  const getStatusDisplay = () => {
    const status = resolveToolCallStatus(tool)

    if (status === 'running') {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
          <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
          {t('chat.toolResults.bash.running')}
        </div>
      )
    }

    const isError = hasToolCallError(tool)

    if (isError) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
          <XCircle className="w-4 h-4" />
          {t('chat.toolResults.bash.failed')} {exitCode !== undefined && t('chat.toolResults.bash.exitCodeSuffix', { code: exitCode })}
        </div>
      )
    }

    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary-text text-sm font-medium">
        <CheckCircle className="w-4 h-4" />
        {t('chat.toolResults.bash.success')} {exitCode !== undefined && t('chat.toolResults.bash.exitCodeSuffix', { code: exitCode })}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Status Badge */}
      {getStatusDisplay()}

      {/* Command Display */}
      {command && parsedCommand && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>{t('chat.toolResults.bash.command')}:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex-1 font-mono text-sm px-4 py-3 rounded-lg ${parsedCommand.style.bg} border border-border`}>
              <span className={`font-semibold ${parsedCommand.style.color}`}>{parsedCommand.command}</span>
              {parsedCommand.args && <span className="text-card-foreground"> {parsedCommand.args}</span>}
            </div>
            <ToolResultCopyButton copied={copied} onClick={handleCopyCommand} ariaLabel={t('chat.toolResults.bash.copyCommandToClipboard')} className="h-10 w-10" />
          </div>
        </div>
      )}

      {/* Working Directory */}
      {cwd && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium">{t('chat.toolResults.bash.workingDirectory')}:</span>
          <code className="bg-muted px-2 py-0.5 rounded text-xs">{cwd}</code>
        </div>
      )}

      {/* Execution Duration */}
      {tool.startTime && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>
            {t('chat.toolResults.common.duration')}: {formatDuration(tool.startTime, tool.endTime)}
          </span>
        </div>
      )}

      {/* Output Section with Tabbed Interface */}
      <OutputViewSelector tool={tool} extractedOutput={extractedOutput} />
    </div>
  )
})

BashResultDisplay.displayName = 'BashResultDisplay'
