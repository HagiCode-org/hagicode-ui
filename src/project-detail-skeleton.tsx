import React from 'react'
import { Skeleton } from './skeleton.js'

export interface ProjectDetailSkeletonProps {
  showTabs?: boolean
  /** Accessible name of the loading region. */
  label?: string
}

/** A project's detail panel while it loads: title, description, path, content blocks and the tab row. */
export const ProjectDetailSkeleton: React.FC<ProjectDetailSkeletonProps> = ({ showTabs = true, label = 'Loading project details' }) => {
  return (
    <div className="h-full flex flex-col" role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      {/* Card Container */}
      <div className="flex-1 m-0 shadow-none border-none rounded-none">
        <div className="flex-1 overflow-hidden p-0">
          <div className="space-y-4 3xl:p-6 p-4">
            {/* Title Skeleton */}
            <Skeleton className="h-8 w-64" />

            {/* Description Skeleton */}
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />

            {/* Path Skeleton */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>

            {/* Content Area Skeleton */}
            <div className="space-y-3 pt-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-16 w-3/4" />
            </div>
          </div>

          {/* Tabs Skeleton */}
          {showTabs && (
            <div className="border-t border-border">
              <div className="flex items-center gap-4 3xl:px-6 py-2 px-4">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
