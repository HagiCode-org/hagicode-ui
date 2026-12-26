// Batch ten from the web app: the session row, its status pill, the list's header, rail and states.
import { click, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProposalNameInfo } from '../dist/proposal-name-info.js'
import { SessionListCollapsed } from '../dist/session-list-collapsed.js'
import { SessionListHeader } from '../dist/session-list-header.js'
import { SessionListItem, sessionRowKeyAction } from '../dist/session-list-item.js'
import { SessionListEmptyState, SessionListErrorState } from '../dist/session-list-states.js'
import { StatusPill } from '../dist/session-status-pill.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)

test('the pill keeps its label as a title and shows a dot only without an icon', () => {
  const pill = render(h(StatusPill, { label: 'Done', toneClass: 'tone' })).firstElementChild
  assert.equal(pill.title, 'Done')
  assert.ok(pill.classList.contains('tone'))
  assert.equal(pill.children.length, 2)
  assert.equal(render(h(StatusPill, { label: 'Run', toneClass: '', icon: h('svg') })).querySelector('[aria-hidden].rounded-full'), null)
})

test('the list states offer their action only when the app can act', async () => {
  assert.equal(render(h(SessionListEmptyState, {})).querySelector('button'), null)
  const calls = []
  const view = await mount(h('div', null, h(SessionListEmptyState, { onAction: () => calls.push('create') }), h(SessionListErrorState, { error: 'boom', onRetry: () => calls.push('retry') })))
  await click($('session-list-empty-create'))
  await click([...view.container.querySelectorAll('button')].at(-1))
  assert.deepEqual(calls, ['create', 'retry'])
  assert.match(view.container.textContent, /boom/)
  await view.unmount()
  assert.doesNotMatch(render(h(SessionListErrorState, { variant: 'banner' })).firstElementChild.className, /py-4/)
})

test('the proposal name row hides a blank name and swaps the copy button once copied', () => {
  assert.equal(renderToStaticMarkup(h(ProposalNameInfo, { proposalName: '  ', isCopied: false, onCopy: () => {} })), '')
  const button = (isCopied) => render(h(ProposalNameInfo, { proposalName: ' a ', isCopied, onCopy: () => {} })).querySelector('button')
  assert.equal(button(false).title, 'Copy name')
  assert.equal(button(true).title, 'Copied')
  assert.match(button(true).className, /bg-green-600/)
  const code = (testId) => render(h(ProposalNameInfo, { proposalName: 'a', isCopied: false, onCopy: () => {}, testId })).querySelector('code')
  assert.equal(code(undefined).dataset.testid, 'proposal-name')
  assert.equal(code('app-name').dataset.testid, 'app-name')
})

test('the rail rings by running, then completed, then active, and reports the picked id', async () => {
  const picked = []
  const item = (id, extra) => ({ id, title: id, ariaLabel: id, isActive: false, icon: h('svg'), ...extra })
  const view = await mount(
    h(SessionListCollapsed, { items: [item('run', { isActive: true, isRunning: true }), item('done', { isRecentlyCompleted: true }), item('idle', { color: 'red' })], onExpand: () => picked.push('expand'), onSelect: (id) => picked.push(id) }),
  )
  const row = (id) => view.container.querySelector(`button[aria-label="${id}"]`)
  assert.match(row('run').getAttribute('style'), /--status-success/)
  assert.match(row('done').getAttribute('style'), /--ai-queued/)
  assert.equal(row('idle').getAttribute('style'), null)
  assert.match(row('idle').querySelector('div + div').getAttribute('style'), /border-color: red/)
  await click(row('done'))
  await click(view.container.querySelector('button[aria-label="Expand list"]'))
  assert.deepEqual(picked, ['done', 'expand'])
  await view.unmount()
})

test('the header draws the summary and the collapse button only when it has them', async () => {
  const bare = render(h(SessionListHeader, {})).firstElementChild
  assert.deepEqual([bare.dataset.board, bare.dataset.summaryActive, bare.querySelector('button'), bare.querySelector('h2')], ['false', 'false', null, null])
  const view = await mount(h(SessionListHeader, { title: 'Sessions', isBoard: true, summary: 'three', summaryKey: '1', onCollapse: () => {} }))
  await settle()
  assert.equal($('session-list-header-summary').dataset.pulse, 'true')
  assert.ok(view.container.querySelector('button[aria-label="Collapse list"]'))
  await view.unmount()
  const named = render(h(SessionListHeader, { summary: 'three', summaryTestId: 'app-summary' }, h('i'))).firstElementChild
  assert.ok(named.querySelector('[data-testid="app-summary"]'))
  // The app marks the button groups to be drawn compact; no test id is read for style.
  assert.match(named.firstElementChild.className, /\[&_\[data-header-button-group\]_button\]:size-7/)
  assert.doesNotMatch(named.firstElementChild.className, /data-testid/)
  const css = readFileSync(new URL('../session-list-header.css', import.meta.url), 'utf8')
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.doesNotMatch(css, /infinite/)
})

test('a row opens with a click, Enter or Space, asks for its menu from the keyboard, and toggles in selection mode', async () => {
  const calls = []
  const props = { sessionId: 's', ariaLabel: 'Session s', title: 'Title', onClick: () => calls.push('open'), onContextMenu: () => calls.push('menu'), 'data-tour': 'session-s', projectName: 'p', status: h('span', null, 'ok'), quota: 'suspended' }
  const view = await mount(h(SessionListItem, props))
  const card = () => view.container.querySelector('[role="listitem"]')
  assert.equal(card().dataset.tour, 'session-s')
  assert.equal(card().dataset.sessionCardId, 's')
  await click(card())
  await keyDown(card(), 'Enter')
  await keyDown(card(), ' ')
  await keyDown(card(), 'F10', { shiftKey: true })
  await keyDown($('session-item-actions'), 'Enter')
  assert.deepEqual(calls, ['open', 'open', 'open', 'menu'])
  assert.match($('session-quota-badge-suspended').textContent, /Suspended/)

  calls.length = 0
  await view.rerender(h(SessionListItem, { ...props, selectionMode: true, selection: { label: 'Select s', checked: false, onToggle: () => calls.push('toggle') } }))
  assert.equal($('session-item-actions'), null)
  await click(card())
  await click(view.container.querySelector('[role="checkbox"]'))
  assert.deepEqual(calls, ['toggle', 'toggle'])
  await view.unmount()
  assert.equal(sessionRowKeyAction('F10'), null)
  assert.equal(sessionRowKeyAction('ContextMenu'), 'menu')
})
