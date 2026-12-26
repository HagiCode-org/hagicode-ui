import type { Ref } from 'react'
import { CornerDownRight, Loader2, Send } from 'lucide-react'
import { Button } from './button.js'
import { ButtonGroup } from './button-group.js'
import { cn } from './utils.js'

/** Why Steer cannot be used. `empty` (an empty draft) disables it without a reason line. */
export type QuickSteerReason = 'empty' | 'inFlight' | 'attachments' | 'noRun' | 'pathReferences'

export interface QuickSendSteerLabels {
  steer: string
  noRun: string
  pathReferences: string
  attachments: string
  inFlight: string
}

const DEFAULT_LABELS: QuickSendSteerLabels = {
  steer: 'Steer',
  noRun: 'No run is active to steer.',
  pathReferences: 'Steer carries text only. Remove the path references to steer.',
  attachments: 'Steer carries text only. Remove the attachments to steer.',
  inFlight: 'Sending the steer...',
}

export interface QuickSendSteerButtonsProps {
  sendRef?: Ref<HTMLButtonElement>
  /** Attached to the Steer button, so a remote Steer can activate the same button the user presses */
  steerRef?: Ref<HTMLButtonElement>
  /** Send keeps its caller's wording */
  sendLabel?: string
  sending: boolean
  sendDisabled: boolean
  onSend: () => void
  /** Absent for an agent that cannot steer, which leaves Send alone and reserves no space for Steer */
  steer?: {
    steering: boolean
    /** Why Steer is blocked, or null when it can be used. An empty draft blocks without a reason. */
    reason: QuickSteerReason | null
    onSteer: () => void
  }
  /** 'default' inside the drawer dock, 'sm' in the context menu and in a tile */
  size?: 'default' | 'sm'
  labels?: Partial<QuickSendSteerLabels>
  /** Test ids for the group and both buttons. The group exists only while Steer is offered. */
  testIds?: QuickSendSteerTestIds
}

export interface QuickSendSteerTestIds {
  group?: string
  send?: string
  steer?: string
}

const DEFAULT_TEST_IDS: Required<QuickSendSteerTestIds> = {
  group: 'quick-send-steer-buttons',
  send: 'quick-send-button',
  steer: 'quick-steer-button',
}

/**
 * Steer and Send as two buttons in one group, Steer first. Each keeps its own label, test id, busy state and accessible
 * name. A blocked Steer names its reason in its tooltip and its accessible name.
 */
export function QuickSendSteerButtons({ sendRef, steerRef, sendLabel = 'Send', sending, sendDisabled, onSend, steer, size = 'default', labels, testIds }: QuickSendSteerButtonsProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const ids = { ...DEFAULT_TEST_IDS, ...testIds }
  const steerLabel = text.steer
  const blockReason = steer?.reason ?? null
  // An empty draft leaves Steer disabled with no reason: the disabled state is the hint
  const steerReasonText = blockReason === null || blockReason === 'empty' ? null : text[blockReason]
  const steerDisabled = steer ? steer.steering || blockReason !== null : false
  const buttonClass = cn('shrink-0', size === 'default' ? 'min-w-24' : 'px-2')

  const sendButton = (
    <Button ref={sendRef} type="button" size={size} onClick={onSend} disabled={sendDisabled} className={buttonClass} aria-busy={sending} data-testid={ids.send}>
      {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Send className="h-3.5 w-3.5" aria-hidden="true" />}
      {sendLabel}
    </Button>
  )

  // Without Steer the row is Send alone, with no group around it, so the layout stays as it was for such an agent
  if (!steer) {
    return sendButton
  }

  return (
    <ButtonGroup data-testid={ids.group}>
      <Button
        ref={steerRef}
        type="button"
        variant="outline"
        size={size}
        // aria-disabled keeps Steer in the tab order, so its reason stays reachable by keyboard
        onClick={() => {
          if (!steerDisabled) {
            steer.onSteer()
          }
        }}
        aria-disabled={steerDisabled || undefined}
        className={cn(buttonClass, steerDisabled && 'opacity-50 cursor-not-allowed')}
        title={steerReasonText ?? undefined}
        aria-label={steerReasonText ? `${steerLabel} (${steerReasonText})` : steerLabel}
        aria-busy={steer.steering}
        data-testid={ids.steer}
      >
        {steer.steering ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />}
        {steerLabel}
      </Button>
      {sendButton}
    </ButtonGroup>
  )
}
