import * as React from 'react'
import { Drawer as DrawerPrimitive } from 'vaul'

import { cn } from './utils.js'
import { preventDismissForFloatingLayer } from './floating-layer.js'

const FLOATING_LAYER_SELECTOR = '[data-hagicode-floating-layer]'
const FLOATING_LAYER_CLOSE_GUARD_WINDOW_MS = 400

function Drawer({ handleOnly = true, direction = 'bottom', open: openProp, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  const lastFloatingLayerPointerDownAtRef = React.useRef<number>(0)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen

  React.useEffect(() => {
    const handlePointerDownCapture = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }

      if (target.closest(FLOATING_LAYER_SELECTOR)) {
        lastFloatingLayerPointerDownAtRef.current = Date.now()
      }
    }

    document.addEventListener('pointerdown', handlePointerDownCapture, true)
    document.addEventListener('mousedown', handlePointerDownCapture, true)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDownCapture, true)
      document.removeEventListener('mousedown', handlePointerDownCapture, true)
    }
  }, [])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        const elapsed = Date.now() - lastFloatingLayerPointerDownAtRef.current
        if (elapsed >= 0 && elapsed <= FLOATING_LAYER_CLOSE_GUARD_WINDOW_MS) {
          lastFloatingLayerPointerDownAtRef.current = 0
          return
        }
      }

      if (openProp === undefined) {
        setUncontrolledOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [onOpenChange, openProp],
  )

  return <DrawerPrimitive.Root data-slot="drawer" handleOnly={handleOnly} direction={direction} onOpenChange={handleOpenChange} {...props} open={open} />
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        'shell-drawer-overlay fixed inset-0 z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
        className,
      )}
      {...props}
    />
  )
}

type DrawerContentProps = React.ComponentProps<typeof DrawerPrimitive.Content> & {
  overlayClassName?: string
  /** Screen reader name and description used when the drawer renders no title of its own. */
  fallbackTitle?: string
  fallbackDescription?: string
}

function DrawerContent({ className, children, style, overlayClassName, onInteractOutside, onPointerDownOutside, ref, fallbackTitle = 'Drawer', fallbackDescription = 'Drawer content', ...props }: DrawerContentProps) {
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
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay className={overlayClassName} />
      <DrawerPrimitive.Content
        ref={ref}
        data-slot="drawer-content"
        className={cn(
          'shell-floating-surface group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-sm text-popover-foreground data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:rounded-r-xl data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=left]:max-w-sm data-[vaul-drawer-direction=right]:max-w-sm',
          className,
        )}
        style={{
          userSelect: 'text',
          WebkitUserSelect: 'text',
          ...style,
        }}
        onInteractOutside={handleInteractOutside}
        onPointerDownOutside={handlePointerDownOutside}
        {...props}
      >
        <DrawerPrimitive.Title className="sr-only">{fallbackTitle}</DrawerPrimitive.Title>
        <DrawerPrimitive.Description className="sr-only">{fallbackDescription}</DrawerPrimitive.Description>
        <div className="mx-auto mt-4 hidden h-1 w-[100px] shrink-0 rounded-full bg-muted group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        'flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center text-left',
        className,
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="drawer-footer" className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn('text-base font-medium text-foreground', className)} {...props} />
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
}

export { Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription }
