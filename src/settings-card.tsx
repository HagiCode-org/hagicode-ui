import type * as React from 'react'
import { createContext, useContext } from 'react'
import { Card } from './card.js'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import { cn } from './utils.js'

export type SettingsCardDensityValue = 'default' | 'compact'

const SettingsCardDensity = createContext<SettingsCardDensityValue>('default')

/** Density of the nearest SettingsCard; rows use it to align their padding with the card header. */
export const useSettingsCardDensity = (): SettingsCardDensityValue => useContext(SettingsCardDensity)

export interface SettingsCardProps extends React.ComponentProps<typeof Card> {
  /** Optional header icon - automatically wrapped in text-primary-text */
  icon?: React.ReactNode
  /** Header title - renders as h3 with text-lg font-semibold (text-sm in compact density) */
  title?: string
  /** Optional description text - renders as p with text-muted-foreground */
  description?: string
  /** Secondary explanation shown in a tooltip beside the title instead of a persistent paragraph */
  help?: string
  /** Trailing header content, typically buttons; wraps below the title on narrow widths */
  actions?: React.ReactNode
  /**
   * `default` is the padded card. `compact` drops the padding and the vertical gaps:
   * the header gets reduced padding and direct children are flush, separated by hairline dividers.
   */
  density?: SettingsCardDensityValue
}

export const SettingsCard: React.FC<SettingsCardProps> = ({ icon, title, description, help, actions, density = 'default', children, className, ...props }) => {
  const compact = density === 'compact'
  const hasHeader = Boolean(title || icon)

  const heading = (
    <>
      {icon && <div className="text-primary-text">{icon}</div>}
      {title && <h3 className={compact ? 'text-sm font-semibold' : 'text-lg font-semibold'}>{title}</h3>}
      {title && help ? <InlineHelpTooltip label={help} content={help} side="right" /> : null}
    </>
  )

  const headerRow = actions ? (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <div className="flex min-w-0 items-center gap-2">{heading}</div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  ) : (
    <div className="flex items-center gap-2">{heading}</div>
  )

  const cardClassName = cn('border-border/80 bg-card/95', compact ? 'gap-0 p-0' : 'p-4 3xl:p-6', 'shadow-[var(--shell-panel-shadow)]', className)

  if (compact) {
    return (
      <SettingsCardDensity.Provider value="compact">
        <Card className={cardClassName} {...props}>
          {hasHeader ? (
            <div className="space-y-1 px-4 py-3">
              {headerRow}
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
          ) : null}
          <div className={cn('divide-y divide-border/60', hasHeader && 'border-t border-border/60')}>{children}</div>
        </Card>
      </SettingsCardDensity.Provider>
    )
  }

  return (
    <SettingsCardDensity.Provider value="default">
      <Card className={cardClassName} {...props}>
        {hasHeader ? (
          <div className="space-y-4">
            {headerRow}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
            <div className="space-y-4">{children}</div>
          </div>
        ) : (
          children
        )}
      </Card>
    </SettingsCardDensity.Provider>
  )
}
