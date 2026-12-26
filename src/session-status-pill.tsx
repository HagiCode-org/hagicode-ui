import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Badge } from './badge.js'
import { cn } from './utils.js'

/** The class of an icon inside the pill: spaced from the label, flush once the label is folded away. */
export const STATUS_PILL_ICON_CLASS = 'mr-1 @max-[17rem]/session-card:mr-0'

/** The spinner of a pill whose work is running. */
export function StatusPillSpinner() {
  return <Loader2 size={12} className="mr-1 animate-spin @max-[17rem]/session-card:mr-0" aria-hidden="true" />
}

/**
 * The pill every session status badge is built from. Inside a `@container/session-card` narrower than 17rem (the same
 * width at which a session card drops its project name) the label steps aside and the pill becomes a 20px round chip:
 * the icon alone, or a dot for a status with no icon. The label stays in the DOM for screen readers and as the hover
 * title, so the chip is never unnamed. Outside such a container the full pill shows at every width.
 */
export function StatusPill({ label, toneClass, icon }: { label: string; toneClass: string; icon?: ReactNode }) {
  return (
    <Badge
      variant="outline"
      title={label}
      className={cn('text-xs bg-transparent hover:bg-transparent shadow-none @max-[17rem]/session-card:size-5 @max-[17rem]/session-card:gap-0 @max-[17rem]/session-card:px-0', toneClass)}
    >
      {icon ?? <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-current @max-[17rem]/session-card:block" />}
      <span className="@max-[17rem]/session-card:sr-only">{label}</span>
    </Badge>
  )
}
