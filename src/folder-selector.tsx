import { Info } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Alert, AlertDescription } from './alert.js'
import { Input } from './input.js'
import { Label } from './label.js'

export interface FolderSelectorLabels {
  label: string
  /** Shown while the field is empty. */
  hint: ReactNode
  /** Shown once a path is in and nothing is wrong with it. */
  filledHint: string
}

export const folderSelectorLabels: FolderSelectorLabels = {
  label: 'Folder path',
  hint: (
    <>
      Enter the full path of a folder, such as <code>/home/user/projects</code>.
    </>
  ),
  filledHint: 'The folder is scanned for repositories.',
}

export interface FolderSelectorProps {
  value: string
  onChange: (path: string) => void
  error?: string
  disabled?: boolean
  maxLength?: number
  placeholder?: string
  className?: string
  /** The input's id. */
  id?: string
  labels?: FolderSelectorLabels
}

/** A required folder path, typed by hand: a browser cannot read a full path from a picker. */
export function FolderSelector({ value, onChange, error, disabled = false, maxLength = 1000, placeholder = '/home/user/projects', className, id, labels = folderSelectorLabels }: FolderSelectorProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className={className}>
      <Label htmlFor={inputId}>
        {labels.label} <span className="text-destructive">*</span>
      </Label>
      <div className="grid gap-2">
        <Input
          id={inputId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-invalid={!!error}
          className={error ? 'border-destructive' : ''}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{error || '\u00A0'}</span>
          <span>
            {value.length}/{maxLength}
          </span>
        </div>
      </div>

      {!value && (
        <Alert variant="default" className="mt-2 border-blue-500 bg-blue-50 dark:bg-blue-950 dark:border-blue-500">
          <Info className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          <AlertDescription className="text-blue-800 dark:text-blue-200 text-xs">{labels.hint}</AlertDescription>
        </Alert>
      )}

      {value && !error && <p className="text-xs text-muted-foreground mt-1">{labels.filledHint}</p>}
    </div>
  )
}
