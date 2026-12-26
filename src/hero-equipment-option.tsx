import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from './utils.js'

export type HeroEquipmentOptionProps = {
  name: string
  /** A second line. Not shown when it only repeats the name. */
  detail?: string
  selected: boolean
  disabled?: boolean
  /** Called only when the option is not selected: picking the equipped item again must not reset it. */
  onPick: () => void
  /** The picture of the item. Decorative: the name is beside it. */
  icon: ReactNode
  /** A mark after the name, such as a beta badge. */
  badge?: ReactNode
  'data-testid'?: string
}

/** One item of an equipment inventory, as a toggle button. */
export function HeroEquipmentOption({ name, detail, selected, disabled, onPick, icon, badge, 'data-testid': testId }: HeroEquipmentOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      title={detail ? `${name} · ${detail}` : name}
      data-testid={testId}
      className={cn(
        'hero-loadout-option flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60',
        selected ? 'border-primary/60 bg-primary/10' : 'border-border/60 bg-background hover:border-primary/40 hover:bg-muted/40',
      )}
      onClick={() => {
        if (!selected) onPick()
      }}
    >
      <span aria-hidden="true" className="shrink-0">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium">{name}</span>
          {badge}
        </span>
        {detail && detail !== name ? <span className="block truncate text-xs text-muted-foreground">{detail}</span> : null}
      </span>
      {selected ? <Check className="hero-loadout-option-check size-4 shrink-0 text-primary-text" aria-hidden="true" /> : null}
    </button>
  )
}
