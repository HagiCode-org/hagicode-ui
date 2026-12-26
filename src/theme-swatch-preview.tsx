import type { CSSProperties } from 'react'

export interface ThemeSwatches {
  background: string
  card: string
  primary: string
  foreground: string
}

export interface ThemeSwatchPreviewProps {
  swatches: ThemeSwatches
  className?: string
}

/**
 * Miniature interface drawn from four swatches (background, card, primary, foreground).
 * Every colour is an inline style, so the preview renders correctly even when the theme's class is
 * not applied to the page. It draws no text and no theme utility class, and is hidden from readers.
 */
export function ThemeSwatchPreview({ swatches, className }: ThemeSwatchPreviewProps) {
  const { background, card, primary, foreground } = swatches

  const frame: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: '0.375rem',
    background,
  }
  const surface = (top: string, left: string, right: string, bottom: string): CSSProperties => ({
    position: 'absolute',
    top,
    left,
    right,
    bottom,
    borderRadius: '0.25rem',
    background: card,
  })
  const bar = (top: string, left: string, width: string, height: string, color: string, opacity = 1): CSSProperties => ({
    position: 'absolute',
    top,
    left,
    width,
    height,
    borderRadius: '999px',
    background: color,
    opacity,
  })

  return (
    <div aria-hidden="true" className={className} style={frame}>
      <div style={surface('8%', '6%', '6%', '74%')}>
        <div style={bar('34%', '8%', '26%', '26%', primary)} />
        <div style={bar('34%', '40%', '40%', '26%', foreground, 0.35)} />
      </div>
      <div style={surface('28%', '6%', '70%', '14%')}>
        <div style={bar('36%', '12%', '62%', '22%', primary)} />
        <div style={bar('66%', '12%', '44%', '16%', foreground, 0.3)} />
      </div>
      <div style={surface('28%', '34%', '6%', '14%')}>
        <div style={bar('36%', '10%', '48%', '18%', foreground, 0.4)} />
        <div style={bar('64%', '10%', '70%', '14%', foreground, 0.22)} />
      </div>
      <div style={bar('82%', '64%', '30%', '10%', primary)} />
    </div>
  )
}
