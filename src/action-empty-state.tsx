import type { ReactNode } from 'react'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from './empty.js'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

export interface ActionEmptyStateProps {
  /** The glyph shown in the icon tile above the title. */
  icon: ReactNode
  title: ReactNode
  description: ReactNode
  /** The primary action; it shows only with both `actionLabel` and `onAction`. */
  actionLabel?: string
  onAction?: () => void
  /** The secondary action; it shows only with both `secondaryActionLabel` and `onSecondaryAction`. */
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
  className?: string
}

/**
 * An empty list or gallery: an icon, a title, a line of text and up to two actions, in a dashed panel that keeps a minimum height.
 * Every word comes from a prop, so the app translates it.
 */
export function ActionEmptyState({ icon, title, description, actionLabel, onAction, secondaryActionLabel, onSecondaryAction, className }: ActionEmptyStateProps) {
  return (
    <Empty className={cn('min-h-[240px] border-border/70 bg-muted/20', className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            {actionLabel && onAction ? (
              <StandardActionButton type="button" tone="info" size="sm" onClick={onAction}>
                {actionLabel}
              </StandardActionButton>
            ) : null}
            {secondaryActionLabel && onSecondaryAction ? (
              <StandardActionButton type="button" tone="neutral" size="sm" onClick={onSecondaryAction}>
                {secondaryActionLabel}
              </StandardActionButton>
            ) : null}
          </div>
        </EmptyContent>
      ) : null}
    </Empty>
  )
}
