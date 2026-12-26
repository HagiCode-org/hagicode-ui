import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog.js'
import { Input } from './input.js'
import { StandardActionButton } from './standard-action-button.js'

export interface TypeToConfirmDialogProps {
  open: boolean
  /** What the user has to type; surrounding spaces are ignored on both sides. */
  confirmValue: string
  /** The action is running: the dialog cannot be closed or used, and the confirm button spins. */
  busy?: boolean
  onClose: () => void
  onConfirm: () => void
  title: ReactNode
  description: ReactNode
  /** The heading of the list of what the action removes. */
  consequencesTitle?: ReactNode
  consequences?: readonly ReactNode[]
  inputLabel?: ReactNode
  inputId?: string
  cancelText?: ReactNode
  confirmText?: ReactNode
  /** The confirm button's text while `busy`. */
  busyText?: ReactNode
  /** Accessible name of the close button. */
  closeLabel?: string
}

/**
 * A destructive confirmation that opens the confirm button only once the user has typed a name. It does not close on an
 * outside click. `ConfirmDialog` asks with two buttons and no field.
 */
export function TypeToConfirmDialog({
  open,
  confirmValue,
  busy = false,
  onClose,
  onConfirm,
  title,
  description,
  consequencesTitle,
  consequences,
  inputLabel = 'Type the name to confirm',
  inputId,
  cancelText = 'Cancel',
  confirmText = 'Delete',
  busyText = 'Deleting…',
  closeLabel,
}: TypeToConfirmDialogProps) {
  const generatedId = useId()
  const fieldId = inputId ?? generatedId
  const [typed, setTyped] = useState('')
  const isValid = typed.trim() === confirmValue.trim()

  useEffect(() => {
    if (!open) {
      setTyped('')
    }
  }, [open])

  const handleConfirm = () => {
    if (isValid) {
      onConfirm()
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && isValid) {
      handleConfirm()
    } else if (event.key === 'Escape' && !busy) {
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent closeLabel={closeLabel} className="max-w-[500px]" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {consequences?.length ? (
            <div className="space-y-2 rounded-lg bg-muted p-4">
              <p className="text-sm font-medium">{consequencesTitle}</p>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                {consequences.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-medium">
              {inputLabel}
            </label>
            <Input
              id={fieldId}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={confirmValue}
              disabled={busy}
              className="w-full"
              aria-required="true"
              autoComplete="off"
            />
          </div>
        </div>

        <DialogFooter>
          <StandardActionButton tone="neutral" onClick={onClose} disabled={busy}>
            {cancelText}
          </StandardActionButton>
          <StandardActionButton tone="destructive" onClick={handleConfirm} loading={busy} disabled={!isValid || busy}>
            {busy ? busyText : confirmText}
          </StandardActionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
