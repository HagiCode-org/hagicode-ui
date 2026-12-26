import { ChevronDown, Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ACTION_EMPHASIS_EDGE_CLASS_NAME, ACTION_EMPHASIS_SHEEN_CLASS_NAME } from './action-emphasis.js'
import { Button } from './button.js'
import { DropdownMenuTrigger } from './dropdown-menu.js'
import { cn } from './utils.js'

/** The classes both halves share, for a button that has to look like them. */
export const HERO_SPLIT_BUTTON_CLASS_NAME =
  'relative isolate h-10 border-border/60 bg-background shadow-[0_8px_18px_-18px_var(--fx-ink-40)] transition-[background-color,box-shadow,transform] duration-200 motion-safe:hover:-translate-y-px hover:bg-muted/80 motion-safe:focus-visible:-translate-y-px motion-reduce:transition-none'
const HERO_SPLIT_WRAPPER_CLASS_NAME = 'group/emphasis relative inline-flex items-stretch rounded-xl'
const HERO_SPLIT_AURA_CLASS_NAME = `${ACTION_EMPHASIS_EDGE_CLASS_NAME} text-primary-text/50`
const HERO_SPLIT_SURFACE_CLASS_NAME = 'pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,var(--fx-gloss-18),transparent_55%)]'
const HERO_SPLIT_SHEEN_CLASS_NAME = `${ACTION_EMPHASIS_SHEEN_CLASS_NAME} bg-gradient-to-r from-transparent via-[color-mix(in_oklab,var(--fx-white)_20%,transparent)] to-transparent`

export interface HeroSplitButtonProps {
  onPrimaryClick: () => void
  primaryDisabled?: boolean
  triggerDisabled?: boolean
  loading?: boolean
  primaryAriaLabel: string
  triggerAriaLabel: string
  /** The hero's avatar, at the `sm` size. A spinner takes its place while loading. */
  avatar: ReactNode
  primaryTestId: string
  avatarTestId: string
  triggerTestId: string
  wrapperTestId?: string
  className?: string
  primaryClassName?: string
  triggerClassName?: string
  primaryButtonProps?: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick' | 'disabled' | 'aria-label' | 'className'> & Record<`data-${string}`, string | undefined>
}

/** A hero's one-click action joined to the trigger of its menu. It has to sit inside a `DropdownMenu`. */
export function HeroSplitButton({
  onPrimaryClick,
  primaryDisabled = false,
  triggerDisabled = false,
  loading = false,
  primaryAriaLabel,
  triggerAriaLabel,
  avatar,
  primaryTestId,
  avatarTestId,
  triggerTestId,
  wrapperTestId,
  className,
  primaryClassName,
  triggerClassName,
  primaryButtonProps,
}: HeroSplitButtonProps) {
  return (
    <div className={cn(HERO_SPLIT_WRAPPER_CLASS_NAME, className)} data-testid={wrapperTestId}>
      <span aria-hidden="true" className={HERO_SPLIT_AURA_CLASS_NAME} />
      <Button
        type="button"
        onClick={onPrimaryClick}
        disabled={primaryDisabled}
        variant="outline"
        size="icon-sm"
        data-testid={primaryTestId}
        className={cn(HERO_SPLIT_BUTTON_CLASS_NAME, 'group/button w-10 overflow-hidden rounded-r-none border-r-0 px-0 hover:shadow-[0_12px_22px_-20px_var(--fx-emerald-32)]', primaryClassName)}
        aria-label={primaryAriaLabel}
        {...primaryButtonProps}
      >
        <span aria-hidden="true" className={HERO_SPLIT_SURFACE_CLASS_NAME} />
        <span aria-hidden="true" className={HERO_SPLIT_SHEEN_CLASS_NAME} />
        {loading ? (
          <Loader2 className="relative z-10 h-4 w-4 animate-spin" />
        ) : (
          <span
            data-testid={avatarTestId}
            aria-hidden="true"
            className="relative z-10 flex items-center justify-center transition-transform duration-200 motion-safe:group-hover/button:scale-[1.04] motion-safe:group-focus-visible/button:scale-[1.04] motion-safe:group-active/button:scale-95 motion-reduce:transition-none"
          >
            {avatar}
          </span>
        )}
      </Button>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          disabled={triggerDisabled}
          variant="outline"
          size="icon-sm"
          data-testid={triggerTestId}
          className={cn(HERO_SPLIT_BUTTON_CLASS_NAME, 'group/button w-7 overflow-hidden rounded-l-none px-0 hover:shadow-[0_12px_22px_-20px_var(--fx-cyan-28)]', triggerClassName)}
          aria-label={triggerAriaLabel}
        >
          <span aria-hidden="true" className={HERO_SPLIT_SURFACE_CLASS_NAME} />
          <span aria-hidden="true" className={HERO_SPLIT_SHEEN_CLASS_NAME} />
          <ChevronDown className="relative z-10 h-4 w-4 transition-transform duration-200 motion-safe:group-hover/button:scale-[1.04] motion-safe:group-focus-visible/button:scale-[1.04] motion-reduce:transition-none" />
        </Button>
      </DropdownMenuTrigger>
    </div>
  )
}
