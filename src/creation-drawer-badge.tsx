import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './utils.js'

/** The pill that carries a creation drawer's identity in its header. Its border is `--creation-badge-border`, or a tint of `--primary`. */
export const CREATION_BADGE_CLASS_NAME = 'inline-flex items-center gap-2 rounded-full border border-[color:var(--creation-badge-border,color-mix(in_oklab,var(--primary)_80%,transparent))] bg-background/70 px-3 py-1 text-xs font-medium text-foreground'

export interface CreationDrawerBadgeProps {
  /** Lucide icon drawn before the label. */
  icon: LucideIcon
  children: ReactNode
}

/** Header pill of a creation drawer: an icon and a label in a rounded pill. */
export function CreationDrawerBadge({ icon: Icon, children }: CreationDrawerBadgeProps) {
  return (
    <div className={cn(CREATION_BADGE_CLASS_NAME, 'min-w-0 max-w-full')}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 truncate">{children}</span>
    </div>
  )
}
