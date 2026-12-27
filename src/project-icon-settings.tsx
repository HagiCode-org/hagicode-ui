import type { ReactNode } from 'react'
import { Button } from './button.js'
import { Label } from './label.js'
import { RadioGroup, RadioGroupItem } from './radio-group.js'
import { cn } from './utils.js'

export interface ProjectIconMode<TValue extends string = string> {
  value: TValue
  label: string
  /** The radio's id. */
  id: string
}

export interface ProjectIconAction {
  label: string
  onClick: () => void
  disabled?: boolean
}

/** What the chosen mode says beside the preview. */
export interface ProjectIconDetail {
  /** The chosen icon or the mode in one line; a single action follows it. */
  summary?: ReactNode
  /** A quieter explanation; its actions sit in a wrapping row. */
  hint?: ReactNode
  /** A file the icon comes from. */
  path?: string | null
  actions?: readonly ProjectIconAction[]
}

export interface ProjectIconSettingsProps<TValue extends string = string> {
  modeLabel: string
  modes: readonly ProjectIconMode<TValue>[]
  mode: string
  onModeChange: (mode: TValue) => void
  disabled?: boolean
  previewLabel: string
  preview: ReactNode
  detail: ProjectIconDetail
  uploadingMessage?: string | null
  error?: string | null
  /** The icon at the other sizes it is shown at. Decorative: the preview carries the label. */
  samples?: ReactNode
  /** Under the preview, such as the app's hidden file input. */
  children?: ReactNode
  className?: string
}

/** Chooses how a project's icon is drawn and previews it. Uploading, choosing and saving are the app's. */
export function ProjectIconSettings<TValue extends string = string>({
  modeLabel,
  modes,
  mode,
  onModeChange,
  disabled,
  previewLabel,
  preview,
  detail,
  uploadingMessage,
  error,
  samples,
  children,
  className,
}: ProjectIconSettingsProps<TValue>) {
  const actionButton = (action: ProjectIconAction, actionClassName?: string) => (
    <Button key={action.label} variant="outline" size="sm" onClick={action.onClick} disabled={action.disabled} className={actionClassName}>
      {action.label}
    </Button>
  )
  const actions = detail.actions ?? []

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-2">
        <Label>{modeLabel}</Label>
        <RadioGroup value={mode} onValueChange={(value) => onModeChange(value as TValue)} disabled={disabled} className="flex flex-wrap gap-x-4 gap-y-1">
          {modes.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <RadioGroupItem value={option.value} id={option.id} />
              <Label htmlFor={option.id} className="cursor-pointer">
                {option.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label>{previewLabel}</Label>
        <div className="flex items-center gap-4">
          {preview}
          <div className="flex-1">
            {detail.summary ? (
              <>
                <p className="text-sm font-medium">{detail.summary}</p>
                {actions.map((action) => actionButton(action, 'mt-2'))}
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">{detail.hint}</p>
                {detail.path ? (
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    <code>{detail.path}</code>
                  </p>
                ) : null}
                {actions.length > 0 ? <div className="mt-2 flex flex-wrap gap-2">{actions.map((action) => actionButton(action))}</div> : null}
              </>
            )}

            {uploadingMessage ? (
              <p role="status" className="mt-2 text-sm text-muted-foreground">
                {uploadingMessage}
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
        </div>

        {samples ? (
          <div aria-hidden="true" className="flex items-end gap-3 pt-1">
            {samples}
          </div>
        ) : null}

        {children}
      </div>
    </div>
  )
}
