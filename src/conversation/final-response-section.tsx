import React from 'react'
import { ArrowRightFromLine } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import type { FinalResponseSectionKey } from './final-response-sections.js'
import { useNextStepSelection } from './next-step-selection.js'
import { useContinuationDestinationDialog, useSessionContinuationControl } from './session-continuation.js'

// Styles: `final-response.css` at the package root (`@hagicode/ui/final-response.css`). The app imports it once, as it
// imports `markdown.css`. The shapes inside each part (headline, rows, rail) are in that sheet.
//
// The closing format is three parts with three jobs, so the three surfaces differ by what they hold, not by a
// colored edge: the conclusion is the one tinted panel, the assumptions are a ledger under a hairline, and the
// next steps sit on a quiet fill. Accents use semantic tokens only, so light and dark themes adapt without
// overrides.
const SHARED_CLASSES = 'my-3 break-words [&_ul]:pl-5 [&_ol]:pl-5'

const SECTION_CLASSES: Record<FinalResponseSectionKey, string> = {
  conclusion: 'rounded-lg bg-primary/[0.07] px-4 py-3 text-foreground',
  assumptions: 'border-t border-border/70 px-1 pt-3 pb-1 text-foreground',
  'next-step': 'rounded-lg bg-muted/50 px-4 py-3 text-foreground',
}

// The section keeps its own `h2` from the markdown, restyled into a small visible label.
// Arbitrary child selectors outrank the base `h2` utilities without `!important`.
const HEADING_LABEL_CLASSES = ['[&>h2]:mt-0', '[&>h2]:mb-1.5', '[&>h2]:border-b-0', '[&>h2]:pb-0', '[&>h2]:text-xs', '[&>h2]:font-semibold', '[&>h2]:uppercase', '[&>h2]:tracking-wide'].join(' ')

export interface FinalResponseSectionProps {
  sectionKey: FinalResponseSectionKey
  /** The section body only says there is nothing to report; it shows as one quiet line. */
  empty?: boolean
  /** The message the section belongs to. The `next-step` footer reads that message's selection; without it there is no footer. */
  messageId?: string
  children?: React.ReactNode
}

/**
 * The footer of a `next-step` section: continue the session in a new session or proposal. It exists only in the live
 * session panel (the continuation control, the selection and the destination dialog are all supplied), so a read-only
 * transcript has none. The selected steps of this message go along as `next_steps`, in list order; with none selected
 * nothing is sent. It reads the selection and never changes it or the draft.
 */
const NextStepContinuationFooter: React.FC<{ messageId: string }> = ({ messageId }) => {
  const t = useUiText()
  const continuation = useSessionContinuationControl()
  const selection = useNextStepSelection()
  const ContinuationDestinationDialog = useContinuationDestinationDialog()
  if (!continuation || !selection || !ContinuationDestinationDialog) {
    return null
  }
  const getNextSteps = () => {
    const lines = selection.getSelectedItems(messageId).map((item) => `${item.step}. ${item.text}`)
    return lines.length > 0 ? lines : undefined
  }
  return (
    <div data-final-footer="continue" className="mt-2 flex border-t border-border/60 pt-2">
      <ContinuationDestinationDialog continuation={continuation} getNextSteps={getNextSteps} disabled={continuation.loading}>
        <button
          type="button"
          data-testid="next-step-continue"
          data-footer-button
          aria-busy={continuation.loading || undefined}
          className="inline-flex min-h-8 3xl:min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <ArrowRightFromLine aria-hidden="true" className="size-3.5" />
          {t('chat.continuation.nextStepEntry')}
        </button>
      </ContinuationDestinationDialog>
    </div>
  )
}

export const FinalResponseSection: React.FC<FinalResponseSectionProps> = ({ sectionKey, empty = false, messageId, children }) => (
  <section data-final-section={sectionKey} data-final-empty={empty ? 'true' : undefined} className={`${SHARED_CLASSES} ${SECTION_CLASSES[sectionKey]} ${HEADING_LABEL_CLASSES}`}>
    {children}
    {sectionKey === 'next-step' && !empty && messageId ? <NextStepContinuationFooter messageId={messageId} /> : null}
  </section>
)

FinalResponseSection.displayName = 'FinalResponseSection'
