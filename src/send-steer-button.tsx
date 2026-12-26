import { useEffect, useState, type ReactNode, type Ref } from 'react'
import { CornerDownRight, Loader2 } from 'lucide-react'
import { Button } from './button.js'
import { MorphIcon } from './morph-icon.js'
import { SEND_FALLBACK, SEND_GLYPHS, type SendState } from './morph-glyphs.js'
import { cn } from './utils.js'

/** The action the message button and Enter take while a run can be steered. */
export type SendSteerDefaultAction = 'send' | 'steer'

export interface ConversationSendSteerButtonProps {
  sendRef?: Ref<HTMLButtonElement>
  /** Attached to the Steer part, so a remote Steer can activate the same button the user presses */
  steerRef?: Ref<HTMLButtonElement>
  sendLabel?: string
  sending: boolean
  /**
   * Counts the sends the backend has accepted. Each increase plays the sent check once (The Morph Once Rule); the
   * value the control mounts with never counts, so a composer that opens or changes layout does not replay it.
   */
  sentCue?: number
  sendDisabled: boolean
  /**
   * The visible reason Send is blocked (for example "Type a message to send it"), or null. A reason-blocked Send stays
   * focusable (aria-disabled) and names the reason, as a reason-blocked Steer does; with no reason it is a plain disabled button.
   */
  sendReasonText?: string | null
  onSend: () => void | Promise<void>
  /** Sizing of the whole control inside the action row */
  className?: string
  /** Absent while no run can be steered, which leaves Send as a plain button */
  steer?: {
    label?: string
    /** The visible reason the action is blocked, or null when it can be used */
    reasonText: string | null
    steering: boolean
    disabled: boolean
    onSteer?: () => void | Promise<void>
  }
  /** The action that takes the primary part while Steer is offered; the other one takes the icon-only part */
  defaultAction?: SendSteerDefaultAction
  /** Test ids for the group and both parts. Defaults to the Conversation composer's ids. */
  testIds?: ConversationSendSteerTestIds
  /** The guided-tour anchor of the Send part. */
  'data-tour'?: string
}

export interface ConversationSendSteerTestIds {
  group?: string
  send?: string
  steer?: string
}

const DEFAULT_TEST_IDS: Required<ConversationSendSteerTestIds> = {
  group: 'chat-send-steer-button',
  send: 'chat-send-button',
  steer: 'chat-steer-button',
}

const PRIMARY_PART_CLASS = 'h-full min-w-0 justify-center rounded-none px-3 text-sm font-medium focus-visible:z-10 focus-visible:ring-inset'

/** Tighter padding while the two parts share the width, so the primary label keeps room in the narrow state */
const PAIRED_PRIMARY_PART_CLASS = cn(PRIMARY_PART_CLASS, 'px-2')

const SECONDARY_PART_CLASS =
  'h-full min-w-0 justify-center rounded-none border-l border-l-primary-foreground/25 bg-[color-mix(in_oklch,var(--primary),var(--fx-black)_14%)] px-0 text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),var(--fx-black)_26%)] focus-visible:z-10 focus-visible:ring-inset'

/** The secondary part when Steer sits in it: it shows its label, so it gets the same text size and side padding as the primary part */
const SECONDARY_TEXT_PART_CLASS = cn(SECONDARY_PART_CLASS, 'px-2 text-sm font-medium')

/** How long the check stays before the glyph morphs back to Send. */
export const SENT_CUE_HOLD_MS = 900

/** True for `SENT_CUE_HOLD_MS` after `sentCue` increases. Derived while rendering so the check and the accepted state land in one commit. */
const useSentCue = (sentCue: number | undefined): boolean => {
  const [tracked, setTracked] = useState(sentCue)
  const [sent, setSent] = useState(false)

  if (tracked !== sentCue) {
    setTracked(sentCue)
    if (sentCue !== undefined && (tracked === undefined || sentCue > tracked)) {
      setSent(true)
    }
  }

  useEffect(() => {
    if (!sent) {
      return undefined
    }

    const timer = window.setTimeout(() => setSent(false), SENT_CUE_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [sent, sentCue])

  return sent
}

/**
 * Send and Steer as one control: a single pill split into two equal parts (50% each). The default action takes the primary
 * part. Steer always shows its label; Send drops to the icon-only part only while Steer is the default. The left part is
 * always the primary one; the setting only changes which action fills it. They share one outline, fill
 * and height so the pair reads as one decision about the same draft; each part keeps its own disabled state, test id and
 * accessible name.
 */
export function ConversationSendSteerButton({
  sendRef,
  steerRef,
  sendLabel = 'Send',
  sending,
  sentCue,
  sendDisabled,
  sendReasonText = null,
  onSend,
  className,
  steer,
  defaultAction = 'send',
  testIds,
  'data-tour': dataTour,
}: ConversationSendSteerButtonProps): ReactNode {
  const steerLabel = steer?.label ?? 'Steer'
  const ids = { ...DEFAULT_TEST_IDS, ...testIds }
  const sent = useSentCue(sentCue)
  const sendGlyphState: SendState = sent && !sending ? 'sent' : 'send'
  const steerBlocked = steer ? steer.disabled || steer.reasonText !== null : false
  const steerIsPrimary = steer !== undefined && defaultAction === 'steer'
  const primaryPartClass = steer ? PAIRED_PRIMARY_PART_CLASS : PRIMARY_PART_CLASS
  const sendReasonBlocked = sendDisabled && sendReasonText !== null
  const sendBlocked = sendDisabled || sendReasonBlocked
  const sendAccessibleName = sendReasonBlocked ? `${sendLabel} (${sendReasonText})` : sendLabel

  const sendControl = (
    <Button
      key="send"
      type="button"
      ref={sendRef}
      onClick={() => {
        if (!sendBlocked) {
          void onSend()
        }
      }}
      disabled={sendDisabled && !sendReasonBlocked}
      aria-disabled={sendReasonBlocked || undefined}
      className={cn(steerIsPrimary ? SECONDARY_PART_CLASS : primaryPartClass, sendReasonBlocked && 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50')}
      title={steerIsPrimary ? sendLabel : sendReasonBlocked ? sendReasonText : undefined}
      aria-label={steerIsPrimary || sendReasonBlocked ? sendAccessibleName : undefined}
      data-testid={ids.send}
      data-tour={dataTour}
    >
      {/* The spinner is a busy indicator and stays a spinner; the glyph under it is the one that morphs, so the check lands the moment the spinner leaves. */}
      <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <MorphIcon state={sendGlyphState} glyphs={SEND_GLYPHS} fallback={SEND_FALLBACK} className={cn('h-4 w-4', sending && 'opacity-0')} data-testid="chat-send-glyph" data-state={sendGlyphState} />
        {sending ? <Loader2 className="absolute inset-0 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      </span>
      {steerIsPrimary ? null : <span className="truncate">{sendLabel}</span>}
    </Button>
  )

  // A reason-blocked Steer stays focusable (aria-disabled), so keyboard and screen reader users reach the reason in its name.
  const steerReasonBlocked = steer ? steer.reasonText !== null : false
  const steerControl = steer ? (
    <Button
      key="steer"
      type="button"
      ref={steerRef}
      onClick={() => {
        if (!steerBlocked) {
          void steer.onSteer?.()
        }
      }}
      disabled={steer.disabled}
      aria-disabled={steerReasonBlocked || undefined}
      className={cn(steerIsPrimary ? primaryPartClass : SECONDARY_TEXT_PART_CLASS, steerReasonBlocked && 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50')}
      title={steer.reasonText ?? steerLabel}
      aria-label={steer.reasonText ? `${steerLabel} (${steer.reasonText})` : steerLabel}
      aria-busy={steer.steering}
      data-testid={ids.steer}
    >
      {steer.steering ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CornerDownRight className="h-4 w-4" aria-hidden="true" />}
      <span className="truncate">{steerLabel}</span>
    </Button>
  ) : null

  return (
    <div
      role="group"
      aria-label={steer ? `${sendLabel} / ${steerLabel}` : undefined}
      className={cn('grid h-9 3xl:h-11 min-w-0 grid-cols-[1fr_1fr] overflow-hidden rounded-2xl shadow-sm', !steer && 'grid-cols-1', className)}
      data-testid={ids.group}
    >
      {steerIsPrimary ? steerControl : sendControl}
      {steerIsPrimary ? sendControl : steerControl}
    </div>
  )
}
