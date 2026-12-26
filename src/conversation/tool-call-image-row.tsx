import React, { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import type { ToolSummaryCardTone } from './tool-summary-card.js'

const MAX_VISIBLE_THUMBNAILS = 4
const TILE_CLASS_NAME = 'flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40'
const TILE_BUTTON_CLASS_NAME = 'transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

export interface ToolCallImageRowProps {
  icon: React.ReactNode
  /** Background of the icon tile. */
  iconColor: string
  /** The tool's name. */
  title: string
  /** Status badge beside the name. */
  badge?: React.ReactNode
  /** What the call read or made. Also names the thumbnails. */
  fileName: string
  /** Time, dimensions, size: shown with dots between. */
  meta: readonly string[]
  metaTitle?: string
  tone?: ToolSummaryCardTone
  /** Accessible name of the details button. */
  openDetailsLabel: string
  images: readonly { src: string }[]
  onOpenDetails: () => void
  onOpenImage: (imageIndex: number) => void
}

/**
 * A completed image-producing tool call shown as its own row, outside the folded tool group.
 *
 * The details button and the thumbnails are siblings, so keyboard and screen-reader users reach each control on its
 * own. Thumbnails that fail to decode become a placeholder of the same size. Past four, a tile counts the rest.
 *
 * Text: `UiTextProvider`.
 */
export const ToolCallImageRow: React.FC<ToolCallImageRowProps> = ({ icon, iconColor, title, badge, fileName, meta, metaTitle, tone = {}, openDetailsLabel, images, onOpenDetails, onOpenImage }) => {
  const t = useUiText()
  const [failedSources, setFailedSources] = useState<ReadonlySet<string>>(() => new Set())
  const openImageLabel = t('chat.toolCalls.imageRow.openImage', { name: fileName })
  const visibleImages = images.slice(0, MAX_VISIBLE_THUMBNAILS)
  const hiddenCount = images.length - visibleImages.length

  const markFailed = (src: string) => {
    setFailedSources((previous) => (previous.has(src) ? previous : new Set(previous).add(src)))
  }

  return (
    <div className="flex flex-wrap items-stretch gap-2">
      <button
        type="button"
        onClick={onOpenDetails}
        aria-label={openDetailsLabel}
        className={cn(
          'group flex min-w-0 items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 w-72',
          tone.container,
          tone.interactive,
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg text-sm text-primary-foreground shadow-sm" style={{ backgroundColor: iconColor }} aria-hidden="true">
          {icon}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-start justify-between gap-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">{title}</span>
            </span>
            {badge}
          </span>

          <span className={cn('mt-1 block truncate text-sm', tone.summary)}>{fileName}</span>

          <span className={cn('mt-2 flex flex-wrap items-center gap-2 text-[0.6875rem] leading-4', tone.meta)} title={metaTitle}>
            {meta.map((part, index) => (
              <React.Fragment key={index}>
                {index > 0 && <span aria-hidden="true">•</span>}
                <span>{part}</span>
              </React.Fragment>
            ))}
          </span>
        </span>
      </button>

      {visibleImages.map((image, index) => {
        if (failedSources.has(image.src)) {
          return (
            <span key={image.src} role="img" aria-label={t('chat.toolCalls.imageRow.failed')} title={t('chat.toolCalls.imageRow.failed')} className={cn(TILE_CLASS_NAME, 'text-muted-foreground')}>
              <ImageOff className="size-5" aria-hidden="true" />
            </span>
          )
        }

        return (
          <button key={image.src} type="button" onClick={() => onOpenImage(index)} aria-label={openImageLabel} className={cn(TILE_CLASS_NAME, TILE_BUTTON_CLASS_NAME)}>
            <img src={image.src} alt="" decoding="async" draggable={false} className="size-full object-cover" onError={() => markFailed(image.src)} />
          </button>
        )
      })}

      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => onOpenImage(MAX_VISIBLE_THUMBNAILS)}
          aria-label={t('chat.toolCalls.imageRow.more', { count: hiddenCount })}
          className={cn(TILE_CLASS_NAME, 'text-sm font-medium text-foreground', TILE_BUTTON_CLASS_NAME)}
        >
          +{hiddenCount}
        </button>
      )}
    </div>
  )
}
