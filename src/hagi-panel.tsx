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

export { HagiPanel, HagiPanelActions, HagiPanelContent, HagiPanelDescription, HagiPanelHeader, HagiPanelTitle }
