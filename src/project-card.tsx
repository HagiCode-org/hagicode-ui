import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { memo } from 'react'
import { Avatar, AvatarFallback } from './avatar.js'
import { Button } from './button.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

export interface ProjectCardProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick' | 'onContextMenu' | 'color'> {
  name: string
  /** The project's own colour, for the avatar's ring and tint. A six-digit hex value takes the tint. */
  color: string
  /** What the avatar shows under any image: initials or a drawn head. */
  mark: ReactNode
  /** An image laid over the mark. */
  image?: ReactNode
  isSelected: boolean
  onClick: () => void
  onContextMenu?: (event: MouseEvent) => void
  /** `card`: the row of the expanded list. `avatar`: the round button of the collapsed rail, with a tooltip. */
  variant?: 'card' | 'avatar'
  /** The running count: after the name on a card, over the avatar on the rail. */
  indicator?: ReactNode
  /** `card`: the second line. */
  meta?: ReactNode
  /** `avatar`: the button's accessible name. Defaults to `name`. */
  accessibleName?: string
  /** `avatar`: the tooltip. Defaults to `name`. */
  tooltip?: string
}

/**
 * One project of a list, as a card or as a round button. Other attributes (`id`, `data-tour`, test ids) go to the
 * element that is the button.
 */
export const ProjectCard = memo(
  ({ name, color, mark, image, isSelected, onClick, onContextMenu, variant = 'card', indicator, meta, accessibleName, tooltip, className, ...props }: ProjectCardProps) => {
    const fallbackStyle = { backgroundColor: `${color}24` }

    if (variant === 'avatar') {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              onContextMenu={(event) => {
                event.preventDefault()
                event.stopPropagation()
                onContextMenu?.(event)
              }}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={onClick}
                aria-label={accessibleName ?? name}
                className={cn('relative transition-all duration-200', isSelected ? 'bg-transparent scale-110 shadow-lg' : 'hover:scale-105', className)}
                {...props}
              >
                <div className={`absolute inset-0 rounded-full transition-all duration-200 ${isSelected ? 'bg-gradient-to-br from-primary/20 to-primary/40 shadow-inner' : ''}`} />
                <Avatar className={cn('h-8 w-8 relative border-2 transition-all duration-200 rounded-full', isSelected ? 'shadow-lg scale-110' : 'hover:opacity-80')} style={{ borderColor: color }}>
                  <AvatarFallback className="text-xs font-semibold transition-all duration-200 flex items-center justify-center text-foreground" style={fallbackStyle}>
                    {mark}
                  </AvatarFallback>
                  {image}
                </Avatar>
                {isSelected && <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background shadow-sm" />}
                {indicator}
              </Button>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{tooltip ?? name}</p>
          </TooltipContent>
        </Tooltip>
      )
    }

    // The card is a button for keyboard and assistive technology.
    return (
      <div
        role="button"
        tabIndex={0}
        aria-current={isSelected ? 'true' : undefined}
        className={cn(
          'group relative w-full min-w-0 p-3 rounded-lg border cursor-pointer transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring',
          isSelected
            ? 'bg-linear-to-br from-primary/10 to-primary/15 border-primary/60 shadow-lg shadow-primary/10 -translate-y-px'
            : 'bg-card hover:bg-muted/70 hover:border-muted-foreground/35 hover:shadow-md hover:-translate-y-px border-border',
          className,
        )}
        onKeyDown={(event: KeyboardEvent) => {
          // Enter and Space activate the card, as a button does; a key from a control inside it is that control's.
          if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return
          event.preventDefault()
          onClick()
        }}
        onClick={onClick}
        onContextMenu={onContextMenu}
        {...props}
      >
        {isSelected && <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-transparent pointer-events-none" />}
        <div className="flex items-start gap-3 relative">
          <div className={`relative transition-all duration-200 ${isSelected ? 'scale-110' : 'group-hover:scale-105'}`}>
            <Avatar
              className={cn('h-10 w-10 transition-all duration-200 rounded-full', isSelected ? 'shadow-lg' : 'group-hover:opacity-80')}
              style={{ borderColor: color, borderWidth: '2px', borderStyle: 'solid' }}
            >
              <AvatarFallback className="text-sm font-semibold transition-all duration-200 flex items-center justify-center text-foreground" style={fallbackStyle}>
                {mark}
              </AvatarFallback>
              {image}
            </Avatar>
            {isSelected && <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background shadow-sm" />}
          </div>
          <div className="flex-1 min-w-0">
            {/* Name row: the title truncates (min-w-0), and the running indicator keeps its width (shrink-0) */}
            <div className="flex min-w-0 items-center gap-2">
              <p className="min-w-0 flex-1 text-lg font-semibold leading-snug tracking-[-0.01em] truncate text-foreground transition-colors duration-200" title={name}>
                {name}
              </p>
              {indicator}
            </div>
            {meta}
          </div>
        </div>
      </div>
    )
  },
)

ProjectCard.displayName = 'ProjectCard'
