import { useUiText } from '../ui-text.js'
import { AlertTriangle, CheckCircle2, Circle, CircleDashed, CircleMinus, Lock, type LucideIcon } from 'lucide-react'
import { cn } from '../utils.js'
import { hasZeroTasksWarning, type OpenSpecArtifact, type OpenSpecArtifactSource, type OpenSpecChangeTaskProgress } from './openspec-change.js'

export interface OpenSpecArtifactListProps {
  artifacts: OpenSpecArtifact[]
  /** Where the list came from; the label tells a CLI answer from the file-based fallback. */
  artifactSource?: OpenSpecArtifactSource
  /** Change-level task progress; the counts row and the zero-task warning come from it. */
  taskProgress?: OpenSpecChangeTaskProgress
  className?: string
}

const KNOWN_STATUSES = ['done', 'ready', 'blocked', 'missing', 'skipped'] as const

type KnownStatus = (typeof KNOWN_STATUSES)[number]

const STATUS_ICONS: Record<KnownStatus, { icon: LucideIcon; className: string }> = {
  done: { icon: CheckCircle2, className: 'text-[var(--status-success)]' },
  ready: { icon: CircleDashed, className: 'text-[var(--status-info)]' },
  blocked: { icon: Lock, className: 'text-[var(--status-warning)]' },
  missing: { icon: Circle, className: 'text-muted-foreground' },
  skipped: { icon: CircleMinus, className: 'text-muted-foreground' },
}

const isKnownStatus = (status: string): status is KnownStatus => (KNOWN_STATUSES as readonly string[]).includes(status)

/**
 * The artifact list both OpenSpec pages show: one row per artifact with its state, output path and the dependencies it is
 * still waiting for, a label saying whether the list came from the OpenSpec CLI or from the change's files, the task counts
 * and, when a task file holds no checkbox, the zero-task warning. Nothing renders when there is nothing to show.
 */
export function OpenSpecArtifactList({ artifacts, artifactSource, taskProgress, className }: OpenSpecArtifactListProps) {
  const t = useUiText()
  const zeroTasks = hasZeroTasksWarning(taskProgress?.warnings)

  if (artifacts.length === 0 && !taskProgress) {
    return null
  }

  return (
    <section aria-label={t('proposal.openSpecChange.artifactsLabel')} className={cn('flex flex-col gap-2 text-xs', className)} data-testid="openspec-artifact-list">
      {artifacts.length > 0 ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-foreground">{t('proposal.openSpecChange.artifactsLabel')}</h3>
            {artifactSource ? (
              <span
                className={cn('inline-flex items-center gap-1 rounded border px-1.5 py-0.5', artifactSource === 'CLI' ? 'border-[color-mix(in_oklab,var(--status-success)_40%,transparent)] text-[var(--status-success)]' : 'border-border text-muted-foreground')}
                title={t(artifactSource === 'CLI' ? 'proposal.openSpecChange.sourceHint.cli' : 'proposal.openSpecChange.sourceHint.files')}
                data-source={artifactSource}
              >
                {artifactSource === 'CLI' ? <CheckCircle2 aria-hidden className="h-3 w-3" /> : null}
                {t(artifactSource === 'CLI' ? 'proposal.openSpecChange.source.cli' : 'proposal.openSpecChange.source.files')}
              </span>
            ) : null}
          </div>
          <ul className="flex flex-col gap-1">
            {artifacts.map((artifact) => {
              const known = isKnownStatus(artifact.status) ? artifact.status : undefined
              const Icon = known ? STATUS_ICONS[known].icon : Circle
              return (
                <li key={artifact.id} className="grid grid-cols-[auto_minmax(4rem,auto)_minmax(0,1fr)_auto] items-center gap-2" data-artifact-id={artifact.id} data-status={artifact.status}>
                  <Icon aria-hidden className={cn('h-3.5 w-3.5', known ? STATUS_ICONS[known].className : 'text-muted-foreground')} />
                  <span className="font-medium text-foreground">{artifact.id}</span>
                  <span className="truncate font-mono text-muted-foreground" title={artifact.outputPath}>
                    {artifact.outputPath}
                  </span>
                  <span className="whitespace-nowrap text-muted-foreground">
                    {known ? t(`proposal.openSpecChange.status.${known}`) : artifact.status}
                    {artifact.missingDeps.length > 0 ? <> · {t('proposal.openSpecChange.needs', { deps: artifact.missingDeps.join(', ') })}</> : null}
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}
      {taskProgress ? (
        <p className="text-muted-foreground" data-testid="openspec-task-counts">
          {t('proposal.openSpecChange.taskCounts', { completed: taskProgress.completed, total: taskProgress.total })}{' '}
          {t('proposal.openSpecChange.taskRemaining', { count: taskProgress.remaining })}
        </p>
      ) : null}
      {zeroTasks ? (
        <p role="status" className="flex items-start gap-1.5 rounded border border-[color-mix(in_oklab,var(--status-warning)_40%,transparent)] bg-[color-mix(in_oklab,var(--status-warning)_10%,transparent)] px-2 py-1.5 text-foreground" data-testid="openspec-zero-tasks-warning">
          <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning)]" />
          {t('proposal.openSpecChange.zeroTasksWarning')}
        </p>
      ) : null}
    </section>
  )
}
