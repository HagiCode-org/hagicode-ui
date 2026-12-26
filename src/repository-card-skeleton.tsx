import React from 'react'
import { FolderGit2 } from 'lucide-react'
import { Skeleton } from './skeleton.js'

/**
 * A repository card while it loads: icon, name, path and badge.
 *
 * Styles: the `monospecs-repository-card` rules of the repository card.
 */
export const RepositoryCardSkeleton: React.FC<{ label?: string }> = ({ label = 'Loading repository' }) => {
  return (
    <div className="monospecs-repository-card" role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      <div className="monospecs-repository-card__content">
        {/* Icon placeholder */}
        <div className="monospecs-repository-card__icon">
          <FolderGit2 className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* Text placeholder */}
        <div className="monospecs-repository-card__text">
          <Skeleton className="h-3.5 w-24 mb-1" /> {/* name */}
          <Skeleton className="h-3 w-32" /> {/* path */}
        </div>

        {/* Badge placeholder */}
        <div className="monospecs-repository-card__badges">
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </div>
    </div>
  )
}
