import React, { useState, useMemo } from 'react'
import { useUiText } from '../../ui-text.js'
import { Target, Clock, Loader2, CheckCircle, XCircle, ChevronDown, ChevronRight } from 'lucide-react'
import { Button } from '../../button.js'
import { Progress } from '../../progress.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../collapsible.js'
import { formatDuration, countLines } from '../tool-format.js'
import type { ToolCall } from '../tool-types.js'
import { hasToolCallError, resolveToolCallStatus } from '../tool-status.js'
import { getToolErrorText, getToolResultText } from '../tool-access.js'
import { getToolResultPanelClassName } from './tool-result-primitives.js'

interface TaskResultDisplayProps {
  tool: ToolCall
}

interface Subtask {
  name: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
}

/**
 * TaskResultDisplay - Specialized display for Task tool results.
 *
 * Shows agent task execution with:
 * - Task description
 * - Progress indicator (if available)
 * - Expandable output logs
 * - Subtask status (if available)
 * - Execution duration
 */
export const TaskResultDisplay: React.FC<TaskResultDisplayProps> = React.memo(({ tool }) => {
  const t = useUiText()
  const [outputExpanded, setOutputExpanded] = useState(false)
  const [subtasksExpanded, setSubtasksExpanded] = useState(false)

  // Extract task information from input/result
  const description = tool.input?.description as string | undefined
  const subagentType = tool.input?.subagent_type as string | undefined

  // Parse result for progress and subtasks
  const taskInfo = useMemo(() => {
    const resultStr = getToolResultText(tool)

    // Try to extract progress percentage from result
    const progressMatch = resultStr.match(/progress[:\s]*(\d+)%?/i)
    const progress = progressMatch ? parseInt(progressMatch[1], 10) : undefined

    // Try to extract subtasks from result (format: "* [x] Task name" or "- [ ] Task name")
    const subtaskMatches = resultStr.matchAll(/^\s*[-*]\s*\[(x| )\]\s*(.+)$/gim)
    const subtasks: Subtask[] = Array.from(subtaskMatches).map((match) => ({
      status: match[1] === 'x' ? 'completed' : 'pending',
      name: match[2].trim(),
    }))

    return {
      progress,
      subtasks: subtasks.length > 0 ? subtasks : undefined,
      outputLines: countLines(resultStr),
    }
  }, [tool])

  // Determine progress based on status
  const displayProgress = useMemo(() => {
    if (taskInfo.progress !== undefined) return taskInfo.progress
    const status = resolveToolCallStatus(tool)
    if (status === 'completed') return 100
    if (status === 'running') return 50 // Indeterminate running
    return 0
  }, [taskInfo.progress, tool])

  const resolvedStatus = resolveToolCallStatus(tool)
  const isRunning = resolvedStatus === 'running'

  // Status indicator
  const getStatusBadge = () => {
    switch (resolvedStatus) {
      case 'running':
        return (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('chat.toolResults.task.running', { progress: displayProgress })}
          </div>
        )
      case 'completed':
        return (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary-text text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            {t('chat.toolResults.task.completed')}
          </div>
        )
      case 'failed':
        return (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
            <XCircle className="w-4 h-4" />
            {t('chat.toolResults.task.failed')}
          </div>
        )
      default:
        return null
    }
  }

  // Get subtask icon
  const getSubtaskIcon = (status: Subtask['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-primary-text flex-shrink-0" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />
      case 'in_progress':
        return <Loader2 className="w-4 h-4 text-accent animate-spin flex-shrink-0" />
      default:
        return <div className="w-4 h-4 border-2 border-border rounded-full flex-shrink-0" />
    }
  }

  // Calculate completed subtasks
  const completedSubtasks = useMemo(() => {
    if (!taskInfo.subtasks) return { completed: 0, total: 0 }
    return {
      completed: taskInfo.subtasks.filter((s) => s.status === 'completed').length,
      total: taskInfo.subtasks.length,
    }
  }, [taskInfo.subtasks])

  return (
    <div className="space-y-4">
      {/* Task Header */}
      <div className="flex items-start gap-3">
        <Target className="w-5 h-5 text-primary-text flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 space-y-2">
          {/* Task Description */}
          {description && (
            <div>
              <p className="text-sm font-medium text-foreground">{description}</p>
              {subagentType && <p className="text-xs text-muted-foreground">{t('chat.toolResults.task.agent', { agent: subagentType })}</p>}
            </div>
          )}

          {/* Status Badge */}
          {getStatusBadge()}
        </div>
      </div>

      {/* Progress Bar */}
      {(isRunning || displayProgress > 0) && (
        <div className="space-y-2">
          <Progress value={displayProgress} className="h-2" />
          <p className="text-xs text-muted-foreground text-center">{t('chat.toolResults.task.progressComplete', { progress: displayProgress })}</p>
        </div>
      )}

      {/* Execution Time */}
      {tool.startTime && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>{t('chat.toolResults.task.started', { value: new Date(tool.startTime).toLocaleString() })}</span>
          {tool.endTime && (
            <>
              <span className="mx-2">•</span>
              <span>{t('chat.toolResults.task.duration', { value: formatDuration(tool.startTime, tool.endTime) })}</span>
            </>
          )}
          {!tool.endTime && isRunning && (
            <>
              <span className="mx-2">•</span>
              <span>{t('chat.toolResults.task.elapsed', { value: formatDuration(tool.startTime) })}</span>
            </>
          )}
        </div>
      )}

      {/* Output Section */}
      {getToolResultText(tool) && (
        <Collapsible open={outputExpanded} onOpenChange={setOutputExpanded}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-start text-card-foreground hover:bg-muted">
              {outputExpanded ? <ChevronDown className="w-4 h-4 mr-2" /> : <ChevronRight className="w-4 h-4 mr-2" />}
              {t('chat.toolResults.task.output', { count: taskInfo.outputLines })}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className={`rounded-lg border p-4 max-h-96 overflow-auto ${hasToolCallError(tool) ? 'bg-destructive/10 border-destructive/20' : 'bg-muted border-border'}`}>
              <pre className="text-sm whitespace-pre-wrap">{getToolResultText(tool)}</pre>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Subtasks Section */}
      {taskInfo.subtasks && taskInfo.subtasks.length > 0 && (
        <Collapsible open={subtasksExpanded} onOpenChange={setSubtasksExpanded}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-start text-card-foreground hover:bg-muted">
              {subtasksExpanded ? <ChevronDown className="w-4 h-4 mr-2" /> : <ChevronRight className="w-4 h-4 mr-2" />}
              {t('chat.toolResults.task.subtasks', {
                completed: completedSubtasks.completed,
                total: completedSubtasks.total,
              })}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="space-y-2">
              {taskInfo.subtasks.map((subtask, index) => (
                <div key={index} className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted">
                  {getSubtaskIcon(subtask.status)}
                  <span className="text-sm text-foreground">{subtask.name}</span>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Error Display */}
      {hasToolCallError(tool) && getToolErrorText(tool) && (
        <div className={`${getToolResultPanelClassName('destructive')} p-4`}>
          <p className="text-sm text-destructive font-medium mb-1">{t('chat.toolResults.common.errorDetails')}:</p>
          <pre className="text-sm text-destructive/90 whitespace-pre-wrap overflow-auto max-h-40">{getToolErrorText(tool)}</pre>
        </div>
      )}
    </div>
  )
})

TaskResultDisplay.displayName = 'TaskResultDisplay'
