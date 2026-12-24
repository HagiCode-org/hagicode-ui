import type * as React from 'react'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import { Switch } from './switch.js'
import { cn } from './utils.js'
import { useSettingsCardDensity } from './settings-card.js'

export interface SettingsRowProps {
  /** Leading icon, shown small and muted before the label. */
  icon?: React.ReactNode
  label: React.ReactNode
  /** Id of the control the label belongs to; makes the label clickable. */
  htmlFor?: string
  /** Secondary text under the label. */
  hint?: React.ReactNode
  /** Secondary explanation shown in a tooltip beside the label. */
  help?: string
  /** Live status under the label (permission, blocked, unsupported). */
  detail?: React.ReactNode
  /** The control on the trailing side: a Switch, a select, buttons. */
  control: React.ReactNode
  /** Dims the label and hint; the control disables itself. */
  disabled?: boolean
  /** Id of the row root, a stable navigation target. Not the control id. */
  rowId?: string
  className?: string
}

/**
 * One setting: label and optional hint on the leading side, a control on the trailing side.
 * Padding follows the density of the enclosing SettingsCard.
 */
export const SettingsRow: React.FC<SettingsRowProps> = ({ icon, label, htmlFor, hint, help, detail, control, disabled = false, rowId, className }) => {
  const compact = useSettingsCardDensity() === 'compact'
  const labelClassName = 'text-sm font-medium'

  return (
    <div id={rowId} className={cn('flex items-center justify-between gap-4', compact ? 'px-4 py-3' : 'py-4', className)}>
      <div className={cn('flex min-w-0 flex-1 items-start gap-3 transition-opacity motion-reduce:transition-none', disabled && 'opacity-60')}>
        {icon ? (
          <span className="mt-0.5 shrink-0 text-muted-foreground [&>svg]:size-4" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1">
            {htmlFor ? (
              <label htmlFor={htmlFor} className={labelClassName}>
                {label}
              </label>
            ) : (
              <span className={labelClassName}>{label}</span>
            )}
            {help ? <InlineHelpTooltip label={help} content={help} /> : null}
          </div>
          {detail ? <div className="text-xs text-muted-foreground">{detail}</div> : null}
          {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">{control}</div>
    </div>
  )
}

export interface SettingsToggleRowProps
  extends
    Omit<React.ComponentProps<typeof Switch>, 'id' | 'checked' | 'onCheckedChange' | 'className'>,
    Pick<SettingsRowProps, 'icon' | 'label' | 'hint' | 'help' | 'detail' | 'rowId' | 'className'> {
  /** Id of the Switch; the label points at it. */
  id: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

/**
 * A SettingsRow whose control is a Switch. State is conveyed by the Switch and by the hint the caller
 * passes for the current state, never by extra ON/OFF text. Other Switch props (data-testid, size,
 * aria-label) pass through to the Switch.
 */
export const SettingsToggleRow: React.FC<SettingsToggleRowProps> = ({
  id,
  icon,
  label,
  hint,
  help,
  detail,
  rowId,
  className,
  checked,
  onCheckedChange,
  disabled,
  size = 'default',
  ...switchProps
}) => {
  return (
    <SettingsRow
      icon={icon}
      label={label}
      htmlFor={id}
      hint={hint}
      help={help}
      detail={detail}
      disabled={disabled}
      rowId={rowId}
      className={className}
      control={<Switch {...switchProps} id={id} size={size} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />}
    />
  )
}
