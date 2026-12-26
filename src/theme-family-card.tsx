import { Check, Star } from 'lucide-react'
import { memo, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { ThemeSwatchPreview, type ThemeSwatches } from './theme-swatch-preview.js'
import { cn } from './utils.js'

export type ThemeFamilyMode = 'light' | 'dark'

export interface ThemeFamilyVariant<Id extends string = string> {
  id: Id
  swatches: ThemeSwatches
}

export interface ThemeFamilyCardCopy {
  light: string
  dark: string
  current: string
  previewing: string
  favoriteOn: string
  favoriteOff: string
  variantGroup: string
  unavailable: string
  /** Accessible name of a variant button: family name, variant and the state words. */
  ariaLabel: (params: { name: string; mode: string; states: string[] }) => string
}

export const themeFamilyCardCopy: ThemeFamilyCardCopy = {
  light: 'Light',
  dark: 'Dark',
  current: 'Current',
  previewing: 'Previewing',
  favoriteOn: 'Favorite',
  favoriteOff: 'Add to favorites',
  variantGroup: 'Variant',
  unavailable: 'This variant is not available',
  ariaLabel: ({ name, mode, states }) => [name, mode, ...states].join(', '),
}

export interface ThemeFamilyCardProps<Id extends string = string> {
  familyId: string
  displayName: string
  /** A family may lack one of the two. With neither, nothing is rendered. */
  variants: Partial<Record<ThemeFamilyMode, ThemeFamilyVariant<Id>>>
  /** Theme that is applied right now. */
  appliedThemeId: Id
  /** Theme that is selected but not applied. */
  selectedThemeId?: Id
  /** Only the active card is in the Tab order (roving tabindex). */
  isActive: boolean
  isFavorite: boolean
  copy?: ThemeFamilyCardCopy
  /** The family's glyph beside its name, given the primary colour of the variant that holds the Tab stop. */
  renderIcon?: (tint: string | undefined) => ReactNode
  /** Called only by a variant button, with that variant's theme id. */
  onChoose: (themeId: Id) => void
  onToggleFavorite: (familyId: string) => void
  onActivate: (familyId: string) => void
}

const MODES: ThemeFamilyMode[] = ['light', 'dark']

/**
 * One card per theme family, split into a light half (left) and a dark half (right). Each half is a
 * button that chooses its variant, so the card shows both states at once and needs no mode toggle.
 * The arrow keys move between the halves and, at the outer edge, bubble to the list.
 */
function ThemeFamilyCardInner<Id extends string>({ familyId, displayName, variants, appliedThemeId, selectedThemeId, isActive, isFavorite, copy = themeFamilyCardCopy, renderIcon, onChoose, onToggleFavorite, onActivate }: ThemeFamilyCardProps<Id>) {
  const isCurrent = MODES.some((mode) => variants[mode]?.id === appliedThemeId)
  // The half that holds the Tab stop: the applied variant, else the first variant the family has.
  const primaryMode: ThemeFamilyMode | undefined = MODES.find((mode) => variants[mode]?.id === appliedThemeId) ?? MODES.find((mode) => variants[mode] !== undefined)
  const primaryVariant = primaryMode ? variants[primaryMode] : undefined
  if (!primaryVariant) {
    return null
  }

  const stopToggle = (event: MouseEvent) => event.stopPropagation()

  // Left and right arrows move between the two halves of one card. At the outer edge, or when the
  // other half is missing, the event bubbles to the browser and moves to the neighbouring card.
  const handleHalfKeyDown = (event: KeyboardEvent<HTMLButtonElement>, mode: ThemeFamilyMode) => {
    const towardsOther = (mode === 'light' && event.key === 'ArrowRight') || (mode === 'dark' && event.key === 'ArrowLeft')
    const other: ThemeFamilyMode = mode === 'light' ? 'dark' : 'light'
    if (!towardsOther || !variants[other]) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-mode="${other}"]`)?.focus()
  }

  const renderHalf = (mode: ThemeFamilyMode) => {
    const variant = variants[mode]
    const modeLabel = mode === 'light' ? copy.light : copy.dark
    const isApplied = variant !== undefined && variant.id === appliedThemeId
    const isPreviewing = variant !== undefined && selectedThemeId !== undefined && !isApplied && variant.id === selectedThemeId

    const states: string[] = []
    if (isApplied) states.push(copy.current)
    if (isPreviewing) states.push(copy.previewing)
    if (isFavorite) states.push(copy.favoriteOn)

    return (
      <button
        key={mode}
        type="button"
        data-testid="theme-family-choose"
        data-mode={mode}
        data-active-choose={mode === primaryMode ? 'true' : undefined}
        tabIndex={isActive && mode === primaryMode ? 0 : -1}
        disabled={!variant}
        title={variant ? undefined : copy.unavailable}
        aria-label={copy.ariaLabel({
          name: displayName,
          mode: modeLabel,
          states: variant ? states : [copy.unavailable],
        })}
        aria-current={isApplied ? 'true' : undefined}
        onClick={() => {
          if (variant) {
            onChoose(variant.id)
          }
        }}
        onKeyDown={(event) => handleHalfKeyDown(event, mode)}
        className={cn(
          'flex min-h-11 min-w-0 flex-col gap-1 rounded-md border border-transparent p-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          variant ? 'hover:bg-muted/40' : 'cursor-not-allowed',
          isApplied && 'bg-muted/60',
          isPreviewing && 'border-dashed border-foreground',
        )}
      >
        <span className={cn('relative block aspect-[4/5] w-full min-w-0 overflow-hidden rounded-[0.375rem]', !variant && 'bg-muted/50')}>
          {variant ? (
            <ThemeSwatchPreview swatches={variant.swatches} />
          ) : (
            <span className="flex h-full items-center justify-center p-1 text-center text-[0.6875rem] leading-4 text-muted-foreground">{copy.unavailable}</span>
          )}
        </span>
        <span className="flex min-w-0 items-center gap-1 text-xs leading-4 text-muted-foreground">
          {isApplied ? <Check className="size-3 shrink-0 text-foreground" aria-hidden="true" /> : null}
          <span className={cn('truncate', isApplied && 'font-semibold text-foreground', !variant && 'opacity-60')}>{modeLabel}</span>
        </span>
      </button>
    )
  }

  return (
    <div
      data-family-id={familyId}
      data-testid="theme-family-card"
      className={cn(
        'relative flex min-w-0 flex-col gap-2 rounded-lg border p-2 transition-[border-color,background-color] duration-150',
        isCurrent ? 'border-2 border-foreground' : 'border-border/70',
      )}
      onFocus={() => onActivate(familyId)}
    >
      <button
        type="button"
        tabIndex={isActive ? 0 : -1}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? copy.favoriteOn : copy.favoriteOff}
        data-testid="theme-family-favorite"
        onClick={(event) => {
          stopToggle(event)
          onToggleFavorite(familyId)
        }}
        className="absolute top-2 right-2 z-10 inline-flex items-center justify-center rounded-md bg-background/85 text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring size-8"
      >
        <Star className={cn('size-4', isFavorite && 'fill-current text-foreground')} aria-hidden="true" />
      </button>

      <div role="group" aria-label={copy.variantGroup} className="grid grid-cols-2 gap-1">
        {MODES.map(renderHalf)}
      </div>

      <div className="flex min-w-0 items-center gap-2 px-1">
        <span className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground" aria-hidden="true">
          {renderIcon?.(primaryVariant.swatches?.primary)}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold leading-5 text-foreground" title={displayName}>
          {displayName}
        </span>
      </div>
    </div>
  )
}

/** Memoized: keep `variants`, `copy` and the callbacks stable to skip renders. */
export const ThemeFamilyCard = memo(ThemeFamilyCardInner) as typeof ThemeFamilyCardInner
