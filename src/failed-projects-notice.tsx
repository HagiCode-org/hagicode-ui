import { AlertCircle, RefreshCw } from 'lucide-react'
import { StandardActionButton } from './standard-action-button.js'

export interface FailedProjectsNoticeLabels {
  /** The sentence for the projects named, already joined. */
  notice: (names: string) => string
  retry: string
}

export const failedProjectsNoticeLabels: FailedProjectsNoticeLabels = {
  notice: (names) => `Could not load: ${names}`,
  retry: 'Retry',
}

export interface FailedProjectsNoticeProps {
  /** The projects that could not load. Nothing is drawn when there are none. */
  projects: ReadonlyArray<{ name: string }>
  isRetrying: boolean
  onRetry: () => void
  labels?: FailedProjectsNoticeLabels
}

/** One notice for the selected projects that could not load, with one Retry for the whole selection. */
export function FailedProjectsNotice({ projects, isRetrying, onRetry, labels = failedProjectsNoticeLabels }: FailedProjectsNoticeProps) {
  if (projects.length === 0) {
    return null
  }

  const names = projects.map((project) => project.name).join(', ')

  return (
    <div role="alert" className="flex min-w-0 items-center gap-2 rounded-md bg-destructive/10 px-2 py-1.5">
      <AlertCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-xs leading-4 text-foreground">{labels.notice(names)}</p>
      <StandardActionButton
        tone="warning"
        size="sm"
        onClick={onRetry}
        disabled={isRetrying}
        loading={isRetrying}
        icon={<RefreshCw className="size-3.5" aria-hidden="true" />}
        className="h-7 shrink-0 rounded-md text-xs"
      >
        {labels.retry}
      </StandardActionButton>
    </div>
  )
}
