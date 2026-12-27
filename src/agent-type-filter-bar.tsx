import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Badge } from './badge.js'
import { getPillRowBreaks } from './balanced-pill-rows.js'
import { Skeleton } from './skeleton.js'
import { cn } from './utils.js'

export type AgentTypeFilterSelection = 'single' | 'multi'

export interface AgentTypeFilterOption<Key extends string = string> {
  /** Compared with the selection and used in the pill's test id. */
  key: Key
  label: ReactNode
  /** The pill's title attribute, for a count or a longer description. */
  title?: string
  /** A CSS colour: the pill is outlined in it and filled with it when selected. */
  accentColor?: string | null
  /** Classes applied after the accent treatment. */
  toneClassName?: string
  /** Replaces the key in the test id. */
  testIdSuffix?: string
  /** Extra `data-*` attributes of the pill. */
  dataAttributes?: Record<string, string | undefined>
}

export interface AgentTypeFilterBarProps<Key extends string = string> {
  options: readonly AgentTypeFilterOption<Key>[]
  selectedKeys: readonly Key[]
  /** A pill was pressed; `isActive` is what it should become. */
  onToggle: (key: Key, isActive: boolean) => void
  /** `single` draws the bar as a toolbar; keeping one key selected is the app's part. */
  selectionMode?: AgentTypeFilterSelection
  /** Draws placeholders instead of the options. */
  isLoading?: boolean
  /** Hides the bar, so the app can show its own empty state. */
  error?: string | null
  ariaLabel?: string
  testIdPrefix?: string
  loadingSkeletonCount?: number
  className?: string
  pillGapClassName?: string
}

const DEFAULT_TEST_ID_PREFIX = 'agent-type-filter'

function accentStyle(accentColor: string | null | undefined, selected: boolean): CSSProperties | undefined {
  return accentColor ? { borderColor: accentColor, backgroundColor: selected ? accentColor : undefined } : undefined
}

/** A compact row of filter pills that wraps into evenly filled rows. */
export function AgentTypeFilterBar<Key extends string = string>({
  options,
  selectedKeys,
  onToggle,
  selectionMode = 'multi',
  isLoading = false,
  error = null,
  ariaLabel = 'Filter agents by type',
  testIdPrefix = DEFAULT_TEST_ID_PREFIX,
  loadingSkeletonCount = 4,
  className,
  pillGapClassName = 'gap-2',
}: AgentTypeFilterBarProps<Key>) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [rowBreaks, setRowBreaks] = useState<number[]>([])
  const hidden = Boolean(error) || (!isLoading && options.length === 0)

  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return

    const pills = Array.from(row.querySelectorAll(':scope > [data-filter-pill]'))
    const measure = () => {
      const style = getComputedStyle(row)
      const width = Number.parseFloat(style.width)
      if (!(width > 0)) return

      const widths = pills.map((pill) => Number.parseFloat(getComputedStyle(pill).width))
      const breaks = getPillRowBreaks(widths, width, Number.parseFloat(style.columnGap) || 0)
      setRowBreaks((previous) => (previous.length === breaks.length && previous.every((value, index) => value === breaks[index]) ? previous : breaks))
    }

    measure()
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(row)
    for (const pill of pills) observer.observe(pill, { box: 'border-box' })
    return () => observer.disconnect()
  }, [hidden, isLoading, loadingSkeletonCount, options, pillGapClassName])

  if (hidden) {
    return null
  }

  const selected = new Set(selectedKeys)
  const breakBefore = (index: number) => rowBreaks.includes(index) && <span aria-hidden="true" className="h-1.5 basis-full" />

  return (
    <div aria-label={ariaLabel} className={cn('min-w-0 pb-1', className)} data-testid={testIdPrefix} role={selectionMode === 'single' ? 'toolbar' : 'group'}>
      <div ref={rowRef} className={cn('flex flex-wrap items-center', pillGapClassName, 'gap-y-0')}>
        {isLoading
          ? Array.from({ length: Math.max(0, loadingSkeletonCount) }, (_, index) => (
              <Fragment key={`skeleton-${index}`}>
                {breakBefore(index)}
                <Skeleton data-filter-pill="" className="h-6 w-20 max-w-full shrink-0 rounded-full" />
              </Fragment>
            ))
          : options.map((option, index) => {
              const isActive = selected.has(option.key)
              const hasAccent = Boolean(option.accentColor)

              return (
                <Fragment key={option.key}>
                  {breakBefore(index)}
                  <Badge
                    asChild
                    className={cn(
                      'h-auto min-h-5 max-w-full cursor-pointer py-px whitespace-normal [overflow-wrap:anywhere] transition-all duration-150',
                      isActive && 'shadow-sm',
                      option.toneClassName,
                    )}
                    data-filter-pill=""
                    data-state={isActive ? 'active' : 'inactive'}
                    data-agent-accent={option.accentColor ?? ''}
                    data-agent-accent-active={hasAccent && isActive ? 'true' : 'false'}
                    style={accentStyle(option.accentColor, isActive)}
                    variant={!hasAccent && isActive ? 'default' : 'outline'}
                  >
                    <button
                      aria-pressed={isActive}
                      className="cursor-pointer transition-all focus-visible:outline-none"
                      data-testid={`${testIdPrefix}-${option.testIdSuffix ?? option.key}`}
                      title={option.title}
                      type="button"
                      onClick={() => onToggle(option.key, !isActive)}
                      {...option.dataAttributes}
                    >
                      {option.label}
                    </button>
                  </Badge>
                </Fragment>
              )
            })}
      </div>
    </div>
  )
}
