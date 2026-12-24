import React from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const CONFIRM_DIALOG_Z_INDEX = 2147483010

export interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message?: string
  children?: React.ReactNode
  confirmText?: string
  cancelText?: string
  /** Accessible name of the close button. */
  closeLabel?: string
  type?: 'danger' | 'warning' | 'info'
  backdropVariant?: 'default' | 'blur'
  onConfirm: () => void
  onCancel: () => void
  isLoading?: boolean
  /**
   * Adds a tertiary "don't remind again" control. The dialog persists nothing: the caller turns the
   * confirmation off, closes the dialog and runs the action.
   */
  onSkip?: () => void
  /** Label of the "don't remind again" control. */
  skipLabel?: string
  /** Move focus into the dialog, keep keyboard focus within it, and restore focus on close. */
  manageFocus?: boolean
  /** Called after a `manageFocus` dialog has closed and given focus back. */
  onAfterClose?: () => void
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  children,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  closeLabel = 'Close',
  type = 'danger',
  onConfirm,
  onCancel,
  isLoading = false,
  onSkip,
  skipLabel = "Don't remind again",
  manageFocus = false,
  onAfterClose,
}) => {
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const previousFocusRef = React.useRef<HTMLElement | null>(null)
  const onAfterCloseRef = React.useRef(onAfterClose)
  onAfterCloseRef.current = onAfterClose

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCancel()
    }
  }

  const handleKeyDown = React.useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel()
      }
    },
    [onCancel],
  )

  React.useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, handleKeyDown])

  React.useEffect(() => {
    if (!isOpen || !manageFocus) {
      return undefined
    }

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const initialFocusTarget =
      dialogRef.current?.querySelector<HTMLElement>('[data-dialog-initial-focus]') ?? dialogRef.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')
    initialFocusTarget?.focus()

    return () => {
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus()
      }
      previousFocusRef.current = null
      onAfterCloseRef.current?.()
    }
  }, [isOpen, manageFocus])

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!manageFocus || event.key !== 'Tab' || !dialogRef.current) {
      return
    }

    const focusableElements = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'),
    )
    const first = focusableElements[0]
    const last = focusableElements[focusableElements.length - 1]

    if (!first || !last) {
      event.preventDefault()
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // Confirm colours come from the theme tokens. The focus ring is focus-visible, as on Button.
  const confirmButtonClass =
    type === 'danger'
      ? 'px-4 py-2 bg-destructive text-destructive-foreground rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive disabled:opacity-50 disabled:cursor-not-allowed'
      : type === 'warning'
        ? 'px-4 py-2 bg-[var(--status-warning)] text-primary-foreground rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-warning)] disabled:opacity-50 disabled:cursor-not-allowed'
        : 'px-4 py-2 bg-primary text-primary-foreground rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed'

  const backdropClass = 'shell-drawer-overlay'

  if (typeof document === 'undefined' || !isOpen) {
    return null
  }

  return createPortal(
    <div
      className={`fixed inset-0 flex items-center justify-center transition-opacity pointer-events-auto ${backdropClass}`}
      data-hagicode-floating-layer="confirm-dialog"
      style={{ zIndex: CONFIRM_DIALOG_Z_INDEX }}
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="pointer-events-auto bg-background rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all"
        onKeyDown={handleDialogKeyDown}
      >
        <div className="flex items-center justify-between 3xl:p-6 border-b border-border p-4">
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-sm text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            disabled={isLoading}
            title={closeLabel}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="3xl:p-6 p-4">
          {message && <p className="text-foreground">{message}</p>}
          {children && <div className="text-foreground">{children}</div>}
        </div>

        <div className="flex items-center justify-between gap-3 3xl:p-6 border-t border-border p-4">
          <div>
            {onSkip ? (
              <button
                type="button"
                onClick={onSkip}
                disabled={isLoading}
                data-testid="confirm-dialog-skip"
                className="text-sm text-muted-foreground underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {skipLabel}
              </button>
            ) : null}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 text-foreground bg-muted rounded-md focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              data-dialog-initial-focus={manageFocus ? '' : undefined}
            >
              {cancelText}
            </button>
            <button type="button" onClick={onConfirm} disabled={isLoading} className={`${confirmButtonClass} flex items-center gap-2`}>
              {isLoading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
