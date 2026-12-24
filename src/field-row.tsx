import type { ReactNode } from 'react'
import { Label } from './label.js'
import { cn } from './utils.js'

export interface FieldRowProps {
  /** The id of the control inside; the label points at it and the error gets `${id}-error`. */
  id: string
  label: string
  /** Validation message. Replaces the hint and is announced with role="alert". */
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

/** A labelled control with its hint or error text. The error is linked to the control through `${id}-error`. */
export function FieldRow({ id, label, error, hint, className, children }: FieldRowProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
