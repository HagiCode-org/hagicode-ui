import * as React from 'react'
import { ChevronLeft, ChevronRight, ImageOff, Maximize2, Minimize2, XIcon, ZoomIn, ZoomOut } from 'lucide-react'

import { cn } from './utils.js'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog.js'

export interface LightboxImage {
  src: string
  alt: string
  /**
   * A scene drawn behind `src`. Then `src` is a layer over it (a transparent character, say), and the two share one box
   * sized by the scene. A scene that cannot be loaded is left out and `src` is shown alone.
   */
  backgroundSrc?: string
  caption?: string
  width?: number
  height?: number
  sizeBytes?: number
}

export interface ImageLightboxLabels {
  /** Dialog name when the image has no alt text. */
  title: string
  description: string
  position: (current: number, total: number) => string
  zoomIn: string
  zoomOut: string
  zoomFit: string
  actualSize: string
  fit: string
  close: string
  loadFailed: string
  previous: string
  next: string
}

const defaultLabels: ImageLightboxLabels = {
  title: 'Image',
  description: 'Image preview',
  position: (current, total) => `${current} / ${total}`,
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomFit: 'Fit',
  actualSize: 'Actual size',
  fit: 'Fit to screen',
  close: 'Close',
  loadFailed: 'Could not load the image',
  previous: 'Previous image',
  next: 'Next image',
}

export interface ImageLightboxProps {
  images: LightboxImage[]
  /** Index of the open image, or null while the lightbox is closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
  className?: string
  labels?: Partial<ImageLightboxLabels>
  /** Locale for the zoom percentage. Defaults to the browser's. */
  locale?: string
}

const controlClassName = 'text-[var(--fx-white)] hover:bg-[color-mix(in_oklab,var(--fx-white)_10%,transparent)] hover:text-[var(--fx-white)]'
const navClassName =
  'rounded-full bg-[color-mix(in_oklab,var(--fx-black)_50%,transparent)] text-[var(--fx-white)] hover:bg-[color-mix(in_oklab,var(--fx-black)_70%,transparent)] hover:text-[var(--fx-white)]'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 8
const ZOOM_STEP = 1.25
const WHEEL_ZOOM_SENSITIVITY = 0.0015
const DOM_DELTA_LINE = 1
const DOM_DELTA_PAGE = 2
const LINE_HEIGHT_PX = 16
const PAGE_HEIGHT_PX = 800

type LoadedSize = { src: string; width: number; height: number }
type ZoomAnchor = { clientX: number; clientY: number; fx: number; fy: number }
type PanDrag = { pointerId: number; x: number; y: number; left: number; top: number; moved: boolean }

const DRAG_THRESHOLD_PX = 3

function wheelDeltaPx(event: WheelEvent) {
  if (event.deltaMode === DOM_DELTA_LINE) {
    return event.deltaY * LINE_HEIGHT_PX
  }
  if (event.deltaMode === DOM_DELTA_PAGE) {
    return event.deltaY * PAGE_HEIGHT_PX
  }
  return event.deltaY
}

function formatZoom(value: number, language: string | undefined) {
  return new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(value)
}

export function ImageLightbox({ images, index, onIndexChange, className, labels, locale }: ImageLightboxProps) {
  const text = { ...defaultLabels, ...labels }
  const total = images.length
  const shownIndex = index !== null && index >= 0 && index < total ? index : null
  const image = shownIndex === null ? null : images[shownIndex]
  const isOpen = image !== null

  const [zoom, setZoom] = React.useState<number | null>(null)
  const [loadedSize, setLoadedSize] = React.useState<LoadedSize | null>(null)
  const [previousIndex, setPreviousIndex] = React.useState(shownIndex)
  const [failedSources, setFailedSources] = React.useState<ReadonlySet<string>>(() => new Set())
  const [stage, setStage] = React.useState<HTMLDivElement | null>(null)
  const openerRef = React.useRef<HTMLElement | null>(null)
  const imageRef = React.useRef<HTMLImageElement | null>(null)
  const zoomRef = React.useRef<number | null>(null)
  const anchorRef = React.useRef<ZoomAnchor | null>(null)
  const dragRef = React.useRef<PanDrag | null>(null)
  const suppressClickRef = React.useRef(false)
  const [dragging, setDragging] = React.useState(false)

  if (shownIndex !== previousIndex) {
    setPreviousIndex(shownIndex)
    setZoom(null)
  }

  React.useLayoutEffect(() => {
    if (isOpen) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    }
  }, [isOpen])

  React.useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  React.useLayoutEffect(() => {
    const anchor = anchorRef.current
    const img = imageRef.current
    if (!anchor || !img || !stage) {
      return
    }
    anchorRef.current = null
    const rect = img.getBoundingClientRect()
    // The page's global smooth scroll-behavior would animate a plain scrollLeft write.
    stage.scrollTo({
      left: stage.scrollLeft + rect.left + anchor.fx * rect.width - anchor.clientX,
      top: stage.scrollTop + rect.top + anchor.fy * rect.height - anchor.clientY,
      behavior: 'instant',
    })
  }, [zoom, stage])

  const zoomAt = React.useCallback((factor: number, clientX: number, clientY: number) => {
    const img = imageRef.current
    if (!img || img.naturalWidth === 0) {
      return
    }
    const rect = img.getBoundingClientRect()
    const current = zoomRef.current ?? rect.width / img.naturalWidth
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current * factor))
    if (next === current) {
      return
    }
    anchorRef.current = {
      clientX,
      clientY,
      fx: (clientX - rect.left) / rect.width,
      fy: (clientY - rect.top) / rect.height,
    }
    zoomRef.current = next
    setZoom(next)
  }, [])

  React.useEffect(() => {
    if (!stage) {
      return
    }
    const handleWheel = (event: WheelEvent) => {
      if (event.shiftKey) {
        return
      }
      event.preventDefault()
      zoomAt(Math.exp(-wheelDeltaPx(event) * WHEEL_ZOOM_SENSITIVITY), event.clientX, event.clientY)
    }
    stage.addEventListener('wheel', handleWheel, { passive: false })
    return () => stage.removeEventListener('wheel', handleWheel)
  }, [stage, zoomAt])

  const close = () => onIndexChange(null)

  const move = (delta: number) => {
    if (shownIndex === null || total < 2) {
      return
    }
    onIndexChange((shownIndex + delta + total) % total)
  }

  const zoomAtStageCenter = (factor: number) => {
    if (!stage) {
      return
    }
    const rect = stage.getBoundingClientRect()
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }

  const handleStageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (event.target === event.currentTarget) {
      close()
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget
    suppressClickRef.current = false
    // Touch already pans through native overflow scrolling.
    if (event.button !== 0 || event.pointerType === 'touch') {
      return
    }
    if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight) {
      return
    }
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
      moved: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX && Math.abs(dy) < DRAG_THRESHOLD_PX) {
        return
      }
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    // The page's global smooth scroll-behavior would animate a plain scrollLeft write.
    event.currentTarget.scrollTo({ left: drag.left - dx, top: drag.top - dy, behavior: 'instant' })
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }
    dragRef.current = null
    if (drag.moved) {
      // The click that follows a drag must not count as a click on the backdrop.
      suppressClickRef.current = true
      setDragging(false)
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    }
  }

  const handleImageError = (src: string) => {
    setFailedSources((previous) => (previous.has(src) ? previous : new Set(previous).add(src)))
  }

  const isFit = zoom === null
  const sizeKnown = image !== null && loadedSize?.src === image.src ? loadedSize : null
  const figureStyle = zoom !== null && sizeKnown ? { width: sizeKnown.width * zoom, height: sizeKnown.height * zoom } : undefined
  const scene = image?.backgroundSrc && !failedSources.has(image.backgroundSrc) ? image.backgroundSrc : undefined

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          close()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        onKeyDown={handleKeyDown}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          openerRef.current?.focus()
        }}
        className={cn(
          'top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 p-0 ring-0 text-[var(--fx-white)]',
          '!bg-[color-mix(in_oklab,var(--fx-black)_95%,transparent)] !bg-none !shadow-none',
          className,
        )}
      >
        {image && shownIndex !== null ? (
          <>
            <header className="flex shrink-0 items-center gap-3 border-b border-[color-mix(in_oklab,var(--fx-white)_10%,transparent)] px-4 py-3">
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-sm font-medium text-[var(--fx-white)]">{image.alt || text.title}</DialogTitle>
                <DialogDescription className="sr-only">{text.description}</DialogDescription>
                {image.caption ? <p className="truncate text-xs text-[color-mix(in_oklab,var(--fx-white)_72%,var(--fx-night))]">{image.caption}</p> : null}
              </div>
              {total > 1 ? (
                <span className="shrink-0 text-xs tabular-nums text-[color-mix(in_oklab,var(--fx-white)_72%,var(--fx-night))]">
                  {text.position(shownIndex + 1, total)}
                </span>
              ) : null}
              <Button
                variant="ghost"
                size="icon-sm"
                className={controlClassName}
                aria-label={text.zoomOut}
                title={text.zoomOut}
                disabled={sizeKnown === null}
                onClick={() => zoomAtStageCenter(1 / ZOOM_STEP)}
              >
                <ZoomOut />
              </Button>
              <span className="w-12 shrink-0 text-center text-xs tabular-nums text-[color-mix(in_oklab,var(--fx-white)_72%,var(--fx-night))] block">
                {zoom === null ? text.zoomFit : formatZoom(zoom, locale)}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className={controlClassName}
                aria-label={text.zoomIn}
                title={text.zoomIn}
                disabled={sizeKnown === null}
                onClick={() => zoomAtStageCenter(ZOOM_STEP)}
              >
                <ZoomIn />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className={controlClassName}
                aria-label={isFit ? text.actualSize : text.fit}
                title={isFit ? text.actualSize : text.fit}
                onClick={() => setZoom(isFit ? 1 : null)}
              >
                {isFit ? <Maximize2 /> : <Minimize2 />}
              </Button>
              <Button variant="ghost" size="icon-sm" className={controlClassName} aria-label={text.close} onClick={close}>
                <XIcon />
              </Button>
            </header>

            <div className="relative flex min-h-0 flex-1">
              <div
                ref={setStage}
                className={cn('flex min-h-0 min-w-0 flex-1 p-4', !isFit && 'overflow-auto', !isFit && (dragging ? 'cursor-grabbing select-none' : 'cursor-grab'))}
                onClick={handleStageClick}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                {failedSources.has(image.src) ? (
                  <div className="m-auto flex flex-col items-center gap-2 text-center text-[color-mix(in_oklab,var(--fx-white)_72%,var(--fx-night))]">
                    <ImageOff className="size-10" aria-hidden="true" />
                    <p className="text-sm">{text.loadFailed}</p>
                  </div>
                ) : scene ? (
                  // The scene is measured (imageRef, zoom, the size the buttons wait for); the character lies over it.
                  <div
                    className={cn('relative m-auto shrink-0', isFit ? 'max-w-full' : 'max-w-none')}
                    style={figureStyle}
                  >
                    <img
                      ref={imageRef}
                      src={scene}
                      alt=""
                      onLoad={(event) =>
                        setLoadedSize({
                          src: image.src,
                          width: event.currentTarget.naturalWidth,
                          height: event.currentTarget.naturalHeight,
                        })
                      }
                      onError={() => handleImageError(scene)}
                      draggable={false}
                      className={cn('block', isFit ? 'max-h-[calc(100dvh-8rem)] max-w-full object-contain' : 'size-full')}
                    />
                    <img
                      src={image.src}
                      alt={image.alt}
                      onError={() => handleImageError(image.src)}
                      draggable={false}
                      className="pointer-events-none absolute inset-0 size-full object-contain"
                    />
                  </div>
                ) : (
                  <img
                    ref={imageRef}
                    src={image.src}
                    alt={image.alt}
                    onLoad={(event) =>
                      setLoadedSize({
                        src: image.src,
                        width: event.currentTarget.naturalWidth,
                        height: event.currentTarget.naturalHeight,
                      })
                    }
                    onError={() => handleImageError(image.src)}
                    draggable={false}
                    style={figureStyle}
                    className={cn('m-auto block shrink-0', isFit ? 'max-h-[calc(100dvh-8rem)] max-w-full object-contain' : 'max-w-none')}
                  />
                )}
              </div>

              {total > 1 ? (
                <>
                  <Button variant="ghost" size="icon" className={cn('absolute top-1/2 left-2 -translate-y-1/2', navClassName)} aria-label={text.previous} onClick={() => move(-1)}>
                    <ChevronLeft />
                  </Button>
                  <Button variant="ghost" size="icon" className={cn('absolute top-1/2 right-2 -translate-y-1/2', navClassName)} aria-label={text.next} onClick={() => move(1)}>
                    <ChevronRight />
                  </Button>
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
