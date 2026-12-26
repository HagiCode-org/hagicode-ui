import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog.js'
import { ScrollArea } from './scroll-area.js'

export interface BlockedActionItem {
  id: string
  title: ReactNode
  /** A short identifier, the date and the state, written out by the app. */
  reference: ReactNode
  date: ReactNode
  status: ReactNode
}

export interface BlockedActionDialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description: ReactNode
  /** The heading above the list. */
  listTitle?: ReactNode
  items: readonly BlockedActionItem[]
  dismissText?: ReactNode
  /** Accessible name of the close button. */
  closeLabel?: string
}

/** Says why an action cannot run yet and lists what stands in its way. It does not close on an outside click. */
export function BlockedActionDialog({ open, onClose, title, description, listTitle, items, dismissText = 'Close', closeLabel }: BlockedActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent closeLabel={closeLabel} className="max-w-[500px]" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="text-sm font-medium">{listTitle}</div>

          <ScrollArea className="h-[min(300px,60dvh)] pr-4">
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="space-y-2 rounded-lg border p-4">
                  <div className="space-y-1">
                    <h4 className="font-medium">{item.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{item.reference}</span>
                      <span>•</span>
                      <span>{item.date}</span>
                      <span>•</span>
                      <span className="capitalize">{item.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {dismissText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
