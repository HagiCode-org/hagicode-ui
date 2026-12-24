// Next-step and final-response modules moved from the web app: the markup, the stylesheet contract and the pure draft
// logic a caller relies on. Rendered without a DOM; the click and keyboard behaviour of the live panel stays in the app.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FinalResponseSection } from '../dist/conversation/final-response-section.js'
import { JUST_SELECTED_CUE_MS, NextStepStepItem, nextStepControlName } from '../dist/conversation/next-step-item.js'
import { NextStepSelectionContext, buildNextStepGroupsPrompt, nextStepKey, reconcileNextStepClear, reconcileNextStepDraft } from '../dist/conversation/next-step-selection.js'
import { ContinuationDestinationDialogContext, SessionContinuationContext, targetKindOf } from '../dist/conversation/session-continuation.js'
import { UiTextProvider } from '../dist/ui-text.js'

// English text of the keys these modules use (the same strings as the web app's en-US locale).
const ENGLISH = {
  'chat.continuation.nextStepEntry': 'Continue in a new session or proposal',
  'chat.nextStep.numpadHint': 'Numpad {{number}} selects this step',
  'chat.nextStep.promptInstruction': 'Accept the selected next-step suggestions and execute them:',
  'chat.nextStep.promptItem': '{{number}}. {{text}}',
}
const ZH_INSTRUCTION = '采纳以下选中的后续建议并执行：'

const translate = (key, values = {}) => (ENGLISH[key] ?? key).replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) => (name in values ? String(values[name]) : match))

const INSTRUCTION = ENGLISH['chat.nextStep.promptInstruction']
const ONE = { step: 1, text: 'Implement the tasks' }
const TWO = { step: 2, text: 'Review the design first' }
const THREE = { step: 3, text: 'Run the tests' }

const withText = (element) => h(UiTextProvider, { t: translate, children: element })

function selectionValue(selected = new Map()) {
  return {
    selected,
    toggle: () => ({ unmatched: false, selected: true }),
    clearAll: () => ({ removed: 0, unmatched: 0 }),
    getSelectedItems: () => [],
  }
}

function continuationControl(loading = false) {
  return { start: async () => ({ status: 'cancelled' }), cancel: () => {}, loading }
}

// A stand-in for the app's destination dialog: it renders its trigger and reports the props it was given.
function FakeDialog(props) {
  return h('div', { 'data-fake-dialog': 'true', 'data-disabled': props.disabled ? 'true' : undefined }, props.children)
}

const css = readFileSync(new URL('../final-response.css', import.meta.url), 'utf8')

/** The full rule (or at-rule block) that starts with `header`, braces balanced. */
function block(header) {
  const start = css.indexOf(header)
  assert.ok(start >= 0, `missing ${header}`)
  let depth = 0
  for (let index = css.indexOf('{', start); index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}') {
      depth -= 1
      if (depth === 0) return css.slice(start, index + 1)
    }
  }
  throw new Error(`unterminated ${header}`)
}

test('a step control is named by its number and headline, with whitespace collapsed and no dangling number', () => {
  assert.equal(nextStepControlName(1, 'Open the file'), '1. Open the file')
  assert.equal(nextStepControlName(2, '  Run\n  the   tests '), '2. Run the tests')
  assert.equal(nextStepControlName(3, '🚀 Ship `pnpm build`'), '3. 🚀 Ship `pnpm build`')
  assert.equal(nextStepControlName(4, ''), '4')
  assert.equal(nextStepControlName(5, ' \n '), '5')
})

test('the lock-in timer outlasts the longest lock-in animation and stays under 500 ms', () => {
  const cue = block('@media (prefers-reduced-motion: no-preference)')
  const durations = [...cue.matchAll(/animation:\s*\w+\s+(\d+)ms/g)].map((match) => Number(match[1]))
  assert.ok(durations.length >= 4)
  assert.ok(JUST_SELECTED_CUE_MS >= Math.max(...durations))
  assert.ok(JUST_SELECTED_CUE_MS < 500)
})

test('the lock-in cue is finite and under 500 ms, and morphs the check glyph once within 160 ms with no delay', () => {
  const cue = block('@media (prefers-reduced-motion: no-preference)')
  const durations = [...cue.matchAll(/animation:\s*\w+\s+(\d+)ms[^;]*;/g)].map((match) => Number(match[1]))
  assert.ok(durations.length >= 4)
  for (const duration of durations) {
    assert.ok(duration < 500)
  }
  assert.doesNotMatch(cue, /infinite/)
  const checkAnimations = [...cue.matchAll(/svg\[data-step-check\](?: path)? \{[^}]*?animation:\s*(nextStepCheck\w+)\s+(\d+)ms\s+([^;]*);/g)]
  assert.deepEqual(checkAnimations.map((match) => match[1]).sort(), ['nextStepCheckDraw', 'nextStepCheckStamp'])
  for (const [, name, duration, rest] of checkAnimations) {
    assert.ok(Number(duration) <= 160, `${name} duration`)
    assert.doesNotMatch(rest, /(?:^|\s)\d+m?s\b/, `${name} must not carry a delay`)
  }
})

test('a long unbroken token wraps inside the row instead of widening the grid track', () => {
  const list = block("section[data-final-section='next-step'] ol[data-final-steps] {")
  assert.match(list, /grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  const row = block("section[data-final-section='next-step'] li[data-step] {")
  assert.match(row, /min-width:\s*0/)
  assert.match(row, /overflow-wrap:\s*anywhere/)
})

test('the selected state uses the border token, and the unselected primary numeral stays on the foreground', () => {
  const selected = block("section[data-final-section='next-step'] li[data-step-control][data-step-selected='true'] {")
  assert.match(selected, /box-shadow:\s*inset 0 0 0 1px var\(--border\)/)
  const primaryKeycap = block("section[data-final-section='next-step'] li[data-step-primary][data-step-control] span[data-step-key-badge] {")
  assert.match(primaryKeycap, /color:\s*var\(--foreground\)/)
  assert.doesNotMatch(primaryKeycap, /primary-text/)
})

test('forced colors keep the selected state and the keycap visible', () => {
  const forced = block('@media (forced-colors: active)')
  assert.match(forced, /li\[data-step-control\]\[data-step-selected='true'\] \{\s*outline: 2px solid Highlight/)
  assert.match(forced, /span\[data-step-key-badge\] \{\s*border: 1px solid ButtonText/)
  assert.match(forced, /forced-color-adjust: none/)
  assert.match(forced, /background-color: Highlight/)
  assert.match(forced, /svg\[data-step-check\] \{\s*color: Highlight/)
})

test('print prints a ringed numeral instead of a solid keycap and hides the hover cue', () => {
  const print = block('@media print')
  assert.match(print, /background: none/)
  assert.match(print, /color: CanvasText/)
  assert.match(print, /svg\[data-step-check-hint\] \{\s*display: none/)
})

test('reduced motion plays no animation: the check swaps in at once', () => {
  const reduced = block('@media (prefers-reduced-motion: reduce)')
  assert.doesNotMatch(reduced, /animation/)
  assert.doesNotMatch(css, /nextStepReducedFade/)
  assert.doesNotMatch(reduced, /background-color:\s*var\(--primary\)/)
  assert.match(reduced, /svg\[data-step-check-hint\] \{\s*transition: none/)
})

test('every lock-in keyframe animates only paint properties', () => {
  const keyframes = [...css.matchAll(/@keyframes nextStep\w+\s*\{/g)].map((match) => block(match[0]))
  assert.ok(keyframes.length >= 5)
  for (const frame of keyframes) {
    assert.doesNotMatch(frame, /\b(width|height|margin|padding|top|left|right|bottom|inset|font-size)\s*:/)
  }
})

test('buildNextStepGroupsPrompt lists one message after the instruction line, in list order', () => {
  assert.equal(buildNextStepGroupsPrompt([{ messageId: 'a', items: [TWO] }], translate).text, `${INSTRUCTION}\n2. Review the design first`)
  assert.equal(buildNextStepGroupsPrompt([{ messageId: 'a', items: [THREE, ONE] }], translate).text, `${INSTRUCTION}\n1. Implement the tasks\n3. Run the tests`)
  assert.equal(buildNextStepGroupsPrompt([{ messageId: 'a', items: [] }], translate).text, '')
})

test('buildNextStepGroupsPrompt numbers several messages 1..n so no two lines share a number', () => {
  const built = buildNextStepGroupsPrompt(
    [
      { messageId: 'a', items: [ONE, TWO] },
      { messageId: 'b', items: [THREE] },
    ],
    translate,
  )
  assert.equal(built.lines.get(nextStepKey('b', 3)), '3. Run the tests')
  assert.equal(built.lines.get(nextStepKey('a', 2)), '2. Review the design first')
})

test('reconcileNextStepDraft replaces an unchanged generated prompt with the prompt for the new selection', () => {
  const previous = buildNextStepGroupsPrompt([{ messageId: 'm1', items: [ONE] }], translate).text
  const result = reconcileNextStepDraft({
    draft: previous,
    caret: previous.length,
    generated: { messageId: 'm1', text: previous },
    messageId: 'm1',
    selection: [ONE, TWO],
    added: TWO,
    t: translate,
  })
  assert.equal(result.draft, buildNextStepGroupsPrompt([{ messageId: 'm1', items: [ONE, TWO] }], translate).text)
  assert.equal(result.caret, result.draft.length)
  assert.deepEqual(result.generated, { messageId: 'm1', text: result.draft })
})

test('reconcileNextStepDraft empties the draft when the last selection is removed', () => {
  const previous = buildNextStepGroupsPrompt([{ messageId: 'm1', items: [ONE] }], translate).text
  const result = reconcileNextStepDraft({
    draft: previous,
    caret: previous.length,
    generated: { messageId: 'm1', text: previous },
    messageId: 'm1',
    selection: [],
    added: undefined,
    removed: ONE,
    t: translate,
  })
  assert.equal(result.draft, '')
  assert.equal(result.generated, null)
})

test('reconcileNextStepDraft fills an empty draft with the prompt and puts the caret at its end', () => {
  const result = reconcileNextStepDraft({ draft: '', caret: 0, generated: null, messageId: 'm1', selection: [ONE], added: ONE, t: translate })
  assert.equal(result.draft, `${INSTRUCTION}\n1. Implement the tasks`)
  assert.equal(result.caret, result.draft.length)
  assert.deepEqual(result.generated, { messageId: 'm1', text: result.draft })
})

test('reconcileNextStepDraft adds only the item line to an edited draft that already carries the instruction', () => {
  const draft = `${INSTRUCTION}\n1. Implement the tasks\nMy own line`
  const result = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [ONE, TWO], added: TWO, t: translate })
  assert.equal(result.draft, `${draft}\n2. Review the design first`)
  assert.equal(result.inserted?.instruction, undefined)
})

test('reconcileNextStepDraft adds the instruction once to an edited draft that does not carry it', () => {
  const result = reconcileNextStepDraft({ draft: 'My notes', caret: 8, generated: null, messageId: 'm1', selection: [ONE], added: ONE, t: translate })
  assert.equal(result.draft, `My notes\n${INSTRUCTION}\n1. Implement the tasks`)
  assert.equal(result.inserted?.instruction, INSTRUCTION)
})

test('reconcileNextStepDraft does not duplicate a line that is already in the draft', () => {
  const draft = `${INSTRUCTION}\n2. Review the design first`
  const result = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [TWO], added: TWO, t: translate })
  assert.equal(result.draft, draft)
})

test('reconcileNextStepDraft places a block inserted in the middle of a line after that line', () => {
  const result = reconcileNextStepDraft({ draft: 'first line\nsecond line', caret: 3, generated: null, messageId: 'm1', selection: [TWO], added: TWO, t: translate })
  assert.equal(result.draft, `first line\n${INSTRUCTION}\n2. Review the design first\nsecond line`)
})

test('reconcileNextStepDraft clamps a non-finite caret to the end of the draft', () => {
  const result = reconcileNextStepDraft({ draft: 'Mine', caret: Number.NaN, generated: null, messageId: 'm1', selection: [ONE], added: ONE, t: translate })
  assert.equal(result.draft, `Mine\n${INSTRUCTION}\n1. Implement the tasks`)
})

test('reconcileNextStepDraft keeps CRLF line endings and does not duplicate a CRLF line', () => {
  const draft = `${INSTRUCTION}\r\n1. Implement the tasks`
  const added = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [ONE, TWO], added: TWO, t: translate })
  assert.equal(added.draft, `${draft}\r\n2. Review the design first`)
  const again = reconcileNextStepDraft({ draft: added.draft, caret: added.draft.length, generated: null, messageId: 'm1', selection: [ONE, TWO], added: ONE, t: translate })
  assert.equal(again.draft, added.draft)
})

test('reconcileNextStepDraft recognises the instruction of another language when supportedLanguages names it', () => {
  const zhTranslate = (key, values = {}) => (key === 'chat.nextStep.promptInstruction' && values.lng === 'zh-CN' ? ZH_INSTRUCTION : translate(key, values))
  const draft = `${ZH_INSTRUCTION}\n1. Implement the tasks`
  const withLanguages = reconcileNextStepDraft({
    draft,
    caret: draft.length,
    generated: null,
    messageId: 'm1',
    selection: [ONE, TWO],
    added: TWO,
    supportedLanguages: ['zh-CN'],
    t: zhTranslate,
  })
  assert.equal(withLanguages.draft, `${draft}\n2. Review the design first`)
  assert.equal(withLanguages.inserted?.instruction, undefined)
  // Without the list the Chinese instruction is not known, so the English one is written again.
  const withoutLanguages = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [ONE, TWO], added: TWO, t: zhTranslate })
  assert.equal(withoutLanguages.inserted?.instruction, INSTRUCTION)
})

test('reconcileNextStepDraft removes the exact line of a deselected step and keeps the user text', () => {
  const draft = `${INSTRUCTION}\n1. Implement the tasks\n2. Review the design first\nMine`
  const result = reconcileNextStepDraft({
    draft,
    caret: draft.length,
    generated: null,
    messageId: 'm1',
    selection: [TWO],
    added: undefined,
    removed: ONE,
    allSelection: [TWO],
    t: translate,
  })
  assert.equal(result.draft, `${INSTRUCTION}\n2. Review the design first\nMine`)
  assert.equal(result.unmatched, undefined)
})

test('reconcileNextStepDraft removes the instruction line with the last selected line, and leaves no gap', () => {
  const draft = `Mine\n${INSTRUCTION}\n1. Implement the tasks`
  const result = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [], added: undefined, removed: ONE, t: translate })
  assert.equal(result.draft, 'Mine')
})

test('reconcileNextStepDraft leaves an edited line alone and reports it unmatched', () => {
  const draft = `${INSTRUCTION}\n1. Implement the tasks, edited by me`
  const result = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [], added: undefined, removed: ONE, t: translate })
  assert.equal(result.draft, draft)
  assert.equal(result.unmatched, true)
})

test('reconcileNextStepDraft treats an absent line as nothing to remove, not as unmatched', () => {
  const draft = `${INSTRUCTION}\n2. Review the design first`
  const result = reconcileNextStepDraft({ draft, caret: draft.length, generated: null, messageId: 'm1', selection: [TWO], added: undefined, removed: ONE, t: translate })
  assert.equal(result.draft, draft)
  assert.equal(result.unmatched, undefined)
})

test('reconcileNextStepClear removes several exact blocks and the instruction in one pass, keeping user text', () => {
  const draft = `Mine\n${INSTRUCTION}\n1. Implement the tasks\n2. Review the design first\nAfter`
  const result = reconcileNextStepClear({
    draft,
    caret: draft.length,
    generated: null,
    removals: [
      { messageId: 'm1', item: ONE },
      { messageId: 'm1', item: TWO },
    ],
    groups: [],
    t: translate,
  })
  assert.equal(result.draft, 'Mine\nAfter')
  assert.equal(result.removed, 2)
  assert.equal(result.unmatchedCount, 0)
})

test('reconcileNextStepClear keeps edited blocks and counts them as unmatched', () => {
  const draft = `${INSTRUCTION}\n1. Implement the tasks, edited by me`
  const result = reconcileNextStepClear({
    draft,
    caret: draft.length,
    generated: null,
    removals: [{ messageId: 'm1', item: ONE }],
    groups: [],
    t: translate,
  })
  assert.equal(result.draft, draft)
  assert.equal(result.unmatched, true)
  assert.equal(result.removed, 0)
  assert.equal(result.unmatchedCount, 1)
})

test('reconcileNextStepClear rebuilds an untouched generated draft from what stays selected', () => {
  const previous = buildNextStepGroupsPrompt([{ messageId: 'm1', items: [ONE, TWO] }], translate).text
  const result = reconcileNextStepClear({
    draft: previous,
    caret: previous.length,
    generated: { messageId: 'm1', text: previous },
    removals: [{ messageId: 'm1', item: ONE }],
    groups: [{ messageId: 'm1', items: [TWO] }],
    t: translate,
  })
  assert.equal(result.draft, `${INSTRUCTION}\n2. Review the design first`)
  assert.deepEqual(result.generated, { messageId: 'm1', text: result.draft })
  assert.equal(result.removed, 1)
})

test('a static list item without a selection context is plain markup: no control, no shortcut, no key hint', () => {
  const html = renderToStaticMarkup(withText(h(NextStepStepItem, { messageId: 'm1', step: 1, text: 'Open', attributes: { 'data-step': 'true' } }, 'child')))
  assert.equal(html, '<li class="whitespace-pre-wrap break-words" data-step="true">child</li>')
})

test('a step in a selection context renders a named, pressed control, and the key hint only for steps 1 to 9', () => {
  const value = selectionValue(new Map([['m1', new Set([3])]]))
  const render = (step, text) =>
    renderToStaticMarkup(
      withText(h(NextStepSelectionContext.Provider, { value }, h('ol', null, h(NextStepStepItem, { messageId: 'm1', step, text, attributes: { 'data-step': 'true' } })))),
    )

  const selected = render(3, 'Run  the tests')
  assert.match(selected, /<li class="whitespace-pre-wrap break-words" data-step="true" data-step-control="true" data-step-selected="true" data-step-key="3">/)
  assert.match(selected, /<button type="button" data-step-button="" aria-pressed="true" aria-label="3\. Run the tests" aria-keyshortcuts="Numpad3" title="Numpad 3 selects this step">/)
  assert.match(selected, /<span data-step-key-badge="" aria-hidden="true">3<\/span>/)
  assert.match(selected, /data-step-check=""/)
  assert.doesNotMatch(selected, /data-step-check-hint/)

  const tenth = render(10, 'Beyond nine')
  assert.doesNotMatch(tenth, /aria-keyshortcuts/)
  assert.doesNotMatch(tenth, /data-step-key=/)
  assert.doesNotMatch(tenth, /data-step-key-badge/)
  assert.match(tenth, /aria-pressed="false"/)
  assert.match(tenth, /data-step-check-hint=""/)

  const unnamed = render(11, '')
  assert.match(unnamed, /aria-label="11"/)
})

test('the section keeps its classes and data attributes, and an empty section is marked so', () => {
  const html = renderToStaticMarkup(withText(h(FinalResponseSection, { sectionKey: 'conclusion' }, h('p', null, 'Done.'))))
  // The class string is HTML-escaped by the renderer: `&` becomes `&amp;`, `>` becomes `&gt;`.
  assert.match(html, /^<section data-final-section="conclusion" class="my-3 break-words \[&amp;_ul\]:pl-5 \[&amp;_ol\]:pl-5 rounded-lg bg-primary\/\[0\.07\] px-4 py-3 text-foreground /)
  assert.doesNotMatch(html, /data-final-empty/)
  assert.match(html, /<p>Done\.<\/p>/)
  const empty = renderToStaticMarkup(withText(h(FinalResponseSection, { sectionKey: 'assumptions', empty: true })))
  assert.match(empty, /data-final-empty="true"/)
})

test('the next-step section has no footer without the continuation control, the selection or the dialog', () => {
  const element = (messageId = 'm1') => h(FinalResponseSection, { sectionKey: 'next-step', messageId }, h('p', null, 'Steps'))
  assert.doesNotMatch(renderToStaticMarkup(withText(element())), /next-step-continue/)

  const selectionOnly = h(NextStepSelectionContext.Provider, { value: selectionValue() }, h(SessionContinuationContext.Provider, { value: null }, element()))
  assert.doesNotMatch(renderToStaticMarkup(withText(selectionOnly)), /next-step-continue/)

  const noDialog = h(NextStepSelectionContext.Provider, { value: selectionValue() }, h(SessionContinuationContext.Provider, { value: continuationControl() }, element()))
  assert.doesNotMatch(renderToStaticMarkup(withText(noDialog)), /next-step-continue/)
})

test('the next-step section offers the continuation footer through the app dialog, and passes the loading state to it', () => {
  const wrap = (loading, element) =>
    withText(
      h(
        NextStepSelectionContext.Provider,
        { value: selectionValue() },
        h(
          SessionContinuationContext.Provider,
          { value: continuationControl(loading) },
          h(ContinuationDestinationDialogContext.Provider, { value: FakeDialog }, element),
        ),
      ),
    )
  const element = h(FinalResponseSection, { sectionKey: 'next-step', messageId: 'm1' }, h('p', null, 'Steps'))

  const idle = renderToStaticMarkup(wrap(false, element))
  assert.match(idle, /<div data-final-footer="continue" class="mt-2 flex border-t border-border\/60 pt-2"><div data-fake-dialog="true">/)
  assert.match(idle, /<button type="button" data-testid="next-step-continue" data-footer-button="true" class="inline-flex /)
  assert.match(idle, /Continue in a new session or proposal<\/button>/)
  assert.doesNotMatch(idle, /data-disabled|aria-busy/)

  const running = renderToStaticMarkup(wrap(true, element))
  assert.match(running, /data-disabled="true"/)
  assert.match(running, /aria-busy="true"/)
})

test('the footer is only on the next-step section, and never on a section that is empty', () => {
  const footerFor = (props) =>
    renderToStaticMarkup(
      withText(
        h(
          NextStepSelectionContext.Provider,
          { value: selectionValue() },
          h(
            SessionContinuationContext.Provider,
            { value: continuationControl() },
            h(ContinuationDestinationDialogContext.Provider, { value: FakeDialog }, h(FinalResponseSection, props, h('p', null, 'x'))),
          ),
        ),
      ),
    )
  assert.doesNotMatch(footerFor({ sectionKey: 'assumptions', messageId: 'm1' }), /next-step-continue/)
  assert.doesNotMatch(footerFor({ sectionKey: 'conclusion', messageId: 'm1' }), /next-step-continue/)
  assert.doesNotMatch(footerFor({ sectionKey: 'next-step', messageId: 'm1', empty: true }), /next-step-continue/)
  assert.doesNotMatch(footerFor({ sectionKey: 'next-step' }), /next-step-continue/)
  assert.match(footerFor({ sectionKey: 'next-step', messageId: 'm1' }), /next-step-continue/)
})

test('a destination maps to the kind the continuation request carries', () => {
  assert.equal(targetKindOf({ kind: 'proposal' }), 'proposal')
  assert.equal(targetKindOf({ kind: 'session', textFieldOutput: 'field' }), 'session')
  assert.equal(targetKindOf({ kind: 'preset', presetId: 'review' }), 'hagitask')
})
