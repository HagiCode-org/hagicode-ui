import React, { useEffect, useMemo, useState } from 'react'
import { useImageLightboxLabels } from '../../image-lightbox-labels.js'
import { useUiLocale, useUiText } from '../../ui-text.js'
import { ImageOff } from 'lucide-react'
import { ImageLightbox, type LightboxImage } from '../../image-lightbox.js'
import type { ToolResultImage } from '../tool-types.js'

interface ReadImagePreviewProps {
  image: ToolResultImage
  /** Accessible name for the image, usually the file name */
  alt: string
}

/**
 * ReadImagePreview - Renders the image a Read tool call returned as inline base64 data.
 *
 * Clicking the image opens it in the lightbox. Falls back to a short message when the browser
 * cannot decode the data (for example a truncated payload).
 */
export const ReadImagePreview: React.FC<ReadImagePreviewProps> = React.memo(({ image, alt }) => {
  const t = useUiText()
  const lightboxLabels = useImageLightboxLabels()
  const locale = useUiLocale()
  const [failed, setFailed] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const lightboxImages = useMemo<LightboxImage[]>(() => [{ src: image.src, alt }], [image.src, alt])

  useEffect(() => {
    setFailed(false)
  }, [image.src])

  if (failed) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <ImageOff className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        {t('chat.toolResults.read.imageLoadFailed')}
      </div>
    )
  }

  return (
    <div className="flex justify-center bg-muted/40 p-3">
      <button
        type="button"
        aria-label={t('chat.toolCalls.imageRow.openImage', { name: alt })}
        onClick={() => setLightboxOpen(true)}
        className="block max-w-full cursor-zoom-in rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <img src={image.src} alt={alt} width={image.width} height={image.height} decoding="async" className="block h-auto max-w-full rounded-sm" onError={() => setFailed(true)} />
      </button>
      <ImageLightbox labels={lightboxLabels} locale={locale} images={lightboxImages} index={lightboxOpen ? 0 : null} onIndexChange={(next) => setLightboxOpen(next !== null)} />
    </div>
  )
})

ReadImagePreview.displayName = 'ReadImagePreview'
