// The strip of the web demos: it says the page is a demo and holds the way out to the real product.
import * as React from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { XIcon } from 'lucide-react'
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

export interface DemoBarProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** Tells the visitor that this is a demo. */
  notice: React.ReactNode
  /** Shown in place of `notice` while set, for example after an action the demo does not perform. */
  message?: React.ReactNode
  items?: readonly DemoBarItem[]
  /**
   * `floating` (default) lies over the bottom of the page, above an open consent popup. `top` is a full-width row in
   * the flow, so it covers nothing.
   */
  placement?: 'floating' | 'top'
  /** Accessible name of the close button. */
  closeLabel?: string
  /** The close button is shown when this is set. */
  onClose?: () => void
}

const placements = {
  floating:
    'fixed bottom-[calc(10px+var(--hagilight-consent-clearance,0px))] left-1/2 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-lg border shadow-md',
  top: 'relative w-full flex-none border-b',
}

// Falls back to the fill colour in an app that has no separate text tone.
const accentText = 'text-[var(--primary-text,var(--primary))]'

export function DemoBar({ notice, message, items = [], placement = 'floating', closeLabel = 'Close', onClose, className, ...props }: DemoBarProps) {
  return (
    <div
      data-slot="demo-bar"
      data-placement={placement}
      className={cn(
        // Above the app's own layers, and clickable while a modal dialog turns pointer events off on the page.
        'pointer-events-auto z-[2147483000] box-border flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-border bg-popover px-3 py-0.5 text-xs leading-5 text-popover-foreground',
        placements[placement],
        className,
      )}
      {...props}
    >
      {/* On a phone the notice has a line of its own, clear of the close button in the corner. */}
      <span role="status" className={cn(onClose && 'max-sm:w-full max-sm:px-6 max-sm:text-center')}>
        {message ?? notice}
      </span>
      {items.map(({ label, href, onClick, primary, attributes }) => {
        const look = cn(primary ? cn(accentText, 'font-semibold underline') : 'font-normal text-muted-foreground underline')
        return href ? (
          <Button key={label} asChild variant="link" size="xs" className={cn('px-1', look)}>
            <a href={href} target="_blank" rel="noopener" onClick={onClick} {...attributes}>
              {label}
            </a>
          </Button>
        ) : (
          <Button key={label} type="button" variant="link" size="xs" className={cn('px-1', look)} onClick={onClick} {...attributes}>
            {label}
          </Button>
        )
      })}
      {onClose && (
        <Button type="button" variant="ghost" size="icon-xs" aria-label={closeLabel} className="text-muted-foreground max-sm:absolute max-sm:top-0.5 max-sm:right-1" onClick={onClose}>
          <XIcon />
        </Button>
      )}
    </div>
  )
}

export type MountDemoBarOptions = Omit<DemoBarProps, 'message'> & {
  /** Where the bar is put: appended for `floating`, prepended for `top`. Default `document.body`. */
  target?: HTMLElement
}

export interface DemoBarHandle {
  /** Changes some props, for example the texts after a language change. A closed bar stays closed. */
  update: (props: Partial<Omit<MountDemoBarOptions, 'target' | 'placement'>>) => void
  /** Shows `message` in place of the notice for a while, bringing a closed bar back. */
  flash: (message: React.ReactNode, duration?: number) => void
}

/**
 * Puts a `DemoBar` on a page from plain code, in a React root of its own, so the app under demonstration stays
 * unmodified. The bar has a close button; `onClose` is called after it closes.
 */
export function mountDemoBar({ target = document.body, ...options }: MountDemoBarOptions): DemoBarHandle {
  const host = document.createElement('div')
  host.style.display = 'contents'
  if (options.placement === 'top') target.prepend(host)
  else target.append(host)

  const root = createRoot(host)
  let props = options
  let message: React.ReactNode
  let closed = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const render = () => {
    const close = () => {
      closed = true
      // Synchronous, so `onClose` sees the page without the bar.
      flushSync(render)
      props.onClose?.()
    }
    root.render(closed ? null : <DemoBar {...props} message={message} onClose={close} />)
  }
  render()

  return {
    update: (next) => {
      props = { ...props, ...next }
      render()
    },
    flash: (next, duration = 4000) => {
      closed = false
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
