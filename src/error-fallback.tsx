import type { ReactNode } from 'react'
import { AlertTriangle, Check, Clipboard, RefreshCw } from 'lucide-react'
import { Button } from './button.js'

export interface ErrorFallbackProps {
  title?: ReactNode
  message?: ReactNode
  /** Shows the disclosure with the stack and the copy button. The app decides when (usually in development only). */
  showDetails?: boolean
  stack?: ReactNode
  detailsLabel?: ReactNode
  copied?: boolean
  copyLabel?: ReactNode
  copiedLabel?: ReactNode
  onCopy?: () => void
  retryLabel?: ReactNode
  onRetry: () => void
}

/** The body an error boundary shows in place of a view that failed to render. The boundary itself stays in the app. */
export function ErrorFallback({
  title = 'Something went wrong',
  message = 'This part of the page could not be shown.',
  showDetails = false,
  stack,
  detailsLabel = 'Error details',
  copied = false,
  copyLabel = 'Copy error',
  copiedLabel = 'Copied',
  onCopy,
  retryLabel = 'Retry',
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-muted-foreground">{message}</p>
        {showDetails && (
          <details className="text-left text-sm text-muted-foreground">
            <summary>{detailsLabel}</summary>
            <div className="mt-2 relative">
              <pre className="p-2 bg-muted rounded overflow-auto text-xs max-h-96">{stack}</pre>
              <Button size="sm" variant="ghost" className="absolute top-2 right-2 h-6 px-2" onClick={onCopy}>
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    {copiedLabel}
                  </>
                ) : (
                  <>
                    <Clipboard className="h-3 w-3 mr-1" />
                    {copyLabel}
                  </>
                )}
              </Button>
            </div>
          </details>
        )}
        <Button onClick={onRetry} variant="outline">
          {retryLabel}
        </Button>
      </div>
    </div>
  )
}

export interface PartitionErrorFallbackProps {
  title?: ReactNode
  message?: ReactNode
  retryLabel?: ReactNode
  /** Without it no retry button shows. */
  onReset?: () => void
}

/** One region of the layout failed: the others keep working, and this one offers a retry. */
export function PartitionErrorFallback({ title = 'This area is unavailable', message = 'It failed to load.', retryLabel = 'Retry', onReset }: PartitionErrorFallbackProps) {
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <AlertTriangle className="h-8 w-8 text-destructive mx-auto" />
        <h3 className="font-medium">{title}</h3>
        <p className="text-muted-foreground text-sm">{message}</p>
        {onReset && (
          <Button onClick={onReset} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

export interface StatusBarErrorFallbackProps {
  readyLabel?: ReactNode
  unavailableLabel?: ReactNode
  retryLabel?: ReactNode
  onReset?: () => void
}

/** A status bar reduced to one line after its real content failed. */
export function StatusBarErrorFallback({ readyLabel = 'Ready', unavailableLabel = 'Partly unavailable', retryLabel = 'Retry', onReset }: StatusBarErrorFallbackProps) {
  return (
    <div className="border-t bg-muted/50 px-4 py-1 flex items-center justify-between text-xs text-muted-foreground">
      {/* Left side - Minimal status */}
      <div className="flex items-center gap-2">
        <span>{readyLabel}</span>
        <span className="text-destructive flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          {unavailableLabel}
        </span>
      </div>

      {/* Right side - Retry button */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-5 px-2 text-xs" onClick={onReset}>
          <RefreshCw className="h-3 w-3 mr-1" />
          {retryLabel}
        </Button>
      </div>
    </div>
  )
}
