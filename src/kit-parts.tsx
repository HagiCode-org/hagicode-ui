import { Lock } from 'lucide-react'

import { Badge } from './badge.js'
import { SkillKitIcon } from './skill-icon.js'
import { cn } from './utils.js'

/**
 * The marker of a kit everybody loads. It says the kit's reach; the setting cannot be changed from here, so the marker is
 * never a button.
 */
export function KitGlobalMarker({ label = 'Loaded by every Hero' }: { label?: string }) {
  return (
    <Badge variant="info" className="shrink-0 rounded-full px-2 py-0 text-[0.6875rem]" data-testid="hero-loadout-kit-global-marker">
      {label}
    </Badge>
  )
}

/** Each segment counts one slot. The fill eases with `hero-loadout.css`. */
export function KitSlotMeter({
  used,
  max = 10,
  compact = false,
  label = (count, limit) => `${count} of ${limit} kit slots used`,
}: {
  used: number
  max?: number
  compact?: boolean
  label?: (used: number, max: number) => string
}) {
  return (
    <span role="img" aria-label={label(used, max)} className={compact ? 'flex items-center gap-1.5' : 'inline-flex items-center gap-2'} data-testid={compact ? undefined : 'hero-loadout-kit-meter'}>
      <span className="flex min-w-0 flex-1 gap-0.5" aria-hidden="true">
        {Array.from({ length: max }, (_, index) => (
          <span key={index} className={cn('hero-kit-seg rounded-full bg-border', compact ? 'h-1 flex-1' : 'h-1.5 w-2')} data-on={index < used || undefined} />
        ))}
      </span>
      <span className={cn('text-xs leading-none tabular-nums', !compact && 'text-muted-foreground')} aria-hidden="true">
        {used}/{max}
      </span>
    </span>
  )
}

/** A kit's power bar and its active count: how much of what the kit holds is switched on. */
export function KitPowerBar({ active, total, label = (on, all) => `Skills ${on}/${all} active` }: { active: number; total: number; label?: (active: number, total: number) => string }) {
  const ratio = total === 0 ? 0 : active / total
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <span className="h-1 w-10 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <span className="hero-kit-power block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${ratio})` }} />
      </span>
      <span className="text-xs leading-5 text-muted-foreground tabular-nums">{label(active, total)}</span>
    </span>
  )
}

export type KitFrameState = 'equipped' | 'core' | 'available'

const FRAME_CLASS: Record<KitFrameState, string> = {
  equipped: 'border-primary/60 bg-primary/10',
  core: 'border-primary/40 bg-primary/[0.06]',
  available: 'border-border bg-muted/40',
}

const FRAME_SIZE = {
  sm: { box: 'size-10', icon: 'sm', iconClass: undefined },
  md: { box: 'size-12', icon: 'md', iconClass: undefined },
  lg: { box: 'size-16', icon: 'lg', iconClass: 'size-12 text-base' },
} as const

export type KitFrameProps = {
  name: string
  icon?: string
  state: KitFrameState
  size?: keyof typeof FRAME_SIZE
  /** The slot number on the corner; none for a kit that takes no slot. */
  slot?: number | null
  dim?: boolean
}

/**
 * The picture of a kit in an equipment frame, like an item in an inventory: the frame is tinted once the kit is equipped, the
 * slot number sits on its corner, and the core kit carries a lock. The picture is decorative; the name is always next to it.
 */
export function KitFrame({ name, icon, state, size = 'md', slot, dim }: KitFrameProps) {
  const spec = FRAME_SIZE[size]
  return (
    <span className={cn('hero-kit-frame relative inline-flex shrink-0 items-center justify-center rounded-lg border', spec.box, FRAME_CLASS[state])} data-state={state}>
      <SkillKitIcon name={name} icon={icon} size={spec.icon} className={cn(spec.iconClass, dim && 'opacity-60')} />
      {slot ? (
        <span className="absolute -right-1.5 -bottom-1.5 rounded-md bg-primary px-1 font-mono text-xs leading-4 text-primary-foreground tabular-nums" data-testid="hero-kit-frame-slot">
          {String(slot).padStart(2, '0')}
        </span>
      ) : null}
      {state === 'core' ? (
        <span className="absolute -right-1.5 -bottom-1.5 grid size-4 place-items-center rounded-md border border-border bg-background text-muted-foreground">
          <Lock className="size-2.5" aria-hidden="true" />
        </span>
      ) : null}
    </span>
  )
}

const PLUS_CLASS = 'font-mono text-[color-mix(in_oklab,var(--primary)_60%,var(--foreground))]'

export type KitEffectSkill = { id: string; name: string; active: boolean }

/**
 * What a kit does, as the stat lines of an item: one "+ skill" line per skill, the ones that are on first.
 * `lines` lists up to `limit` skills and a "+N" for the rest; `inline` runs them into one truncated line. A kit whose skills
 * are not known yet says how many it lists instead.
 */
export function KitEffects({
  skills,
  total,
  limit = 2,
  variant = 'lines',
  totalLabel = (count) => `Skills ${count}`,
}: {
  skills: readonly KitEffectSkill[]
  total: number
  limit?: number
  variant?: 'lines' | 'inline'
  totalLabel?: (total: number) => string
}) {
  if (skills.length === 0) {
    return <p className="truncate text-xs leading-5 text-muted-foreground">{totalLabel(total)}</p>
  }

  const ordered = [...skills.filter((skill) => skill.active), ...skills.filter((skill) => !skill.active)]
  const shown = ordered.slice(0, limit)
  const hidden = skills.length - shown.length

  if (variant === 'inline') {
    return (
      <p className="truncate text-xs leading-5 text-muted-foreground" data-testid="hero-kit-effects">
        <span className={PLUS_CLASS}>+ </span>
        {shown.map((skill) => skill.name).join(' · ')}
        {hidden > 0 ? <span className="font-mono"> +{hidden}</span> : null}
      </p>
    )
  }

  return (
    <ul className="min-w-0 space-y-0.5" data-testid="hero-kit-effects">
      {shown.map((skill, index) => (
        <li key={skill.id} className="flex min-w-0 items-baseline gap-1.5 text-xs leading-5 text-muted-foreground">
          <span className={PLUS_CLASS} aria-hidden="true">
            +
          </span>
          <span className="truncate">{skill.name}</span>
          {hidden > 0 && index === shown.length - 1 ? <span className="shrink-0 font-mono">+{hidden}</span> : null}
        </li>
      ))}
    </ul>
  )
}
