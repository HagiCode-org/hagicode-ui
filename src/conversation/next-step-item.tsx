import React, { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { useNextStepSelection } from './next-step-selection.js'

export interface NextStepStepItemProps {
  /** The message this list belongs to; selection is kept per message. */
  messageId: string
  /** 1-based list position: the number shown, and the number-pad key that selects it. */
  step: number
  /** Plain text of the bold action phrase, read by the prompt builder. */
  text: string
  /** Markdown attributes the shaping plugins set on the item (`data-step`, `data-step-primary`, ...). */
  attributes: Record<string, string>
  children?: React.ReactNode
}

/** Number-pad keys exist for steps 1 to 9 only; a later step is still clickable but has no key hint. */
const KEYED_STEP_MAX = 9
/**
 * How long `data-step-just-selected` stays on after a selection, in ms. It must outlast the longest lock-in animation in
 * final-response.css (the 460ms row ring; the check glyph morphs in 160ms, inside the 200ms Morph Once limit).
 */
export const JUST_SELECTED_CUE_MS = 480
/** Anything inside a step that has its own action: a click or key on it must never also toggle the step. */
const INTERACTIVE_SELECTOR = 'a, button, input, select, textarea, summary, [role="link"], [role="button"]'

/**
 * The control's accessible name: the list number and the action phrase, whitespace collapsed (a bold phrase can span a
 * line break). A phrase with no text of its own (an image) leaves just the number, never a dangling "3. ".
 */
export function nextStepControlName(step: number, text: string): string {
  const headline = text.replace(/\s+/g, ' ').trim()
  return headline === '' ? String(step) : `${step}. ${headline}`
}

/** True when the event started on a link or control nested in the row (a local path, a markdown link). */
function isNestedInteractive(event: React.SyntheticEvent<HTMLElement>): boolean {
  const target = event.target
  if (!(target instanceof Element)) {
    return false
  }
  const hit = target.closest(INTERACTIVE_SELECTOR)
  return hit !== null && hit !== event.currentTarget && event.currentTarget.contains(hit)
}

/** True when the user has selected text that touches this row, so a click ends a text selection, not a toggle. */
function selectionTouches(row: HTMLElement): boolean {
  const selection = window.getSelection?.()
  if (!selection || selection.isCollapsed || selection.toString().trim() === '') {
    return false
  }
  return (
    (selection.anchorNode !== null && row.contains(selection.anchorNode)) ||
    (selection.focusNode !== null && row.contains(selection.focusNode)) ||
    (selection.rangeCount > 0 && selection.getRangeAt(0).intersectsNode?.(row) === true)
  )
}

/**
 * A `Next step` item. Without a selection context (sub-agent transcripts, the initial-loading history pane, the retired-executor view) it is the
 * static list item it has always been. With one (the live session panel) it toggles its step.
 *
 * The row stays a list item (`ol > li`) so its links and local paths keep their own behaviour. The accessible control
 * is a real button inside it (the keycap). The row also toggles on a plain pointer click, as a larger target for the
 * mouse and touch, but never when the click lands on a nested link or control, or ends a text selection.
 *
 * The context is read here, not in the markdown component map, so a selection change re-renders only the controls
 * and never remounts the list, which would drop keyboard focus.
 */
export const NextStepStepItem: React.FC<NextStepStepItemProps> = ({ messageId, step, text, attributes, children }) => {
  const selection = useNextStepSelection()
  const t = useUiText()
  const selected = selection?.selected.get(messageId)?.has(step) ?? false

  const [justSelected, setJustSelected] = useState(false)
  const prevStateRef = useRef({ messageId, selected })

  // Play the lock-in cue only when a visible item transitions from unselected to selected in the same message;
  // items that mount already selected (history load, scroll back) stay quiet.
  useEffect(() => {
    const prev = prevStateRef.current
    const transitionedToSelected = prev.messageId === messageId && !prev.selected && selected
    prevStateRef.current = { messageId, selected }

    if (!selected) {
      setJustSelected(false)
      return undefined
    }

    if (!transitionedToSelected) {
      return undefined
    }

    setJustSelected(true)
    const timer = window.setTimeout(() => {
      setJustSelected(false)
    }, JUST_SELECTED_CUE_MS)
    return () => window.clearTimeout(timer)
  }, [messageId, selected])

  if (!selection) {
    return (
      <li className="whitespace-pre-wrap break-words" {...attributes}>
        {children}
      </li>
    )
  }

  const keyed = step >= 1 && step <= KEYED_STEP_MAX
  const toggleStep = () => selection.toggle(messageId, { step, text })

  return (
    <li
      className="whitespace-pre-wrap break-words"
      {...attributes}
      data-step-control="true"
      data-step-selected={selected ? 'true' : undefined}
      data-step-just-selected={justSelected ? 'true' : undefined}
      data-step-key={keyed ? String(step) : undefined}
      onClick={(event) => {
        if (isNestedInteractive(event)) {
          return
        }
        // A pointer click (detail > 0) that ends a text selection copies text; a programmatic click (the number-pad
        // shortcut, detail 0) is always a toggle.
        if (event.detail > 0 && selectionTouches(event.currentTarget)) {
          return
        }
        toggleStep()
      }}
    >
      <button
        type="button"
        data-step-button=""
        aria-pressed={selected}
        aria-label={nextStepControlName(step, text)}
        aria-keyshortcuts={keyed ? `Numpad${step}` : undefined}
        title={keyed ? t('chat.nextStep.numpadHint', { number: step, defaultValue: 'Numpad {{number}} selects this step' }) : undefined}
        onClick={() => {
          // The row handler ignores clicks that start on a button, so this is the only toggle for the keycap.
          toggleStep()
        }}
      >
        {keyed ? (
          <span data-step-key-badge="" aria-hidden="true">
            {step}
          </span>
        ) : null}
      </button>
      {children}
      {selected ? <Check data-step-check="" aria-hidden="true" className="size-3.5" /> : <Check data-step-check-hint="" aria-hidden="true" className="size-3.5" />}
    </li>
  )
}

NextStepStepItem.displayName = 'NextStepStepItem'
