import type { UiTranslate } from '../ui-text.js'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

/** One suggestion of a `Next step` list: its 1-based list position and the plain text of its action phrase. */
export interface NextStepItem {
  step: number
  text: string
}

/** The unified prompt the composer currently holds, and the message whose selection produced it. */
export interface GeneratedNextStepPrompt {
  messageId: string
  text: string
}

export interface NextStepSelectionContextValue {
  /** Selected step numbers, per message id. A message without a selection has no entry. */
  selected: ReadonlyMap<string, ReadonlySet<number>>
  /**
   * Toggles one suggestion of one message; a selection never moves focus. `selected` is whether the step is selected
   * after the toggle. `unmatched` is true only when a deselect could not find its exact block in an edited draft: the
   * text is still in the message although the step is deselected. A step whose list text changed since it was
   * selected (an edit under the same message id) is stale: toggling it drops the stale entry and its recorded block.
   */
  toggle: (messageId: string, item: NextStepItem) => { unmatched: boolean; selected: boolean }
  /**
   * Deselects steps in one reconciliation (one draft update): the given ones, or, with no argument, every step the
   * controller holds. `removed` counts the steps whose text is out of the draft (or never was in it); `unmatched`
   * counts the hand-edited ones, whose text stays in the message.
   */
  clearAll: (items?: ReadonlyArray<{ messageId: string; step: number; item: NextStepItem }>) => { removed: number; unmatched: number }
  /**
   * The selected suggestions of one message, in list order, as they were when selected. Read-only: it never changes the
   * selection or the draft. A message without a selection returns an empty list.
   */
  getSelectedItems: (messageId: string) => readonly NextStepItem[]
}

/**
 * Supplied by the live session panel only. Without a provider, a `Next step` list renders as static markup, which is
 * what sub-agent transcripts, the initial-loading history pane and the retired-executor view get.
 */
export const NextStepSelectionContext = createContext<NextStepSelectionContextValue | null>(null)

export function useNextStepSelection(): NextStepSelectionContextValue | null {
  return useContext(NextStepSelectionContext)
}

/** The selected steps of one message, in list order. */
export interface NextStepGroup {
  messageId: string
  items: readonly NextStepItem[]
}

/** Key of one selected step across messages. */
export function nextStepKey(messageId: string, step: number): string {
  return `${messageId}\u0000${step}`
}

const INSTRUCTION_KEY = 'chat.nextStep.promptInstruction'

export interface NextStepDraftInput {
  draft: string
  /** Caret position in `draft`. */
  caret: number
  /** The generated prompt still in the composer, if any. */
  generated: GeneratedNextStepPrompt | null
  /** The message whose selection was just changed. */
  messageId: string
  /** That message's selection after the toggle, in list order. */
  selection: readonly NextStepItem[]
  /** The suggestion just selected. `undefined` when the toggle deselected one. */
  added: NextStepItem | undefined
  /** The suggestion just deselected. `undefined` when the toggle selected one. */
  removed?: NextStepItem
  /**
   * Every suggestion still selected after the toggle, across all messages. Used to decide whether the instruction
   * line still introduces anything once a block is removed. Defaults to `selection`.
   */
  allSelection?: readonly NextStepItem[]
  /**
   * The selection of every message after the toggle, in message order. An untouched generated draft is rebuilt from
   * it, so a selection in another message is never dropped. Defaults to `selection` as one message.
   */
  groups?: readonly NextStepGroup[]
  /** Instruction texts the draft may carry, ahead of the translator's: what was actually inserted earlier. */
  instructions?: readonly string[]
  /** Interface languages whose instruction text the draft may carry: the app's supported languages. Empty when not given. */
  supportedLanguages?: readonly string[]
  /** The exact line this step was inserted as. Defaults to the line the translator writes now. */
  removedLine?: string
  /** The exact lines of the steps still selected elsewhere. Defaults to the lines the translator writes now. */
  remainingLines?: readonly string[]
  t: UiTranslate
}

export interface NextStepDraftResult {
  draft: string
  caret: number
  generated: GeneratedNextStepPrompt | null
  /**
   * Set only when a deselected suggestion's line could not be found in an edited draft although its text is still
   * there, so the draft was left as it is and the agent will still receive that text. A line that is simply gone
   * (the user deleted it) is not unmatched: nothing is left to remove.
   */
  unmatched?: boolean
  /** Set when the draft was rebuilt from the selection: the instruction and the line written for each step. */
  rebuilt?: { instruction: string; lines: ReadonlyMap<string, string> }
  /** Set when a block was inserted into an edited draft: the exact text that went in. */
  inserted?: { instruction?: string; line: string }
}

/** The prompt line of one suggestion, as `buildNextStepGroupsPrompt` writes it. */
function itemLine(item: NextStepItem, t: UiTranslate): string {
  return t('chat.nextStep.promptItem', { number: item.step, text: item.text })
}

/**
 * Builds the prompt for a selection that may span messages: groups in the order given, steps in list order. One
 * message keeps the step numbers its list shows; several messages are numbered 1..n so no two lines share a number.
 */
export function buildNextStepGroupsPrompt(groups: readonly NextStepGroup[], t: UiTranslate): { text: string; instruction: string; lines: ReadonlyMap<string, string> } {
  const instruction = t(INSTRUCTION_KEY)
  const lines = new Map<string, string>()
  const active = groups.filter((group) => group.items.length > 0)
  let counter = 0
  const multi = active.length > 1
  for (const group of active) {
    for (const item of [...group.items].sort((a, b) => a.step - b.step)) {
      counter += 1
      lines.set(nextStepKey(group.messageId, item.step), itemLine(multi ? { ...item, step: counter } : item, t))
    }
  }
  if (lines.size === 0) {
    return { text: '', instruction, lines }
  }
  return { text: [instruction, ...lines.values()].join('\n'), instruction, lines }
}

/**
 * Every instruction text the draft may carry: the recorded ones first, then the current translator's, then every
 * other interface language the i18n store already has (a language that is not loaded yields the key and is skipped).
 */
function instructionCandidates(t: UiTranslate, recorded: readonly string[] = [], languages: readonly string[] = []): string[] {
  const found = new Set<string>(recorded.filter((text) => text !== ''))
  const add = (text: unknown) => {
    if (typeof text === 'string' && text !== '' && text !== INSTRUCTION_KEY && !text.endsWith(`:${INSTRUCTION_KEY}`)) {
      found.add(text)
    }
  }
  add(t(INSTRUCTION_KEY))
  for (const lng of languages) {
    add(t(INSTRUCTION_KEY, { lng }))
  }
  return [...found]
}

const stripCr = (line: string) => (line.endsWith('\r') ? line.slice(0, -1) : line)

interface LineEdit {
  lines: string[]
  caretLine: number
  caretCol: number
}

/** Removes one line from the edit and keeps the caret on the text it was on, or on its nearest neighbour. */
function spliceLine(edit: LineEdit, index: number): LineEdit {
  const lines = edit.lines.filter((_, i) => i !== index)
  let { caretLine, caretCol } = edit
  if (caretLine > index) {
    caretLine -= 1
  } else if (caretLine === index) {
    if (index < lines.length) {
      caretCol = 0
    } else {
      caretLine = Math.max(lines.length - 1, 0)
      caretCol = lines[caretLine]?.length ?? 0
    }
  }
  return { lines, caretLine, caretCol }
}

/**
 * Removes the lines at `indexes` and the blank line each leaves doubled up, so a block taken from the middle of the
 * draft does not leave a gap behind. Lines are split on `\n`; a CR stays with its line, so CRLF drafts keep their
 * line endings.
 */
function removeLines(text: string, caret: number, indexes: readonly number[]): { text: string; caret: number } {
  const lines = text.split('\n')
  const clamped = Math.min(Math.max(Number.isFinite(caret) ? caret : text.length, 0), text.length)
  let offset = 0
  let caretLine = lines.length - 1
  let caretCol = lines[caretLine].length
  for (let i = 0; i < lines.length; i += 1) {
    if (clamped <= offset + lines[i].length) {
      caretLine = i
      caretCol = clamped - offset
      break
    }
    offset += lines[i].length + 1
  }

  let edit: LineEdit = { lines, caretLine, caretCol }
  // Bottom up, so the indexes still to remove stay valid.
  for (const index of [...new Set(indexes)].sort((a, b) => b - a)) {
    edit = spliceLine(edit, index)
    if (index > 0 && index < edit.lines.length && stripCr(edit.lines[index - 1]) === '' && stripCr(edit.lines[index]) === '') {
      edit = spliceLine(edit, index)
    }
  }

  let nextCaret = 0
  for (let i = 0; i < edit.caretLine; i += 1) {
    nextCaret += edit.lines[i].length + 1
  }
  return { text: edit.lines.join('\n'), caret: nextCaret + edit.caretCol }
}

interface StepRemoval {
  line: string
  text: string
}

/**
 * Takes the given steps out of an edited draft in one pass: each exact line goes; a step whose line is gone has
 * nothing left to remove; a step whose text is still in the draft with its line edited is `unmatched` and stays.
 * The instruction line goes too when no selected line is left, and nothing edited is still waiting under it.
 */
function removeSteps(
  draft: string,
  caret: number,
  removals: readonly StepRemoval[],
  remainingLines: readonly string[],
  instructions: readonly string[],
): { draft: string; caret: number; unmatched: number } {
  const lines = draft.split('\n').map(stripCr)
  const taken = new Set<number>()
  let unmatched = 0
  for (const { line, text } of removals) {
    // A line another selected step shares (same number and text in two messages) stays for that step.
    if (remainingLines.includes(line)) {
      continue
    }
    const index = lines.findIndex((candidate, i) => !taken.has(i) && candidate === line)
    if (index >= 0) {
      taken.add(index)
    } else if (text !== '' && draft.includes(text)) {
      unmatched += 1
    }
  }

  let next = taken.size > 0 ? removeLines(draft, caret, [...taken]) : { text: draft, caret }
  const nextLines = next.text.split('\n').map(stripCr)
  if (unmatched === 0 && !remainingLines.some((line) => nextLines.includes(line))) {
    const instructionIndex = nextLines.findIndex((line) => instructions.includes(line))
    if (instructionIndex >= 0) {
      next = removeLines(next.text, next.caret, [instructionIndex])
    }
  }
  return { draft: next.text, caret: next.caret, unmatched }
}

/**
 * Decides how a selection change reaches the composer (D5).
 *
 * While the draft is still exactly what was generated (or is empty), the generated prompt is replaced with the prompt
 * for the current selection of every message, and an empty selection empties the draft. Once the user has typed in
 * or edited the draft, their text is never overwritten:
 * - a selected suggestion adds its own line at the caret (the instruction line only when the draft does not carry it
 *   yet, in any language), and adds nothing when that exact line is already in the draft;
 * - a deselected suggestion has its exact line removed (and the instruction line with it when no selected line is
 *   left); a line the user has since edited is not matched, the draft stays as it is and `unmatched` is set.
 * Either way the generated prompt is tracked only while it is unmodified.
 */
export function reconcileNextStepDraft(input: NextStepDraftInput): NextStepDraftResult {
  const { draft, caret, generated, messageId, selection, added, removed, t } = input
  const generatedDraft = generated !== null && draft === generated.text

  if (draft === '' || generatedDraft) {
    const built = buildNextStepGroupsPrompt(input.groups ?? [{ messageId, items: selection }], t)
    return {
      draft: built.text,
      caret: built.text.length,
      generated: built.text === '' ? null : { messageId, text: built.text },
      rebuilt: built.text === '' ? undefined : { instruction: built.instruction, lines: built.lines },
    }
  }

  const instructions = instructionCandidates(t, input.instructions, input.supportedLanguages)

  if (added === undefined) {
    if (removed === undefined) {
      return { draft, caret, generated: null, unmatched: true }
    }
    const remainingLines = input.remainingLines ?? (input.allSelection ?? selection).map((item) => itemLine(item, t))
    const result = removeSteps(draft, caret, [{ line: input.removedLine ?? itemLine(removed, t), text: removed.text }], remainingLines, instructions)
    return {
      draft: result.draft,
      caret: result.caret,
      generated: null,
      ...(result.unmatched > 0 ? { unmatched: true } : {}),
    }
  }

  const line = itemLine(added, t)
  const lines = draft.split('\n').map(stripCr)
  if (lines.includes(line)) {
    return { draft, caret, generated: null }
  }

  const instruction = t(INSTRUCTION_KEY)
  const carriesInstruction = instructions.some((text) => draft.includes(text))
  const eol = draft.includes('\r\n') ? '\r\n' : '\n'
  const block = carriesInstruction ? line : `${instruction}${eol}${line}`

  let at = Math.min(Math.max(Number.isFinite(caret) ? caret : draft.length, 0), draft.length)
  if (draft[at - 1] === '\r' && draft[at] === '\n') {
    // A caret inside a CRLF pair would split it; the block starts on the next line.
    at += 1
  } else if (at > 0 && at < draft.length && !'\r\n'.includes(draft[at - 1]) && !'\r\n'.includes(draft[at])) {
    // A caret in the middle of a line would split that line around the block, so the block goes after that line.
    const lineBreak = draft.indexOf('\n', at)
    at = lineBreak < 0 ? draft.length : draft[lineBreak - 1] === '\r' ? lineBreak - 1 : lineBreak
  }
  const before = draft.slice(0, at)
  const after = draft.slice(at)
  const lead = before !== '' && !before.endsWith('\n') ? eol : ''
  const tail = after !== '' && !/^\r?\n/.test(after) ? eol : ''
  const insertion = `${lead}${block}${tail}`
  return {
    draft: `${before}${insertion}${after}`,
    caret: before.length + insertion.length,
    generated: null,
    inserted: { ...(carriesInstruction ? {} : { instruction }), line },
  }
}

export interface NextStepClearInput {
  draft: string
  caret: number
  generated: GeneratedNextStepPrompt | null
  /** Steps to deselect, each with the exact line it was inserted as (defaults to the current translator's line). */
  removals: ReadonlyArray<{ messageId: string; item: NextStepItem; line?: string }>
  /** The selection of every message after the clear, in message order. */
  groups: readonly NextStepGroup[]
  instructions?: readonly string[]
  /** Interface languages whose instruction text the draft may carry: the app's supported languages. Empty when not given. */
  supportedLanguages?: readonly string[]
  remainingLines?: readonly string[]
  t: UiTranslate
}

export interface NextStepClearResult extends NextStepDraftResult {
  removed: number
  unmatchedCount: number
}

/**
 * Deselects several steps in one reconciliation. An untouched generated (or empty) draft is rebuilt from what stays
 * selected; an edited draft loses each step's exact line in one pass, and a step whose text is still there with its
 * line edited is counted as unmatched and left in the draft.
 */
export function reconcileNextStepClear(input: NextStepClearInput): NextStepClearResult {
  const { draft, caret, generated, removals, groups, t } = input
  const total = removals.length
  const generatedDraft = generated !== null && draft === generated.text

  if (draft === '' || generatedDraft) {
    const built = buildNextStepGroupsPrompt(groups, t)
    return {
      draft: built.text,
      caret: built.text.length,
      generated: built.text === '' ? null : { messageId: generated?.messageId ?? groups[0]?.messageId ?? '', text: built.text },
      rebuilt: built.text === '' ? undefined : { instruction: built.instruction, lines: built.lines },
      removed: total,
      unmatchedCount: 0,
    }
  }

  const remainingLines = input.remainingLines ?? groups.flatMap((group) => group.items.map((item) => itemLine(item, t)))
  const result = removeSteps(
    draft,
    caret,
    removals.map(({ item, line }) => ({ line: line ?? itemLine(item, t), text: item.text })),
    remainingLines,
    instructionCandidates(t, input.instructions, input.supportedLanguages),
  )
  return {
    draft: result.draft,
    caret: result.caret,
    generated: null,
    ...(result.unmatched > 0 ? { unmatched: true } : {}),
    removed: total - result.unmatched,
    unmatchedCount: result.unmatched,
  }
}

export interface NextStepSelectionControllerOptions {
  sessionId: string | undefined
  /** The composer draft. */
  draft: string
  /** Writes the draft and places the caret. A selection never moves focus. */
  applyDraft: (draft: string, caret: number) => void
  /** Caret position in the composer; the end of the draft when the composer is not mounted. */
  getCaret: () => number
  /** Interface languages whose instruction text the draft may carry: the app's supported languages. Empty when not given. */
  supportedLanguages?: readonly string[]
  t: UiTranslate
}

interface SelectionStore {
  sessionId: string | undefined
  byMessage: ReadonlyMap<string, readonly NextStepItem[]>
}

const EMPTY_BY_MESSAGE: ReadonlyMap<string, readonly NextStepItem[]> = new Map()

/** The selected steps of each message, as the step numbers the context exposes. */
function toSelectedSteps(byMessage: ReadonlyMap<string, readonly NextStepItem[]>): ReadonlyMap<string, ReadonlySet<number>> {
  return new Map([...byMessage].map(([messageId, items]) => [messageId, new Set(items.map((item) => item.step))]))
}

/** The selection of every message as groups, in the order the store holds them (message order). */
function toGroups(byMessage: ReadonlyMap<string, readonly NextStepItem[]>): NextStepGroup[] {
  return [...byMessage].map(([messageId, items]) => ({ messageId, items }))
}

/**
 * Owns the selection of one live session: which steps of which messages are selected, and the generated prompt in
 * the composer. It returns the context value the panel provides. Selection resets when the session changes, when the
 * draft becomes empty, and (through the draft becoming empty) when a message is sent.
 */
export function useNextStepSelectionController({ sessionId, draft, applyDraft, getCaret, supportedLanguages, t }: NextStepSelectionControllerOptions): NextStepSelectionContextValue {
  const [store, setStore] = useState<SelectionStore>({ sessionId, byMessage: EMPTY_BY_MESSAGE })
  const storeRef = useRef(store)
  const draftRef = useRef(draft)
  const generatedRef = useRef<GeneratedNextStepPrompt | null>(null)
  // The exact text this controller put into the draft: the line of each selected step, and the instruction line(s).
  // Matching and removal use these, not the current translator, so a language switch cannot orphan them.
  const linesRef = useRef<Map<string, string>>(new Map())
  const instructionsRef = useRef<string[]>([])
  const applyRef = useRef(applyDraft)
  const caretRef = useRef(getCaret)
  const translateRef = useRef(t)
  const languagesRef = useRef(supportedLanguages)

  useEffect(() => {
    draftRef.current = draft
    applyRef.current = applyDraft
    caretRef.current = getCaret
    translateRef.current = t
    languagesRef.current = supportedLanguages
  })

  const commit = useCallback((next: SelectionStore) => {
    storeRef.current = next
    setStore(next)
  }, [])

  const forgetText = useCallback(() => {
    generatedRef.current = null
    linesRef.current = new Map()
    instructionsRef.current = []
  }, [])

  // A session switch starts from an empty selection, and the generated prompt of the old session is forgotten.
  useEffect(() => {
    forgetText()
    if (storeRef.current.sessionId !== sessionId) {
      commit({ sessionId, byMessage: EMPTY_BY_MESSAGE })
    }
  }, [commit, forgetText, sessionId])

  // An empty draft (cleared by the user, by a send, or by deselecting the last step) clears the selection.
  useEffect(() => {
    if (draft !== '') {
      return
    }
    forgetText()
    if (storeRef.current.byMessage.size > 0) {
      commit({ sessionId, byMessage: EMPTY_BY_MESSAGE })
    }
  }, [commit, draft, forgetText, sessionId])

  /** Folds what a reconciliation wrote into the recorded text. */
  const record = useCallback((result: Pick<NextStepDraftResult, 'draft' | 'rebuilt' | 'inserted'>, addedKey: string | undefined, droppedKeys: readonly string[]) => {
    if (result.draft === '') {
      linesRef.current = new Map()
      instructionsRef.current = []
      return
    }
    if (result.rebuilt) {
      linesRef.current = new Map(result.rebuilt.lines)
      instructionsRef.current = [result.rebuilt.instruction]
      return
    }
    droppedKeys.forEach((key) => linesRef.current.delete(key))
    if (addedKey !== undefined && result.inserted) {
      linesRef.current.set(addedKey, result.inserted.line)
      if (result.inserted.instruction !== undefined) {
        instructionsRef.current = [...instructionsRef.current, result.inserted.instruction]
      }
    }
  }, [])

  const lineOf = useCallback((key: string, item: NextStepItem): string => linesRef.current.get(key) ?? translateRef.current('chat.nextStep.promptItem', { number: item.step, text: item.text }), [])

  const remainingLinesOf = useCallback(
    (byMessage: ReadonlyMap<string, readonly NextStepItem[]>): string[] => [...byMessage].flatMap(([messageId, items]) => items.map((entry) => lineOf(nextStepKey(messageId, entry.step), entry))),
    [lineOf],
  )

  const toggle = useCallback<NextStepSelectionContextValue['toggle']>(
    (messageId, reported) => {
      const current = storeRef.current.sessionId === sessionId ? storeRef.current.byMessage : EMPTY_BY_MESSAGE
      const items = current.get(messageId) ?? []
      const existing = items.find((entry) => entry.step === reported.step)
      const isSelected = existing !== undefined
      // The list now shows other text at this step than was selected: the entry is stale. The click drops it, using the
      // text that went into the draft, so the old block (not the new text) is what gets looked for and removed.
      const item = existing ?? reported
      const nextItems = isSelected ? items.filter((entry) => entry.step !== item.step) : [...items, item].sort((a, b) => a.step - b.step)

      const nextByMessage = new Map(current)
      if (nextItems.length > 0) {
        nextByMessage.set(messageId, nextItems)
      } else {
        nextByMessage.delete(messageId)
      }

      const key = nextStepKey(messageId, item.step)
      const result = reconcileNextStepDraft({
        draft: draftRef.current,
        caret: caretRef.current(),
        generated: generatedRef.current,
        messageId,
        selection: nextItems,
        added: isSelected ? undefined : item,
        removed: isSelected ? item : undefined,
        allSelection: [...nextByMessage.values()].flat(),
        groups: toGroups(nextByMessage),
        instructions: instructionsRef.current,
        supportedLanguages: languagesRef.current,
        removedLine: isSelected ? lineOf(key, item) : undefined,
        remainingLines: remainingLinesOf(nextByMessage),
        t: translateRef.current,
      })
      generatedRef.current = result.generated
      draftRef.current = result.draft
      record(result, isSelected ? undefined : key, isSelected ? [key] : [])
      if (!isSelected && !result.rebuilt && !result.inserted && result.draft !== '') {
        // The exact line was already in the draft: that line is this step's.
        linesRef.current.set(key, translateRef.current('chat.nextStep.promptItem', { number: item.step, text: item.text }))
      }
      commit({ sessionId, byMessage: nextByMessage })
      applyRef.current(result.draft, result.caret)
      return { unmatched: result.unmatched === true, selected: !isSelected }
    },
    [commit, lineOf, record, remainingLinesOf, sessionId],
  )

  const clearAll = useCallback<NextStepSelectionContextValue['clearAll']>(
    (given) => {
      const current = storeRef.current.sessionId === sessionId ? storeRef.current.byMessage : EMPTY_BY_MESSAGE
      const targets = given ?? [...current].flatMap(([messageId, items]) => items.map((item) => ({ messageId, step: item.step, item })))
      const nextByMessage = new Map(current)
      const removals: Array<{ messageId: string; item: NextStepItem; line: string }> = []
      const keys: string[] = []
      for (const target of targets) {
        const items = nextByMessage.get(target.messageId) ?? []
        // The text that went into the draft is what gets looked for, not what the caller reports now.
        const stored = items.find((existing) => existing.step === target.step)
        if (stored === undefined) {
          continue
        }
        const key = nextStepKey(target.messageId, target.step)
        removals.push({ messageId: target.messageId, item: stored, line: lineOf(key, stored) })
        keys.push(key)
        const rest = items.filter((existing) => existing.step !== target.step)
        if (rest.length > 0) {
          nextByMessage.set(target.messageId, rest)
        } else {
          nextByMessage.delete(target.messageId)
        }
      }
      if (removals.length === 0) {
        return { removed: 0, unmatched: 0 }
      }

      const result = reconcileNextStepClear({
        draft: draftRef.current,
        caret: caretRef.current(),
        generated: generatedRef.current,
        removals,
        groups: toGroups(nextByMessage),
        instructions: instructionsRef.current,
        supportedLanguages: languagesRef.current,
        remainingLines: remainingLinesOf(nextByMessage),
        t: translateRef.current,
      })
      generatedRef.current = result.generated
      draftRef.current = result.draft
      record(result, undefined, keys)
      commit({ sessionId, byMessage: nextByMessage })
      applyRef.current(result.draft, result.caret)
      return { removed: result.removed, unmatched: result.unmatchedCount }
    },
    [commit, lineOf, record, remainingLinesOf, sessionId],
  )

  const selected = useMemo(() => toSelectedSteps(store.sessionId === sessionId ? store.byMessage : EMPTY_BY_MESSAGE), [store, sessionId])
  const getSelectedItems = useCallback<NextStepSelectionContextValue['getSelectedItems']>(
    (messageId) => {
      const items = (store.sessionId === sessionId ? store.byMessage : EMPTY_BY_MESSAGE).get(messageId) ?? []
      return [...items].sort((a, b) => a.step - b.step)
    },
    [store, sessionId],
  )

  return useMemo(() => ({ selected, toggle, clearAll, getSelectedItems }), [selected, toggle, clearAll, getSelectedItems])
}
