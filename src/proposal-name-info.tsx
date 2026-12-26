import type { ReactNode } from 'react'
import { Check, Copy, Tag } from 'lucide-react'
import { Button } from './button.js'
import { cn } from './utils.js'

export interface ProposalNameInfoProps {
  /** Missing or blank, nothing renders, so no empty label ever shows. */
  proposalName?: string | null
  /** Whether the name was just copied; the app holds the timer. */
  isCopied: boolean
  onCopy: () => void
  label?: ReactNode
  copyTitle?: string
  copiedTitle?: string
  className?: string
  /** Test id of the element that holds the name. */
  testId?: string
}

/** A read-only detail row with a proposal's name and a copy button. `ProposalNameSection` is the section with a path. */
export function ProposalNameInfo({ proposalName, isCopied, onCopy, label = 'Proposal name', copyTitle = 'Copy name', copiedTitle = 'Copied', className, testId = 'proposal-name' }: ProposalNameInfoProps) {
  const trimmedName = proposalName?.trim() ?? ''

  if (!trimmedName) {
    return null
  }

  return (
    <div className={cn('flex flex-col gap-2 text-sm', className)}>
      <div className="flex items-center gap-2">
        <Tag className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant={isCopied ? 'default' : 'outline'}
          size="sm"
          onClick={onCopy}
          className={cn('shrink-0 h-7 w-7 p-0 transition-colors', isCopied && 'bg-green-600 hover:bg-green-700 border-green-950 dark:border-green-950 hover:border-green-700')}
          title={isCopied ? copiedTitle : copyTitle}
        >
          {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        </Button>
        <code data-testid={testId} className="bg-muted px-2 py-1 rounded text-xs break-all font-mono flex-1 min-w-0">
          {trimmedName}
        </code>
      </div>
    </div>
  )
}
