import { AlertTriangle, RefreshCcw } from 'lucide-react'
import type { ReactNode } from 'react'

import { Alert, AlertDescription, AlertTitle } from './alert.js'
import { Badge } from './badge.js'
import { Empty } from './empty.js'
import { StandardActionButton } from './standard-action-button.js'
import { useViewStandby } from './use-view-standby.js'
import { cn } from './utils.js'
import { ViewStandby } from './view-standby.js'

/** Where the step's data stands. `loading` shows the stand-by stage; `refreshing` keeps the content and says so. */
export type WizardStepStatus = 'idle' | 'loading' | 'refreshing' | 'success' | 'error'

export type WizardStepShellLabels = { loading: string; refreshing: string; errorTitle: string; retry: string }

const LABELS: WizardStepShellLabels = {
  loading: 'Loading...',
  refreshing: 'Refreshing...',
  errorTitle: 'This step could not be completed',
  retry: 'Retry',
}

/**
 * Shared frame for every wizard step: loading, error with Retry, and a footer that always
 * sits at the bottom. The step owns its own headings and copy inside `children`.
 */
export function WizardStepShell({
  status,
  error,
  onRetry,
  children,
  footer,
  className,
  labels,
}: {
  status: WizardStepStatus
  error?: string | null
  onRetry?: () => void
  children: ReactNode
  footer?: ReactNode
  className?: string
  labels?: Partial<WizardStepShellLabels>
}) {
  const text = { ...LABELS, ...labels }
  const standby = useViewStandby(status === 'loading')

  return (
    <div data-slot="wizard-step-shell" className={cn('flex h-full min-h-0 w-full min-w-0 flex-col gap-4', className)}>
      {standby.holding ? (
        <Empty data-slot="wizard-step-loading" variant="panel" className="min-h-[240px] flex-1">
          <ViewStandby compact phase={standby.phase} label={text.loading} className="w-full flex-1" />
        </Empty>
      ) : (
        <>
          <div data-slot="wizard-step-body" className="flex min-h-0 flex-1 flex-col gap-4">
            {status === 'refreshing' ? (
              <Badge variant="neutral" className="h-auto gap-2 self-start rounded-full px-3 py-1.5 text-xs text-muted-foreground">
                <RefreshCcw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                {text.refreshing}
              </Badge>
            ) : null}

            {error ? (
              <Alert variant="destructive" role="alert">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>{text.errorTitle}</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  <span>{error}</span>
                  {onRetry ? (
                    <StandardActionButton type="button" size="sm" tone="warning" onClick={onRetry} icon={<RefreshCcw className="h-3.5 w-3.5" aria-hidden="true" />}>
                      {text.retry}
                    </StandardActionButton>
                  ) : null}
                </AlertDescription>
              </Alert>
            ) : null}

            <div data-slot="wizard-step-content" className="min-h-0 w-full min-w-0 flex-1 overflow-y-auto">
              <div className="flex min-h-full flex-col gap-4 pr-1">{children}</div>
            </div>
          </div>
          {footer ? (
            <div data-slot="wizard-step-footer" className="shrink-0 border-t border-border/60 pt-3">
              {footer}
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
