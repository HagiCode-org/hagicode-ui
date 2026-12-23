import { Loader2 } from 'lucide-react'
import { cloneElement, isValidElement, type CSSProperties, type ComponentProps, type ReactNode } from 'react'
import { Button } from './button.js'
import { cn } from './utils.js'

export type StandardActionTone = 'neutral' | 'success' | 'info' | 'warning' | 'ai' | 'indigo' | 'highlight' | 'destructive'

type StandardActionToneConfig = {
  colorToken: string
  textMix: number
}

const toneMap: Record<StandardActionTone, StandardActionToneConfig> = {
  neutral: { colorToken: 'var(--theme-muted-foreground)', textMix: 10 },
  success: { colorToken: 'var(--status-success)', textMix: 12 },
  info: { colorToken: 'var(--status-info)', textMix: 12 },
  warning: { colorToken: 'var(--status-warning)', textMix: 14 },
  ai: { colorToken: 'var(--ai-queued)', textMix: 14 },
  indigo: { colorToken: 'var(--ring)', textMix: 13 },
  highlight: { colorToken: 'var(--accent)', textMix: 15 },
  destructive: { colorToken: 'var(--status-error)', textMix: 18 },
}

export const standardActionButtonShellClassName = [
  'group/button relative isolate overflow-hidden rounded-xl border',
  'border-[var(--standard-action-border)] bg-[var(--standard-action-bg)]',
  'text-[var(--standard-action-text)] shadow-[var(--standard-action-shadow)]',
  'hover:bg-[var(--standard-action-hover-bg)] hover:shadow-[var(--standard-action-hover-shadow)]',
  'motion-safe:transition-[background,box-shadow,border-color,color] motion-safe:duration-180',
  'motion-reduce:transition-none',
  'disabled:shadow-none',
].join(' ')

export function getStandardActionButtonToneStyle(tone: StandardActionTone): CSSProperties {
  const selectedTone = toneMap[tone]

  return {
    '--standard-action-border': `color-mix(in oklab, var(--border) 74%, ${selectedTone.colorToken} 26%)`,
    '--standard-action-bg': `color-mix(in oklab, var(--card) 84%, ${selectedTone.colorToken} 16%)`,
    '--standard-action-hover-bg': `color-mix(in oklab, var(--card) 72%, ${selectedTone.colorToken} 28%)`,
    '--standard-action-text': `color-mix(in oklab, var(--foreground) ${100 - selectedTone.textMix}%, ${selectedTone.colorToken} ${selectedTone.textMix}%)`,
    '--standard-action-shadow': `none`,
    '--standard-action-hover-shadow': `none`,
  } as CSSProperties
}

export type StandardActionButtonProps = Omit<ComponentProps<typeof Button>, 'variant'> & {
  tone?: StandardActionTone
  icon?: ReactNode
  endIcon?: ReactNode
  loading?: boolean
  loadingIcon?: ReactNode
  /**
   * A label that wraps onto a second line instead of being cut with an ellipsis. Use it where the label must stay whole
   * at the longest language; the default keeps one line.
   */
  labelWrap?: boolean
}

function hasRenderableLabel(children: ReactNode) {
  return children !== null && children !== undefined && children !== false
}

export function StandardActionButton({
  tone = 'neutral',
  icon,
  endIcon,
  loading = false,
  loadingIcon,
  labelWrap = false,
  children,
  className,
  style,
  'aria-busy': ariaBusy,
  asChild = false,
  ...props
}: StandardActionButtonProps) {
  const childElement = asChild && isValidElement<{ children?: ReactNode }>(children) ? children : null
  const labelContent = childElement ? childElement.props.children : children
  const hasLabel = hasRenderableLabel(labelContent)
  const resolvedIcon = loading ? (loadingIcon ?? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />) : icon
  const innerContent = (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_top,var(--fx-gloss-12),transparent_56%)] opacity-70 dark:opacity-25" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[color-mix(in_oklab,var(--card)_35%,transparent)] opacity-60 dark:bg-[color-mix(in_oklab,var(--foreground)_12%,transparent)]"
      />
      <span className={cn('relative z-10 flex w-full items-center gap-2', hasLabel ? 'justify-start' : 'justify-center')}>
        {resolvedIcon ? <span className="shrink-0">{resolvedIcon}</span> : null}
        {hasLabel ? <span className={labelWrap ? 'min-w-0 break-words text-left leading-snug' : 'truncate'}>{labelContent}</span> : null}
        {endIcon ? <span className={cn('shrink-0', hasLabel ? 'ml-auto' : '')}>{endIcon}</span> : null}
      </span>
    </>
  )

  return (
    <Button
      variant="outline"
      asChild={asChild}
      data-tone={tone}
      aria-busy={ariaBusy ?? (loading || undefined)}
      className={cn(standardActionButtonShellClassName, hasLabel ? 'justify-start' : 'justify-center', className)}
      style={{
        ...getStandardActionButtonToneStyle(tone),
        ...style,
      }}
      {...props}
    >
      {childElement ? cloneElement(childElement, undefined, innerContent) : innerContent}
    </Button>
  )
}

export default StandardActionButton
