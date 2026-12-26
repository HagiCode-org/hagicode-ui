import { useEffect, useRef, useState, type ChangeEvent, type CompositionEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type Ref, type RefObject, type TextareaHTMLAttributes } from 'react'
import { applyMentionTextEdit, insertMentionToken, normalizeMentionTokens, removeMentionTokenAtCursor, shouldOpenMentionPickerAtCursor, type MentionToken } from './mention-tokens.js'
import { useComposedInput } from './use-composed-input.js'
import { cn } from './utils.js'

/** Where a picker hangs: the viewport box of the element it was opened from. */
export interface MentionAnchorRect {
  left: number
  right: number
  top: number
  bottom: number
  width: number
}

export interface MentionPickerState {
  open: boolean
  anchor?: MentionAnchorRect | null
  /** Which list the app's picker shows. `@` opens `all`. */
  mode?: string
}

export type MentionSubmitStrategy = 'enter' | 'ctrl-enter'

/** What the app's picker receives. It lists the candidates and reports the chosen one as a token. */
export interface MentionPickerProps<T extends MentionToken = MentionToken> {
  open: boolean
  anchorRect: MentionAnchorRect | null
  mode: string
  /** The text typed after the `@`. */
  query: string
  /** The dialog, sheet, drawer or menu around the field, so the picker can render inside it. */
  portalContainer: HTMLElement | null
  onSelect: (token: Omit<T, 'range'>) => void
  /** `escape` returns focus to the textarea; other closes leave focus alone. */
  onClose: (reason?: 'escape') => void
}

export interface MentionTextareaHandle<T extends MentionToken = MentionToken> {
  openPicker: (mode?: string, anchorRect?: MentionAnchorRect | null) => void
  /** Inserts at the selection and returns the new value. */
  insertTextAtCursor: (text: string) => string | undefined
  /** Runs the field's `onKeyDown` with Enter, or Ctrl/⌘+Enter. */
  dispatchSubmitShortcut: (strategy?: MentionSubmitStrategy) => void
  /** The latest text and tokens, also before the next render. */
  getMentionSnapshot: () => { value: string; tokens: T[] }
  clearMentionTokens: () => void
}

/** The ref of a `MentionTextarea`: the textarea with the handle's methods on it. */
export type MentionTextareaElement<T extends MentionToken = MentionToken> = HTMLTextAreaElement & MentionTextareaHandle<T>

export interface MentionTextareaProps<T extends MentionToken = MentionToken> extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  value: string
  onChange: (value: string) => void
  /** Set in an effect after mount. */
  ref?: Ref<MentionTextareaElement<T>>
  /** Fills the height of its parent, so the field grows with a flexible column. The caller sets the field's own `h-full`. */
  fill?: boolean
  /** Controls the picker. Left out, the field keeps its own state. */
  pickerOpen?: boolean
  pickerAnchor?: MentionAnchorRect | null
  pickerMode?: string
  onPickerChange?: (state: MentionPickerState) => void
  /** Reports how many mentions the text holds, so a caller can block an action that would drop them. */
  onMentionCountChange?: (count: number) => void
  /** The app's picker. Without it `@` is plain text to the reader, and no list opens. */
  renderPicker?: (picker: MentionPickerProps<T>) => ReactNode
}

function queryBeforeCursor(text: string, cursorPosition: number): string {
  const before = text.slice(0, Math.max(0, cursorPosition))
  const atIndex = before.lastIndexOf('@')
  return atIndex >= 0 ? before.slice(atIndex + 1) : ''
}

function readAnchor(textarea: HTMLTextAreaElement | null): MentionAnchorRect | null {
  const rect = textarea?.getBoundingClientRect()
  return rect ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width } : null
}

/**
 * The composer textarea: `@` mentions that delete as a whole, insertion at the caret for text that arrives from
 * elsewhere, and nothing triggered while an input method is composing.
 */
export function MentionTextarea<T extends MentionToken = MentionToken>({
  value,
  onChange,
  ref,
  className,
  fill = false,
  pickerOpen: controlledOpen,
  pickerAnchor: controlledAnchor,
  pickerMode: controlledMode,
  onPickerChange,
  onMentionCountChange,
  renderPicker,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  onFocus,
  ...props
}: MentionTextareaProps<T>) {
  const [tokens, setTokens] = useState<T[]>([])
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const [uncontrolledAnchor, setUncontrolledAnchor] = useState<MentionAnchorRect | null>(null)
  const [uncontrolledMode, setUncontrolledMode] = useState('all')
  const [query, setQuery] = useState('')
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const latestValueRef = useRef(value)
  const latestTokensRef = useRef<T[]>([])
  const { isComposing, handleCompositionStart, handleCompositionEnd, cursorPosition: cursorPositionRef } = useComposedInput()
  const pickerOpen = controlledOpen ?? uncontrolledOpen
  const pickerAnchor = controlledAnchor !== undefined ? controlledAnchor : uncontrolledAnchor
  const pickerMode = controlledMode ?? uncontrolledMode

  const setPickerState = (state: MentionPickerState) => {
    if ('anchor' in state) {
      setUncontrolledAnchor(state.anchor ?? null)
    }
    if (state.mode) {
      setUncontrolledMode(state.mode)
    }
    if (!state.open) {
      setQuery('')
      setUncontrolledAnchor(null)
      setUncontrolledMode('all')
    }
    if (onPickerChange) {
      onPickerChange(state)
      return
    }
    setUncontrolledOpen(state.open)
  }

  const commit = (next: { value: string; tokens: T[] }) => {
    latestValueRef.current = next.value
    latestTokensRef.current = next.tokens
    setTokens(next.tokens)
  }

  const openPicker = (mode = 'all', anchorRect?: MentionAnchorRect | null) => {
    const textarea = textareaRef.current
    const currentValue = latestValueRef.current
    const anchor = anchorRect ?? readAnchor(textarea)

    if (!textarea) {
      setQuery('')
      setPickerState({ open: true, anchor, mode })
      return
    }

    const selectionStart = textarea.selectionStart ?? cursorPositionRef.current
    const selectionEnd = textarea.selectionEnd ?? selectionStart

    // The `@` is already there: search with what follows it instead of adding another.
    if (selectionStart === selectionEnd && selectionStart > 0 && currentValue[selectionStart - 1] === '@') {
      setQuery(queryBeforeCursor(currentValue, selectionStart))
      setPickerState({ open: true, anchor, mode })
      setTimeout(() => {
        textarea.focus()
        textarea.setSelectionRange(selectionStart, selectionStart)
      }, 0)
      return
    }

    const result = applyMentionTextEdit({ value: currentValue, tokens: latestTokensRef.current, selectionStart, selectionEnd, replacementText: '@' })
    commit(result)
    setQuery(queryBeforeCursor(result.value, result.caretPosition))
    setPickerState({ open: true, anchor, mode })
    onChange(result.value)
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(result.caretPosition, result.caretPosition)
    }, 0)
  }

  const insertTextAtCursor = (text: string): string | undefined => {
    const textarea = textareaRef.current
    if (!textarea) return undefined

    const start = textarea.selectionStart ?? cursorPositionRef.current
    const end = textarea.selectionEnd ?? start
    const result = applyMentionTextEdit({ value: latestValueRef.current, tokens: latestTokensRef.current, selectionStart: start, selectionEnd: end, replacementText: text })
    commit(result)
    onChange(result.value)
    setTimeout(() => {
      textarea.setSelectionRange(result.caretPosition, result.caretPosition)
      textarea.focus()
    }, 0)
    return result.value
  }

  const dispatchSubmitShortcut = (strategy: MentionSubmitStrategy = 'enter') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const includeModifier = strategy === 'ctrl-enter'
    textarea.focus()

    if (onKeyDown) {
      let defaultPrevented = false
      onKeyDown({
        key: 'Enter',
        code: 'Enter',
        ctrlKey: includeModifier,
        metaKey: includeModifier,
        shiftKey: false,
        altKey: false,
        currentTarget: textarea,
        target: textarea,
        nativeEvent: { isComposing: false },
        preventDefault: () => {
          defaultPrevented = true
        },
        isDefaultPrevented: () => defaultPrevented,
        stopPropagation: () => undefined,
        isPropagationStopped: () => false,
        persist: () => undefined,
      } as unknown as ReactKeyboardEvent<HTMLTextAreaElement>)
      return
    }

    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true, ctrlKey: includeModifier, metaKey: includeModifier }))
  }

  // Declared before the ref effect, so the methods are on the element when the ref gets it.
  useEffect(() => {
    const textarea = textareaRef.current as MentionTextareaElement<T> | null
    if (!textarea) return

    textarea.getMentionSnapshot = () => ({ value: latestValueRef.current, tokens: latestTokensRef.current })
    textarea.clearMentionTokens = () => {
      latestTokensRef.current = []
      setTokens([])
    }
    textarea.insertTextAtCursor = insertTextAtCursor
    textarea.dispatchSubmitShortcut = dispatchSubmitShortcut
    textarea.openPicker = openPicker
    // The handlers are recreated each render; re-binding when the tokens or value change is enough.
  }, [tokens, value])

  useEffect(() => {
    const textarea = textareaRef.current as MentionTextareaElement<T> | null
    if (typeof ref === 'function') {
      ref(textarea)
    } else if (ref) {
      ;(ref as RefObject<MentionTextareaElement<T> | null>).current = textarea
    }
  }, [ref])

  useEffect(() => {
    setTokens((current) => normalizeMentionTokens(value, current))
  }, [value])

  useEffect(() => {
    onMentionCountChange?.(tokens.length)
  }, [onMentionCountChange, tokens.length])

  useEffect(() => {
    latestValueRef.current = value
  }, [value])

  useEffect(() => {
    latestTokensRef.current = tokens
  }, [tokens])

  useEffect(() => {
    setPortalContainer(textareaRef.current?.closest<HTMLElement>('[data-slot="dropdown-menu-content"], [data-slot="sheet-content"], [data-slot="drawer-content"], [data-slot="dialog-content"]') ?? null)
  }, [])

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const target = event.target
    cursorPositionRef.current = target.selectionStart
    commit({ value: target.value, tokens: normalizeMentionTokens(target.value, tokens) })
    const triggerIndex = target.selectionStart - 1
    if (!isComposing && target.value[triggerIndex] === '@' && shouldOpenMentionPickerAtCursor(target.value, triggerIndex)) {
      setQuery('')
      setPickerState({ open: true, anchor: readAnchor(target), mode: 'all' })
    }
    if (pickerOpen) {
      setQuery(queryBeforeCursor(target.value, target.selectionStart))
    }
    onChange(target.value)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (!isComposing && event.key === '@' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // The `@` is not in the text yet, so the character before the caret is the one that decides.
      if (shouldOpenMentionPickerAtCursor(event.currentTarget.value, event.currentTarget.selectionStart ?? cursorPositionRef.current)) {
        setQuery('')
        setPickerState({ open: true, anchor: readAnchor(textareaRef.current), mode: 'all' })
      }
    }

    if (!isComposing && (event.key === 'Backspace' || event.key === 'Delete')) {
      const textarea = textareaRef.current
      if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
        return
      }

      const result = removeMentionTokenAtCursor({
        value,
        tokens,
        cursorPosition: textarea?.selectionStart ?? cursorPositionRef.current,
        direction: event.key === 'Backspace' ? 'backward' : 'forward',
      })
      if (result) {
        event.preventDefault()
        commit(result)
        onChange(result.value)
        setTimeout(() => {
          textarea?.setSelectionRange(result.caretPosition, result.caretPosition)
          textarea?.focus()
        }, 0)
        return
      }
    }

    onKeyDown?.(event)
  }

  const handleSelect = (token: Omit<T, 'range'>) => {
    const textarea = textareaRef.current
    const selectionStart = textarea?.selectionStart ?? value.length
    const selectionEnd = textarea?.selectionEnd ?? selectionStart
    // The `@` that opened the picker is replaced by the mention.
    const replacesTrigger = selectionStart > 0 && value[selectionStart - 1] === '@' && selectionStart === selectionEnd
    const result = insertMentionToken<T>({ value, tokens, token, selectionStart: replacesTrigger ? selectionStart - 1 : selectionStart, selectionEnd })
    commit(result)
    setPickerState({ open: false })
    onChange(result.value)
    setTimeout(() => {
      textarea?.setSelectionRange(result.caretPosition, result.caretPosition)
      textarea?.focus()
    }, 0)
  }

  const handleClose = (reason?: 'escape') => {
    setPickerState({ open: false })
    if (reason === 'escape') {
      setTimeout(() => textareaRef.current?.focus(), 0)
    }
  }

  return (
    <div className={cn('relative min-w-0 w-full overflow-visible', fill && 'h-full')}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onCompositionStart={(event: CompositionEvent<HTMLTextAreaElement>) => {
          handleCompositionStart()
          onCompositionStart?.(event)
        }}
        onCompositionEnd={(event: CompositionEvent<HTMLTextAreaElement>) => {
          handleCompositionEnd()
          onCompositionEnd?.(event)
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          'border-input text-foreground dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent px-2.5 py-2 transition-colors focus-visible:ring-[3px] aria-invalid:ring-[3px] text-sm placeholder:text-muted-foreground flex field-sizing-content min-h-16 w-full min-w-0 max-w-full outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
        onFocus={onFocus}
      />
      {renderPicker?.({ open: pickerOpen, anchorRect: pickerAnchor, mode: pickerMode, query, portalContainer, onSelect: handleSelect, onClose: handleClose })}
    </div>
  )
}
