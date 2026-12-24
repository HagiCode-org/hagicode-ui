import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { useUiText } from '../ui-text.js'
import { renderMermaid, type MermaidHandle, type MermaidInteractionConfig, type MermaidLabelOverrides, type MermaidTokens } from '@hagicode/hagilight-mermaid'
import { useColorMode } from '../color-mode.js'
import { capToNaturalWidth } from './mermaid-natural-size.js'

type MermaidPreset = NonNullable<Parameters<typeof renderMermaid>[2]>['preset']

/**
 * Imperative handle for callers that open the enlarged viewer from their own controls,
 * such as a proposal header button.
 */
export interface MermaidDiagramHandle {
  expand: () => void
}

/**
 * Props for the MermaidDiagram component.
 */
interface MermaidDiagramProps {
  /** The Mermaid diagram source code */
  chart: string
  /** Optional additional CSS class names, applied to the host element */
  className?: string
  /** Path tracing and part focus. On by default; pass `{ enabled: false }` for a static diagram. Read at mount. */
  interaction?: MermaidInteractionConfig
  /** Play the dependency-order reveal the first time a diagram comes into view. Read at mount. */
  entrance?: boolean
  /** Open the enlarged viewer on double-click. */
  expandOnDoubleClick?: boolean
  /** The renderer's appearance preset. Its own default when omitted. */
  preset?: MermaidPreset
  /** Called when the enlarged viewer opens; the returned function runs when it closes. Read at mount. */
  onViewerOpen?: () => () => void
}

/** Maps the renderer's colour roles onto the theme tokens. A module constant, because the renderer caches by value. */
const MERMAID_TOKENS: MermaidTokens = {
  background: '--background',
  foreground: '--foreground',
  primary: '--primary',
  accent: '--accent',
  primaryForeground: '--primary-foreground',
}

/** The enlarged viewer is a native dialog that the renderer appends inside the diagram. */
const VIEWER_DIALOG_SELECTOR = 'dialog.mermaid-viewer'

/**
 * Esc closes the enlarged viewer and nothing else. A drawer around the diagram listens for Esc on the
 * document during the capture phase, so the keydown stops at the window, which captures first.
 */
function keepEscapeInViewer(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (event.target instanceof Element && event.target.closest(VIEWER_DIALOG_SELECTOR)) event.stopPropagation()
}

/**
 * A React wrapper around `@hagicode/hagilight-mermaid`. The renderer draws the diagram, its reveal, path tracing and
 * enlarged viewer; this supplies the light or dark mode, the preset, the theme tokens and the labels.
 * Import `@hagicode/ui/mermaid.css` once.
 */
export const MermaidDiagram = React.memo(
  forwardRef<MermaidDiagramHandle, MermaidDiagramProps>(({ chart, className, interaction, entrance = true, expandOnDoubleClick = false, preset, onViewerOpen }, ref) => {
    const t = useUiText()
    const mode = useColorMode()
    const hostRef = useRef<HTMLDivElement>(null)
    const handleRef = useRef<MermaidHandle | null>(null)

    const labels = useMemo<MermaidLabelOverrides>(
      () => ({
        rendering: t('chat.mermaid.rendering'),
        errorTitle: t('chat.mermaid.errorTitle'),
        viewSource: t('chat.mermaid.viewSource'),
        unableToRender: t('chat.mermaid.unableToRender'),
        syntaxErrorPrefix: t('chat.mermaid.syntaxErrorPrefix'),
        renderingErrorPrefix: t('chat.mermaid.renderingErrorPrefix'),
        noValidDiagram: t('chat.mermaid.noValidDiagram'),
        unknownDiagramType: t('chat.mermaid.unknownDiagramType'),
        diagramLabel: t('chat.mermaid.diagramLabel'),
        replay: t('chat.mermaid.replay'),
        expand: t('chat.mermaid.expand'),
        viewer: {
          title: t('chat.mermaid.viewer.title'),
          close: t('chat.mermaid.viewer.close'),
          zoomIn: t('chat.mermaid.viewer.zoomIn'),
          zoomOut: t('chat.mermaid.viewer.zoomOut'),
          fit: t('chat.mermaid.viewer.fit'),
          actualSize: t('chat.mermaid.viewer.actualSize'),
          hint: t('chat.mermaid.viewer.hint'),
        },
        trace: {
          pinned: t('chat.mermaid.trace.pinned'),
          clear: t('chat.mermaid.trace.clear'),
          // The renderer fills `{value}` itself; i18next would otherwise fill it with an empty string.
          upstream: t('chat.mermaid.trace.upstream', { value: '{value}' }),
          downstream: t('chat.mermaid.trace.downstream', { value: '{value}' }),
        },
      }),
      [t],
    )

    useImperativeHandle(
      ref,
      () => ({
        // Does nothing while the diagram is loading, failed to render, or has no handle yet.
        expand: () => handleRef.current?.expand(),
      }),
      [],
    )

    // Mount only: the diagram is created once, and later changes reach it through `update` below.
    useEffect(() => {
      const host = hostRef.current
      if (!host) return undefined

      const handle = renderMermaid(host, chart, {
        mode,
        preset,
        labels,
        tokens: MERMAID_TOKENS,
        interaction,
        entrance,
        className: 'my-4',
      })
      handleRef.current = handle
      return () => {
        handle.destroy()
        handleRef.current = null
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Pushes the inputs that can change while the diagram is mounted. The renderer skips a no-op update.
    useEffect(() => {
      handleRef.current?.update({ source: chart, mode, preset, labels })
    }, [chart, mode, preset, labels])

    // The renderer reports no render, open or close event, so watch the host: cap each drawn diagram at its natural
    // width, and follow the viewer's dialog. Removal of the dialog covers Esc, close and teardown.
    useEffect(() => {
      const host = hostRef.current
      if (!host) return undefined

      let release: (() => void) | null = null
      const sync = () => {
        capToNaturalWidth(host)
        const viewerOpen = host.querySelector(VIEWER_DIALOG_SELECTOR) !== null
        if (viewerOpen && !release) {
          release = onViewerOpen?.() ?? (() => {})
          window.addEventListener('keydown', keepEscapeInViewer, true)
        } else if (!viewerOpen && release) {
          release()
          release = null
          window.removeEventListener('keydown', keepEscapeInViewer, true)
        }
      }

      const observer = new MutationObserver(sync)
      observer.observe(host, { childList: true, subtree: true })
      capToNaturalWidth(host)
      return () => {
        observer.disconnect()
        release?.()
        release = null
        window.removeEventListener('keydown', keepEscapeInViewer, true)
      }
    }, [])

    return <div ref={hostRef} className={className} onDoubleClick={expandOnDoubleClick ? () => handleRef.current?.expand() : undefined} />
  }),
)

MermaidDiagram.displayName = 'MermaidDiagram'
