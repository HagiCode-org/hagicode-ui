import type { ReactNode } from 'react'
import { Loader2, RefreshCcw } from 'lucide-react'
import { Button } from './button.js'

const screenClassName = 'flex items-center justify-center h-[100vh] supports-[height:100dvh]:h-dvh bg-background px-4'

export interface StartupWaitingProps {
  /** The service is taking long: a spinner and the slow texts replace the plain dot. */
  slow: boolean
  loadingText?: ReactNode
  slowText?: ReactNode
  slowHint?: ReactNode
}

/** The full screen an app shows while the service it needs has not answered yet. */
export function StartupWaiting({ slow, loadingText = 'Loading…', slowText = 'The service is still starting…', slowHint = 'The first start can take a while. There is nothing you need to do.' }: StartupWaitingProps) {
  return (
    <div className={screenClassName}>
      <div className="max-w-sm text-center" role="status" aria-live="polite">
        {slow ? (
          <Loader2 className="mx-auto mb-4 h-5 w-5 animate-spin text-primary-text motion-reduce:animate-none" aria-hidden="true" />
        ) : (
          <div className="mx-auto mb-4 h-3 w-3 rounded-full bg-primary/80" aria-hidden="true" />
        )}
        <p className="text-sm font-medium text-foreground">{slow ? slowText : loadingText}</p>
        {slow ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{slowHint}</p> : null}
      </div>
    </div>
  )
}

export interface StartupFailureProps {
  title?: ReactNode
  hint?: ReactNode
  /** The technical reason, behind a disclosure; empty leaves the disclosure out. */
  message?: string
  detailsLabel?: ReactNode
  retrying: boolean
  onRetry: () => void
  retryLabel?: ReactNode
  retryingLabel?: ReactNode
  onReload: () => void
  reloadLabel?: ReactNode
  /** Test ids of the two buttons and of the technical reason. */
  testIds?: StartupFailureTestIds
}

export interface StartupFailureTestIds {
  retry?: string
  reload?: string
  details?: string
}

const DEFAULT_TEST_IDS: Required<StartupFailureTestIds> = {
  retry: 'startup-retry',
  reload: 'startup-reload',
  details: 'startup-details',
}

/** The full screen for a service that stayed unreachable: retry in place or reload, with the reason on demand. */
export function StartupFailure({
  title = 'The service did not start',
  hint = 'Try again, or reload the page.',
  message = '',
  detailsLabel = 'Technical details',
  retrying,
  onRetry,
  retryLabel = 'Retry',
  retryingLabel = 'Retrying…',
  onReload,
  reloadLabel = 'Reload',
  testIds,
}: StartupFailureProps) {
  const ids = { ...DEFAULT_TEST_IDS, ...testIds }

  return (
    <div className={screenClassName}>
      <div className="w-full max-w-md text-center" role="alert">
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{hint}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" data-primary="true" data-testid={ids.retry} disabled={retrying} onClick={onRetry}>
            {retrying ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <RefreshCcw className="h-4 w-4" aria-hidden="true" />}
            {retrying ? retryingLabel : retryLabel}
          </Button>
          <Button type="button" variant="outline" data-testid={ids.reload} disabled={retrying} onClick={onReload}>
            {reloadLabel}
          </Button>
        </div>

        {message ? (
          <details className="mt-5 text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer select-none rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">{detailsLabel}</summary>
            <p className="mt-2 break-words font-mono leading-5" data-testid={ids.details}>
              {message}
            </p>
          </details>
        ) : null}
      </div>
    </div>
  )
}
