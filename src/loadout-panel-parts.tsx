import { Check, Lock } from 'lucide-react'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import { Badge } from './badge.js'
import { Button } from './button.js'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import type { LoadoutStationStatus } from './loadout-status.js'
import { cn } from './utils.js'

export type { LoadoutStationStatus }

/** True for ~700 ms after a section goes from not-ready to ready while it is shown. Never on first render. */
export function useLanded(status: LoadoutStationStatus): boolean {
  const previous = useRef(status)
  const [landed, setLanded] = useState(false)

  useEffect(() => {
    const was = previous.current
    previous.current = status
    if (status !== 'ready' || was === 'ready') {
      setLanded(false)
      return undefined
    }

    setLanded(true)
    const timer = window.setTimeout(() => setLanded(false), 700)
    return () => window.clearTimeout(timer)
  }, [status])

  return landed
}

/** The round state mark of a station. Its animation is in `hero-loadout.css`. */
export function StatusPip({ status, landed, label, className }: { status: LoadoutStationStatus; landed: boolean; label: string; className?: string }) {
  return (
    <span
      className={cn(
        'hero-loadout-pip relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border',
        status === 'ready' && 'border-[var(--validation-success-border)] bg-[var(--validation-success-bg)] text-[var(--validation-success-text)]',
        (status === 'missing' || status === 'attention') && 'border-[var(--validation-warning-border)] bg-[var(--validation-warning-bg)] text-[var(--validation-warning-text)]',
        (status === 'blocked' || status === 'locked') && 'border-border bg-muted/50 text-muted-foreground',
        status === 'empty' && 'border-dashed border-border text-transparent',
        className,
      )}
      data-landed={landed ? 'true' : undefined}
      data-status={status}
      data-testid="hero-loadout-pip"
    >
      {status === 'ready' ? <Check className="size-2.5" strokeWidth={3} aria-hidden="true" /> : null}
      {status === 'missing' || status === 'attention' ? <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {status === 'blocked' || status === 'locked' ? <Lock className="size-2.5" aria-hidden="true" /> : null}
      <span className="sr-only">{label}</span>
    </span>
  )
}

export type LoadoutSectionState = { status: LoadoutStationStatus; statusLabel: string; landed: boolean }

/** The container tells each section's header how its station is doing, so the forms inside need no status prop. */
export const LoadoutSectionContext = createContext<LoadoutSectionState | null>(null)

export type LoadoutPanelHeaderProps = {
  title: string
  /** Rendered inside a keyboard-focusable help trigger beside the title; the header stays quiet without it. */
  help?: ReactNode
  helpLabel?: string
  /** `required` shows the Required badge, `optional` shows nothing: optional is the default state of a station. */
  required?: boolean
  requiredLabel?: string
  actions?: ReactNode
}

export function LoadoutPanelHeader({ title, help, helpLabel, required = false, requiredLabel = 'Required', actions }: LoadoutPanelHeaderProps) {
  const section = useContext(LoadoutSectionContext)

  return (
    <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
      <div className="flex min-w-0 items-center gap-1.5">
        {section ? <StatusPip status={section.status} landed={section.landed} label={section.statusLabel} /> : null}
        <h3 className="truncate text-base font-semibold leading-tight text-foreground">{title}</h3>
        {help ? <InlineHelpTooltip label={helpLabel ?? title} content={help} /> : null}
        {required ? <Badge variant="outline">{requiredLabel}</Badge> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-1.5">{actions}</div> : null}
    </div>
  )
}

export type LoadoutNoticeProps = {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  testId?: string
}

/** A panel that cannot be edited yet says why and offers the one step that unblocks it. */
export function LoadoutNotice({ title, description, actionLabel, onAction, testId }: LoadoutNoticeProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-dashed border-border/70 bg-muted/20 px-4 py-4" data-testid={testId}>
      <Lock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-56 space-y-0.5">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {actionLabel && onAction ? (
        <Button type="button" size="sm" variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}

/** Divider-led sub-section inside a panel: the panel is the only bordered surface, sections use a rule. */
export function LoadoutSection({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('space-y-3 border-t border-border/60 pt-4', className)}>
      <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
      {children}
    </section>
  )
}
