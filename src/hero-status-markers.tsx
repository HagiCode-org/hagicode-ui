import { CornerDownLeft, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** One mark on a hero card: the default hero, or the one Ctrl/⌘+Enter starts with. */
export interface HeroStatusMarker {
  kind: 'default' | 'quick-submit'
  label: string
  testId: string
}

export interface HeroStatusMarkersProps {
  markers: readonly HeroStatusMarker[]
  testId?: string
}

function resolveMarkerIcon(kind: HeroStatusMarker['kind']): ReactNode {
  switch (kind) {
    case 'default':
      return <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
    case 'quick-submit':
      return <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
  }
}

/** The corner chips of a marked hero card. Their tones and arrival come from `hero-spotlight.css`. */
export function HeroStatusMarkers({ markers, testId = 'hero-status-markers' }: HeroStatusMarkersProps) {
  if (markers.length === 0) {
    return null
  }

  return (
    <div className="pointer-events-none absolute left-0 top-0 z-20 flex items-center gap-1" data-hero-commit-omit="" data-testid={testId}>
      {markers.map((marker) => (
        <Tooltip key={marker.testId} delayDuration={200}>
          <TooltipTrigger asChild>
            <button
              type="button"
              data-testid={marker.testId}
              data-kind={marker.kind}
              aria-label={marker.label}
              className={cn(
                'hero-status-marker pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-full border transition-colors',
                'hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              )}
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
              }}
            >
              {resolveMarkerIcon(marker.kind)}
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            align="start"
            sideOffset={8}
            className="max-w-[16rem] rounded-lg border border-border/60 bg-popover/98 px-3 py-2 text-left text-xs leading-relaxed text-popover-foreground shadow-lg"
          >
            {marker.label}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
