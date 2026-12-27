import type { ReactNode } from 'react'
import { Skeleton } from './skeleton.js'
import { cn } from './utils.js'

export interface ProjectCardMetaProps {
  /** The status is on its way. */
  isLoading?: boolean
  /** Why there is no status, in a few words. */
  message?: string | null
  /** The main repository's dirty and sync mark. */
  status?: ReactNode
  /** The sub-repositories: how many of them have uncommitted changes. */
  subRepositories?: {
    uncommitted: number
    total: number
    /** The short word before the counts. */
    label: string
    ariaLabel: string
  } | null
}

/**
 * The second line of a project card: loading, a message, or the status with the sub-repository count. It always reserves
 * its height, so a card does not jump when its status arrives.
 */
export function ProjectCardMeta({ isLoading = false, message, status, subRepositories }: ProjectCardMetaProps) {
  let content: ReactNode = null

  if (isLoading) {
    content = <Skeleton className="h-3 w-28 rounded-full" aria-hidden="true" />
  } else if (message) {
    content = <span className="text-muted-foreground">{message}</span>
  } else if (status) {
    content = (
      <>
        {status}
        {subRepositories && subRepositories.total > 0 && (
          <span className={cn('shrink-0 font-medium tabular-nums', subRepositories.uncommitted > 0 ? 'text-destructive' : 'text-muted-foreground')} aria-label={subRepositories.ariaLabel}>
            {subRepositories.label} {subRepositories.uncommitted}/{subRepositories.total}
          </span>
        )}
      </>
    )
  }

  return <div className="mt-0.5 flex min-h-4 min-w-0 items-center gap-2 text-xs">{content}</div>
}
