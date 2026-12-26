import { useEffect, useState } from 'react'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog.js'
import { Input } from './input.js'

export interface SaveFavoritePromptProps {
  open: boolean
  initialName?: string
  title: string
  description: string
  cancelLabel: string
  confirmLabel: string
  /** Shown under a name `isValidName` rejects */
  nameInvalidError?: string
  /** Whether the trimmed name can be saved. Any non-empty name by default. */
  isValidName?: (name: string) => boolean
  closeLabel?: string
  /** Prefix of the `data-testid` values */
  testIdPrefix?: string
  onOpenChange: (open: boolean) => void
  onConfirm: (name: string) => void
}

/** Asks for the name a setup is saved under. */
export function SaveFavoritePrompt({
  open,
  initialName = '',
  title,
  description,
  cancelLabel,
  confirmLabel,
  nameInvalidError,
  isValidName = (name) => name.length > 0,
  closeLabel,
  testIdPrefix = 'saved',
  onOpenChange,
  onConfirm,
}: SaveFavoritePromptProps) {
  const [value, setValue] = useState(initialName)

  useEffect(() => {
    if (open) {
      setValue(initialName)
    }
  }, [initialName, open])

  const trimmed = value.trim()
  const isValid = isValidName(trimmed)
  const showError = trimmed.length > 0 && !isValid

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={closeLabel} data-testid={`${testIdPrefix}-save-favorite-dialog`}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Input autoFocus value={value} data-testid={`${testIdPrefix}-save-favorite-input`} aria-invalid={showError || undefined} onChange={(event) => setValue(event.target.value)} />
        {showError && nameInvalidError ? (
          <p className="text-sm text-destructive" data-testid={`${testIdPrefix}-save-favorite-error`} role="alert">
            {nameInvalidError}
          </p>
        ) : null}
        <DialogFooter closeLabel={closeLabel}>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button type="button" data-testid={`${testIdPrefix}-save-favorite-confirm`} disabled={!isValid} onClick={() => onConfirm(trimmed)}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
