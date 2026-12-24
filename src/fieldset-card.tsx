import type { ReactNode } from 'react'
import { cn } from './utils.js'

export const fieldsetCardClassName = 'flex min-w-0 flex-col gap-3 rounded-lg border border-border/70 bg-card p-3'

export interface FieldsetCardProps {
  /** The legend of the group. */
  title: ReactNode
  children: ReactNode
  className?: string
}

/** A bordered group of fields under a legend. Used where a form has several sections, each with its own heading. */
export function FieldsetCard({ title, children, className }: FieldsetCardProps) {
  return (
    <fieldset className={cn(fieldsetCardClassName, className)}>
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}
