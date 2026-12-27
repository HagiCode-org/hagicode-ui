import { ChevronDown } from 'lucide-react'
import { cn } from './utils.js'

export interface RepositoryMoreDisclosureProps {
  /** How many rows are behind the button. Nothing is drawn when there are none. */
  count: number
  isExpanded: boolean
  panelId: string
  label: string
  summary: string
  ariaLabel: string
  onToggle: () => void
  className?: string
  buttonClassName?: string
  textClassName?: string
  titleClassName?: string
  summaryClassName?: string
  iconClassName?: string
  dataTestId?: string
}

/** The button that opens the rest of a repository list. The caller draws the list it controls. */
export function RepositoryMoreDisclosure({
  count,
  isExpanded,
  panelId,
  label,
  summary,
  ariaLabel,
  onToggle,
  className,
  buttonClassName,
  textClassName,
  titleClassName,
  summaryClassName,
  iconClassName,
  dataTestId,
}: RepositoryMoreDisclosureProps) {
  if (count <= 0) {
    return null
  }

  return (
    <div className={className}>
      <button type="button" className={buttonClassName} aria-expanded={isExpanded} aria-controls={panelId} aria-label={ariaLabel} onClick={onToggle} data-testid={dataTestId}>
        <span className={textClassName}>
          <span className={titleClassName}>{label}</span>
          <span className={summaryClassName}>{summary}</span>
        </span>
        <ChevronDown aria-hidden="true" className={cn('h-4 w-4 shrink-0 transition-transform', isExpanded && 'rotate-180', iconClassName)} />
      </button>
    </div>
  )
}
