// Presentational controls moved from the web app: the markup a caller relies on, rendered without a DOM.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ACTION_EMPHASIS_EDGE_CLASS_NAME, ACTION_EMPHASIS_SHEEN_CLASS_NAME } from '../dist/action-emphasis.js'
import { ActionEmptyState } from '../dist/action-empty-state.js'
import { FieldRow } from '../dist/field-row.js'
import { FieldsetCard } from '../dist/fieldset-card.js'
import { SelectField } from '../dist/select-field.js'
import { SettingsPageHeader } from '../dist/settings-page-header.js'
import { SkillIcon } from '../dist/skill-icon.js'
import { TextField } from '../dist/text-field.js'

test('the settings header renders its description, and its actions only when given', () => {
  const bare = renderToStaticMarkup(h(SettingsPageHeader, { description: 'Saved on this device.' }))
  assert.match(bare, /<p class="[^"]*text-muted-foreground">Saved on this device\.<\/p>/)
  assert.doesNotMatch(bare, /shrink-0 flex-wrap items-center gap-2/)
  const withActions = renderToStaticMarkup(h(SettingsPageHeader, { description: 'x', actions: h('button', null, 'Save') }))
  assert.match(withActions, /gap-2"><button>Save<\/button><\/div>/)
})

test('a skill shows its picture as decorative, or its letters when it has none', () => {
  const picture = renderToStaticMarkup(h(SkillIcon, { name: 'docker', icon: 'data:image/avif;base64,AAAA' }))
  assert.match(picture, /<img src="data:image\/avif;base64,AAAA" alt="" aria-hidden="true" draggable="false" data-slot="skill-icon"/)
  const letters = renderToStaticMarkup(h(SkillIcon, { name: 'go testing' }))
  assert.doesNotMatch(letters, /<img/)
  assert.match(letters, /data-letter-avatar="GT"/)
  assert.match(renderToStaticMarkup(h(SkillIcon, { name: 'docker', icon: 'x', slot: 'my-slot' })), /data-slot="my-slot"/)
})

test('an empty state shows its title, and an action only with both its label and its handler', () => {
  const html = renderToStaticMarkup(h(ActionEmptyState, { icon: 'i', title: 'Nothing yet', description: 'Add one.', actionLabel: 'Add', secondaryActionLabel: 'Later' }))
  assert.match(html, /Nothing yet/)
  assert.match(html, /min-h-\[240px\]/)
  assert.doesNotMatch(html, />Add</)
  const full = renderToStaticMarkup(h(ActionEmptyState, { icon: 'i', title: 't', description: 'd', actionLabel: 'Add', onAction: () => {} }))
  assert.match(full, />Add</)
  assert.doesNotMatch(full, />Later</)
})

test('a field row links its label and its error to the control', () => {
  const html = renderToStaticMarkup(h(FieldRow, { id: 'port', label: 'Port', error: 'Too big', hint: 'ignored' }, h('input', { id: 'port' })))
  assert.match(html, /<label[^>]*for="port"[^>]*>Port<\/label>/)
  assert.match(html, /<p id="port-error" class="[^"]*text-destructive" role="alert">Too big<\/p>/)
  assert.doesNotMatch(html, /ignored/)
  assert.match(renderToStaticMarkup(h(FieldRow, { id: 'a', label: 'A', hint: 'Shown.' }, h('input'))), /<p class="text-xs text-muted-foreground">Shown\.<\/p>/)
})

test('a text field marks an invalid value and points at its error', () => {
  const invalid = renderToStaticMarkup(h(TextField, { id: 'name', label: 'Name', value: 'x'.repeat(21), error: 'Too long', onChange: () => {} }))
  assert.match(invalid, /data-field="name"/)
  assert.match(invalid, /aria-invalid="true"/)
  assert.match(invalid, /aria-describedby="name-error"/)
  const valid = renderToStaticMarkup(h(TextField, { id: 'name', label: 'Name', value: 'ok', onChange: () => {} }))
  assert.doesNotMatch(valid, / aria-invalid="| aria-describedby="/)
  assert.match(valid, /type="text"/)
})

test('a select field keeps its options and marks the control', () => {
  const html = renderToStaticMarkup(h(SelectField, { id: 'zone', label: 'Zone', value: 'UTC', onChange: () => {} }, h('option', { value: 'UTC' }, 'UTC')))
  assert.match(html, /<select[^>]*data-field="zone"[^>]*>/)
  assert.match(html, /<option value="UTC"[^>]*>UTC<\/option>/)
})

test('a fieldset card names its group with a legend', () => {
  const html = renderToStaticMarkup(h(FieldsetCard, { title: 'Firing' }, h('span', null, 'inside')))
  assert.match(html, /^<fieldset class="[^"]*border-border\/70[^"]*"><legend class="[^"]*">Firing<\/legend><span>inside<\/span><\/fieldset>$/)
})

test('the emphasis classes keep their hover and focus hooks', () => {
  assert.match(ACTION_EMPHASIS_EDGE_CLASS_NAME, /group-hover\/emphasis:opacity-80/)
  assert.match(ACTION_EMPHASIS_SHEEN_CLASS_NAME, /group-hover\/button:translate-x-\[220%\]/)
})
