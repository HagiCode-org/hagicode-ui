import { useEffect, useRef } from 'react'
import { Toaster as Sonner, toast, type ToasterProps as SonnerProps } from 'sonner'
import { Loader2Icon } from 'lucide-react'
import { MorphIcon } from './morph-icon.js'
import { TOAST_STATUS_FALLBACK, TOAST_STATUS_GLYPHS, type ToastGlyphStatus } from './morph-glyphs.js'
import { DEFAULT_TOAST_LIFETIME_MS, pairToastsWithElements, resolveToastLifetimeMs } from './toast-lifetime.js'

// One component type for every final status, so a status change on a mounted toast morphs in place.
function ToastStatusIcon({ status }: { status: ToastGlyphStatus }) {
  return <MorphIcon state={status} glyphs={TOAST_STATUS_GLYPHS} fallback={TOAST_STATUS_FALLBACK} className="size-4" />
}

/**
 * Writes each toast's real lifetime onto its element (`--toast-life`, or `data-toast-untimed` when sonner never closes
 * it) so the drain line in toast.css lasts exactly as long as the toast, and marks the host while the tab is
 * hidden, because sonner holds its timer then and a CSS animation would not.
 */
function useToastLifetimeSync(hostRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const sync = () => {
      const elements = Array.from(host.querySelectorAll<HTMLElement>('[data-sonner-toast]'))
      const active = toast.getToasts().filter((entry) => !('dismiss' in entry)) as Array<{ duration?: number }>
      for (const [element, entry] of pairToastsWithElements(elements, active)) {
        const lifetime = resolveToastLifetimeMs(entry.duration)
        if (lifetime === null) {
          element.toggleAttribute('data-toast-untimed', true)
          continue
        }
        element.toggleAttribute('data-toast-untimed', false)
        const value = `${lifetime}ms`
        if (element.style.getPropertyValue('--toast-life') !== value) {
          element.style.setProperty('--toast-life', value)
        }
      }
    }

    const markHidden = () => {
      host.dataset.pageHidden = String(document.hidden)
    }

    const observer = new MutationObserver(sync)
    observer.observe(host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-type', 'data-removed'],
    })
    document.addEventListener('visibilitychange', markHidden)
    markHidden()
    sync()

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', markHidden)
    }
  }, [hostRef])
}

type SonnerPosition = NonNullable<SonnerProps['position']>

/** Sonner's six anchors plus the two mid-edge ones. */
export type ToastPosition = SonnerPosition | 'center-left' | 'center-right'

export type ToasterProps = Omit<SonnerProps, 'position'> & {
  /** @default 'bottom-right' */
  position?: ToastPosition
}

/**
 * Sonner knows six anchors. The two middle-of-the-edge anchors (`center-left`, `center-right`) ride on the matching top
 * anchor and are moved to mid-height by toast.css through `data-toast-position` on the host.
 */
const SONNER_ANCHOR: Record<ToastPosition, SonnerPosition> = {
  'top-left': 'top-left',
  'top-center': 'top-center',
  'top-right': 'top-right',
  'center-left': 'top-left',
  'center-right': 'top-right',
  'bottom-left': 'bottom-left',
  'bottom-center': 'bottom-center',
  'bottom-right': 'bottom-right',
}

/** Offsets for one anchor: only the edges the anchor touches, each cleared by its `--toast-clear-*` token. */
function offsetsFor(position: ToastPosition) {
  const anchor = SONNER_ANCHOR[position]
  const offset: Record<string, string> = {}
  if (anchor.startsWith('top')) offset.top = 'var(--toast-clear-top)'
  if (anchor.startsWith('bottom')) offset.bottom = 'var(--toast-clear-bottom)'
  if (anchor.endsWith('left')) offset.left = 'var(--toast-clear-inline)'
  if (anchor.endsWith('right')) offset.right = 'var(--toast-clear-inline)'
  return offset
}

const Toaster = ({ position: toastPosition = 'bottom-right', ...props }: ToasterProps) => {
  const hostRef = useRef<HTMLDivElement>(null)
  useToastLifetimeSync(hostRef)
  const offset = offsetsFor(toastPosition)

  return (
    <div ref={hostRef} data-toast-host="" data-toast-position={toastPosition} style={{ display: 'contents' }}>
      <Sonner
        className="toaster group"
        position={SONNER_ANCHOR[toastPosition]}
        gap={8}
        duration={DEFAULT_TOAST_LIFETIME_MS}
        offset={offset}
        mobileOffset={offset}
        icons={{
          success: <ToastStatusIcon status="success" />,
          info: <ToastStatusIcon status="info" />,
          warning: <ToastStatusIcon status="warning" />,
          error: <ToastStatusIcon status="error" />,
          loading: <Loader2Icon className="size-4 animate-spin" />,
        }}
        style={
          {
            '--normal-bg': 'var(--popover)',
            '--normal-text': 'var(--popover-foreground)',
            '--normal-border': 'var(--border)',
            '--border-radius': 'var(--radius)',
          } as React.CSSProperties
        }
        toastOptions={{
          classNames: {
            toast: 'cn-toast toast-hydration toast-motion bg-popover text-popover-foreground border-border shadow-lg',
            title: 'text-foreground',
            description: 'text-muted-foreground',
            actionButton: 'bg-primary text-primary-foreground',
            cancelButton: 'bg-muted text-muted-foreground',
          },
        }}
        {...props}
      />
    </div>
  )
}

export { Toaster }
