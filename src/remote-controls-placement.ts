import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

/**
 * Where the remote controls of a `RemoteInputField` float over its textarea.
 * - `end`: the field is one line, so the controls sit on its right edge.
 * - `corner`: the field is taller than one line, so the controls sit in its bottom-right corner.
 */
export type RemoteControlsPlacement = 'end' | 'corner'

export type RemoteControlsLayout = {
  placement: RemoteControlsPlacement
  /** The text would reach the controls: the textarea keeps room for them (right in `end`, bottom in `corner`). */
  reserve: boolean
  /** The textarea has a native resize handle in its bottom-right corner, so the controls step left of it. */
  resizable: boolean
  /**
   * `end` only: the controls' vertical centre in px from the top of the field, or null to centre them on the box. A
   * content-driven box grows when the text wraps beside the controls, so the centre is pinned to the one-line box and the
   * controls stay on the first row instead of drifting down with the growing height.
   */
  endCentre: number | null
}

export type RemoteControlsFieldMetrics = {
  /** Height of one text line, px. */
  lineHeight: number
  /** The textarea's top padding, px. The bottom padding is taken to be the same. */
  paddingBlock: number
  /** Top plus bottom border, px. */
  borderBlock: number
  /** The box height follows the text (`field-sizing: content`). False when the height is fixed by rows or CSS. */
  contentDriven: boolean
  /** Fixed box: its rendered height. Content-driven box: its minimum height (0 when it has none). */
  boxHeight: number
  /** Height of the text laid out at the full width, px. */
  textHeight: number
  /** Room the corner controls take at the bottom: button, inset and gap, px. */
  bottomReserve: number
  resizable: boolean
}

export const DEFAULT_REMOTE_CONTROLS_LAYOUT: RemoteControlsLayout = {
  placement: 'corner',
  reserve: false,
  resizable: false,
  endCentre: null,
}

/**
 * Pure rule behind the placement. It reads only the field's own geometry and text, never the reserve it applied
 * itself, so adding or dropping the reserve cannot flip the answer back.
 */
export function resolveRemoteControlsLayout(metrics: RemoteControlsFieldMetrics): RemoteControlsLayout {
  const { lineHeight, paddingBlock, borderBlock, contentDriven, boxHeight, resizable } = metrics
  // A box that holds three lines or more is a tall field: its controls live in the corner. Anything shorter is a compact field,
  // whose empty or one-line state is a one-line field (the composer's 48px minimum, a 56px minimum).
  const threeLineBox = 3 * lineHeight + 2 * paddingBlock + borderBlock
  const boxIsCompact = boxHeight < threeLineBox - 0.5
  // Judged at the full width, not beside the controls: text that only wraps because the controls take the right edge is still a
  // one-line row. It wraps beside them (the field keeps `end`), so typing across that edge never moves the controls.
  const textFitsOneLine = metrics.textHeight <= lineHeight * 1.5

  // A fixed compact box (it scrolls) is a one-line field however long the text is. A content-driven box is one line only while the text is.
  if (boxIsCompact && (!contentDriven || textFitsOneLine)) {
    const oneLineBox = lineHeight + 2 * paddingBlock + borderBlock
    return {
      placement: 'end',
      reserve: true,
      resizable,
      endCentre: contentDriven ? Math.max(boxHeight, oneLineBox) / 2 : null,
    }
  }

  const textOuterHeight = metrics.textHeight + 2 * paddingBlock + borderBlock
  return {
    placement: 'corner',
    reserve: textOuterHeight + metrics.bottomReserve > boxHeight,
    resizable,
    endCentre: null,
  }
}

// Same number as the class in `remote-input-field`, written in the spacing unit so it follows the density tier.
const BOTTOM_RESERVE = 'calc(var(--spacing) * 10.5)'

const MIRROR_TEXT_PROPS = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'fontVariant',
  'fontStretch',
  'letterSpacing',
  'lineHeight',
  'textTransform',
  'textIndent',
  'wordSpacing',
  'tabSize',
  'whiteSpace',
  'overflowWrap',
  'wordBreak',
  'direction',
  'textAlign',
] as const

function px(value: string): number {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Measures the text height (at the full width without right-hand reserve) and the resolved bottom reserve using a
 * temporary off-flow mirror textarea. Never mutates or collapses the live textarea, so typing never triggers layout
 * churn, transition restarts, or scroll clamping / scroll-anchoring jumps in scrollable ancestors.
 */
function measureWithMirror(textarea: HTMLTextAreaElement, style: CSSStyleDeclaration, paddingBlock: number): { textHeight: number; bottomReserve: number } {
  const doc = textarea.ownerDocument
  const mirror = doc.createElement('textarea')
  mirror.setAttribute('aria-hidden', 'true')
  mirror.tabIndex = -1
  mirror.readOnly = true
  if (textarea.wrap) {
    mirror.wrap = textarea.wrap
  }
  mirror.value = textarea.value

  const paddingLeft = px(style.paddingLeft)
  // Full content width with plain side padding (excluding any applied right-hand reserve and any live scrollbar).
  const contentWidth = Math.max(0, textarea.clientWidth - 2 * paddingLeft)

  const ms = mirror.style
  ms.position = 'fixed'
  ms.top = '0px'
  ms.left = '0px'
  ms.visibility = 'hidden'
  ms.pointerEvents = 'none'
  ms.zIndex = '-1'
  ms.boxSizing = 'content-box'
  ms.width = `${contentWidth}px`
  ms.height = '0px'
  ms.minHeight = '0px'
  ms.maxHeight = 'none'
  ms.borderWidth = '0px'
  ms.margin = '0px'
  ms.paddingTop = `${paddingBlock}px`
  ms.paddingBottom = `${paddingBlock}px`
  ms.paddingLeft = `${paddingLeft}px`
  ms.paddingRight = `${paddingLeft}px`
  ms.overflow = 'hidden'
  ms.resize = 'none'
  ms.setProperty('field-sizing', 'fixed')

  for (const prop of MIRROR_TEXT_PROPS) {
    ms[prop] = style[prop]
  }

  const host = textarea.parentElement ?? doc.body
  host.appendChild(mirror)
  try {
    const textHeight = Math.max(0, mirror.scrollHeight - 2 * paddingBlock)
    ms.paddingBottom = BOTTOM_RESERVE
    const bottomReserve = px(getComputedStyle(mirror).paddingBottom)
    return { textHeight, bottomReserve }
  } finally {
    mirror.remove()
  }
}

function readFixedBoxHeight(textarea: HTMLTextAreaElement, style: CSSStyleDeclaration, lineHeight: number, paddingBlock: number, borderBlock: number): number {
  const offsetHeight = textarea.offsetHeight
  if (textarea.dataset.reserveBottom !== 'true') {
    return offsetHeight
  }
  const paddingBottom = px(style.paddingBottom)
  const appliedBottomReserve = Math.max(0, paddingBottom - paddingBlock)
  if (appliedBottomReserve <= 0) {
    return offsetHeight
  }
  // A textarea whose height comes purely from `rows` grows under `border-box` when bottom reserve padding is added.
  // Subtract that added reserve so `resolveRemoteControlsLayout` sees the unreserved height and never oscillates.
  // When an explicit CSS height is set (e.g. `h-full`, `h-[calc(6lh+...)]`, or user drag-resize), offsetHeight stays
  // below `expectedRowsHeight`, so leave it unchanged.
  const rows = Number.parseInt(textarea.getAttribute('rows') ?? '', 10)
  if (!Number.isFinite(rows) || rows <= 0) {
    return offsetHeight
  }
  const expectedRowsHeight = rows * lineHeight + paddingBlock + paddingBottom + borderBlock
  if (Math.abs(offsetHeight - expectedRowsHeight) <= 2) {
    return Math.max(0, offsetHeight - appliedBottomReserve)
  }
  return offsetHeight
}

function readMetrics(textarea: HTMLTextAreaElement): RemoteControlsFieldMetrics {
  const style = getComputedStyle(textarea)
  const fontSize = px(style.fontSize) || 14
  const lineHeight = px(style.lineHeight) || fontSize * 1.5
  const paddingBlock = px(style.paddingTop)
  const borderBlock = px(style.borderTopWidth) + px(style.borderBottomWidth)
  // A box under two lines tall whose text scrolls does not follow its text: a max-height (the composer's narrow step sets h-10 max-h-10) or an explicit height holds it at one line, so it counts as fixed.
  const twoLineBox = 2 * lineHeight + 2 * paddingBlock + borderBlock - 0.5
  const maxHeight = style.maxHeight === 'none' ? Number.POSITIVE_INFINITY : px(style.maxHeight)
  const heldToOneLine = maxHeight < twoLineBox || (textarea.offsetHeight < twoLineBox && textarea.scrollHeight > textarea.clientHeight + 1)
  const contentDriven = style.getPropertyValue('field-sizing') === 'content' && !heldToOneLine
  const boxHeight = contentDriven ? px(style.minHeight) : readFixedBoxHeight(textarea, style, lineHeight, paddingBlock, borderBlock)
  const resizable = style.resize !== 'none' && style.resize !== ''

  const { textHeight, bottomReserve } = measureWithMirror(textarea, style, paddingBlock)

  return {
    lineHeight,
    paddingBlock,
    borderBlock,
    contentDriven,
    boxHeight,
    textHeight,
    bottomReserve,
    resizable,
  }
}

/**
 * Tracks the placement of the floating remote controls for the textarea inside `fieldRef`. It measures when the text
 * changes and when the textarea resizes (a container step, a window resize, the reserve it applied itself), and only
 * sets state when the answer differs, so a re-measure after its own change settles in one pass.
 */
export function useRemoteControlsLayout(fieldRef: RefObject<HTMLElement | null>, enabled: boolean, value: string): RemoteControlsLayout {
  const [layout, setLayout] = useState<RemoteControlsLayout>(DEFAULT_REMOTE_CONTROLS_LAYOUT)

  useLayoutEffect(() => {
    if (!enabled) {
      return
    }
    const textarea = fieldRef.current?.querySelector('textarea')
    if (!textarea) {
      return
    }

    const measure = () => {
      const next = resolveRemoteControlsLayout(readMetrics(textarea))
      setLayout((current) =>
        current.placement === next.placement && current.reserve === next.reserve && current.resizable === next.resizable && current.endCentre === next.endCentre ? current : next,
      )
    }

    measure()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(measure)
    observer.observe(textarea)
    return () => observer.disconnect()
  }, [enabled, fieldRef, value])

  return enabled ? layout : DEFAULT_REMOTE_CONTROLS_LAYOUT
}
