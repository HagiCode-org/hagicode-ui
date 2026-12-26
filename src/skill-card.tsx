import { Check, Layers, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { Badge } from './badge.js'
import { SkillIcon } from './skill-icon.js'
import { cn } from './utils.js'

/** The gallery grid every skill and kit surface shares: as many columns as fit, never narrower than a card can read. */
export const SKILL_GALLERY_GRID_CLASS = 'grid grid-cols-[repeat(auto-fill,minmax(14.5rem,1fr))] gap-3 3xl:gap-4'

export type SkillCardProps = {
  name: string
  icon?: string | null
  /** The short line under the name: where the skill comes from. */
  origin?: string
  /** What the skill does, or why it needs a look. Two lines at most. */
  summary?: string
  /** True when the skill is not ready. The summary then reads as a problem. */
  attention?: boolean
  /** True for a skill switched off. The card is dimmed, not hidden. */
  dimmed?: boolean
  selected?: boolean
  highlighted?: boolean
  /** The kits that hold the skill, for its marker. */
  kitNames?: readonly string[]
  /** A badge row's extra entries, drawn before the action. */
  badges?: ReactNode
  /** The control at the foot of the card: a switch in the library, nothing on a read-only card. */
  action?: ReactNode
  /** A failure under the summary, such as a switch request that did not go through. */
  failure?: string | null
  /** Marks the card button with `data-library-row`, for the roving focus of its gallery. */
  gridItem?: boolean
  /** Set for a pick card: the card is a checkbox, not a link to the detail. */
  checked?: boolean
  pickDisabled?: boolean
  testId?: string
  skillId?: string
  /** The accessible name of the card button when the visible text is not enough. */
  ariaLabel?: string
  onClick: (trigger: HTMLButtonElement) => void
  onFocus?: () => void
  labels?: Partial<SkillCardLabels>
}

export type SkillCardLabels = {
  /** Shown on a highlighted card. */
  needsAttention: string
  /** The kit marker when more than one kit holds the skill. */
  inKits: (count: number) => string
}

const LABELS: SkillCardLabels = { needsAttention: 'Needs attention', inKits: (count) => `${count} kits` }

/**
 * One skill as a card of a gallery: its picture, name, origin and a two-line summary, then a foot with the markers and the
 * switch. The body is one button, so a card is one Tab stop in the gallery (the arrow keys move between cards); the switch
 * stays a separate control and is never nested inside the button. A pick card (`checked` set) is a checkbox: the kit editor
 * uses it to choose members.
 */
export function SkillCard({
  name,
  icon,
  origin,
  summary,
  attention = false,
  dimmed = false,
  selected = false,
  highlighted = false,
  kitNames = [],
  badges,
  action,
  failure,
  gridItem = true,
  checked,
  pickDisabled = false,
  testId,
  skillId,
  ariaLabel,
  onClick,
  onFocus,
  labels,
}: SkillCardProps) {
  const text = { ...LABELS, ...labels }
  const picking = checked !== undefined

  return (
    // Offscreen cards skip layout and paint, so a long gallery stays cheap without hiding cards from search, focus or assistive tech.
    <li className="[contain-intrinsic-size:auto_9rem] [content-visibility:auto]">
      <div
        data-testid={testId}
        data-skill-id={skillId}
        data-highlighted={highlighted || undefined}
        data-selected={selected || checked || undefined}
        className={cn(
          'relative flex h-full min-h-[8.5rem] flex-col rounded-xl border bg-card transition-colors motion-reduce:transition-none',
          selected || checked ? 'border-primary/60 bg-primary/[0.06]' : 'border-border/70 hover:border-border hover:bg-accent/40',
          highlighted && 'border-destructive/60 bg-destructive/5 ring-2 ring-destructive/40',
        )}
      >
        <button
          type="button"
          data-library-row={gridItem ? '' : undefined}
          role={picking ? 'checkbox' : undefined}
          aria-checked={picking ? checked : undefined}
          aria-current={!picking && selected ? 'true' : undefined}
          aria-label={ariaLabel}
          disabled={pickDisabled}
          onClick={(event) => onClick(event.currentTarget)}
          onFocus={onFocus}
          className="flex min-w-0 flex-1 flex-col gap-2 rounded-t-xl p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
        >
          <span className="flex min-w-0 items-start gap-2.5">
            <SkillIcon name={name} icon={icon} size="md" className={cn('rounded-lg', dimmed && 'opacity-60')} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span data-slot="library-row-name" className={cn('block truncate text-sm font-semibold leading-5', dimmed ? 'text-muted-foreground' : 'text-foreground')} title={name}>
                {name}
              </span>
              {origin ? (
                <span className="block truncate text-xs leading-5 text-muted-foreground" title={origin}>
                  {origin}
                </span>
              ) : null}
            </span>
            {picking ? (
              <span
                aria-hidden="true"
                className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border', checked ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background')}
              >
                {checked ? <Check className="size-3.5" /> : null}
              </span>
            ) : null}
          </span>
          {summary ? (
            <span className={cn('line-clamp-2 break-words text-xs leading-5', attention ? 'text-destructive' : 'text-muted-foreground')} title={summary}>
              {attention ? <TriangleAlert className="mr-1 inline size-3.5 align-[-0.15em]" aria-hidden="true" /> : null}
              {summary}
            </span>
          ) : null}
          {highlighted ? <span className="text-xs font-semibold leading-5 text-destructive">{text.needsAttention}</span> : null}
        </button>

        {failure ? (
          <p role="alert" className="truncate px-3 pb-1 text-xs leading-5 text-destructive" title={failure}>
            {failure}
          </p>
        ) : null}

        {kitNames.length > 0 || badges || action ? (
          <div className="flex min-h-9 items-center gap-1.5 border-t border-border/50 px-3 py-1.5">
            {kitNames.length > 0 ? (
              <span data-testid="library-kit-marker" title={kitNames.join(', ')} className="inline-flex min-w-0 shrink items-center gap-1 text-[0.6875rem] leading-5 text-muted-foreground">
                <Layers className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{kitNames.length === 1 ? kitNames[0] : text.inKits(kitNames.length)}</span>
                <span className="sr-only">{kitNames.join(', ')}</span>
              </span>
            ) : null}
            {badges}
            {action ? <div className="ml-auto flex shrink-0 items-center gap-1.5">{action}</div> : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}

/** A small state marker of a card's foot. */
export function SkillCardBadge({ children, variant = 'outline', ...props }: { children: ReactNode; variant?: 'outline' | 'info' | 'warning' | 'neutral' } & Record<`data-${string}`, string>) {
  return (
    <Badge variant={variant} className="shrink-0 rounded-full px-2 py-0 text-[0.6875rem]" {...props}>
      {children}
    </Badge>
  )
}
