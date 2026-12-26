import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from './alert.js'
import { Button } from './button.js'
import { Progress } from './progress.js'

export type ConnectionTestStatus = 'idle' | 'running' | 'success' | 'error' | 'timeout'

export type ConnectionTestLabels = {
  title: string
  description: string
  action: string
  idle: string
  missingSelection: string
  running: (seconds: number) => string
  progress: string
  progressValue: (seconds: number, limit: number) => string
  cancel: string
  retry: string
  successTitle: string
  success: (model: string) => string
  failedTitle: string
  failedReason: (reason: string) => string
  unknownReason: string
  failedAdvisory: string
  timeoutTitle: string
  timeout: string
}

const LABELS: ConnectionTestLabels = {
  title: 'Connection Test',
  description: "Recommended but optional. It checks that the selected CLI is available. It does not send a prompt to the model, so it does not confirm the model's replies.",
  action: 'Run Connection Test',
  idle: 'Run the Connection Test to check that the selected CLI is available.',
  missingSelection: 'Choose a CLI and a model to run the Connection Test.',
  running: (seconds) => `Checking the CLI... ${seconds}s`,
  progress: 'Connection Test progress',
  progressValue: (seconds, limit) => `${seconds} of ${limit} seconds`,
  cancel: 'Cancel',
  retry: 'Run again',
  successTitle: 'The CLI is available',
  success: (model) => `${model} is available through the selected CLI. This result does not validate a model reply.`,
  failedTitle: 'Connection Test failed',
  failedReason: (reason) => `Reason: ${reason}`,
  unknownReason: 'The CLI reported an unhealthy result.',
  failedAdvisory: 'A failed test does not block creating the agent, but it may not work until the CLI is fixed.',
  timeoutTitle: 'Connection Test timed out',
  timeout: 'The CLI did not answer in time. Check the CLI, then run the test again.',
}

export type ConnectionTestPanelProps = {
  status: ConnectionTestStatus
  elapsedSeconds: number
  progress: number
  probeLimitSeconds: number
  /** Model the successful result belongs to. */
  checkedModel: string | null
  /** Why a failed result failed. */
  reason: string | null
  /** False while the CLI or the model is missing. */
  canRun: boolean
  onRun: () => void
  onCancel: () => void
  labels?: Partial<ConnectionTestLabels>
}

/**
 * Recommended but optional. A result describes CLI availability for the current pair only, never a
 * validated model reply, and it never blocks creation.
 */
export function ConnectionTestPanel({ status, elapsedSeconds, progress, probeLimitSeconds, checkedModel, reason, canRun, onRun, onCancel, labels }: ConnectionTestPanelProps) {
  const text = { ...LABELS, ...labels }
  const advisory = text.failedAdvisory

  return (
    <section
      aria-labelledby="wizard-hagicoder-connection-test-title"
      data-slot="hagicoder-connection-test"
      data-status={status}
      className="space-y-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-4"
    >
      <div>
        <h3 id="wizard-hagicoder-connection-test-title" className="text-sm font-semibold text-foreground">
          {text.title}
        </h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{text.description}</p>
      </div>

      {status === 'running' ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{text.running(elapsedSeconds)}</span>
          </div>
          <Progress
            value={Math.round(progress * 100)}
            aria-label={text.progress}
            aria-valuetext={text.progressValue(elapsedSeconds, probeLimitSeconds)}
          />
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            {text.cancel}
          </Button>
        </div>
      ) : null}

      {status === 'success' ? (
        <div className="space-y-3">
          <div role="status" className="rounded-xl border border-[var(--validation-success-border)] bg-[var(--validation-success-bg)] px-3 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--validation-success-text)]" aria-hidden="true" />
              {text.successTitle}
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{text.success(checkedModel ?? '')}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRun} disabled={!canRun}>
            {text.retry}
          </Button>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="space-y-3">
          <Alert variant="destructive" role="alert">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{text.failedTitle}</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>{reason ? text.failedReason(reason) : text.unknownReason}</p>
              <p className="text-xs opacity-90">{advisory}</p>
            </AlertDescription>
          </Alert>
          <Button type="button" variant="outline" size="sm" onClick={onRun} disabled={!canRun}>
            {text.retry}
          </Button>
        </div>
      ) : null}

      {status === 'timeout' ? (
        <div className="space-y-3">
          <Alert variant="destructive" role="alert">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{text.timeoutTitle}</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>{text.timeout}</p>
              <p className="text-xs opacity-90">{advisory}</p>
            </AlertDescription>
          </Alert>
          <Button type="button" variant="outline" size="sm" onClick={onRun} disabled={!canRun}>
            {text.retry}
          </Button>
        </div>
      ) : null}

      {status === 'idle' ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-xs leading-5 text-muted-foreground">{canRun ? text.idle : text.missingSelection}</p>
          <Button type="button" variant="outline" size="sm" onClick={onRun} disabled={!canRun}>
            {text.action}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
