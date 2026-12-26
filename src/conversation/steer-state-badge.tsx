import React from 'react'
import { Check, ListOrdered, Send, type LucideIcon } from 'lucide-react'
import { Badge } from '../badge.js'
import { useUiText } from '../ui-text.js'

/** The steer states the server writes on a steered user message. Any other value is not shown. */
export const STEER_STATES = ['sent', 'delivered', 'queued'] as const

export type SteerState = (typeof STEER_STATES)[number]

/**
 * Reads the steer state of a transcript message, or null when the message carries none (an ordinary message) or the value is
 * not one of the known states, so odd data stays a plain message.
 */
export function readSteerState(message: unknown): SteerState | null {
  const value = (message as { steerState?: unknown } | null | undefined)?.steerState
  return STEER_STATES.find((state) => state === value) ?? null
}

const LABEL_KEYS: Record<SteerState, string> = {
  sent: 'chat.steer.transcriptSent',
  delivered: 'chat.steer.transcriptDelivered',
  queued: 'chat.steer.transcriptQueued',
}

/** Tones come from the shared badge variants, so they follow the theme and keep their meaning in every family. */
const VARIANTS: Record<SteerState, 'warning' | 'success' | 'neutral'> = {
  sent: 'warning',
  delivered: 'success',
  queued: 'neutral',
}

const ICONS: Record<SteerState, LucideIcon> = {
  sent: Send,
  delivered: Check,
  queued: ListOrdered,
}

/**
 * Shows where a steered message stands: waiting for the run (sent), consumed by it (delivered), or handed back to the queue
 * (queued). It sits under the message, so it never overlaps the mode badge. A change of state settles in once.
 *
 * Styles: `@hagicode/ui/queue.css`. Text: `UiTextProvider`.
 */
export const SteerStateBadge: React.FC<{ state: SteerState }> = ({ state }) => {
  const t = useUiText()
  const Icon = ICONS[state]
  return (
    <div className="queue-surface mt-1 flex justify-end" data-testid="steer-state-row">
      <Badge key={state} variant={VARIANTS[state]} role="status" data-steer-state={state} data-settle="true" className="queue-badge">
        <Icon aria-hidden="true" />
        {t(LABEL_KEYS[state])}
      </Badge>
    </div>
  )
}
