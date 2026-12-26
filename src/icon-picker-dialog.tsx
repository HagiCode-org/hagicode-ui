import { Shuffle } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog.js'

/** What the dialog keeps while it is open. Pass it on to an `IconGroupBrowser`. */
export interface IconPickerState {
  group: number
  onGroupChange: (group: number) => void
  selected: string | null
  onSelect: (key: string) => void
}

export interface IconPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The group and the selection the dialog starts from, each time it opens. */
  initialGroup: number
  initialSelected: string | null
  /** Called with the confirmed key, before the dialog closes. */
  onConfirm: (key: string) => void
  /** A random choice and the group it sits in. Without it the dialog has no random button. */
  onRandom?: () => { key: string; group: number }
  /** The library, usually an `IconGroupBrowser`. */
  children: (picker: IconPickerState) => ReactNode
  title?: string
  randomLabel?: string
  cancelLabel?: string
  confirmLabel?: string
  closeLabel?: string
}

/** Picks one icon from a grouped library, and confirms it with a button. */
export function IconPickerDialog({
  open,
  onOpenChange,
  initialGroup,
  initialSelected,
  onConfirm,
  onRandom,
  children,
  title = 'Choose an icon',
  randomLabel = 'Random',
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  closeLabel,
}: IconPickerDialogProps) {
  const [group, setGroup] = useState(initialGroup)
  const [selected, setSelected] = useState(initialSelected)

  useEffect(() => {
    if (!open) {
      return
    }
    setGroup(initialGroup)
    setSelected(initialSelected)
  }, [open, initialGroup, initialSelected])

  // Random moves the view to the chosen icon's group. Changing the group alone keeps the selection.
  const pickRandom = () => {
    if (!onRandom) return
    const choice = onRandom()
    setSelected(choice.key)
    setGroup(choice.group)
  }

  const confirm = () => {
    if (!selected) {
      return
    }
    onConfirm(selected)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" closeLabel={closeLabel}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {children({ group, onGroupChange: setGroup, selected, onSelect: setSelected })}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          {onRandom ? (
            <Button variant="outline" onClick={pickRandom}>
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              {randomLabel}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              {cancelLabel}
            </Button>
            <Button onClick={confirm} disabled={!selected}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
