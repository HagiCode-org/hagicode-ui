import type { ReactNode } from 'react'
import { FieldRow } from './field-row.js'
import { NativeSelect } from './native-select.js'

export interface SelectFieldProps {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  /** The `<option>` and `<optgroup>` elements. */
  children: ReactNode
  className?: string
}

/** A native select in a FieldRow. The control carries `data-field={id}`, so a form can focus the first invalid field. */
export function SelectField({ id, label, value, error, onChange, children, className }: SelectFieldProps) {
  return (
    <FieldRow id={id} label={label} error={error} className={className}>
      <NativeSelect id={id} data-field={id} value={value} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)}>
        {children}
      </NativeSelect>
    </FieldRow>
  )
}
