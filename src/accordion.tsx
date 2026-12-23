import * as React from 'react'
import { cn } from './utils.js'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { MorphIcon } from './morph-icon.js'
import { CHEVRON_FALLBACK, CHEVRON_GLYPHS, CHEVRON_MORPH_SPRING, type ChevronState } from './morph-glyphs.js'

type AccordionValue = string | string[]

// Open item values, shared from the root so every trigger's chevron knows its item's state.
const AccordionOpenValuesContext = React.createContext<string[]>([])
const AccordionItemOpenContext = React.createContext(false)

function toValueList(value: AccordionValue | undefined): string[] {
  if (value === undefined || value === '') return []
  return Array.isArray(value) ? value : [value]
}

function Accordion({ className, value, defaultValue, onValueChange, ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  const [uncontrolledValues, setUncontrolledValues] = React.useState<string[]>(() => toValueList(defaultValue as AccordionValue | undefined))
  const openValues = value === undefined ? uncontrolledValues : toValueList(value as AccordionValue)
  const handleValueChange = (next: AccordionValue) => {
    setUncontrolledValues(toValueList(next))
    ;(onValueChange as ((next: AccordionValue) => void) | undefined)?.(next)
  }

  // The Radix root props are a single/multiple union; the wrapper forwards them unchanged.
  const rootProps = {
    'data-slot': 'accordion',
    className: cn('flex w-full flex-col', className),
    value,
    defaultValue,
    onValueChange: handleValueChange,
    ...props,
  } as unknown as React.ComponentProps<typeof AccordionPrimitive.Root>

  return (
    <AccordionOpenValuesContext.Provider value={openValues}>
      <AccordionPrimitive.Root {...rootProps} />
    </AccordionOpenValuesContext.Provider>
  )
}

function AccordionItem({ className, value, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  const openValues = React.useContext(AccordionOpenValuesContext)
  return (
    <AccordionItemOpenContext.Provider value={openValues.includes(value)}>
      <AccordionPrimitive.Item data-slot="accordion-item" className={cn('not-last:border-b', className)} value={value} {...props} />
    </AccordionItemOpenContext.Provider>
  )
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  const isOpen = React.useContext(AccordionItemOpenContext)
  const chevronState: ChevronState = isOpen ? 'open' : 'closed'
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground',
          className,
        )}
        {...props}
      >
        {children}
        <MorphIcon data-slot="accordion-trigger-icon" className="pointer-events-none shrink-0" state={chevronState} glyphs={CHEVRON_GLYPHS} fallback={CHEVRON_FALLBACK} spring={CHEVRON_MORPH_SPRING} />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up" {...props}>
      {/* No fixed height here: Radix measures this to size the animation, and fixing it to that variable clips the text. */}
      <div className={cn('pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4', className)}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
