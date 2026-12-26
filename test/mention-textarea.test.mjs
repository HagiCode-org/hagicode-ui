// The composer textarea moved from the web app: atomic `@` mentions, the picker slot, caret insertion and IME.
import { act, click, fire, h, keyDown, mount, settle, type } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRef, useState } from 'react'
import { MentionTextarea } from '../dist/mention-textarea.js'
import { applyMentionTextEdit, insertMentionToken, normalizeMentionTokens, removeMentionTokenAtCursor, shouldOpenMentionPickerAtCursor, sortMentionTokens } from '../dist/mention-tokens.js'

const token = (id, displayValue, start) => ({ id, displayValue, range: { start, end: start + displayValue.length + 1 } })

test('the picker opens only after nothing, whitespace or an invisible character', () => {
  for (const text of ['', 'x ', 'x\n', 'x\t', 'x\u3000', 'x\u00a0', 'x\u200b', 'x\ufeff', 'x\u00ad']) assert.equal(shouldOpenMentionPickerAtCursor(text, text.length), true, JSON.stringify(text))
  for (const text of ['a', '7', '中', '𠮷', 'e\u0301', 'x,', 'x。', 'x_', 'x@', 'x😀']) assert.equal(shouldOpenMentionPickerAtCursor(text, text.length), false, text)
  assert.equal(shouldOpenMentionPickerAtCursor('a b', 1), false)
  assert.equal(shouldOpenMentionPickerAtCursor('a b', 2), true)
})

test('tokens follow their text: moved, assigned in order, or dropped', () => {
  assert.deepEqual(normalizeMentionTokens('XX see @a.ts', [token('t', 'a.ts', 4)])[0].range, { start: 7, end: 12 })
  assert.deepEqual(normalizeMentionTokens('nothing', [token('t', 'a.ts', 4)]), [])
  assert.deepEqual(normalizeMentionTokens('@a and @a', [token('two', 'a', 200), token('one', 'a', 100)]).map((t) => [t.id, t.range.start]), [['one', 0], ['two', 7]])
  assert.deepEqual(sortMentionTokens([token('b', 'b', 9), token('a', 'a', 0)]).map((t) => t.id), ['a', 'b'])
})

test('an edit removes every token it touches whole and shifts the ones after it', () => {
  const touched = applyMentionTextEdit({ value: '@a @b @c', tokens: [token('c', 'c', 6), token('b', 'b', 3), token('a', 'a', 0)], selectionStart: 5, selectionEnd: 1, replacementText: '' })
  assert.equal(touched.value, ' @c')
  assert.deepEqual(touched.tokens.map((t) => [t.id, t.range]), [['c', { start: 1, end: 3 }]])
  const inside = applyMentionTextEdit({ value: '@abc rest', tokens: [token('t', 'abc', 0)], selectionStart: 2, selectionEnd: 2, replacementText: 'X' })
  assert.deepEqual([inside.value, inside.tokens, inside.caretPosition], ['X rest', [], 1])
  assert.equal(applyMentionTextEdit({ value: 'abcdef', tokens: [], selectionStart: 99, selectionEnd: 3, replacementText: '!' }).value, 'abc!')
})

test('inserting a token keeps its own fields, and a caret at a token edge is not inside it', () => {
  const result = insertMentionToken({ value: '@old', tokens: [token('old', 'old', 0)], token: { id: 'new', displayValue: 'b', path: '/b' }, selectionStart: 4, selectionEnd: 4 })
  assert.equal(result.value, '@old@b')
  assert.deepEqual(result.tokens.map((t) => t.id), ['old', 'new'])
  assert.deepEqual(result.tokens[1], { id: 'new', displayValue: 'b', path: '/b', range: { start: 4, end: 6 } })
  assert.equal(result.caretPosition, 6)
})

test('backspace and delete remove the token they are against, and nothing at its far edge', () => {
  const at = (cursorPosition, direction) => removeMentionTokenAtCursor({ value: 'see @a.ts end', tokens: [token('t', 'a.ts', 4)], cursorPosition, direction })
  assert.equal(at(9, 'backward').value, 'see  end')
  assert.equal(at(4, 'forward').value, 'see  end')
  assert.equal(at(4, 'backward'), null)
  assert.equal(at(9, 'forward'), null)
})

/** A field over app state, with a picker that exposes what it was given. */
function Field({ initial = '', textareaRef, onPicker, ...props }) {
  const [value, setValue] = useState(initial)
  return h(MentionTextarea, {
    value,
    onChange: setValue,
    ref: textareaRef,
    renderPicker: (picker) => {
      onPicker?.(picker)
      return picker.open ? h('button', { type: 'button', 'data-mode': picker.mode, 'data-query': picker.query, onClick: () => picker.onSelect({ id: 'm', displayValue: 'a.ts' }) }, 'pick') : null
    },
    ...props,
  })
}

async function field(props) {
  const ref = createRef()
  let picker
  const view = await mount(h(Field, { textareaRef: ref, onPicker: (next) => (picker = next), ...props }))
  const textarea = view.container.querySelector('textarea')
  textarea.setSelectionRange(textarea.value.length, textarea.value.length)
  return { view, textarea, ref, picker: () => picker }
}

test('the ref is the textarea itself, with the handle on it', async () => {
  const { view, textarea, ref } = await field()
  assert.equal(ref.current, textarea)
  for (const method of ['openPicker', 'insertTextAtCursor', 'dispatchSubmitShortcut', 'getMentionSnapshot', 'clearMentionTokens']) assert.equal(typeof ref.current[method], 'function', method)
  await view.unmount()
})

test('typing @ opens the picker only where a mention can start', async () => {
  for (const [initial, open] of [['draft', false], ['草稿', false], ['draft,', false], ['draft ', true], ['draft\n', true], ['', true]]) {
    const { view, textarea, picker } = await field({ initial })
    await keyDown(textarea, '@')
    assert.equal(picker().open, open, JSON.stringify(initial))
    await view.unmount()
  }
})

test('an input method composing keeps @ from opening the picker', async () => {
  const { view, textarea, picker } = await field()
  await fire(textarea, new window.CompositionEvent('compositionstart', { bubbles: true }))
  await keyDown(textarea, '@')
  await type(textarea, '@')
  assert.equal(picker().open, false)
  await fire(textarea, new window.CompositionEvent('compositionend', { bubbles: true }))
  await type(textarea, '')
  await keyDown(textarea, '@')
  assert.equal(picker().open, true)
  await view.unmount()
})

test('a picked mention replaces the typed @, counts, and backspace takes it out whole', async () => {
  const counts = []
  const { view, textarea, ref, picker } = await field({ onMentionCountChange: (count) => counts.push(count) })
  await type(textarea, 'see @')
  assert.equal(picker().open, true)
  await type(textarea, 'see @a.')
  assert.equal(picker().query, 'a.')
  await type(textarea, 'see @')
  await click(view.container.querySelector('button'))
  await settle()
  assert.equal(textarea.value, 'see @a.ts')
  assert.deepEqual(ref.current.getMentionSnapshot().tokens, [{ id: 'm', displayValue: 'a.ts', range: { start: 4, end: 9 } }])
  assert.equal(counts.at(-1), 1)
  textarea.setSelectionRange(9, 9)
  const event = await keyDown(textarea, 'Backspace')
  assert.equal(event.defaultPrevented, true)
  assert.equal(textarea.value, 'see ')
  assert.equal(counts.at(-1), 0)
  await view.unmount()
})

test('Escape returns focus to the textarea; another close leaves focus where it is', async () => {
  const { view, textarea, picker } = await field()
  const outside = document.body.appendChild(document.createElement('button'))
  for (const [reason, focused] of [['escape', () => textarea], [undefined, () => outside]]) {
    await keyDown(textarea, '@')
    outside.focus()
    await act(async () => picker().onClose(reason))
    await settle()
    assert.equal(picker().open, false)
    assert.equal(document.activeElement, focused())
  }
  outside.remove()
  await view.unmount()
})

test('text from elsewhere goes in at the caret, and openPicker adds the @ for the mode asked for', async () => {
  const { view, textarea, ref, picker } = await field({ initial: 'ab' })
  textarea.setSelectionRange(1, 1)
  let inserted
  await act(async () => (inserted = ref.current.insertTextAtCursor('-')))
  await settle()
  assert.equal(inserted, 'a-b')
  assert.equal(textarea.value, 'a-b')
  assert.equal(ref.current.getMentionSnapshot().value, 'a-b')
  await act(async () => ref.current.openPicker('phrases'))
  await settle()
  assert.equal(textarea.value, 'a-@b')
  assert.equal(picker().mode, 'phrases')
  await act(async () => ref.current.openPicker('phrases'))
  assert.equal(textarea.value, 'a-@b')
  await view.unmount()
})

test('the submit shortcut runs the key handler with Enter, with the modifier when asked', async () => {
  const keys = []
  const { view, ref } = await field({ onKeyDown: (event) => keys.push([event.key, event.ctrlKey, event.metaKey, event.nativeEvent.isComposing]) })
  await act(async () => ref.current.dispatchSubmitShortcut())
  await act(async () => ref.current.dispatchSubmitShortcut('ctrl-enter'))
  assert.deepEqual(keys, [['Enter', false, false, false], ['Enter', true, true, false]])
  await view.unmount()
})

test('a controlled picker is the caller’s to open, and data attributes reach the textarea', async () => {
  const states = []
  const { view, textarea, picker } = await field({ pickerOpen: false, onPickerChange: (state) => states.push(state), 'data-tour': 'composer-input' })
  await keyDown(textarea, '@')
  assert.equal(picker().open, false)
  assert.equal(states.at(-1).open, true)
  assert.equal(states.at(-1).mode, 'all')
  assert.equal(textarea.dataset.tour, 'composer-input')
  await view.unmount()
})
