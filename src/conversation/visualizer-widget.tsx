import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { StandardActionButton } from '../standard-action-button.js'
import { useUiText } from '../ui-text.js'

const FRAME_MIN_HEIGHT = 48
const FRAME_MAX_HEIGHT = 2400
const FRAME_INITIAL_HEIGHT = 120

const clampFrameHeight = (height: number): number => Math.min(Math.max(Math.ceil(height), FRAME_MIN_HEIGHT), FRAME_MAX_HEIGHT)

/** The host colours the frame is seeded with: the values of the host tokens in the scope the visual sits in. */
export interface VisualizerThemeVariables {
  '--background': string
  '--foreground': string
  '--muted-foreground': string
  '--border': string
  '--radius': string
}

/** What the app's frame builder receives: the fence's content and the seed colours. */
export interface VisualizerFrameSource {
  content: string
  theme: VisualizerThemeVariables
}

/**
 * A message from the frame: its height, a render error, or a prompt to send into the session. The app's parser maps
 * its own message kinds to these tags.
 */
export type VisualizerFrameMessage = { type: 'height'; height: number } | { type: 'error' } | { type: 'prompt'; text: string }

/**
 * Resolves the host tokens to concrete values. A probe element inside the widget gives the colours in the scope the
 * visual sits in, whatever format the theme declares them in.
 */
function readThemeVariables(host: HTMLElement): VisualizerThemeVariables {
  const probe = document.createElement('div')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  host.appendChild(probe)

  const readColor = (token: string) => {
    probe.style.color = `var(${token})`
    return getComputedStyle(probe).color
  }
  probe.style.borderTopLeftRadius = 'var(--radius)'

  const variables: VisualizerThemeVariables = {
    '--background': readColor('--background'),
    '--foreground': readColor('--foreground'),
    '--muted-foreground': readColor('--muted-foreground'),
    '--border': readColor('--border'),
    '--radius': getComputedStyle(probe).borderTopLeftRadius,
  }
  probe.remove()
  return variables
}

export interface VisualizerWidgetProps {
  /** The fence's content, as written. */
  content: string
  /** True while the fence has no closing marker yet: a placeholder shows and no frame is created. */
  pending: boolean
  /** The session the message belongs to, which `sendPrompt` sends into. */
  sessionId?: string
  /**
   * The app's theme mode and theme name. A change re-reads the host colours and sends them to the open frame, so a
   * visual keeps its state when the theme switches.
   */
  themeMode?: string | null
  themeName?: string | null
  /**
   * Builds the sandboxed frame document. Without it there is no frame: the fence shows its source as plain content.
   * Pass a stable (module-level) function, as the frame is built once per content.
   */
  buildSrcdoc?: (source: VisualizerFrameSource) => string
  /** Builds the message that re-sends the host colours to the frame. */
  buildThemeMessage?: (theme: VisualizerThemeVariables) => unknown
  /** Reads a frame message. Messages it returns null for are ignored. */
  parseFrameMessage?: (data: unknown) => VisualizerFrameMessage | null
  /** Sends a prompt from the frame into the session. */
  sendPrompt?: (sessionId: string, text: string) => Promise<unknown>
}

/**
 * Draws one `visualizer` fence in a sandboxed frame. The frame is built once per content, and later theme changes
 * are sent to it as messages, so a visual keeps its state when the theme switches.
 *
 * Styles: Tailwind utilities only. Text: `UiTextProvider`. The frame builder, message parser and `sendPrompt` are
 * app props, because the visualizer runtime is private to the app.
 */
export const VisualizerWidget = ({ content, pending, sessionId, themeMode, themeName, buildSrcdoc, buildThemeMessage, parseFrameMessage, sendPrompt }: VisualizerWidgetProps) => {
  const t = useUiText()
  const hostRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [seedTheme, setSeedTheme] = useState<VisualizerThemeVariables | null>(null)
  const [theme, setTheme] = useState<VisualizerThemeVariables | null>(null)
  const [frameHeight, setFrameHeight] = useState(FRAME_INITIAL_HEIGHT)
  const [frameFailed, setFrameFailed] = useState(false)
  const [showSource, setShowSource] = useState(false)

  const isEmpty = content.trim().length === 0
  const hasFrame = Boolean(buildSrcdoc)
  const srcdoc = useMemo(
    () => (buildSrcdoc && seedTheme && !pending && !isEmpty ? buildSrcdoc({ content, theme: seedTheme }) : null),
    [content, isEmpty, pending, seedTheme],
  )

  // The host re-applies its variables when either the mode or the active theme changes; the probe runs after that.
  useEffect(() => {
    const host = hostRef.current
    if (!host) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      const next = readThemeVariables(host)
      setTheme(next)
      setSeedTheme((current) => current ?? next)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [themeName, themeMode])

  useEffect(() => {
    if (!theme || !buildThemeMessage) {
      return
    }
    frameRef.current?.contentWindow?.postMessage(buildThemeMessage(theme), '*')
  }, [theme])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) {
        return
      }

      const message = parseFrameMessage?.(event.data)
      if (!message) {
        return
      }

      if (message.type === 'height') {
        setFrameHeight(clampFrameHeight(message.height))
      } else if (message.type === 'error') {
        setFrameFailed(true)
      } else if (sendPrompt && sessionId) {
        sendPrompt(sessionId, message.text).catch((error: unknown) => {
          console.warn('Visual prompt was not sent', error)
        })
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [sendPrompt, sessionId])

  const showError = !pending && (isEmpty || frameFailed)
  // Until the first theme read has seeded the frame there is nothing to draw yet, so the placeholder stays up.
  const showPlaceholder = pending || (!showError && hasFrame && srcdoc === null)

  const sourceControls = (
    <div className="flex justify-end px-2 pb-2 pt-1">
      <StandardActionButton type="button" size="sm" tone="neutral" aria-expanded={showSource} className="" onClick={() => setShowSource((visible) => !visible)}>
        {showSource ? t('chat.visualizer.hideSource') : t('chat.visualizer.viewSource')}
      </StandardActionButton>
    </div>
  )

  const sourceBlock = showSource ? (
    <pre
      className="max-h-72 select-text overflow-auto whitespace-pre-wrap break-words border-t border-border/60 px-3 py-2 font-mono text-xs text-muted-foreground selection:bg-primary/25"
      data-testid="visualizer-source"
    >
      {content}
    </pre>
  ) : null

  if (showPlaceholder) {
    return (
      <div ref={hostRef} className="relative" data-testid="visualizer-widget" data-state="pending">
        <div role="status" className="flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3.5 py-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 shrink-0 animate-[spin_2.4s_linear_infinite]" aria-hidden="true" />
          <span className="min-w-0">{t('chat.visualizer.loading')}</span>
        </div>
      </div>
    )
  }

  if (showError) {
    return (
      <div ref={hostRef} className="relative" data-testid="visualizer-widget" data-state="error">
        <div role="alert" className="overflow-hidden rounded-xl border border-border/60 bg-card">
          <p className="min-w-0 px-3.5 py-3 text-sm font-medium text-destructive">{t('chat.visualizer.unableToRender')}</p>
          {sourceControls}
          {sourceBlock}
        </div>
      </div>
    )
  }

  // No frame builder: the visual cannot run, so its source is shown as plain content.
  if (!hasFrame) {
    return (
      <div ref={hostRef} className="relative" data-testid="visualizer-widget" data-state="plain">
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
          <pre
            className="max-h-72 select-text overflow-auto whitespace-pre-wrap break-words px-3 py-2 font-mono text-xs text-muted-foreground selection:bg-primary/25"
            data-testid="visualizer-source"
          >
            {content}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div ref={hostRef} className="relative" data-testid="visualizer-widget" data-state="ready">
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
        {srcdoc !== null ? (
          <iframe
            ref={frameRef}
            title={t('chat.visualizer.frameTitle')}
            sandbox="allow-scripts"
            srcDoc={srcdoc}
            onLoad={() => {
              if (theme && buildThemeMessage) {
                frameRef.current?.contentWindow?.postMessage(buildThemeMessage(theme), '*')
              }
            }}
            style={{ height: frameHeight }}
            className="block w-full border-0 bg-transparent"
          />
        ) : null}
        {sourceControls}
        {sourceBlock}
      </div>
    </div>
  )
}
