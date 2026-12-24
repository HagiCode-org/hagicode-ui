import { memo, useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { ImageOff, Loader2 } from 'lucide-react'
import { useImageLightboxLabels } from '../image-lightbox-labels.js'
import { ImageLightbox, type LightboxImage } from '../image-lightbox.js'
import { useUiLocale, useUiText } from '../ui-text.js'
import { LocalPathLink, useLocalPathAdapter } from './local-path-link.js'
import { localImageFootnoteTargetId, type LocalImageEntry } from './message-image-references.js'

// A press that moves further than this is a drag, not an activation.
const DRAG_THRESHOLD_PX = 4

type ThumbnailLoad = { status: 'loading' } | { status: 'loaded'; blob: Blob; previewUrl: string } | { status: 'unavailable' }

type ViewerState = {
  images: LightboxImage[]
  keys: string[]
  activeIndex: number
  objectUrls: readonly string[]
}

/** True when a non-collapsed window selection touches the element, so the press was a text selection. */
function selectionTouches(element: Element): boolean {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return false
  }

  return selection.getRangeAt(0).intersectsNode(element)
}

/** Moves focus to a footer entry (its loaded thumbnail when there is one), which the footnote marker links to. */
export function focusLocalImageTarget(targetId: string) {
  const target = document.getElementById(targetId)
  ;(target?.querySelector('button') ?? target)?.focus()
}

/** Numbered marker in the message prose. It links to the footer entry and never opens the path on the host. */
export const LocalImageFootnoteMarker = memo(function LocalImageFootnoteMarker({ ordinal, fileName, targetId }: { ordinal: number; fileName: string; targetId: string }) {
  const t = useUiText()

  return (
    <sup className="ml-0.5 align-super">
      <a
        href={`#${targetId}`}
        aria-label={t('chat.localImage.footnoteAriaLabel', { ordinal, name: fileName })}
        data-testid="chat-local-image-footnote"
        className="rounded-sm px-0.5 font-medium text-primary-text no-underline hover:text-primary-text/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          event.preventDefault()
          focusLocalImageTarget(targetId)
        }}
      >
        [{ordinal}]
      </a>
    </sup>
  )
})

type MessageImageThumbnailProps = {
  entry: LocalImageEntry
  targetId: string
  sessionId: string
  sessionTitle?: string
  currentInterfaceLanguage?: string
  onBlobChange: (key: string, blob: Blob | null) => void
  onOpen: (key: string) => void
}

const MessageImageThumbnail = memo(function MessageImageThumbnail({ entry, targetId, sessionId, sessionTitle, onBlobChange, onOpen }: MessageImageThumbnailProps) {
  const t = useUiText()
  const { usePathOpenMode, requestSessionLocalImage } = useLocalPathAdapter()
  // The unavailable state offers the same path action as a message path: nothing when the mode is No link.
  const { effectiveMode } = usePathOpenMode({ hasSession: Boolean(sessionId && sessionTitle) })
  const itemRef = useRef<HTMLLIElement | null>(null)
  const pressRef = useRef<{ x: number; y: number } | null>(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const [load, setLoad] = useState<ThumbnailLoad>({ status: 'loading' })
  const { key, rawPath, fileName, ordinal } = entry

  // Loading starts when the entry first enters the transcript viewport and then stays once loaded.
  useEffect(() => {
    if (visible) {
      return
    }

    const element = itemRef.current
    if (!element) {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((item) => item.isIntersecting || item.intersectionRatio > 0)) {
        setVisible(true)
        observer.disconnect()
      }
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])

  // A result for a path or session that has since changed is ignored: the cleanup cancels the request.
  // The adapter's request function is read here, not listed as a dependency, so a new adapter object never refetches.
  useEffect(() => {
    if (!visible) {
      return
    }

    let cancelled = false
    setLoad({ status: 'loading' })
    const request = requestSessionLocalImage(sessionId, rawPath)
    request.then(
      (blob) => {
        if (!cancelled) {
          setLoad({ status: 'loaded', blob, previewUrl: URL.createObjectURL(blob) })
        }
      },
      () => {
        if (!cancelled) {
          setLoad({ status: 'unavailable' })
        }
      },
    )

    return () => {
      cancelled = true
      request.cancel()
    }
  }, [visible, sessionId, rawPath])

  // The preview object URL lives as long as this loaded state: it is revoked on replacement, removal and unmount.
  useEffect(() => {
    if (load.status !== 'loaded') {
      return
    }

    const previewUrl = load.previewUrl
    return () => URL.revokeObjectURL(previewUrl)
  }, [load])

  useEffect(() => {
    onBlobChange(key, load.status === 'loaded' ? load.blob : null)
    return () => onBlobChange(key, null)
  }, [key, load, onBlobChange])

  const canOpenPath = effectiveMode !== 'none' && Boolean(sessionId && sessionTitle)

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    pressRef.current = { x: event.clientX, y: event.clientY }
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const press = pressRef.current
    pressRef.current = null
    // Only a plain activation opens the viewer: a double click, a dragged press or a selection is text selection.
    if (event.detail > 1 || (press !== null && Math.hypot(event.clientX - press.x, event.clientY - press.y) > DRAG_THRESHOLD_PX) || selectionTouches(event.currentTarget)) {
      return
    }
    onOpen(key)
  }

  return (
    <li ref={itemRef} id={targetId} tabIndex={-1} className="min-w-0 max-w-full focus:outline-none" data-testid="chat-local-image-entry">
      <figure className="m-0 flex max-w-full flex-col gap-1">
        {load.status === 'loaded' ? (
          <button
            type="button"
            aria-label={t('chat.localImage.openLabel', { name: fileName })}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            className="block max-w-full cursor-zoom-in rounded-lg border border-border/70 bg-muted/40 p-1 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <img src={load.previewUrl} alt={fileName} className="block h-auto max-h-[160px] w-auto max-w-[min(240px,100%)] object-contain" />
          </button>
        ) : load.status === 'unavailable' ? (
          <div
            role="status"
            className="flex min-h-20 w-60 max-w-full flex-col items-start justify-center gap-1 rounded-lg border border-dashed border-border px-3 py-2 text-xs leading-5 text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <ImageOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('chat.localImage.unavailable')}
            </span>
            {canOpenPath ? <LocalPathLink rawPath={rawPath} displayText={fileName} pathKind="file" sessionId={sessionId} sessionTitle={sessionTitle} /> : null}
          </div>
        ) : (
          <div
            role="status"
            className="flex min-h-20 w-60 max-w-full items-center justify-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground"
          >
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
            <span>{t('chat.localImage.loading')}</span>
          </div>
        )}
        <figcaption className="max-w-full text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]">
          <span className="tabular-nums">[{ordinal}]</span> {fileName}
        </figcaption>
      </figure>
    </li>
  )
})

export interface MessageImageThumbnailsProps {
  /** Visible entries of one message, in ordinal order. */
  entries: readonly LocalImageEntry[]
  /** Instance-scoped prefix of the footer target ids. */
  idPrefix: string
  sessionId: string
  sessionTitle?: string
  currentInterfaceLanguage?: string
}

/**
 * The footer of one message: a thumbnail per visible image entry and a viewer over the entries that loaded. The viewer
 * keeps the entries it opened with, so a later failure cannot move an open image to another file.
 *
 * Styles: Tailwind utilities only. Text: `UiTextProvider`. Images and path mode: `LocalPathProvider`.
 */
export const MessageImageThumbnails = memo(function MessageImageThumbnails({ entries, idPrefix, sessionId, sessionTitle }: MessageImageThumbnailsProps) {
  const t = useUiText()
  const lightboxLabels = useImageLightboxLabels()
  const locale = useUiLocale()
  const [blobs, setBlobs] = useState<ReadonlyMap<string, Blob>>(() => new Map())
  const [viewer, setViewer] = useState<ViewerState | null>(null)
  const viewerObjectUrls = viewer?.objectUrls ?? null

  const handleBlobChange = useCallback((key: string, blob: Blob | null) => {
    setBlobs((previous) => {
      if (blob === null ? !previous.has(key) : previous.get(key) === blob) {
        return previous
      }
      const next = new Map(previous)
      if (blob) {
        next.set(key, blob)
      } else {
        next.delete(key)
      }
      return next
    })
  }, [])

  // Object URLs for the viewer are made on open and revoked when the viewer closes or the footer unmounts.
  useEffect(() => {
    if (!viewerObjectUrls) {
      return
    }

    return () => viewerObjectUrls.forEach((url) => URL.revokeObjectURL(url))
  }, [viewerObjectUrls])

  const openViewer = useCallback(
    (key: string) => {
      const shown = entries.filter((entry) => blobs.has(entry.key))
      const activeIndex = shown.findIndex((entry) => entry.key === key)
      if (activeIndex < 0) {
        return
      }

      const objectUrls: string[] = []
      const images = shown.map((entry) => {
        const src = URL.createObjectURL(blobs.get(entry.key) as Blob)
        objectUrls.push(src)
        return { src, alt: entry.fileName, caption: entry.fileName }
      })
      setViewer({ images, keys: shown.map((entry) => entry.key), activeIndex, objectUrls })
    },
    [blobs, entries],
  )

  // An entry removed by a rewrite closes the viewer rather than showing a different file under the same position.
  useEffect(() => {
    if (!viewer) {
      return
    }

    const activeKey = viewer.keys[viewer.activeIndex]
    if (!entries.some((entry) => entry.key === activeKey)) {
      setViewer(null)
    }
  }, [entries, viewer])

  const handleIndexChange = useCallback((index: number | null) => {
    if (index === null) {
      setViewer(null)
      return
    }
    setViewer((previous) => (previous && index >= 0 && index < previous.images.length ? { ...previous, activeIndex: index } : previous))
  }, [])

  if (entries.length === 0) {
    return null
  }

  return (
    <section aria-label={t('chat.localImage.sectionLabel')} className="mt-2 max-w-full" data-testid="message-image-footer">
      <ul className="m-0 flex max-w-full list-none flex-wrap items-start gap-3 p-0">
        {entries.map((entry) => (
          <MessageImageThumbnail
            key={entry.key}
            entry={entry}
            targetId={localImageFootnoteTargetId(idPrefix, entry.ordinal)}
            sessionId={sessionId}
            sessionTitle={sessionTitle}
            onBlobChange={handleBlobChange}
            onOpen={openViewer}
          />
        ))}
      </ul>
      <ImageLightbox labels={lightboxLabels} locale={locale} images={viewer?.images ?? []} index={viewer?.activeIndex ?? null} onIndexChange={handleIndexChange} />
    </section>
  )
})
