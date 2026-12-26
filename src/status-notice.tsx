import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { Alert } from './alert.js'
import { Button } from './button.js'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from './empty.js'
import { Spinner } from './spinner.js'

export interface LoadingStatusProps {
  label: ReactNode
  /** The accessible name of the spinner, which is hidden from screen readers in this line. */
  spinnerLabel?: string
}

/** The first read of a list is running. Announced politely, with the label as text. */
export function LoadingStatus({ label, spinnerLabel }: LoadingStatusProps) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
      <Spinner aria-hidden="true" label={spinnerLabel} />
      <span>{label}</span>
    </div>
  )
}

/** A list that read fine and holds nothing: a title and one line, without an icon or an action. */
export function TitledEmpty({ title, description }: { title: ReactNode; description: ReactNode }) {
  return (
    <Empty className="p-4">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export type StatusNoticeTone = 'warning' | 'error' | 'success'

const noticeTones = {
  warning: { Icon: TriangleAlert, className: 'border-[var(--validation-warning-border)] bg-[var(--validation-warning-bg)] text-[var(--validation-warning-text)]' },
  error: { Icon: CircleAlert, className: 'border-[var(--validation-error-border)] bg-[var(--validation-error-bg)] text-[var(--validation-error-text)]' },
  success: { Icon: CircleCheck, className: 'border-[var(--validation-success-border)] bg-[var(--validation-success-bg)] text-[var(--validation-success-text)]' },
}

/** A toned line or block above a list. An error is announced as an alert, the other tones as a status. */
export function StatusNotice({ tone, children, className: extra }: { tone: StatusNoticeTone; children: ReactNode; className?: string }) {
  const { Icon, className } = noticeTones[tone]
  return (
    <Alert role={tone === 'error' ? 'alert' : 'status'} className={`wrap-anywhere ${className}${extra ? ` ${extra}` : ''}`}>
      <Icon aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-2">{children}</div>
    </Alert>
  )
}

/** A failed read with its message and a retry. */
export function RetryNotice({ message, retryLabel = 'Retry', onRetry }: { message: ReactNode; retryLabel?: ReactNode; onRetry: () => void }) {
  return (
    <StatusNotice tone="error">
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1">{message}</p>
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          {retryLabel}
        </Button>
      </div>
    </StatusNotice>
  )
}
