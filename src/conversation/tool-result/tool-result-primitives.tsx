import React from 'react'
import { CheckCircle, Copy } from 'lucide-react'
import { useUiText } from '../../ui-text.js'
import { Button } from '../../button.js'
import { cn } from '../../utils.js'

type ToolResultTone = 'default' | 'muted' | 'destructive'

export function getToolResultPanelClassName(tone: ToolResultTone = 'muted'): string {
  switch (tone) {
    case 'destructive':
      return 'rounded-xl border border-destructive/30 bg-destructive/10'
    case 'default':
      return 'rounded-xl border border-border/70 bg-background'
    case 'muted':
    default:
      return 'rounded-xl border border-border/70 bg-muted/30'
  }
}

interface ToolResultSectionProps {
  title: string
  children: React.ReactNode
  action?: React.ReactNode
  tone?: ToolResultTone
  className?: string
  contentClassName?: string
}

export const ToolResultSection: React.FC<ToolResultSectionProps> = ({ title, children, action, tone = 'muted', className, contentClassName }) => (
  <section className={cn('space-y-2', className)}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="text-sm font-medium text-foreground">{title}</h4>
      {action}
    </div>
    <div className={cn(getToolResultPanelClassName(tone), contentClassName)}>{children}</div>
  </section>
)

interface ToolResultCopyButtonProps {
  copied: boolean
  onClick: () => void
  ariaLabel: string
  className?: string
}

export const ToolResultCopyButton: React.FC<ToolResultCopyButtonProps> = ({ copied, onClick, ariaLabel, className }) => {
  const t = useUiText()

  return (
    <Button variant="ghost" size="sm" onClick={onClick} className={cn('h-9 w-9 shrink-0 rounded-md p-0', className)} aria-label={ariaLabel} title={copied ? t('chat.copyActions.copied') : ariaLabel}>
      {copied ? <CheckCircle className="size-4 text-primary-text" /> : <Copy className="size-4" />}
    </Button>
  )
}
