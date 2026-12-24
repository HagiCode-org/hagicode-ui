import * as React from 'react'
import { cn } from './utils.js'
import { Dialog as SheetPrimitive } from 'radix-ui'

import { Button } from './button.js'
import { preventDismissForFloatingLayer } from './floating-layer.js'
import { XIcon } from 'lucide-react'

function Sheet({ open: openProp, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (openProp === undefined) {
        setUncontrolledOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [onOpenChange, openProp],
  )

  return <SheetPrimitive.Root data-slot="sheet" {...props} open={open} onOpenChange={handleOpenChange} />
}

function SheetTrigger({ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        'shell-drawer-overlay fixed inset-0 z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
        className,
      )}
      {...props}
    />
  )
}

type SheetCloseContextValue = {
  showCloseButton: boolean
  closeLabel: string
  registerHeader: () => void
  unregisterHeader: () => void
}

// Provided by SheetContent. SheetHeader reads it to take the close button into its own row; without a provider
// (a SheetHeader rendered outside a SheetContent) the header renders no close button.
const SheetCloseContext = React.createContext<SheetCloseContextValue | null>(null)

// The close button sits in the layout flow, never absolutely over the content: SheetHeader places it as the trailing
// item of its row, and SheetContent places it in a slim row only when no SheetHeader is mounted.
function SheetCloseButton({ className, label }: { className?: string; label: string }) {
  return (
    <SheetPrimitive.Close data-slot="sheet-close" asChild>
      <Button variant="ghost" className={className} size="icon-sm">
        <XIcon />
        <span className="sr-only">{label}</span>
      </Button>
    </SheetPrimitive.Close>
  )
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  closeLabel = 'Close',
  overlayClassName,
  onInteractOutside,
  onPointerDownOutside,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
  closeLabel?: string
  // Classes merged onto the overlay behind the sheet, after its own classes.
  overlayClassName?: string
}) {
  const [headerCount, setHeaderCount] = React.useState(0)
  const registerHeader = React.useCallback(() => setHeaderCount((count) => count + 1), [])
  const unregisterHeader = React.useCallback(() => setHeaderCount((count) => count - 1), [])
  const closeContext = React.useMemo<SheetCloseContextValue>(() => ({ showCloseButton, closeLabel, registerHeader, unregisterHeader }), [showCloseButton, closeLabel, registerHeader, unregisterHeader])
  const handleInteractOutside = React.useCallback(
    (event: Parameters<NonNullable<typeof onInteractOutside>>[0]) => {
      preventDismissForFloatingLayer(event)
      onInteractOutside?.(event)
    },
    [onInteractOutside],
  )

  const handlePointerDownOutside = React.useCallback(
    (event: Parameters<NonNullable<typeof onPointerDownOutside>>[0]) => {
      preventDismissForFloatingLayer(event)
      onPointerDownOutside?.(event)
    },
    [onPointerDownOutside],
  )

  return (
    <SheetPortal>
      <SheetOverlay className={overlayClassName} />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          'shell-floating-surface fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:max-w-sm data-[side=right]:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10',
          className,
        )}
        onInteractOutside={handleInteractOutside}
        onPointerDownOutside={handlePointerDownOutside}
        {...props}
      >
        <SheetCloseContext.Provider value={closeContext}>
          {showCloseButton && headerCount === 0 && (
            <div data-slot="sheet-close-row" className="flex justify-end p-1.5">
              <SheetCloseButton label={closeLabel} />
            </div>
          )}
          {children}
        </SheetCloseContext.Provider>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({
  className,
  contentClassName,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  // Classes for the body that holds the children (title, description, trailing controls). Inner layout such as
  // `flex-row` or `gap-*` goes here; `className` stays on the outer row that holds the body and the close button.
  contentClassName?: string
}) {
  const closeContext = React.useContext(SheetCloseContext)
  const registerHeader = closeContext?.registerHeader
  const unregisterHeader = closeContext?.unregisterHeader

  // Layout effect: SheetContent switches from its headerless close row to the header's slot before the first paint.
  React.useLayoutEffect(() => {
    if (!registerHeader || !unregisterHeader) return
    registerHeader()
    return unregisterHeader
  }, [registerHeader, unregisterHeader])

  return (
    <div data-slot="sheet-header" className={cn('flex items-start gap-2 p-4', className)} {...props}>
      <div data-slot="sheet-header-body" className={cn('flex min-w-0 flex-1 flex-col gap-0.5', contentClassName)}>
        {children}
      </div>
      {closeContext?.showCloseButton && <SheetCloseButton className="shrink-0" label={closeContext.closeLabel} />}
    </div>
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="sheet-footer" className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn('text-base font-medium text-foreground', className)} {...props} />
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }
