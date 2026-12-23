import * as React from 'react'
import { Search } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from './utils.js'
import { Input } from './input.js'

// A search field with a leading icon and an optional trailing control.
//
// The icon geometry is held in CSS variables on the wrapper, as multiples of --spacing (4px):
//   --search-icon-offset  distance of the icon from the left edge
//   --search-icon-size    icon width and height
//   --search-icon-gap     space between the icon's right edge and the typed text
// The input's left padding is derived from those three values, so the text lane follows the icon.
//
// The trailing lane is measured, not hard-coded: while an endAdornment is mounted, a ResizeObserver writes its
// rendered width to --search-end-lane on the wrapper. The padding then adds one unit for the adornment's right
// inset (right-1) and one unit of gap, so a size-7 button reserves 9 units. Before the first
// measurement the lane falls back to one size-7 button.

const searchInputVariants = cva('', {
  variants: {
    density: {
      default: '[--search-icon-offset:3] [--search-icon-gap:2]',
      compact: '[--search-icon-offset:2.5] [--search-icon-gap:1.5]',
    },
    iconSize: {
      sm: '[--search-icon-size:3.5]',
      md: '[--search-icon-size:4]',
      lg: '[--search-icon-size:4.5]',
    },
  },
  defaultVariants: {
    density: 'default',
    iconSize: 'md',
  },
})

const iconSlotClassName =
  'pointer-events-none absolute top-1/2 -translate-y-1/2 left-[calc(var(--spacing)*var(--search-icon-offset))] size-[calc(var(--spacing)*var(--search-icon-size))] text-muted-foreground [&>svg]:size-full'

const inputStartLaneClassName = 'pl-[calc(var(--spacing)*(var(--search-icon-offset)_+_var(--search-icon-size)_+_var(--search-icon-gap)))]'

const inputEndLaneClassName = 'pr-[calc(var(--search-end-lane,calc(var(--spacing)*7))_+_var(--spacing)*2)]'

export interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'className' | 'children'>, VariantProps<typeof searchInputVariants> {
  /** Classes for the wrapper `div` (width, flex sizing and so on). */
  className?: string
  /** Classes for the inner `Input` (height, colours, radius). Do not pass left or right padding here. */
  inputClassName?: string
  /** Leading icon. Defaults to the Search icon. The slot is always aria-hidden and click-through. */
  icon?: React.ReactNode
  /** Trailing control, for example a clear button. Its lane is reserved only while it is mounted. */
  endAdornment?: React.ReactNode
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput({ className, inputClassName, icon, endAdornment, density, iconSize, ...props }, ref) {
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const endRef = React.useRef<HTMLDivElement>(null)
  const hasEndAdornment = endAdornment !== undefined && endAdornment !== null && endAdornment !== false

  React.useEffect(() => {
    if (!hasEndAdornment) return
    const wrapper = wrapperRef.current
    const end = endRef.current
    if (!wrapper || !end) return

    const writeLane = () => {
      wrapper.style.setProperty('--search-end-lane', `${end.getBoundingClientRect().width}px`)
    }
    writeLane()

    if (typeof ResizeObserver === 'undefined') {
      return () => wrapper.style.removeProperty('--search-end-lane')
    }
    const observer = new ResizeObserver(writeLane)
    observer.observe(end)
    return () => {
      observer.disconnect()
      wrapper.style.removeProperty('--search-end-lane')
    }
  }, [hasEndAdornment])

  return (
    <div ref={wrapperRef} data-slot="search-input" className={cn('relative', searchInputVariants({ density, iconSize }), className)}>
      <span aria-hidden="true" data-slot="search-input-icon" className={iconSlotClassName}>
        {icon ?? <Search />}
      </span>
      <Input ref={ref} className={cn(inputStartLaneClassName, hasEndAdornment && inputEndLaneClassName, inputClassName)} {...props} />
      {hasEndAdornment ? (
        <div ref={endRef} data-slot="search-input-end" className="absolute top-1/2 right-1 flex -translate-y-1/2 items-center gap-0.5">
          {endAdornment}
        </div>
      ) : null}
    </div>
  )
})

export { SearchInput, searchInputVariants }
