import { memo, type ReactNode } from 'react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './alert-dialog.js'

export interface DiscardChangesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The user chose to leave and lose the changes. The dialog closes itself afterwards. */
  onConfirm: () => void
  /** The user chose to keep editing. */
  onCancel?: () => void
  title?: ReactNode
  description?: ReactNode
  cancelText?: ReactNode
  confirmText?: ReactNode
}

/** Asks before leaving a form with unsaved changes. An alert dialog, so it does not close on an outside click. */
export const DiscardChangesDialog = memo(function DiscardChangesDialog({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  title = 'Unsaved changes',
  description = 'Your changes are not saved. Leave and discard them?',
  cancelText = 'Cancel',
  confirmText = 'Discard',
}: DiscardChangesDialogProps) {
  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  const handleCancel = () => {
    onCancel?.()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>{cancelText}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>{confirmText}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
})
