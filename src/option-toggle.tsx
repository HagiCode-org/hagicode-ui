import { Button } from './button.js'

export interface OptionToggleProps<T extends string> {
  /** Name of the group. */
  label: string
  options: readonly T[]
  value: T
  optionLabel: (option: T) => string
  onChange: (next: T) => void
}

/** A group of buttons in which exactly one option is pressed. */
export function OptionToggle<T extends string>({ label, options, value, optionLabel, onChange }: OptionToggleProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center gap-1">
      {options.map((option) => (
        <Button key={option} type="button" size="sm" variant={value === option ? 'secondary' : 'ghost'} aria-pressed={value === option} onClick={() => onChange(option)}>
          {optionLabel(option)}
        </Button>
      ))}
    </div>
  )
}
