import React, { createContext, useContext, useState, useMemo, type ReactNode } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'
import { reactNodeText } from '../display-text.js'
import { useUiText } from '../ui-text.js'

/** A session image reference parsed from a `hagiimag://` link. */
export interface HagiImageRef {
  sessionId: string
  imageId: string
}

/**
 * What the app supplies for `hagiimag://` links. Without a provider every link renders as a plain external link.
 */
export interface ImageLinkAdapter {
  /** Parses a `hagiimag://` URL, or returns null for any other link. */
  parseHagiImageUrl: (href: string) => HagiImageRef | null
  /** The URL the browser loads the image from. */
  getLocalImagePath: (sessionId: string, imageId: string) => string
}

const defaultAdapter: ImageLinkAdapter = {
  parseHagiImageUrl: () => null,
  getLocalImagePath: () => '',
}

const ImageLinkContext = createContext<ImageLinkAdapter>(defaultAdapter)

/** Supplies the app's `hagiimag://` adapter to `ImageLink`. Memoize `adapter`. */
export function ImageLinkProvider({ adapter, children }: { adapter: ImageLinkAdapter; children: ReactNode }) {
  return <ImageLinkContext.Provider value={adapter}>{children}</ImageLinkContext.Provider>
}

interface ImageLinkProps {
  href: string
  children?: React.ReactNode
}

/**
 * A `hagiimag://` image in proposal Markdown: a spinner, then the image, or an error card when it fails to load. Other
 * links render as a plain external link.
 *
 * Styles: Tailwind utilities only. Text: `UiTextProvider` (`proposal.imageLoadFailed`).
 */
export function ImageLink({ href, children }: ImageLinkProps) {
  const t = useUiText()
  const { parseHagiImageUrl, getLocalImagePath } = useContext(ImageLinkContext)
  const [loadStatus, setLoadStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  // Parse hagiimag:// URL
  const parsed = useMemo(() => {
    return parseHagiImageUrl(href)
  }, [href, parseHagiImageUrl])

  if (!parsed) {
    // Not a hagiimag:// URL, render as regular link
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary-text hover:underline">
        {children || href}
      </a>
    )
  }

  // Build local file path
  const localPath = getLocalImagePath(parsed.sessionId, parsed.imageId)

  return (
    <span className="relative inline-flex align-top">
      {loadStatus === 'loading' && (
        <span className="inline-flex items-center justify-center w-48 h-48 bg-muted rounded-lg">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </span>
      )}
      {loadStatus === 'error' && (
        <span className="inline-flex items-center justify-center w-48 h-48 bg-muted rounded-lg">
          <span className="text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-red-700 dark:text-red-400 mb-2" />
            <span className="block text-xs text-muted-foreground">{t('proposal.imageLoadFailed')}</span>
          </span>
        </span>
      )}
      <img
        src={localPath}
        alt={reactNodeText(children) || parsed.imageId}
        className={`max-w-xs max-h-48 rounded-lg shadow-sm ${loadStatus !== 'loaded' ? 'hidden' : ''}`}
        onLoad={() => setLoadStatus('loaded')}
        onError={() => setLoadStatus('error')}
      />
    </span>
  )
}
