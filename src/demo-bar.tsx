// The bar of the web demos: it says the page is a demo and holds the way out to the real product.
import * as React from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { Button } from './button.js'
import { cn } from './utils.js'

/** One control of the bar: a link when it has an `href` (opened in a new tab), otherwise a button. */
export interface DemoBarItem {
  label: string
  href?: string
  onClick?: () => void
  /** Marks the main call to action. */
  primary?: boolean
  /** Extra attributes of the control, such as the `data-ga-*` names that click tracking reads. */
  attributes?: Record<`data-${string}`, string>
}

export interface DemoBarProps extends Omit<React.ComponentProps<'div'>, 'children' | 'title'> {
  /** A short name of the demo: the heading of the bar, and what is left of it when collapsed. */
  title?: React.ReactNode
  /** Tells the visitor that this is a demo. */
  notice: React.ReactNode
  /** Shown in place of `notice` while set, for example after an action the demo does not perform. */
  message?: React.ReactNode
  items?: readonly DemoBarItem[]
  /**
   * `floating` (default) lies over the bottom of the page. While a consent popup is open it moves left of the popup in a
   * window 75rem or wider, and above it in a narrower one. `top` is a full-width row in the flow, so it covers nothing.
   */
  placement?: 'floating' | 'top'
  collapsed?: boolean
  /** The bar can be collapsed and expanded when this is set. */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Accessible name of the button that collapses the bar. */
  collapseLabel?: string
  /** Accessible name added to the collapsed bar. */
  expandLabel?: string
}

// The consent popup takes only the bottom right corner (24rem wide, 1rem in from the edge). A window wide enough for
// both keeps the bar on the bottom edge, centred in what the popup and a 0.75rem gap leave; a narrower one lifts it.
const besideConsent =
  'min-[75rem]:in-[[data-hagilight-consent-open]]:bottom-3 min-[75rem]:in-[[data-hagilight-consent-open]]:left-[calc(50vw-12.875rem)] min-[75rem]:in-[[data-hagilight-consent-open]]:max-w-[calc(100vw-25.75rem-24px)]'

const placements = {
  floating: `fixed bottom-[calc(12px+var(--hagilight-consent-clearance,0px))] left-1/2 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 ${besideConsent}`,
  top: 'relative w-full flex-none',
}

export function DemoBar({
  title,
  notice,
  message,
  items = [],
  placement = 'floating',
  collapsed = false,
  onCollapsedChange,
  collapseLabel = 'Collapse',
  expandLabel = 'Expand',
  className,
  ...props
}: DemoBarProps) {
  const top = placement === 'top'
  const root = {
    'data-slot': 'demo-bar',
    'data-placement': placement,
    'data-collapsed': collapsed,
    ...props,
  }
  // Above the app's own layers, and clickable while a modal dialog turns pointer events off on the page.
  const layer = cn('pointer-events-auto z-[2147483000] box-border', placements[placement])

  if (collapsed) {
    // The arrow points where the bar will open.
    const Arrow = top ? ChevronDownIcon : ChevronUpIcon
    return (
      <div {...root} className={cn(layer, className)}>
        <Button
          type="button"
          aria-expanded={false}
          className={cn('h-auto max-w-full gap-2 py-1.5 text-sm font-semibold whitespace-normal', top ? 'w-full rounded-none' : 'min-h-11 px-4 shadow-lg')}
          onClick={() => onCollapsedChange?.(false)}
        >
          <span role="status">{message ?? title ?? notice}</span>
          <span className="sr-only">{expandLabel}</span>
          <Arrow />
        </Button>
      </div>
    )
  }

  const Arrow = top ? ChevronUpIcon : ChevronDownIcon
  return (
    <div
      {...root}
      className={cn(
        layer,
        'flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-primary bg-popover px-4 py-2.5 text-popover-foreground',
        top ? 'border-b-2' : 'rounded-xl border-2 shadow-lg max-sm:w-[calc(100vw-24px)]',
        className,
      )}
    >
      {/* On a phone the text and the buttons take a row each, and the toggle sits in the corner. */}
      <div className={cn('flex min-w-0 flex-col max-sm:w-full', onCollapsedChange && 'max-sm:pr-9')}>
        {title && <span className="text-sm leading-5 font-semibold">{title}</span>}
        <span role="status" className={cn('text-[0.8125rem] leading-5', message ? 'font-medium' : 'text-muted-foreground')}>
          {message ?? notice}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 max-sm:w-full max-sm:*:flex-1">
        {items.map(({ label, href, onClick, primary, attributes }) => {
          const look = { variant: primary ? 'default' : 'outline', size: 'lg', className: cn('px-3.5 max-sm:h-11', primary && 'font-semibold') } as const
          return href ? (
            <Button key={label} asChild {...look}>
              <a href={href} target="_blank" rel="noopener" onClick={onClick} {...attributes}>
                {label}
              </a>
            </Button>
          ) : (
            <Button key={label} type="button" {...look} onClick={onClick} {...attributes}>
              {label}
            </Button>
          )
        })}
      </div>
      {onCollapsedChange && (
        <Button type="button" variant="ghost" size="icon-lg" aria-label={collapseLabel} aria-expanded className="max-sm:absolute max-sm:top-1.5 max-sm:right-1.5" onClick={() => onCollapsedChange(true)}>
          <Arrow />
        </Button>
      )}
    </div>
  )
}

export type MountDemoBarOptions = Omit<DemoBarProps, 'message' | 'collapsed'> & {
  /** Where the bar is put: appended for `floating`, prepended for `top`. Default `document.body`. */
  target?: HTMLElement
}

export interface DemoBarHandle {
  /** Whether the visitor has the bar collapsed. */
  readonly collapsed: boolean
  /** Changes some props, for example the texts after a language change. */
  update: (props: Partial<Omit<MountDemoBarOptions, 'target' | 'placement'>>) => void
  /** Shows `message` in place of the notice for a while; a collapsed bar shows it too. */
  flash: (message: React.ReactNode, duration?: number) => void
}

// The choice lasts as long as the tab, so it survives the reload of a demo reset or a language change.
const COLLAPSED_KEY = 'hagicode-demo-bar-collapsed'

/**
 * Puts a `DemoBar` on a page from plain code, in a React root of its own, so the app under demonstration stays
 * unmodified. The visitor can collapse the bar; `onCollapsedChange` is called after they do, or expand it again.
 */
export function mountDemoBar({ target = document.body, ...options }: MountDemoBarOptions): DemoBarHandle {
  const host = document.createElement('div')
  host.style.display = 'contents'
  if (options.placement === 'top') target.prepend(host)
  else target.append(host)

  const root = createRoot(host)
  let props = options
  let message: React.ReactNode
  let collapsed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    collapsed = sessionStorage.getItem(COLLAPSED_KEY) === 'true'
  } catch {
    // Storage is blocked: the bar starts expanded.
  }

  const toggle = (next: boolean) => {
    collapsed = next
    try {
      sessionStorage.setItem(COLLAPSED_KEY, String(next))
    } catch {
      // Storage is blocked: the choice lasts until the page goes away.
    }
    // Synchronous, so the callback sees the page with the new bar.
    flushSync(render)
    props.onCollapsedChange?.(next)
  }
  const render = () => root.render(<DemoBar {...props} message={message} collapsed={collapsed} onCollapsedChange={toggle} />)
  render()

  return {
    get collapsed() {
      return collapsed
    },
    update: (next) => {
      props = { ...props, ...next }
      render()
    },
    flash: (next, duration = 4000) => {
      message = next
      clearTimeout(timer)
      timer = setTimeout(() => {
        message = undefined
        render()
      }, duration)
      render()
    },
  }
}
