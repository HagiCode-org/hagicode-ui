import React from 'react'
import { useUiText } from '../ui-text.js'

/** The execution mode a user message was sent in. Any other value reads as read-only. */
export type MessageModeValue = 'Readonly' | 'Edit' | (string & {})

export interface ModeBadgeProps {
  mode: MessageModeValue
  /** `inline` takes part in the flow; `absolute` floats over the top-right corner of the parent. */
  position?: 'inline' | 'absolute'
}

/**
 * Whether a user message was sent read-only or with editing allowed.
 *
 * Text: `UiTextProvider`.
 */
export const ModeBadge: React.FC<ModeBadgeProps> = ({ mode, position = 'inline' }) => {
  const t = useUiText()
  const { label, className } =
    mode === 'Edit'
      ? {
          label: t('session.messageMode.edit'),
          className: 'border border-primary/35 bg-primary/10 text-primary-text dark:border-primary/40 dark:bg-primary/15',
        }
      : {
          label: t('session.messageMode.read'),
          className: 'border border-sky-700 bg-sky-50/90 text-sky-800 dark:border-sky-300 dark:bg-sky-950/35 dark:text-sky-200',
        }

  const absoluteClasses = position === 'absolute' ? 'absolute right-2 top-2 z-10 shadow-sm' : ''

  return (
    <span role="status" aria-label={t('session.messageMode.badgeAria', { mode: label })} className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${className} ${absoluteClasses}`}>
      {label}
    </span>
  )
}
