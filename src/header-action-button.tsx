import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Button } from './button.js'
import { cn } from './utils.js'

/** What a monitored action reports. `idle` and no status both rest as the accent says. */
export type HeaderActionMonitorStatus = 'idle' | 'checking' | 'healthy' | 'unhealthy'

export const headerActionVariants = cva(
  [
    'shrink-0 rounded-xl border font-medium',
    // The edge colours are derived on the button itself, never on :root: `--header-action-border` is set per accent and
    // per monitor status on this element, so a :root custom property cannot see it and would resolve to nothing, which
    // leaves the border at currentColor. Themes that predate the shell tokens fall back to the page background.
    '[--header-action-edge:color-mix(in_oklab,var(--header-action-border)_22%,var(--shell-header-background,var(--background))_78%)]',
    '[--header-action-hover-edge:color-mix(in_oklab,var(--header-action-hover-border)_30%,var(--shell-header-background,var(--background))_70%)]',
    '[background:var(--header-action-bg)] text-[var(--header-action-text)] border-[color:var(--header-action-edge)]',
    '[box-shadow:var(--header-action-shadow)]',
    // Tailwind v4 presses with the individual `translate` and `scale` properties (see Button), not `transform`, so they are
    // named here: left out, the press jumped instead of easing. Reduced motion keeps the colour changes and drops movement.
    'transition-[background,border-color,box-shadow,color,translate,scale] duration-200 ease-out',
    'motion-reduce:[transition-property:background,border-color,box-shadow,color] motion-reduce:active:translate-y-0',
    'hover:[background:var(--header-action-hover-bg)] hover:border-[color:var(--header-action-hover-edge)]',
    'hover:[box-shadow:var(--header-action-hover-shadow,var(--header-action-shadow))]',
    'active:[box-shadow:var(--header-action-pressed-shadow,var(--header-action-shadow))]',
    'focus-visible:border-[color:var(--header-action-hover-edge)] focus-visible:ring-[3px] focus-visible:ring-[var(--header-action-ring)]',
    'aria-expanded:[background:var(--header-action-hover-bg)] aria-expanded:border-[color:var(--header-action-hover-edge)]',
    'disabled:[box-shadow:none] disabled:opacity-60 disabled:hover:[background:var(--header-action-bg)]',
    'disabled:hover:border-[color:var(--header-action-edge)]',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    'data-[monitor-status=checking]:[--header-action-bg:var(--header-action-wizard-checking-bg,var(--header-action-bg))]',
    'data-[monitor-status=checking]:[--header-action-hover-bg:var(--header-action-wizard-checking-hover-bg,var(--header-action-hover-bg))]',
    'data-[monitor-status=checking]:[--header-action-border:var(--header-action-wizard-checking-border,var(--header-action-border))]',
    'data-[monitor-status=checking]:[--header-action-hover-border:var(--header-action-wizard-checking-hover-border,var(--header-action-hover-border))]',
    'data-[monitor-status=checking]:[--header-action-text:var(--header-action-wizard-checking-text,var(--header-action-text))]',
    'data-[monitor-status=checking]:[--header-action-ring:var(--header-action-wizard-checking-ring,var(--header-action-ring))]',
    'data-[monitor-status=checking]:[--header-action-shadow:var(--header-action-wizard-checking-shadow,var(--header-action-shadow))]',
    'data-[monitor-status=checking]:[--header-action-hover-shadow:var(--header-action-wizard-checking-hover-shadow,var(--header-action-hover-shadow,var(--header-action-shadow)))]',
    'data-[monitor-status=healthy]:[--header-action-bg:var(--header-action-wizard-healthy-bg,var(--header-action-bg))]',
    'data-[monitor-status=healthy]:[--header-action-hover-bg:var(--header-action-wizard-healthy-hover-bg,var(--header-action-hover-bg))]',
    'data-[monitor-status=healthy]:[--header-action-border:var(--header-action-wizard-healthy-border,var(--header-action-border))]',
    'data-[monitor-status=healthy]:[--header-action-hover-border:var(--header-action-wizard-healthy-hover-border,var(--header-action-hover-border))]',
    'data-[monitor-status=healthy]:[--header-action-text:var(--header-action-wizard-healthy-text,var(--header-action-text))]',
    'data-[monitor-status=healthy]:[--header-action-ring:var(--header-action-wizard-healthy-ring,var(--header-action-ring))]',
    'data-[monitor-status=healthy]:[--header-action-shadow:var(--header-action-wizard-healthy-shadow,var(--header-action-shadow))]',
    'data-[monitor-status=healthy]:[--header-action-hover-shadow:var(--header-action-wizard-healthy-hover-shadow,var(--header-action-hover-shadow,var(--header-action-shadow)))]',
    'data-[monitor-status=unhealthy]:[--header-action-bg:var(--header-action-wizard-unhealthy-bg,var(--header-action-bg))]',
    'data-[monitor-status=unhealthy]:[--header-action-hover-bg:var(--header-action-wizard-unhealthy-hover-bg,var(--header-action-hover-bg))]',
    'data-[monitor-status=unhealthy]:[--header-action-border:var(--header-action-wizard-unhealthy-border,var(--header-action-border))]',
    'data-[monitor-status=unhealthy]:[--header-action-hover-border:var(--header-action-wizard-unhealthy-hover-border,var(--header-action-hover-border))]',
    'data-[monitor-status=unhealthy]:[--header-action-text:var(--header-action-wizard-unhealthy-text,var(--header-action-text))]',
    'data-[monitor-status=unhealthy]:[--header-action-ring:var(--header-action-wizard-unhealthy-ring,var(--header-action-ring))]',
    'data-[monitor-status=unhealthy]:[--header-action-shadow:var(--header-action-wizard-unhealthy-shadow,var(--header-action-shadow))]',
    'data-[monitor-status=unhealthy]:[--header-action-hover-shadow:var(--header-action-wizard-unhealthy-hover-shadow,var(--header-action-hover-shadow,var(--header-action-shadow)))]',
  ].join(' '),
  {
    variants: {
      accent: {
        neutral: [
          '[--header-action-bg:var(--header-action-neutral-bg)]',
          '[--header-action-hover-bg:var(--header-action-neutral-hover-bg)]',
          '[--header-action-border:var(--header-action-neutral-border)]',
          '[--header-action-hover-border:var(--header-action-neutral-hover-border)]',
          '[--header-action-text:var(--header-action-neutral-text)]',
          '[--header-action-ring:var(--header-action-neutral-ring)]',
          '[--header-action-shadow:var(--header-action-neutral-shadow)]',
          '[--header-action-hover-shadow:var(--header-action-neutral-hover-shadow,var(--header-action-neutral-shadow))]',
        ].join(' '),
        // Group accents. `work` (Command Blue lane) is the AI work entry points; `library` (Signal Gold lane) is what the user
        // accumulates. They read the `hero` and `github` theme tokens, the names the app's themes already use.
        work: [
          '[--header-action-bg:var(--header-action-hero-bg)]',
          '[--header-action-hover-bg:var(--header-action-hero-hover-bg)]',
          '[--header-action-border:var(--header-action-hero-border)]',
          '[--header-action-hover-border:var(--header-action-hero-hover-border)]',
          '[--header-action-text:var(--header-action-hero-text)]',
          '[--header-action-ring:var(--header-action-hero-ring)]',
          '[--header-action-shadow:var(--header-action-hero-shadow)]',
          '[--header-action-hover-shadow:var(--header-action-hero-hover-shadow,var(--header-action-hero-shadow))]',
        ].join(' '),
        // Rests as a neutral tool: it takes colour only from a monitor status (checking, healthy, unhealthy), never a hue of its own.
        wizard: [
          '[--header-action-bg:var(--header-action-neutral-bg)]',
          '[--header-action-hover-bg:var(--header-action-neutral-hover-bg)]',
          '[--header-action-border:var(--header-action-neutral-border)]',
          '[--header-action-hover-border:var(--header-action-neutral-hover-border)]',
          '[--header-action-text:var(--header-action-neutral-text)]',
          '[--header-action-ring:var(--header-action-neutral-ring)]',
          '[--header-action-shadow:var(--header-action-neutral-shadow)]',
          '[--header-action-hover-shadow:var(--header-action-neutral-hover-shadow,var(--header-action-neutral-shadow))]',
        ].join(' '),
        library: [
          '[--header-action-bg:var(--header-action-github-bg)]',
          '[--header-action-hover-bg:var(--header-action-github-hover-bg)]',
          '[--header-action-border:var(--header-action-github-border)]',
          '[--header-action-hover-border:var(--header-action-github-hover-border)]',
          '[--header-action-text:var(--header-action-github-text)]',
          '[--header-action-ring:var(--header-action-github-ring)]',
          '[--header-action-shadow:var(--header-action-github-shadow)]',
          '[--header-action-hover-shadow:var(--header-action-github-hover-shadow,var(--header-action-github-shadow))]',
        ].join(' '),
      },
      layout: {
        text: 'h-9 gap-2 px-3.5 text-sm [&_svg]:size-4',
        icon: 'size-9 p-0 [&_svg]:size-[1.05rem]',
      },
    },
    defaultVariants: {
      accent: 'neutral',
      layout: 'text',
    },
  },
)

export type HeaderActionButtonProps = Omit<React.ComponentProps<typeof Button>, 'size' | 'variant'> &
  VariantProps<typeof headerActionVariants> & {
    /** Written to `data-header-action`, for tests, tours and a roving toolbar focus. */
    actionId: string
    monitorStatus?: HeaderActionMonitorStatus | null
  }

/**
 * The shared shell of an app header's actions. `accent` is `neutral`, `work`, `library` or `wizard` (neutral until a
 * monitor status colours it); `layout="icon"` is for icon-only triggers. The colours are the `--header-action-*` tokens:
 * an app's themes define them, `header-action-button.css` has defaults.
 */
export function HeaderActionButton({ actionId, accent = 'neutral', layout = 'text', monitorStatus, className, type, asChild, ...props }: HeaderActionButtonProps) {
  const resolvedType = asChild ? undefined : (type ?? 'button')

  return (
    <Button
      data-header-action={actionId}
      data-header-accent={accent}
      data-header-layout={layout}
      data-monitor-status={monitorStatus ?? undefined}
      asChild={asChild}
      size={layout === 'icon' ? 'icon' : 'sm'}
      variant="ghost"
      className={cn(headerActionVariants({ accent, layout }), className)}
      {...(resolvedType ? { type: resolvedType } : {})}
      {...props}
    />
  )
}

/**
 * One hairline between two groups of header actions. Decoration only: it is not an action, so a roving focus skips it,
 * and it is hidden from assistive technology.
 */
export function HeaderActionGroupDivider() {
  return <span aria-hidden="true" data-header-divider="" className="h-5 w-px shrink-0 bg-[color:var(--ui-shell-header-border)]" />
}
