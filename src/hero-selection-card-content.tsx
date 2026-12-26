import { memo, type ReactNode } from 'react'
import { Info } from 'lucide-react'
import { Badge } from './badge.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** What the card says under its avatar. Keep presentation explicit through variants instead of layering boolean props. */
export type HeroSelectionCardVariant = 'avatar-only' | 'two-tips' | 'agent-cli-model-pair' | 'custom'

export type HeroSelectionCardLayout = 'stacked' | 'inline'

export type HeroSelectionCardBadge = {
  label: string
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'
}

export interface HeroSelectionCardContentProps {
  variant: HeroSelectionCardVariant
  layout?: HeroSelectionCardLayout
  name: string
  subtitle?: string | null
  /** At most the first two non-empty tips are shown, by the `two-tips` variant. */
  tips?: readonly (string | null | undefined)[]
  /** The model label of the `agent-cli-model-pair` variant. */
  secondaryLabel?: string | null
  badge?: HeroSelectionCardBadge | null
  customContent?: ReactNode
  singleLineName?: boolean
  contentClassName?: string
}

const normalizeTips = (tips: HeroSelectionCardContentProps['tips']) =>
  (tips ?? [])
    .map((tip) => tip?.trim())
    .filter((tip): tip is string => Boolean(tip))
    .slice(0, 2)

/** The text of a hero card: name, subtitle, tips, model label, custom content and badge. */
export const HeroSelectionCardContent = memo(function HeroSelectionCardContent({
  variant,
  layout = 'stacked',
  name,
  subtitle,
  tips,
  secondaryLabel,
  badge,
  customContent,
  singleLineName = false,
  contentClassName,
}: HeroSelectionCardContentProps) {
  const resolvedTips = normalizeTips(tips)
  const isInline = layout === 'inline'
  const resolvedSubtitle = subtitle?.trim()
  const showSubtitle = Boolean(resolvedSubtitle) && variant !== 'agent-cli-model-pair'

  const tipStyleItem = (content: string, testKey: string) => (
    <div key={testKey} className="line-clamp-2 rounded-xl border border-border/50 bg-muted/20 px-2.5 py-1.5 text-[0.6875rem] leading-4 text-muted-foreground">
      {content}
    </div>
  )

  return (
    <div className={cn('min-w-0 flex-1', isInline ? 'space-y-1 text-left' : 'w-full space-y-1.5 text-center', contentClassName)}>
      <div className="min-w-0">
        {showSubtitle && variant === 'custom' ? (
          <div className="inline-flex max-w-full min-w-0 items-center gap-1">
            <div className={cn('min-w-0 text-sm font-semibold leading-5 text-foreground', singleLineName ? 'truncate' : 'line-clamp-2')} title={name}>
              {name}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted/40 p-0.5 text-muted-foreground hover:bg-muted/60">
                  <Info className="size-3" />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[14rem]">
                <p className="text-xs leading-relaxed">{resolvedSubtitle}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div className={cn('text-sm font-semibold leading-5 text-foreground', singleLineName ? 'truncate' : 'line-clamp-2')} title={name}>
            {name}
          </div>
        )}
        {showSubtitle && variant !== 'custom' ? <div className="mt-1 line-clamp-2 text-xs leading-4 text-muted-foreground">{resolvedSubtitle}</div> : null}
      </div>

      {variant === 'two-tips' ? (
        <div className="space-y-1.5" data-testid="hero-selection-card-tips">
          {resolvedTips.map((tip, index) => tipStyleItem(tip, `${tip}-${index}`))}
        </div>
      ) : null}

      {variant === 'agent-cli-model-pair' ? (
        <div className={cn('flex min-w-0 gap-1', isInline ? 'flex-col items-start' : 'flex-wrap justify-center')} data-testid="hero-selection-card-agent-cli-model">
          {secondaryLabel ? (
            <Badge variant="outline" className={cn('max-w-full', isInline ? 'w-full justify-start' : undefined)} title={secondaryLabel} aria-label={secondaryLabel}>
              <span data-testid="hero-selection-card-secondary-label" aria-hidden="true" dir="rtl" className="block max-w-full overflow-hidden whitespace-nowrap text-ellipsis text-left">
                <span dir="ltr" className="inline-block max-w-full">
                  {secondaryLabel}
                </span>
              </span>
            </Badge>
          ) : null}
        </div>
      ) : null}

      {variant === 'custom' && customContent ? (
        <div className="space-y-2" data-testid="hero-selection-card-custom-content">
          {customContent}
        </div>
      ) : null}

      {badge ? (
        <div className={cn('flex', isInline ? 'justify-start' : 'justify-center')}>
          <Badge variant={badge.variant ?? 'outline'} className="max-w-full">
            <span className="truncate">{badge.label}</span>
          </Badge>
        </div>
      ) : null}
    </div>
  )
})
