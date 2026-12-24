import { Loader2, CheckCircle2, XCircle } from 'lucide-react'

/**
 * Tool lifecycle status types representing the execution state of a tool.
 */
export type ToolLifecycleStatus = 'running' | 'completed' | 'failed'

export interface SummaryPresentationConfig {
  /** Summary-first tone metadata used by tool-call summary surfaces */
  tone: ToolLifecycleStatus
  /** Container styling for inline cards, overflow items, and summary headers */
  containerClassName: string
  /** Interactive hover/focus treatment for clickable summary surfaces */
  interactiveClassName: string
  /** Badge styling when summary-first surfaces show a text label */
  statusBadgeClassName: string
  /** Summary text styling for the lifecycle tone */
  summaryClassName: string
  /** Secondary metadata styling for time labels and hints */
  metaTextClassName: string
  /** Optional accessibility role for emphasized summaries */
  summaryRole?: 'alert'
}

/**
 * Configuration interface for tool status display.
 * Defines how each status should be rendered including localization, colors, icons, and animations.
 */
export interface StatusConfig {
  /** i18n translation key for the status label */
  i18nKey: string
  /** Badge variant for styling */
  variant: 'default' | 'secondary' | 'destructive'
  /** Lucide React icon component */
  icon: React.ComponentType<{ className?: string }>
  /** Whether the status should have animation */
  animated: boolean
  /** Summary presentation metadata of a tool call */
  summaryPresentation: SummaryPresentationConfig
}

/**
 * Centralized configuration for tool execution status display.
 * Maps lifecycle status to display configuration including localized labels, colors, icons, and animations.
 *
 * @example
 * const config = TOOL_STATUS_CONFIG.running;
 * // config.i18nKey = "session.toolStatus.running"
 * // config.variant = "default" (blue/primary)
 * // config.icon = Loader2
 * // config.animated = true
 */
export const TOOL_STATUS_CONFIG: Record<ToolLifecycleStatus, StatusConfig> = {
  running: {
    i18nKey: 'session.toolStatus.running',
    variant: 'default',
    icon: Loader2,
    animated: true,
    summaryPresentation: {
      tone: 'running',
      containerClassName: 'border-sky-600 dark:border-sky-400 bg-sky-500/5',
      interactiveClassName: 'hover:border-[color-mix(in_oklab,var(--status-info)_40%,transparent)] hover:bg-[color-mix(in_oklab,var(--status-info)_10%,transparent)]',
      statusBadgeClassName: 'border-sky-600 dark:border-sky-400 bg-sky-500/10 text-sky-800 dark:text-sky-200',
      summaryClassName: 'text-sky-950 dark:text-sky-50',
      metaTextClassName: 'text-sky-800 dark:text-sky-200/80',
    },
  },
  completed: {
    i18nKey: 'session.toolStatus.completed',
    variant: 'secondary',
    icon: CheckCircle2,
    animated: false,
    summaryPresentation: {
      tone: 'completed',
      containerClassName: 'border-emerald-700 dark:border-emerald-400 bg-emerald-500/5',
      interactiveClassName: 'hover:border-[color-mix(in_oklab,var(--status-success)_40%,transparent)] hover:bg-[color-mix(in_oklab,var(--status-success)_10%,transparent)]',
      statusBadgeClassName: 'border-emerald-700 dark:border-emerald-400 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
      summaryClassName: 'text-emerald-950 dark:text-emerald-50',
      metaTextClassName: 'text-emerald-800 dark:text-emerald-200/80',
    },
  },
  failed: {
    i18nKey: 'session.toolStatus.failed',
    variant: 'destructive',
    icon: XCircle,
    animated: false,
    summaryPresentation: {
      tone: 'failed',
      containerClassName: 'border-destructive/35 bg-destructive/10',
      interactiveClassName: 'hover:border-destructive/50 hover:bg-destructive/20',
      statusBadgeClassName: 'border-destructive/25 bg-destructive/10 text-destructive',
      summaryClassName: 'text-destructive',
      metaTextClassName: 'text-destructive/80',
      summaryRole: 'alert',
    },
  },
}

/**
 * Helper function to get status configuration by status value.
 * @param status - The tool lifecycle status
 * @returns Status configuration object
 */
export function getStatusConfig(status: ToolLifecycleStatus): StatusConfig {
  return TOOL_STATUS_CONFIG[status]
}
