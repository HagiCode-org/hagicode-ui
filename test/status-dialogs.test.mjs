// Batch eight from the web app: status lines, error fallbacks, the startup screens and four confirmations.
import { act, click, fire, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BlockedActionDialog } from '../dist/blocked-action-dialog.js'
import { DiscardChangesDialog } from '../dist/discard-changes-dialog.js'
import { ErrorFallback, PartitionErrorFallback, StatusBarErrorFallback } from '../dist/error-fallback.js'
import { RebaseDialog } from '../dist/rebase-dialog.js'
import { StartupFailure, StartupWaiting } from '../dist/startup-status.js'
import { LoadingStatus, RetryNotice, StatusNotice, TitledEmpty } from '../dist/status-notice.js'
import { TabErrorFallback } from '../dist/tab-error-fallback.js'
import { TypeToConfirmDialog } from '../dist/type-to-confirm-dialog.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const buttons = () => [...document.querySelectorAll('button')]
const button = (text) => buttons().find((candidate) => candidate.textContent.trim() === text)

async function typeInto(input, value) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
}

test('the loading line and the notices announce themselves, and an error is an alert', () => {
  const loading = render(h(LoadingStatus, { label: 'Reading', spinnerLabel: 'Busy' })).firstElementChild
  assert.equal(loading.getAttribute('role'), 'status')
  assert.equal(loading.getAttribute('aria-live'), 'polite')
  assert.equal(loading.querySelector('svg').getAttribute('aria-label'), 'Busy')
  assert.equal(loading.textContent, 'Reading')

  assert.equal(render(h(StatusNotice, { tone: 'warning' }, 'Old data')).firstElementChild.getAttribute('role'), 'status')
  const failed = render(h(RetryNotice, { message: 'No answer', onRetry: () => {} })).firstElementChild
  assert.equal(failed.getAttribute('role'), 'alert')
  assert.equal(failed.textContent, 'No answerRetry')
  assert.equal(render(h(TitledEmpty, { title: 'Nothing', description: 'Yet' })).textContent, 'NothingYet')
})

test('the fallbacks retry, and show the stack only when the app asks for it', async () => {
  assert.equal(render(h(ErrorFallback, { onRetry: () => {}, stack: 'at x' })).querySelector('details'), null)
  const calls = []
  const view = await mount(
    h('div', null, h(ErrorFallback, { showDetails: true, stack: 'at x', onCopy: () => calls.push('copy'), onRetry: () => calls.push('view') }), h(StatusBarErrorFallback, { retryLabel: 'Again', onReset: () => calls.push('bar') })),
  )
  assert.equal(view.container.querySelector('pre').textContent, 'at x')
  await click(button('Copy error'))
  await click(button('Retry'))
  await click(button('Again'))
  assert.deepEqual(calls, ['copy', 'view', 'bar'])
  await view.unmount()
  assert.equal(render(h(PartitionErrorFallback, {})).querySelector('button'), null)
})

test('the tab card opens its technical details on demand', async () => {
  const Icon = (props) => h('svg', props)
  assert.equal(render(h(TabErrorFallback, { tabIcon: Icon, onRetry: () => {} })).querySelectorAll('button').length, 1)
  const view = await mount(h(TabErrorFallback, { tabIcon: Icon, details: 'stack here', onRetry: () => {} }))
  assert.equal(view.container.querySelector('pre'), null)
  await click(button('Technical details'))
  assert.equal(view.container.querySelector('pre').textContent, 'stack here')
  await view.unmount()
})

test('the startup screens say what is happening and lock both actions while retrying', () => {
  assert.doesNotMatch(render(h(StartupWaiting, { slow: false })).innerHTML, /animate-spin/)
  assert.match(render(h(StartupWaiting, { slow: true })).innerHTML, /motion-reduce:animate-none/)
  const failure = render(h(StartupFailure, { message: 'Failed to fetch', retrying: true, onRetry: () => {}, onReload: () => {} }))
  assert.equal(failure.querySelectorAll('button[disabled]').length, 2)
  assert.equal(failure.querySelector('[data-testid="startup-details"]').textContent, 'Failed to fetch')
  assert.equal(render(h(StartupFailure, { retrying: false, onRetry: () => {}, onReload: () => {} })).querySelector('details'), null)
  const ids = (testIds) => [...render(h(StartupFailure, { message: 'x', retrying: false, onRetry: () => {}, onReload: () => {}, testIds })).querySelectorAll('[data-testid]')].map((node) => node.dataset.testid)
  assert.deepEqual(ids(), ['startup-retry', 'startup-reload', 'startup-details'])
  assert.deepEqual(ids({ retry: 'a', reload: 'b', details: 'c' }), ['a', 'b', 'c'])
})

test('discarding changes confirms or keeps editing, and closes either way', async () => {
  const calls = []
  const view = await mount(h(DiscardChangesDialog, { open: true, onOpenChange: (open) => calls.push(open), onConfirm: () => calls.push('discard'), onCancel: () => calls.push('keep') }))
  await click(button('Discard'))
  assert.deepEqual(calls.slice(0, 2), ['discard', false])
  calls.length = 0
  await click(button('Cancel'))
  assert.equal(calls[0], 'keep')
  await view.unmount()
})

test('the typed confirmation stays shut until the name matches, and forgets it when closed', async () => {
  let confirmed = 0
  let closed = 0
  const props = { open: true, confirmValue: 'orbit', onClose: () => closed++, onConfirm: () => confirmed++, title: 'Delete?', description: 'All of it', consequencesTitle: 'Removes', consequences: ['Sessions'] }
  const view = await mount(h(TypeToConfirmDialog, props))
  const field = () => document.querySelector('input')
  assert.equal(button('Delete').disabled, true)
  await keyDown(field(), 'Enter')
  assert.equal(confirmed, 0)
  await typeInto(field(), ' orbit ')
  assert.equal(button('Delete').disabled, false)
  await keyDown(field(), 'Enter')
  assert.equal(confirmed, 1)
  assert.equal(document.querySelector('label').htmlFor, field().id)

  await view.rerender(h(TypeToConfirmDialog, { ...props, busy: true }))
  assert.equal(field().disabled, true)
  assert.equal(button('Cancel').disabled, true)
  await keyDown(field(), 'Escape')
  assert.equal(closed, 0)

  await view.rerender(h(TypeToConfirmDialog, { ...props, open: false }))
  await view.rerender(h(TypeToConfirmDialog, props))
  await settle()
  assert.equal(field().value, '')
  await view.unmount()
})

test('the blocked action lists what is in the way', async () => {
  let closed = 0
  const view = await mount(h(BlockedActionDialog, { open: true, onClose: () => closed++, title: 'Blocked', description: 'Archive first', items: [{ id: 'a', title: 'One', reference: '#1', date: 'today', status: 'running' }] }))
  const dialog = document.querySelector('[role="dialog"]')
  assert.match(dialog.textContent, /One#1•today•running/)
  await click(buttons().find((candidate) => candidate.textContent === 'Close' && candidate.dataset.variant === 'outline'))
  assert.equal(closed, 1)
  await view.unmount()
})

test('a rebase is blocked by a dirty tree, a missing branch or a run in progress', async () => {
  const base = { open: true, onOpenChange: () => {}, onConfirm: () => {}, currentBranch: 'topic', targetBranch: null, isDirty: false, isSubmitting: false }
  const view = await mount(h(RebaseDialog, base))
  assert.equal(button('Rebase').disabled, false)
  assert.match(document.body.textContent, /Not set.*The working tree is clean/)
  await view.rerender(h(RebaseDialog, { ...base, isDirty: true, message: { type: 'error', text: 'Rejected' } }))
  assert.equal(button('Rebase').disabled, true)
  assert.match(document.body.textContent, /uncommitted changes.*Rejected/)
  await view.rerender(h(RebaseDialog, { ...base, currentBranch: null }))
  assert.equal(button('Rebase').disabled, true)
  await view.rerender(h(RebaseDialog, { ...base, isSubmitting: true }))
  assert.equal(button('Rebasing…').disabled, true)
  await view.unmount()
})
