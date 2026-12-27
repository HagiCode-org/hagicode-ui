import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { Alert, AlertDescription } from './alert.js'
import { Button } from './button.js'
import { ScrollArea } from './scroll-area.js'
import { cn } from './utils.js'

export interface BatchCreateResultItem {
  repoPath: string
  repoName: string
  success: boolean
  error?: string | null
}

export interface BatchCreateResultsSummary {
  succeeded: number
  failed: number
  results: readonly BatchCreateResultItem[]
}

export interface BatchCreateResultsLabels {
  succeeded: (count: number) => string
  partial: (succeeded: number, failed: number) => string
  /** The summary line when nothing was created. */
  allFailed: (count: number) => string
  /** The heading over the failed list. */
  failedList: (count: number) => string
  errorPrefix: string
  retryHint: string
  retry: string
  done: string
  close: string
}

export const batchCreateResultsLabels: BatchCreateResultsLabels = {
  succeeded: (count) => `${count} created`,
  partial: (succeeded, failed) => `${succeeded} created, ${failed} failed`,
  allFailed: (count) => `${count} failed`,
  failedList: (count) => `Failed (${count})`,
  errorPrefix: 'Error:',
  retryHint: 'Retry the failed ones, or close and fix them first.',
  retry: 'Retry failed',
  done: 'Done',
  close: 'Close',
}

export interface BatchCreateResultsProps {
  summary: BatchCreateResultsSummary
  /** Offered when something failed. */
  onRetry?: () => void
  onDismiss: () => void
  className?: string
  labels?: BatchCreateResultsLabels
}

const successText = { color: 'var(--validation-success-text)' }
const successFill = { backgroundColor: 'var(--validation-success-bg)' }

/** What a batch of creations did: a summary, the successes and the failures with their reasons. */
export function BatchCreateResults({ summary, onRetry, onDismiss, className, labels = batchCreateResultsLabels }: BatchCreateResultsProps) {
  const { succeeded, failed, results } = summary
  const allSucceeded = failed === 0
  const partialSuccess = succeeded > 0 && failed > 0
  const allFailed = succeeded === 0 && failed > 0

  const successes = results.filter((result) => result.success)
  const failures = results.filter((result) => !result.success)

  return (
    <div className={className}>
      <Alert
        variant={allSucceeded ? 'default' : 'destructive'}
        className={cn('mb-4', allSucceeded && 'border dark:border-green-700')}
        style={allSucceeded ? { ...successFill, borderColor: 'var(--validation-success-border)' } : undefined}
      >
        {allSucceeded ? <CheckCircle2 className="h-4 w-4" style={successText} /> : partialSuccess ? <AlertCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
        <AlertDescription>
          {allSucceeded && <span style={successText}>{labels.succeeded(succeeded)}</span>}
          {partialSuccess && <span>{labels.partial(succeeded, failed)}</span>}
          {allFailed && <span>{labels.allFailed(failed)}</span>}
        </AlertDescription>
      </Alert>

      {successes.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="h-4 w-4" style={successText} />
            <span className="text-sm font-medium" style={successText}>
              {labels.succeeded(successes.length)}
            </span>
          </div>
          <div className="border rounded-lg bg-background">
            <ScrollArea className="h-[120px]">
              <div className="p-2 space-y-1">
                {successes.map((result) => (
                  <div key={result.repoPath} className="flex items-center gap-2 p-2 rounded-md" style={successFill}>
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={successText} />
                    <span className="text-sm">{result.repoName}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}

      {failures.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-medium text-destructive">{labels.failedList(failures.length)}</span>
          </div>
          <div className="border rounded-lg bg-background">
            <ScrollArea className="h-[120px]">
              <div className="p-2 space-y-1">
                {failures.map((result) => (
                  <div key={result.repoPath} className="p-2 rounded-md bg-destructive/10 border border-destructive/20">
                    <div className="flex items-center gap-2 mb-1">
                      <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      <span className="text-sm font-medium">{result.repoName}</span>
                    </div>
                    {result.error && (
                      <p className="text-xs text-muted-foreground pl-[calc(var(--spacing)*6)]">
                        {labels.errorPrefix} {result.error}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}

      {!allSucceeded && (
        <div className="mb-4 p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">{labels.retryHint}</p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        {!allSucceeded && onRetry && (
          <Button type="button" variant="outline" onClick={onRetry}>
            {labels.retry}
          </Button>
        )}
        <Button type="button" onClick={onDismiss}>
          {allSucceeded ? labels.done : labels.close}
        </Button>
      </div>
    </div>
  )
}
