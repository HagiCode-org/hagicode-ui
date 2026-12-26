import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './utils.js'

const hagiPanelVariants = cva('group/hagi-panel flex flex-col overflow-hidden border text-card-foreground', {
  variants: {
    variant: {
      workspace: 'rounded-[2rem] shadow-sm',
      wizard: 'rounded-[1.5rem] shadow-sm',
    },
    surface: {
      default: 'border-border/70 bg-background/95',
      nested: 'border-border/60 bg-muted/20 shadow-[inset_0_1px_0_var(--fx-gloss-45)] dark:bg-muted/12',
    },
  },
  defaultVariants: {
    surface: 'default',
    variant: 'workspace',
  },
})

type HagiPanelContextValue = {
  descriptionId: string
  hasDescription: boolean
  hasTitle: boolean
  registerDescription: (present: boolean) => void
  registerTitle: (present: boolean) => void
  surface: VariantProps<typeof hagiPanelVariants>['surface']
  titleId: string
  variant: VariantProps<typeof hagiPanelVariants>['variant']
}

const HagiPanelContext = React.createContext<HagiPanelContextValue | null>(null)

function useHagiPanelContext(componentName: string) {
  const context = React.useContext(HagiPanelContext)
  if (!context) {
    throw new Error(`${componentName} must be used within HagiPanel.`)
  }

  return context
}

function HagiPanel({ children, className, surface = 'default', variant = 'workspace', ...props }: React.ComponentProps<'section'> & VariantProps<typeof hagiPanelVariants>) {
  const reactId = React.useId()
  const [hasTitle, setHasTitle] = React.useState(false)
  const [hasDescription, setHasDescription] = React.useState(false)

  const value = React.useMemo<HagiPanelContextValue>(
    () => ({
      descriptionId: `${reactId}-description`,
      hasDescription,
      hasTitle,
      registerDescription: setHasDescription,
      registerTitle: setHasTitle,
      surface,
      titleId: `${reactId}-title`,
      variant,
    }),
    [hasDescription, hasTitle, reactId, surface, variant],
  )

  return (
    <HagiPanelContext.Provider value={value}>
      <section
        data-slot="hagi-panel"
        data-surface={surface}
        data-variant={variant}
        aria-describedby={hasDescription ? value.descriptionId : undefined}
        aria-labelledby={hasTitle ? value.titleId : undefined}
        className={cn(hagiPanelVariants({ surface, variant }), className)}
        {...props}
      >
        {children}
      </section>
    </HagiPanelContext.Provider>
  )
}

function HagiPanelHeader({ className, ...props }: React.ComponentProps<'div'>) {
  const { surface, variant } = useHagiPanelContext('HagiPanelHeader')

  return (
    <div
      data-slot="hagi-panel-header"
      data-surface={surface}
      data-variant={variant}
      className={cn(
        'grid items-start gap-1.5 border-b border-border/70',
        'has-data-[slot=hagi-panel-actions]:grid-cols-[minmax(0,1fr)_auto]',
        'has-data-[slot=hagi-panel-description]:grid-rows-[auto_auto]',
        variant === 'workspace' ? (surface === 'nested' ? 'px-5 py-5' : 'px-5 py-5') : surface === 'nested' ? 'px-4 py-4' : 'px-5 py-5',
        className,
      )}
      {...props}
    />
  )
}

function HagiPanelTitle({ className, ...props }: React.ComponentProps<'h3'>) {
  const { registerTitle, surface, titleId, variant } = useHagiPanelContext('HagiPanelTitle')

  React.useEffect(() => {
    registerTitle(true)
    return () => registerTitle(false)
  }, [registerTitle])

  return (
    <h3
      data-slot="hagi-panel-title"
      id={titleId}
      className={cn(
        'min-w-0 font-semibold tracking-tight text-foreground',
        variant === 'workspace' ? (surface === 'nested' ? 'text-xl' : 'text-2xl') : surface === 'nested' ? 'text-lg' : 'text-xl',
        className,
      )}
      {...props}
    />
  )
}

function HagiPanelDescription({ className, ...props }: React.ComponentProps<'p'>) {
  const { descriptionId, registerDescription } = useHagiPanelContext('HagiPanelDescription')

  React.useEffect(() => {
    registerDescription(true)
    return () => registerDescription(false)
  }, [registerDescription])

  return <p data-slot="hagi-panel-description" id={descriptionId} className={cn('text-sm leading-6 text-muted-foreground', className)} {...props} />
}

function HagiPanelActions({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="hagi-panel-actions" className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)} {...props} />
}

function HagiPanelContent({ className, ...props }: React.ComponentProps<'div'>) {
  const { surface, variant } = useHagiPanelContext('HagiPanelContent')

  return (
    <div
      data-slot="hagi-panel-content"
      data-surface={surface}
      data-variant={variant}
      className={cn(variant === 'workspace' ? (surface === 'nested' ? 'px-5 py-5' : 'px-5 py-5') : surface === 'nested' ? 'px-4 py-4' : 'px-5 py-5', className)}
      {...props}
    />
  )
}

type HagiWorkspacePanelProps = {
  actions?: React.ReactNode
  actionRow?: React.ReactNode
  bodyClassName?: string
  children: React.ReactNode
  className?: string
  description?: React.ReactNode
  density?: 'default' | 'compact'
  eyebrow?: React.ReactNode
  introFooter?: React.ReactNode
  outerClassName?: string
  scrollAreaClassName?: string
  title?: React.ReactNode
  toolbar?: React.ReactNode
  toolbarClassName?: string
}

/**
 * A workspace panel that fills its column: an outer gutter, a header, an optional toolbar and action row, and a content
 * area that owns its scrolling.
 */
function HagiWorkspacePanel({
  actions,
  actionRow,
  bodyClassName,
  children,
  className,
  description,
  density = 'default',
  eyebrow,
  introFooter,
  outerClassName,
  scrollAreaClassName,
  title,
  toolbar,
  toolbarClassName,
}: HagiWorkspacePanelProps) {
  const hasHeader = Boolean(title || description || eyebrow || introFooter || actions)
  const isCompact = density === 'compact'

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col overflow-hidden bg-background/60 px-4 pb-4 pt-0 3xl:px-6', outerClassName)}>
      <HagiPanel variant="workspace" className={cn('min-h-0 flex-1 overflow-hidden', className)}>
        {hasHeader ? (
          <HagiPanelHeader className={cn(isCompact ? 'gap-2 px-5 py-3.5' : 'gap-4')}>
            <div className={cn(isCompact ? 'space-y-2' : 'space-y-3')}>
              {eyebrow ? eyebrow : null}
              {title || description ? (
                <div className={cn(isCompact ? 'space-y-1' : 'space-y-1.5')}>
                  {title ? <HagiPanelTitle className={cn(isCompact ? 'text-lg' : 'text-xl')}>{title}</HagiPanelTitle> : null}
                  {description ? <HagiPanelDescription className={cn('max-w-3xl', isCompact && 'text-sm leading-5')}>{description}</HagiPanelDescription> : null}
                </div>
              ) : null}
              {introFooter ? <div className={cn('flex flex-wrap', isCompact ? 'gap-1.5' : 'gap-2')}>{introFooter}</div> : null}
            </div>
            {actions ? <HagiPanelActions>{actions}</HagiPanelActions> : null}
          </HagiPanelHeader>
        ) : null}

        {toolbar || actionRow ? (
          <div className={cn(isCompact ? 'border-b border-border/70 px-5 py-3.5' : 'border-b border-border/70 px-5 py-4', toolbarClassName)}>
            <div className={cn(isCompact ? 'space-y-3' : 'space-y-4')}>
              {toolbar ? <div>{toolbar}</div> : null}
              {actionRow ? <div className={cn('flex flex-wrap items-center justify-start', isCompact ? 'gap-1.5' : 'gap-2')}>{actionRow}</div> : null}
            </div>
          </div>
        ) : null}

        <HagiPanelContent className={cn('min-h-0 flex flex-1 flex-col overflow-hidden [content-visibility:auto]', isCompact ? 'gap-4 px-5 py-5' : 'gap-5', scrollAreaClassName, bodyClassName)}>
          {children}
        </HagiPanelContent>
      </HagiPanel>
    </div>
  )
}

export { HagiPanel, HagiPanelActions, HagiPanelContent, HagiPanelDescription, HagiPanelHeader, HagiPanelTitle, HagiWorkspacePanel }
