import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, ExternalLink, Link2, Loader2, Square } from 'lucide-react'
import { Button } from './button.js'
import { useRemoteControlsLayout, type RemoteControlsLayout } from './remote-controls-placement.js'
import { RemoteArrivalRing, RemoteInputArrival, useRemoteArrivalVisible } from './remote-input-arrival.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** Whether this field receives text from another device. The app owns the connection and decides the value. */
export type RemoteInputState = 'idle' | 'connecting' | 'auto-listening' | 'manual-listening' | 'error'

export interface RemoteInputFieldProps {
  /** The field's text: the controls are placed again when it changes. */
  value: string
  /** False renders the field only: no remote button, status tooltip or open-page link. */
  showControls?: boolean
  state?: RemoteInputState
  /** Whether listening can start. An idle button of an unavailable field is disabled. */
  available?: boolean
  /** Name of the toggle button. English by default, from `state`. */
  buttonLabel?: string
  /** Tooltip of the toggle button. Defaults to `buttonLabel`. */
  statusLabel?: string
  onToggle?: () => void
  /** The page that sends text from the other device. It opens in a new tab. */
  openPageHref: string
  openPageLabel?: string
  /** The address shown in the hover preview. Defaults to `openPageHref`. */
  openPageUrl?: string
  /** A QR code of the address, 150px square. Without it the preview shows the address only. */
  qrCode?: ReactNode
  /** How many texts have landed, 0 for none. Each new number plays the arrival marks. */
  arrival?: number
  /** Read out by screen readers while the arrival marks are up. */
  receivedMessage?: string
  /** Fills the height of its parent. */
  fill?: boolean
  /** Renders the field. Spread the props on a `MentionTextarea` or a `textarea`. */
  children: (field: { className: string | undefined; 'data-reserve-bottom': 'true' | undefined }) => ReactNode
}

const DEFAULT_BUTTON_LABEL: Record<RemoteInputState, string> = {
  idle: 'Start remote input',
  connecting: 'Connecting remote input...',
  'auto-listening': 'Stop remote input',
  'manual-listening': 'Stop remote input',
  error: 'Start remote input',
}

// h-8 is 28px in the compact tier and 32px in the roomy one. Border and an opaque fill, no shadow: the cluster floats over scrolling text, which must not show through it.
const CONTROL_CLASS_NAME = 'h-8 w-8 rounded-lg border-border/60 bg-background hover:bg-muted'
const CONTROL_ICON_CLASS_NAME = 'h-4 w-4'
const PREVIEW_WIDTH = 224
const PREVIEW_OFFSET = 12

type ControlsProps = Pick<RemoteInputFieldProps, 'available' | 'onToggle' | 'openPageHref' | 'qrCode'> & {
  layout: RemoteControlsLayout
  state: RemoteInputState
  buttonLabel: string
  statusLabel: string
  openPageLabel: string
  openPageUrl: string
  /** The arrival number while its marks are up, else 0. */
  ringing: number
}

/** The two floating controls and the preview of the open-page link. Unmounting closes the preview. */
function RemoteInputControls({ layout, state, available, buttonLabel, statusLabel, onToggle, openPageHref, openPageLabel, openPageUrl, qrCode, ringing }: ControlsProps) {
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  // The preview card names the link itself, and both open upward, so the tooltip steps aside while the card is up (focus still shows it).
  const [openPageTooltipOpen, setOpenPageTooltipOpen] = useState(false)
  const [previewPosition, setPreviewPosition] = useState<{ top: number; left: number } | null>(null)
  const atEnd = layout.placement === 'end'
  const listening = state === 'auto-listening' || state === 'manual-listening'

  useEffect(() => {
    if (!showPreview || typeof window === 'undefined') {
      return
    }

    const update = () => {
      const trigger = triggerRef.current
      if (!trigger) {
        return
      }

      const rect = trigger.getBoundingClientRect()
      // The controls hug the field's right edge, so keep the preview inside the window.
      const centred = rect.left + rect.width / 2 - PREVIEW_WIDTH / 2
      const maxLeft = window.innerWidth - PREVIEW_WIDTH - PREVIEW_OFFSET
      setPreviewPosition({ top: rect.top - PREVIEW_OFFSET, left: Math.max(PREVIEW_OFFSET, Math.min(centred, maxLeft)) })
    }

    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)

    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [showPreview])

  return (
    <>
      <div
        data-testid="remote-input-controls"
        data-placement={layout.placement}
        // `end` over a field that grows beside the controls: pin the centre to the one-line box so they stay on the first row.
        style={atEnd && layout.endCentre !== null ? { top: layout.endCentre } : undefined}
        className={cn(
          'absolute z-20 flex items-center gap-1',
          atEnd
            ? cn('right-1.5 -translate-y-1/2', layout.endCentre === null && 'top-1/2')
            : // A resizable field keeps its native handle in the bottom-right corner, so the controls step left of it.
              cn('bottom-1.5', layout.resizable ? 'right-5' : 'right-1.5'),
        )}
      >
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onToggle}
              disabled={!available && state === 'idle'}
              aria-label={buttonLabel}
              title={buttonLabel}
              className={cn(
                'relative',
                CONTROL_CLASS_NAME,
                listening && 'border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300',
                state === 'error' && 'border-destructive/40 text-destructive',
              )}
            >
              {ringing ? <RemoteArrivalRing key={`link-${ringing}`} /> : null}
              {state === 'connecting' ? (
                <Loader2 className={cn(CONTROL_ICON_CLASS_NAME, 'animate-spin')} />
              ) : listening ? (
                <Square className="h-4 w-4 fill-current" />
              ) : state === 'error' ? (
                <AlertCircle className={CONTROL_ICON_CLASS_NAME} />
              ) : (
                <Link2 className={CONTROL_ICON_CLASS_NAME} />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" align="end" sideOffset={8}>
            <p className="max-w-56 leading-5">{statusLabel}</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip delayDuration={200} open={openPageTooltipOpen && !showPreview} onOpenChange={setOpenPageTooltipOpen}>
          <div ref={triggerRef} className="relative" data-testid="remote-input-open-page-trigger" onMouseEnter={() => setShowPreview(true)} onMouseLeave={() => setShowPreview(false)}>
            <TooltipTrigger asChild>
              <Button asChild variant="outline" size="icon" className={CONTROL_CLASS_NAME}>
                <a href={openPageHref} target="_blank" rel="noreferrer" aria-label={openPageLabel} title={openPageLabel}>
                  <ExternalLink className={CONTROL_ICON_CLASS_NAME} />
                </a>
              </Button>
            </TooltipTrigger>
          </div>
          <TooltipContent side="top" align="end" sideOffset={8}>
            <p className="max-w-56 leading-5">{openPageLabel}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      {showPreview && previewPosition && typeof document !== 'undefined'
        ? createPortal(
            <div className="fixed z-[200] w-56 -translate-y-full" data-hagicode-floating-layer="remote-input-qr-preview" style={{ top: previewPosition.top, left: previewPosition.left }}>
              <div className="rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg">
                <div className="flex flex-col items-center gap-3">
                  {qrCode ? <div className="rounded-lg bg-white p-3 shadow-sm">{qrCode}</div> : null}
                  <p className="text-center text-sm font-medium">{openPageLabel}</p>
                  <div className="w-full break-all rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">{openPageUrl}</div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

/**
 * A field that can receive text from another device. The toggle button and the open-page link float over the field,
 * never beside it: in its bottom-right corner, or centred on its right edge while the field is one line. The textarea
 * keeps room for them only where its text would reach them. Import `remote-input-arrival.css` once.
 */
export function RemoteInputField({
  value,
  showControls = true,
  state = 'idle',
  available = true,
  buttonLabel,
  statusLabel,
  onToggle,
  openPageHref,
  openPageLabel = 'Open remote page',
  openPageUrl,
  qrCode,
  arrival = 0,
  receivedMessage = 'Remote text received.',
  fill = false,
  children,
}: RemoteInputFieldProps) {
  const fieldRef = useRef<HTMLDivElement | null>(null)
  const layout = useRemoteControlsLayout(fieldRef, showControls, value)
  const arrivalVisible = useRemoteArrivalVisible(arrival)
  const atEnd = layout.placement === 'end'
  const toggleLabel = buttonLabel ?? DEFAULT_BUTTON_LABEL[state]

  const reserveClassName =
    showControls && layout.reserve
      ? atEnd
        ? // Room for the two controls (2 x 8 + gap 1 + inset 1.5 + breathing 2 spacing units) so one line of text never runs under them.
          'pr-[calc(var(--spacing)*20.5)]'
        : // Room for one control row (8 + inset 1.5 + gap 1): it only appears once the text would reach the corner, and at the scroll end of a fixed field.
          'pb-[calc(var(--spacing)*10.5)]'
      : undefined

  return (
    <div className={cn('min-w-0 w-full', fill && 'h-full')}>
      <div ref={fieldRef} className={cn('relative min-w-0 w-full', fill && 'h-full')}>
        {children({ className: reserveClassName, 'data-reserve-bottom': showControls && layout.reserve && !atEnd ? 'true' : undefined })}
        {showControls ? (
          <RemoteInputControls
            layout={layout}
            state={state}
            available={available}
            buttonLabel={toggleLabel}
            statusLabel={statusLabel ?? toggleLabel}
            onToggle={onToggle}
            openPageHref={openPageHref}
            openPageLabel={openPageLabel}
            openPageUrl={openPageUrl ?? openPageHref}
            qrCode={qrCode}
            ringing={arrivalVisible ? arrival : 0}
          />
        ) : null}
        {/* The corner chip would sit on the controls of a one-line field, whose link button rings on its own. */}
        {arrivalVisible ? <RemoteInputArrival key={`field-${arrival}`} chip={!(showControls && atEnd)} /> : null}
        <span role="status" aria-live="polite" className="sr-only">
          {arrivalVisible ? receivedMessage : ''}
        </span>
      </div>
    </div>
  )
}
