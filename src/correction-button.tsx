import type { ComponentProps } from 'react'
import { AlertCircle, Edit, Sparkles } from 'lucide-react'
import { Button } from './button.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** `normal`: a quiet icon button. `warning`: something needs correcting. `repair`: it can be regenerated. */
export type CorrectionTone = 'normal' | 'warning' | 'repair'

export interface CorrectionButtonProps {
  tone?: CorrectionTone
  /** Visible text of the `warning` and `repair` tones. */
  label?: string
  /** Tooltip text and accessible name. */
  tooltip?: string
  disabled?: boolean
  onClick?: () => void
  size?: ComponentProps<typeof Button>['size']
  className?: string
  tooltipSide?: ComponentProps<typeof TooltipContent>['side']
}

const DEFAULT_TEXT: Record<CorrectionTone, { label: string; tooltip: string }> = {
  normal: { label: '', tooltip: 'Correct the name' },
  warning: { label: 'Needs correction', tooltip: 'Files are missing, click to correct' },
  repair: { label: 'AI repair', tooltip: 'Have AI regenerate the files' },
}

/**
 * The button that offers to correct or repair something, in one of three tones. Import `proposal.css` once for the
 * tone colours and the hover lift.
 */
export function CorrectionButton({ tone = 'normal', label, tooltip, disabled = false, onClick, size = 'sm', className, tooltipSide = 'top' }: CorrectionButtonProps) {
  const text = tooltip || DEFAULT_TEXT[tone].tooltip
  const normal = tone === 'normal'
  const Icon = tone === 'repair' ? Sparkles : AlertCircle

  return (
    <TooltipProvider delayDuration={normal ? 300 : 200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={normal ? 'ghost' : 'outline'}
            size={size}
            onClick={onClick}
            disabled={disabled}
            className={cn(
              'proposal-action-surface proposal-action-surface--compact',
              normal ? 'proposal-correction-trigger--normal shrink-0 h-6 px-2 text-muted-foreground' : `proposal-correction-trigger--${tone} shrink-0 font-medium`,
              className,
            )}
            aria-label={text}
          >
            {normal ? (
              <Edit className="proposal-action-icon h-3 w-3" />
            ) : (
              <>
                <Icon className="proposal-action-icon mr-1 h-3.5 w-3.5" />
                <span className="inline">{label || DEFAULT_TEXT[tone].label}</span>
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side={tooltipSide} className={normal ? undefined : 'max-w-xs'}>
          <p>{text}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
