import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from './button.js'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from './drawer.js'
import { LayoutOptionPreview } from './layout-preview.js'
import { LayoutStoryboardStage, type LayoutStageLabels, type LayoutStageOption } from './layout-storyboard-stage.js'
import { cn } from './utils.js'

/** Two panes: the view list on the left, the focused view's stage on the right. 80vw is 64rem on a 1280px screen, and the stage grows with the window up to 72rem. */
const DRAWER_CLASS_NAME = 'gap-0 overflow-hidden bg-background p-0 !w-[min(80vw,72rem)] data-[vaul-drawer-direction=left]:max-w-[72rem]'
/** First storyboard of the stage waits for the drawer's slide-in (ms); later focus changes start almost at once. */
const STAGE_INTRO_DELAY_MS = 560
const STAGE_FOCUS_DELAY_MS = 380

/** The tone variables a view is drawn in, mixed from one accent. `accent` is a theme token or a mix of tokens. */
export function createLayoutToneStyle(accent: string): CSSProperties {
  return {
    ['--lo-accent' as string]: accent,
    ['--layout-option-border' as string]: `color-mix(in oklab, ${accent} 16%, var(--border))`,
    ['--layout-option-border-strong' as string]: `color-mix(in oklab, ${accent} 28%, var(--border))`,
    ['--layout-option-border-active' as string]: `color-mix(in oklab, ${accent} 42%, var(--border))`,
    ['--layout-option-surface' as string]: `linear-gradient(180deg, color-mix(in oklab, var(--popover) 92%, ${accent} 8%), color-mix(in oklab, var(--popover) 96%, var(--background) 4%))`,
    ['--layout-option-surface-hover' as string]: `linear-gradient(180deg, color-mix(in oklab, var(--popover) 88%, ${accent} 12%), color-mix(in oklab, var(--popover) 94%, var(--background) 6%))`,
    ['--layout-option-surface-active' as string]: `linear-gradient(180deg, color-mix(in oklab, var(--popover) 84%, ${accent} 16%), color-mix(in oklab, var(--popover) 91%, var(--background) 9%))`,
    ['--layout-option-shadow-active' as string]: `0 6px 14px -10px color-mix(in oklab, ${accent} 55%, transparent)`,
    ['--layout-option-icon-border' as string]: `color-mix(in oklab, ${accent} 20%, var(--border))`,
    ['--layout-option-icon-surface' as string]: `color-mix(in oklab, var(--card) 84%, ${accent} 16%)`,
    ['--layout-option-icon-foreground' as string]: `color-mix(in oklab, var(--foreground) 72%, ${accent} 28%)`,
    ['--layout-option-badge-border' as string]: `color-mix(in oklab, ${accent} 16%, var(--border))`,
    ['--layout-option-badge-surface' as string]: `color-mix(in oklab, var(--background) 82%, ${accent} 18%)`,
    ['--layout-option-badge-foreground' as string]: `color-mix(in oklab, var(--foreground) 70%, ${accent} 30%)`,
  }
}

export interface LayoutSwitcherOption<Value extends string = string> extends LayoutStageOption {
  value: Value
  /** The view's own hue, for `createLayoutToneStyle`. */
  accent: string
  /** `data-*` attributes of the row, such as a guided-tour anchor. */
  attributes?: Record<`data-${string}`, string>
}

export interface LayoutSwitcherGroup<Value extends string = string> {
  id: string
  label: string
  options: readonly LayoutSwitcherOption<Value>[]
}

export interface LayoutSwitcherLabels extends LayoutStageLabels {
  /** Name of the button that opens the drawer. */
  trigger: string
  title: string
  hint: string
  close: string
  options: string
}

const DEFAULT_LABELS = {
  trigger: 'Layout mode switcher',
  title: 'Choose a view',
  hint: 'Hover or use the arrow keys to preview a view. Select one to switch right away.',
  close: 'Close',
  options: 'Views',
}

export interface LayoutSwitcherProps<Value extends string = string> {
  /** The views in list order, grouped under titles. */
  groups: readonly LayoutSwitcherGroup<Value>[]
  onSelect: (value: Value) => void
  /** A smaller trigger. */
  compact?: boolean
  /** Attributes of the trigger button, such as a guided-tour anchor. */
  triggerProps?: ComponentProps<typeof Button> & { [key: `data-${string}`]: string | undefined }
  testIdPrefix?: string
  labels?: Partial<LayoutSwitcherLabels>
}

const KEY_STEPS: Record<string, 1 | -1 | 'first' | 'last'> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, Home: 'first', End: 'last' }

/**
 * A button that opens a left drawer to choose between views. The list is on the left; the stage on the right plays the
 * focused view's storyboard and says what it is for and what it costs. Selecting a row switches and closes. Which view is
 * on and what a choice changes stay in the app. Needs `layout-switcher.css`.
 */
export function LayoutSwitcher<Value extends string = string>({ groups, onSelect, compact = false, triggerProps, testIdPrefix = 'layout-switcher', labels }: LayoutSwitcherProps<Value>) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(0)
  const [introPlayed, setIntroPlayed] = useState(false)
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([])
  const groupIdPrefix = useId()

  const options = groups.flatMap((group) => group.options)
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.active),
  )
  const activeOption = options[activeIndex]
  const focusedOption = options[focusIndex] ?? activeOption

  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => setIntroPlayed(true), STAGE_INTRO_DELAY_MS + 600)
    return () => window.clearTimeout(timer)
  }, [open])

  if (!activeOption) return null

  const ActiveIcon = activeOption.icon
  const groupStarts = groups.map((_, index) => groups.slice(0, index).reduce((total, group) => total + group.options.length, 0))
  // The group titles above the focused row, which the marker's offset counts.
  const headsAbove = groupStarts.filter((start) => start <= focusIndex).length

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setFocusIndex(activeIndex)
      setIntroPlayed(false)
    }
    setOpen(next)
  }

  const handleRowsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    const target = step === 'first' ? 0 : step === 'last' ? options.length - 1 : (focusIndex + step + options.length) % options.length
    setFocusIndex(target)
    rowRefs.current[target]?.focus()
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} direction="left" handleOnly>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="sm" {...triggerProps} className={cn(compact && 'h-7 px-2', triggerProps?.className)} style={createLayoutToneStyle(activeOption.accent)} aria-label={text.trigger} title={text.trigger}>
          <ActiveIcon className="h-4 w-4" style={{ color: 'var(--layout-option-icon-foreground)' }} />
        </Button>
      </DrawerTrigger>
      <DrawerContent
        data-testid={`${testIdPrefix}-panel`}
        className={DRAWER_CLASS_NAME}
        overlayClassName="supports-backdrop-filter:backdrop-blur-none"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          rowRefs.current[activeIndex]?.focus({ preventScroll: true })
        }}
      >
        <DrawerHeader className="flex-row items-start justify-between gap-3 border-b py-3 text-left px-4">
          <div className="min-w-0 space-y-1">
            <DrawerTitle className="text-sm font-semibold">{text.title}</DrawerTitle>
            <DrawerDescription className="text-xs leading-relaxed">{text.hint}</DrawerDescription>
          </div>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon-sm" className="shrink-0">
              <X aria-hidden="true" />
              <span className="sr-only">{text.close}</span>
            </Button>
          </DrawerClose>
        </DrawerHeader>

        <div className="flex min-h-0 flex-1">
          <div className="flex min-h-0 w-[20rem] shrink-0 flex-col border-r">
            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3">
              <div
                className="lo-rows"
                role="radiogroup"
                aria-label={text.options}
                style={{ ...createLayoutToneStyle(focusedOption.accent), ['--lo-index' as string]: focusIndex, ['--lo-heads' as string]: headsAbove }}
                onKeyDown={handleRowsKeyDown}
              >
                <span aria-hidden="true" className="lo-marker" />
                {groups.map((group, groupIndex) => (
                  <div key={group.id} className="lo-group" role="group" aria-labelledby={`${groupIdPrefix}-${group.id}`}>
                    <p id={`${groupIdPrefix}-${group.id}`} className="lo-group-title">
                      {group.label}
                    </p>
                    {group.options.map((option, offset) => {
                      const index = groupStarts[groupIndex] + offset
                      const OptionIcon = option.icon

                      return (
                        <button
                          key={option.value}
                          {...option.attributes}
                          ref={(node) => {
                            rowRefs.current[index] = node
                          }}
                          type="button"
                          role="radio"
                          aria-checked={option.active}
                          tabIndex={index === focusIndex ? 0 : -1}
                          data-active={option.active ? 'true' : 'false'}
                          data-testid={`${testIdPrefix}-option-${option.value}`}
                          style={createLayoutToneStyle(option.accent)}
                          className="lo-row flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                          onPointerEnter={() => setFocusIndex(index)}
                          onFocus={() => setFocusIndex(index)}
                          onClick={() => {
                            onSelect(option.value)
                            setOpen(false)
                          }}
                        >
                          <span className="lo-thumb" aria-hidden="true">
                            <LayoutOptionPreview variant={option.preview} />
                          </span>
                          <span className="flex min-w-0 flex-1 items-center gap-1.5">
                            <OptionIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--layout-option-icon-foreground)' }} />
                            <span className="line-clamp-2 min-w-0 break-words text-sm font-semibold leading-snug text-foreground">{option.label}</span>
                          </span>
                          {option.active && (
                            <span className="lo-check" aria-hidden="true">
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* The stage is remounted for each focused view, so its storyboard always starts from the empty frame. */}
          <div className="lo-stage min-h-0 min-w-0 flex-1 overflow-y-auto p-4" style={createLayoutToneStyle(focusedOption.accent)} data-testid={`${testIdPrefix}-stage`}>
            <LayoutStoryboardStage key={focusedOption.value} option={focusedOption} startHoldMs={introPlayed ? STAGE_FOCUS_DELAY_MS : STAGE_INTRO_DELAY_MS} labels={labels} testIdPrefix={testIdPrefix} />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
