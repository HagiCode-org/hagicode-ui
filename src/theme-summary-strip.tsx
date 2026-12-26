import { Badge } from './badge.js'
import { ThemeSwatchPreview, type ThemeSwatches } from './theme-swatch-preview.js'
import { cn } from './utils.js'

export interface ThemeSummaryStripProps {
  /** Swatches of the selected theme. */
  swatches: ThemeSwatches
  themeName: string
  familyName: string
  modeLabel: string
  previewingLabel?: string
  /** Shows the previewing badge when the selected theme differs from the applied one. */
  showPreviewingBadge: boolean
  className?: string
}

/** Compact summary of the selected theme: swatch miniature, name, family and mode. */
export function ThemeSummaryStrip({ swatches, themeName, familyName, modeLabel, previewingLabel = 'Previewing', showPreviewingBadge, className }: ThemeSummaryStripProps) {
  return (
    <div data-testid="theme-summary-strip" className={cn('flex min-w-0 items-center gap-3 rounded-lg border border-border/70 p-2', className)}>
      <div className="h-10 w-16 shrink-0">
        <ThemeSwatchPreview swatches={swatches} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold leading-5 text-foreground" title={themeName}>
          {themeName}
        </span>
        <span className="truncate text-xs leading-4 text-muted-foreground">
          {familyName} · {modeLabel}
        </span>
      </div>
      {showPreviewingBadge ? (
        <Badge variant="outline" className="shrink-0 rounded-full border-dashed px-2 py-0 text-[0.6875rem]" data-testid="theme-summary-previewing">
          {previewingLabel}
        </Badge>
      ) : null}
    </div>
  )
}
