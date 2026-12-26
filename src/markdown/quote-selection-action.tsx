import React, { useEffect, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Quote } from 'lucide-react'
import { Button } from '../button.js'
import { useUiText } from '../ui-text.js'
import { resolveSelectionLineRange } from './selection-line-range.js'

/** The text a user selected in a rendered file, with the source lines it covers (null when unknown). */
export interface QuotedSelection {
  text: string
  startLine: number | null
  endLine: number | null
}

export interface QuoteSelectionActionProps {
  /** The rendered file. Only selections inside it are quoted. */
  containerRef: RefObject<HTMLElement | null>
  /** False where the selection cannot be used: the action is not offered then. */
  enabled: boolean
  onQuote: (selection: QuotedSelection) => void
}

interface PendingSelection extends QuotedSelection {
  top: number
  left: number
}

/**
 * A single floating `Quote in chat` action over a non-empty selection inside the rendered file.
 * It creates no annotation: it only reports the selected text and its source lines (from `SourceRangeBlock`) to the caller.
 *
 * Text: `UiTextProvider`.
 */
export const QuoteSelectionAction: React.FC<QuoteSelectionActionProps> = ({ containerRef, enabled, onQuote }) => {
  const t = useUiText()
  const [pending, setPending] = useState<PendingSelection | null>(null)

  useEffect(() => {
    if (!enabled) {
      setPending(null)
      return
    }

    const updateSelection = () => {
      const container = containerRef.current
      const selection = document.getSelection()
      if (!container || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setPending(null)
        return
      }

      const text = selection.toString().trim()
      const range = selection.getRangeAt(0)
      if (!text || !container.contains(range.commonAncestorContainer)) {
        setPending(null)
        return
      }

      const blocks = Array.from(container.querySelectorAll<HTMLElement>('[data-source-start-line]')).filter((element) => range.intersectsNode(element))
      const lines = resolveSelectionLineRange(
        blocks.map((element) => ({
          start: Number(element.dataset.sourceStartLine),
          end: Number(element.dataset.sourceEndLine),
        })),
      )

      const rect = range.getBoundingClientRect()
      setPending({
        text,
        startLine: lines?.startLine ?? null,
        endLine: lines?.endLine ?? null,
        top: rect.top,
        left: rect.left + rect.width / 2,
      })
    }

    document.addEventListener('selectionchange', updateSelection)
    return () => document.removeEventListener('selectionchange', updateSelection)
  }, [containerRef, enabled])

  if (!enabled || !pending) {
    return null
  }

  const handleQuote = () => {
    onQuote({ text: pending.text, startLine: pending.startLine, endLine: pending.endLine })
    document.getSelection()?.removeAllRanges()
    setPending(null)
  }

  return createPortal(
    <div className="fixed z-50 -translate-x-1/2 -translate-y-full pb-1" style={{ top: Math.max(pending.top - 4, 0), left: pending.left }}>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="h-7 rounded-full px-3 text-xs shadow-md"
        // Keep the selection alive until the click has been handled.
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleQuote}
      >
        <Quote className="mr-1 h-3.5 w-3.5" />
        {t('proposal.quoteInChat')}
      </Button>
    </div>,
    document.body,
  )
}
