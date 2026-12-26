// Batch twenty-two from the web app: the initialization wizard's parts and the language list.
import { click, h, keyDown, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConnectionTestPanel } from '../dist/connection-test-panel.js'
import { LanguageList, LanguageLoadFailure } from '../dist/language-list.js'
import { ModelPicker } from '../dist/model-picker.js'
import { NoCliFallback } from '../dist/no-cli-fallback.js'
import { Tabs } from '../dist/tabs.js'
import { WizardChoiceCard } from '../dist/wizard-choice-card.js'
import { WizardStepShell } from '../dist/wizard-step-shell.js'
import { WizardTabList } from '../dist/wizard-tab-list.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, testId) => root.querySelector(`[data-testid="${testId}"]`)
const slot = (root, name) => root.querySelector(`[data-slot="${name}"]`)

test('a choice card is one radio that selects once', async () => {
  let picks = 0
  const card = (selected) => h(WizardChoiceCard, { label: 'Codex', selected, onSelect: () => picks++ })
  const view = await mount(card(false))
  const button = view.container.querySelector('button')
  await click(button)
  await view.rerender(card(true))
  await click(button)
  assert.equal(picks, 1)
  assert.equal(button.getAttribute('role'), 'radio')
  assert.equal(button.getAttribute('aria-checked'), 'true')
  assert.equal(button.tabIndex, 0)
  await view.unmount()
})

test('the step shell keeps its content while refreshing and offers retry on an error', () => {
  const shell = (props) => render(h(WizardStepShell, { status: 'success', footer: 'Next', ...props }, 'Body'))
  const loading = shell({ status: 'loading', labels: { loading: '载入中' } })
  assert.ok(slot(loading, 'wizard-step-loading'))
  assert.match(loading.textContent, /载入中/)
  assert.equal(slot(loading, 'wizard-step-footer'), null)
  const refreshing = shell({ status: 'refreshing' })
  assert.match(refreshing.textContent, /Refreshing\.\.\.Body/)
  const failed = shell({ status: 'error', error: 'No catalog', onRetry() {} })
  assert.match(failed.querySelector('[role="alert"]').textContent, /This step could not be completedNo catalogRetry/)
  assert.equal(slot(failed, 'wizard-step-footer').textContent, 'Next')
})

test('the step list marks each state, fills the rail and dismisses only when allowed', async () => {
  const calls = []
  const tabs = [
    { id: 'a', title: 'A', state: 'complete', stamp: true, 'data-tour': 'wizard-tab-a' },
    { id: 'b', title: 'B', state: 'pending' },
    { id: 'c', title: 'C', state: 'unknown' },
    { id: 'd', title: 'D', state: 'optional', note: 'Optional' },
  ]
  const list = (props) => h(Tabs, { value: 'b' }, h(WizardTabList, { tabs, activeTab: 'b', segments: [{ id: 'a', complete: true }, { id: 'b', complete: false }], completedCount: 1, totalCount: 2, ...props }))
  const view = await mount(list({ dismissal: { onSnooze: () => calls.push('later'), onDisableAutoOpen: () => calls.push('never') } }))
  const root = view.container
  assert.equal(one(root, 'wizard-tab-a').dataset.tour, 'wizard-tab-a')
  assert.ok(one(root, 'wizard-tab-a').querySelector('.wz-stamp'))
  assert.equal(one(root, 'wizard-tab-b').getAttribute('aria-current'), 'step')
  assert.ok(one(root, 'wizard-tab-b').querySelector('[data-slot="wizard-step-marker-pending"]'))
  assert.ok(one(root, 'wizard-tab-c').querySelector('[data-slot="wizard-step-marker-unknown"]'))
  assert.match(one(root, 'wizard-tab-d').textContent, /DOptional4/)
  assert.equal(root.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '1')
  assert.deepEqual([...root.querySelectorAll('[data-slot="wizard-rail-segment"]')].map((item) => item.dataset.complete), ['true', 'false'])
  for (const button of slot(root, 'wizard-dismissal-actions').querySelectorAll('button')) await click(button)
  assert.deepEqual(calls, ['later', 'never'])
  await view.rerender(list({ busy: true }))
  assert.equal(slot(root, 'wizard-dismissal-actions'), null)
  assert.ok(root.querySelector('[role="status"]'))
  await view.unmount()
})

const languages = [
  { code: 'en-US', nativeLabel: 'English' },
  { code: 'zh-CN', nativeLabel: '中文' },
  { code: 'ja-JP', nativeLabel: '日本語' },
]

test('the listbox moves focus with the arrows and selects only on a click', async () => {
  const picks = []
  const view = await mount(h(LanguageList, { options: languages, value: 'zh-CN', onValueChange: (code) => picks.push(code), autoFocus: true, 'aria-label': 'Language' }))
  const rows = [...view.container.querySelectorAll('[role="option"]')]
  assert.equal(document.activeElement, rows[1])
  assert.deepEqual(rows.map((row) => row.tabIndex), [-1, 0, -1])
  await keyDown(rows[1], 'ArrowDown')
  assert.equal(document.activeElement, rows[2])
  await keyDown(rows[2], 'Home')
  assert.equal(document.activeElement, rows[0])
  assert.deepEqual(picks, [])
  await click(rows[2])
  assert.deepEqual(picks, ['ja-JP'])
  await view.unmount()
})

test('the button list marks the pick and locks while changing; a failure is an alert', () => {
  const root = render(h(LanguageList, { variant: 'buttons', options: languages, value: 'en-US', onValueChange() {}, disabled: true }))
  const buttons = [...root.querySelectorAll('[data-testid="language-option"]')]
  assert.equal(buttons.length, 3)
  assert.ok(buttons.every((button) => button.hasAttribute('disabled')))
  assert.ok(buttons[0].querySelector('svg'))
  assert.equal(root.querySelector('[role="listbox"]'), null)
  assert.equal(render(h(LanguageLoadFailure, null, 'Nope')).querySelector('[role="alert"]').textContent, 'Nope')
})

test('the connection test words each state and allows a run only with a selection', () => {
  const panel = (status, over) => render(h(ConnectionTestPanel, { status, elapsedSeconds: 4, progress: 0.5, probeLimitSeconds: 30, checkedModel: 'opus', reason: null, canRun: true, onRun() {}, onCancel() {}, ...over }))
  assert.match(panel('idle', { canRun: false }).textContent, /Choose a CLI and a model/)
  assert.equal(panel('idle', { canRun: false }).querySelector('button').hasAttribute('disabled'), true)
  assert.equal(panel('running').querySelector('[aria-valuetext]').getAttribute('aria-valuetext'), '4 of 30 seconds')
  assert.match(panel('success').textContent, /opus is available/)
  assert.match(panel('error', { reason: 'no key' }).textContent, /Reason: no key/)
  assert.match(panel('error').textContent, /unhealthy result/)
  assert.match(panel('timeout').textContent, /timed out/)
})

test('the model picker waits for a CLI, then picks a model or a custom one', async () => {
  const calls = []
  const models = [{ id: 'o', name: 'Opus', value: 'claude-opus' }]
  const picker = (props) => h(ModelPicker, {
    cliSelected: true, models, filteredModels: models, mode: 'existing', selectedModelId: 'o', query: '', customModel: '',
    onModeChange: (mode) => calls.push(mode), onModelSelect: (id) => calls.push(id), onQueryChange() {}, onCustomChange() {}, ...props,
  })
  assert.match(render(picker({ cliSelected: false })).textContent, /Choose a detected CLI first/)
  const view = await mount(picker())
  assert.match(view.container.textContent, /claude-opusOpus/)
  await click(view.container.querySelector('#wizard-hagicoder-model-custom'))
  assert.deepEqual(calls, ['custom'])
  await view.rerender(picker({ models: [], filteredModels: [] }))
  assert.equal(view.container.querySelector('input').disabled, true)
  assert.match(view.container.textContent, /No compatible models/)
  await view.unmount()
})

test('without a CLI the app can open the install guides itself', async () => {
  const calls = []
  const view = await mount(h(NoCliFallback, {
    installGuides: [{ id: 'claude', label: 'Claude', url: 'https://example.com/claude' }],
    redetecting: false,
    onRedetect: () => calls.push('redetect'),
    onSkip: () => calls.push('skip'),
    onGuideClick: (event, url) => {
      event.preventDefault()
      calls.push(url)
    },
  }))
  const link = view.container.querySelector('a[data-cli-id="claude"]')
  assert.equal(link.getAttribute('rel'), 'noopener noreferrer')
  await click(link)
  for (const button of view.container.querySelectorAll('button')) await click(button)
  assert.deepEqual(calls, ['https://example.com/claude', 'redetect', 'skip'])
  await view.rerender(h(NoCliFallback, { installGuides: [], redetecting: true, onRedetect() {}, onSkip() {} }))
  assert.equal(slot(view.container, 'hagicoder-install-guides'), null)
  assert.equal(view.container.querySelector('button').disabled, true)
  await view.unmount()
})
