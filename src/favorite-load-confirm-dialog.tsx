import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './alert-dialog.js'

export interface FavoriteLoadConfirmDialogProps {
  open: boolean
  title: string
  /** Names what would be overwritten */
  description: string
  cancelLabel: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** Asks before a saved setup is loaded over a form that already has content. */
export function FavoriteLoadConfirmDialog({ open, title, description, cancelLabel, confirmLabel, onConfirm, onCancel }: FavoriteLoadConfirmDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onCancel()
        }
      }}
    >
      <AlertDialogContent size="sm" data-testid="favorite-load-confirm-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="favorite-load-confirm-cancel" onClick={onCancel}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction data-testid="favorite-load-confirm-confirm" onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
