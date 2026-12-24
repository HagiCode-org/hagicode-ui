import { FieldRow } from './field-row.js'
import { Input } from './input.js'

export interface TextFieldProps {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  hint?: string
  className?: string
}

/** A text input in a FieldRow. The control carries `data-field={id}`, so a form can focus the first invalid field. */
export function TextField({ id, label, value, error, onChange, placeholder, type = 'text', hint, className }: TextFieldProps) {
  return (
    <FieldRow id={id} label={label} error={error} hint={hint} className={className}>
      <Input
        id={id}
        data-field={id}
        type={type}
        value={value}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldRow>
  )
}
