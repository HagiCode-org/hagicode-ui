// `@` mentions as atomic tokens inside a textarea's plain text. A token is the `@name` run at `range`; an edit that
// touches it removes the token, one before it moves it. What a mention stands for is the app's: extend `MentionToken`.

export interface MentionRange {
  start: number
  end: number
}

export interface MentionToken {
  id: string
  /** The text shown after the `@`. */
  displayValue: string
  range: MentionRange
}

export interface MentionTextEdit<T extends MentionToken> {
  value: string
  tokens: T[]
  caretPosition: number
}

interface MentionSelection<T extends MentionToken> {
  value: string
  tokens: T[]
  selectionStart: number
  selectionEnd: number
}

// Whitespace (any Unicode space/line/paragraph separator) or an invisible character (control, or format such as zero-width and BOM).
const SPACE_OR_INVISIBLE_PATTERN = /^[\s\p{Z}\p{Cc}\p{Cf}]$/u

/**
 * Decides whether typing `@` at `cursorPosition` opens the mention picker.
 * With no character before the `@` the picker opens. Otherwise the character must be whitespace or
 * an invisible character (zero-width, control, format); letters, digits, marks, punctuation,
 * symbols and emoji keep the picker closed, so `name@` and `a,@` do not trigger it.
 */
export function shouldOpenMentionPickerAtCursor(value: string, cursorPosition: number): boolean {
  if (cursorPosition <= 0) {
    return true
  }
  // Read the last code point (at most two UTF-16 units) so characters outside the BMP are not cut into a lone surrogate.
  const previousCharacter = Array.from(value.slice(Math.max(0, cursorPosition - 2), cursorPosition)).pop() ?? ''
  return SPACE_OR_INVISIBLE_PATTERN.test(previousCharacter)
}

export const getMentionVisibleText = (displayValue: string): string => `@${displayValue}`

export function sortMentionTokens<T extends MentionToken>(tokens: T[]): T[] {
  return [...tokens].sort((left, right) => left.range.start - right.range.start || left.range.end - right.range.end)
}

/** Finds each token in `value` again, in order; a token whose text is gone is dropped. */
export function normalizeMentionTokens<T extends MentionToken>(value: string, tokens: T[]): T[] {
  let searchFrom = 0

  return sortMentionTokens(tokens).flatMap((token) => {
    const visibleText = getMentionVisibleText(token.displayValue)
    const exactMatch = value.slice(token.range.start, token.range.end) === visibleText
    const nextStart = exactMatch ? token.range.start : value.indexOf(visibleText, searchFrom)

    if (nextStart < 0) {
      return []
    }

    const normalized: T = { ...token, range: { start: nextStart, end: nextStart + visibleText.length } }
    searchFrom = normalized.range.end
    return [normalized]
  })
}

function selectionTouches(selection: MentionRange, range: MentionRange): boolean {
  if (selection.start === selection.end) {
    return selection.start > range.start && selection.start < range.end
  }
  return selection.start < range.end && range.start < selection.end
}

/** The selection widened to the whole of every token it touches, with those tokens dropped and later ones moved. */
function replaceRange<T extends MentionToken>({ value, tokens, selectionStart, selectionEnd }: MentionSelection<T>, replacementText: string) {
  const selection = { start: Math.max(0, Math.min(selectionStart, selectionEnd)), end: Math.min(value.length, Math.max(selectionStart, selectionEnd)) }
  const touched = tokens.filter((token) => selectionTouches(selection, token.range))
  const start = Math.min(selection.start, ...touched.map((token) => token.range.start))
  const end = Math.max(selection.end, ...touched.map((token) => token.range.end))
  const delta = replacementText.length - (end - start)

  return {
    start,
    value: `${value.slice(0, start)}${replacementText}${value.slice(end)}`,
    tokens: tokens
      .filter((token) => !touched.some((other) => other.id === token.id))
      .map((token) => (token.range.start >= end ? { ...token, range: { start: token.range.start + delta, end: token.range.end + delta } } : token)),
  }
}

/** Replaces the selection with plain text. */
export function applyMentionTextEdit<T extends MentionToken>({ replacementText, ...selection }: MentionSelection<T> & { replacementText: string }): MentionTextEdit<T> {
  const result = replaceRange(selection, replacementText)
  return { value: result.value, tokens: sortMentionTokens(result.tokens), caretPosition: result.start + replacementText.length }
}

/** Replaces the selection with `token`'s `@name`. The range the token carries is ignored. */
export function insertMentionToken<T extends MentionToken>({ token, ...selection }: MentionSelection<T> & { token: Omit<T, 'range'> }): MentionTextEdit<T> {
  const visibleText = getMentionVisibleText(token.displayValue)
  const result = replaceRange(selection, visibleText)
  const inserted = { ...token, range: { start: result.start, end: result.start + visibleText.length } } as T
  return { value: result.value, tokens: sortMentionTokens([...result.tokens, inserted]), caretPosition: inserted.range.end }
}

/** Backspace (`backward`) or Delete (`forward`) against a token removes it whole; null when the caret touches none. */
export function removeMentionTokenAtCursor<T extends MentionToken>({
  value,
  tokens,
  cursorPosition,
  direction,
}: {
  value: string
  tokens: T[]
  cursorPosition: number
  direction: 'backward' | 'forward'
}): MentionTextEdit<T> | null {
  const token = tokens.find(({ range }) =>
    direction === 'backward' ? cursorPosition > range.start && cursorPosition <= range.end : cursorPosition >= range.start && cursorPosition < range.end,
  )

  return token ? applyMentionTextEdit({ value, tokens, selectionStart: token.range.start, selectionEnd: token.range.end, replacementText: '' }) : null
}
