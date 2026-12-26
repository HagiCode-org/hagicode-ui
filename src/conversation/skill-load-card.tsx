import React, { type CSSProperties } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { SkillIcon } from '../skill-icon.js'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { ToolStatusMark, useJustSettled } from './tool-ledger-row.js'
import type { ToolLifecycleStatus } from './tool-status-config.js'

/** `native`: the agent said it loaded a skill. `file`: it read a `SKILL.md`. */
export type SkillLoadSource = 'native' | 'file'

const LABEL_KEYS = {
  native: { running: 'chat.skillLoad.loading', completed: 'chat.skillLoad.loaded', failed: 'chat.skillLoad.loadFailed' },
  file: { running: 'chat.skillLoad.reading', completed: 'chat.skillLoad.read', failed: 'chat.skillLoad.readFailed' },
} as const

const CARD_CLASS_NAME = 'skill-load relative flex min-h-8 min-w-0 max-w-full items-center gap-2 rounded-lg py-1 pe-2.5 ps-1 text-left text-xs leading-4'

const staggerStyle = (index: number) => ({ '--skill-delay': `${Math.min(index, 3) * 90}ms` }) as CSSProperties

const CardBody: React.FC<{ name: string; icon?: string | null; label: string; failed?: boolean; children: React.ReactNode }> = ({ name, icon, label, failed, children }) => (
  <>
    <span aria-hidden="true" className="skill-load-sweep pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" />
    <span className="skill-load-icon relative size-6 shrink-0">
      <SkillIcon name={name} icon={icon} size="xs" />
    </span>
    <bdi className="min-w-0 truncate font-semibold text-foreground">{name}</bdi>
    <span className={cn('shrink-0', failed && 'text-destructive')}>{label}</span>
    {children}
  </>
)

const LoadedCheck = () => (
  <span className="skill-load-check grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
    <Check aria-hidden="true" className="size-3" strokeWidth={3} />
  </span>
)

export interface SkillLoadCardProps {
  name: string
  /** The skill's picture as a `data:` URI; its letters stand in without one. */
  icon?: string | null
  source: SkillLoadSource
  status: ToolLifecycleStatus
  /** Why a failed load failed, in one line. */
  errorLine?: string
  /** Place among the cards of a turn, for the stagger. */
  index?: number
  /** True when the card joined a transcript that is already on screen, so it plays its arrival. */
  fresh?: boolean
  /** Set when the card folds the skill's text out below the row. */
  expanded?: boolean
  panelId?: string
  onClick: () => void
}

/**
 * One skill a turn loaded: its picture, name and how the load went.
 *
 * Styles: `@hagicode/ui/skill-load.css` and `@hagicode/ui/dynamic-kit-notice.css`, which holds the keyframes. Text: `UiTextProvider`.
 */
export const SkillLoadCard: React.FC<SkillLoadCardProps> = ({ name, icon, source, status, errorLine = '', index = 0, fresh, expanded, panelId, onClick }) => {
  const t = useUiText()
  const settled = useJustSettled(status)
  const failed = status === 'failed'

  return (
    <button
      type="button"
      data-testid="skill-load"
      data-status={status}
      data-source={source}
      data-fresh={fresh || undefined}
      data-settled={settled || undefined}
      aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      onClick={onClick}
      title={errorLine || name}
      style={staggerStyle(index)}
      className={cn(
        CARD_CLASS_NAME,
        'text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:min-h-11',
        failed ? 'bg-destructive/[0.07] hover:bg-destructive/[0.12]' : 'bg-primary/[0.06] hover:bg-primary/[0.11]',
        expanded && 'bg-primary/[0.11]',
      )}
    >
      <CardBody name={name} icon={icon} label={t(LABEL_KEYS[source][status])} failed={failed}>
        {status === 'completed' ? <LoadedCheck /> : <ToolStatusMark status={status} />}
        {errorLine ? <span className="min-w-0 truncate font-mono text-destructive">{errorLine}</span> : null}
        {expanded === undefined ? null : <ChevronDown aria-hidden="true" className={cn('size-3 shrink-0 transition-transform duration-150', expanded && 'rotate-180')} strokeWidth={1.75} />}
      </CardBody>
    </button>
  )
}

/** A skill the user invoked by name in their own message: the same card, without a control. */
export const InvokedSkillCard: React.FC<{ name: string; icon?: string | null }> = ({ name, icon }) => {
  const t = useUiText()

  return (
    <div data-testid="invoked-skill" className="mt-1.5 flex min-w-0">
      <div style={staggerStyle(0)} className={cn(CARD_CLASS_NAME, 'bg-primary/[0.06] text-muted-foreground')}>
        <CardBody name={name} icon={icon} label={t('chat.skillLoad.invoked')}>
          <LoadedCheck />
        </CardBody>
      </div>
    </div>
  )
}

/** The skill's text under its card, in a box that scrolls on its own so a long skill does not take the transcript. */
export const SkillContentPanel: React.FC<{ id: string; onOpenCall: () => void; children: React.ReactNode }> = ({ id, onOpenCall, children }) => {
  const t = useUiText()
  return (
    <div id={id} data-testid="skill-content" className="min-w-0 rounded-lg bg-primary/[0.04] animate-in fade-in-0 duration-150 motion-reduce:animate-none">
      <div className="max-h-[min(24rem,60dvh)] overflow-auto px-3 py-2">{children}</div>
      <div className="flex justify-end px-2 pb-1">
        <button
          type="button"
          onClick={onOpenCall}
          className="rounded-sm text-[0.6875rem] leading-4 text-muted-foreground underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('chat.skillLoad.callDetails')}
        </button>
      </div>
    </div>
  )
}
