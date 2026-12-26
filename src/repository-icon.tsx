import { useState, type ComponentType, type CSSProperties } from 'react'
import { cn } from './utils.js'

/** A Lucide icon, or anything that draws itself at `size`. */
export type RepositoryGlyph = ComponentType<{ size?: number; 'aria-hidden'?: 'true' }>

const defaultLabel = (name: string) => `Repository icon: ${name}`

export interface RepositoryGlyphIconProps {
  icon: RepositoryGlyph
  /** Edge length of the square box in pixels. The icon is drawn at the same size. */
  size: number
  /** Repository name. Leave it out for a decorative icon. */
  label?: string
  formatLabel?: (label: string) => string
  /** The repository's own colour. `style.color` replaces it. */
  color?: string
  className?: string
  style?: CSSProperties
}

/** One glyph in a square box of `size` pixels, in the repository's colour. */
export function RepositoryGlyphIcon({ icon: Icon, size, label, formatLabel = defaultLabel, color, className, style }: RepositoryGlyphIconProps) {
  const decorative = !label

  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : formatLabel(label)}
      aria-hidden={decorative ? true : undefined}
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size, color, ...style }}
    >
      <Icon size={size} aria-hidden="true" />
    </span>
  )
}

export interface RepositoryIconProps {
  /** An emoji or other short text. It wins over the image and the glyph. */
  text?: string | null
  /** An image file. The glyph stands in without one, and once it has failed to load. */
  imageUrl?: string | null
  glyph?: RepositoryGlyph | null
  glyphColor?: string
  /** Accessible name, announced as "Repository icon: <label>". Leave it out for a decorative icon. */
  label?: string
  formatLabel?: (label: string) => string
  /** Edge length of the square icon in pixels. Glyphs, images and text share the same box. */
  size?: number
  /** Edge length used only for an image, for a picture drawn larger than the glyphs. Defaults to `size`. */
  imageSize?: number
  className?: string
  style?: CSSProperties
}

/** The icon of one repository: text, an image file, or a glyph, all in a box of the same size. */
export function RepositoryIcon({ text, imageUrl, glyph, glyphColor, label, formatLabel = defaultLabel, size = 20, imageSize, className, style }: RepositoryIconProps) {
  // A new address starts a new attempt.
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)
  const decorative = !label

  if (text) {
    return (
      <span
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : formatLabel(label)}
        aria-hidden={decorative ? true : undefined}
        className={cn('inline-flex shrink-0 items-center justify-center leading-none', className)}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.8), ...style }}
      >
        {text}
      </span>
    )
  }

  if (imageUrl && failedImageUrl !== imageUrl) {
    const edge = imageSize ?? size
    return (
      <img
        src={imageUrl}
        alt={decorative ? '' : formatLabel(label)}
        aria-hidden={decorative ? true : undefined}
        width={edge}
        height={edge}
        draggable={false}
        onError={() => setFailedImageUrl(imageUrl)}
        className={cn('inline-block shrink-0 object-contain', className)}
        style={{ width: edge, height: edge, ...style }}
      />
    )
  }

  return glyph ? <RepositoryGlyphIcon icon={glyph} size={size} label={label} formatLabel={formatLabel} color={glyphColor} className={className} style={style} /> : null
}
