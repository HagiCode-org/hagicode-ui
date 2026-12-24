import type { ReactNode } from 'react'
import { cn } from './utils.js'

export interface SettingsPageHeaderProps {
  /** Page-level description shown above the tab's cards. */
  description: ReactNode
  /** Tab-wide actions (for example Save and Cancel) at the trailing edge; they wrap below the text on narrow widths. */
  actions?: ReactNode
  className?: string
}

/**
 * Shared intro for a settings tab. The config panel header already shows the tab icon and title,
 * so this renders the description (and optional actions) only: no eyebrow, no second title.
 */
export function SettingsPageHeader({ description, actions, className }: SettingsPageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-x-4 gap-y-3', className)}>
      <p className="min-w-0 max-w-3xl flex-1 basis-64 text-sm text-muted-foreground">{description}</p>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}
