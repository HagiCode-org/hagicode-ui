// The views of the send queue: the trigger, the list, the steer badge, the mode badge and the waiting state.
import { click, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ModeBadge } from '../dist/conversation/mode-badge.js'
import { QueuePopover } from '../dist/conversation/queue-popover.js'
import { buildQueueRowKeys } from '../dist/conversation/queue-row-motion.js'
import { formatDueTime, formatQueuedTime } from '../dist/conversation/queue-time.js'
import { QueueTrigger } from '../dist/conversation/queue-trigger.js'
import { ConversationQueuedEmptyState } from '../dist/conversation/queued-empty-state.js'
import { readSteerState, SteerStateBadge } from '../dist/conversation/steer-state-badge.js'
import { UiTextProvider } from '../dist/ui-text.js'

const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)
const $$ = (testId) => [...document.querySelectorAll(`[data-testid="${testId}"]`)]

test('row keys follow the message, not its place', () => {
  const keys = buildQueueRowKeys([{ id: 'a' }, { fallback: 'x' }, { fallback: 'x' }], (row) => ({ id: row.id, fallback: row.fallback }))
  assert.deepEqual(keys.map((entry) => entry.key), ['id:a', 'fb:x', 'fb:x#1'])
})

test('queue times read as minutes, hours, then a date', () => {
  const now = Date.parse('2026-05-02T12:00:00Z')
  const t = (key, values) => `${key}:${values?.count ?? ''}`
  assert.equal(formatQueuedTime('2026-05-02T11:59:30Z', t, now), 'chat.queue.justNow:')
  assert.equal(formatQueuedTime('2026-05-02T11:55:00Z', t, now), 'chat.queue.minutesAgo:5')
  assert.equal(formatQueuedTime('2026-05-02T09:00:00Z', t, now), 'chat.queue.hoursAgo:3')
  assert.equal(formatDueTime(null), '')
  assert.equal(formatDueTime('nonsense'), '')
})

test('the list shows what goes next, cancels, steers and keeps scheduled messages apart', async () => {
  const calls = []
  const pending = buildQueueRowKeys(['first', 'second'], (row) => ({ id: row, fallback: row }))
  const view = await mount(
    h(
      QueuePopover,
      {
        open: true,
        onOpenChange: (open) => calls.push(`open ${open}`),
        count: 2,
        pending,
        steerAvailable: true,
        describePending: (row, index) => ({
          content: row,
          editing: index === 0,
          queuedAt: new Date().toISOString(),
          onCancel: () => calls.push(`cancel ${row}`),
          onSteer: () => calls.push(`steer ${row}`),
          steerDisabled: row === 'second',
          steerIneligible: row === 'second',
        }),
        scheduled: [{ id: '', content: '', editing: false, dueAtUtc: '2026-05-02T12:00:00Z', onCancel: () => calls.push('never') }],
      },
      h(QueueTrigger, { count: 2, label: 'Queued 2' }),
    ),
  )
  await settle()

  const rows = $$('queue-popover-item')
  assert.deepEqual(rows.map((row) => row.dataset.position), ['next', 'later'])
  assert.match(rows[0].textContent, /Next.*Edit.*Just now.*first/)
  assert.match(rows[1].textContent, /#2.*Chat/)
  assert.ok($('queue-popover-pending-heading'))
  assert.match($('queue-popover-scheduled-item').textContent, /\(no content\)/)
  assert.equal($('queue-popover-scheduled-item').querySelector('button').disabled, true)

  const steers = $$('queue-steer-button')
  assert.deepEqual(steers.map((button) => button.disabled), [false, true])
  assert.equal(rows[1].querySelector('p[data-testid="queue-steer-reason"]').id, steers[1].getAttribute('aria-describedby'))
  await click(steers[0])
  await click($$('queue-cancel-button')[1])
  await click(document.querySelector('[aria-label="Close"]'))
  assert.deepEqual(calls, ['steer first', 'cancel second', 'open false'])
  await view.unmount()
})

test('an empty queue says so', async () => {
  const view = await mount(h(QueuePopover, { open: true, onOpenChange: () => undefined, count: 0, pending: [], describePending: () => null }, h(QueueTrigger, { count: 0, label: 'Queued 0' })))
  await settle()
  assert.equal($('queue-popover-empty').textContent, 'No messages in queue')
  await view.unmount()
})

test('the trigger rolls its count only after it changes', async () => {
  const view = await mount(h(QueueTrigger, { count: 1, label: 'Queued 1', joined: true }))
  assert.equal($('queue-count').dataset.roll, undefined)
  assert.equal(view.container.querySelector('button').dataset.joined, 'true')
  await view.rerender(h(QueueTrigger, { count: 2, label: 'Queued 2' }))
  assert.equal($('queue-count').dataset.roll, 'up')
  await view.unmount()
})

test('a steer state shows only when known, in the app words', async () => {
  assert.equal(readSteerState({ steerState: 'delivered' }), 'delivered')
  assert.equal(readSteerState({ steerState: 'other' }), null)
  assert.equal(readSteerState(null), null)
  const view = await mount(h(UiTextProvider, { t: (key) => `<${key}>` }, h(SteerStateBadge, { state: 'sent' })))
  assert.match(view.container.textContent, /<chat\.steer\.transcriptSent>/)
  await view.unmount()
})

test('the mode badge reads anything but Edit as read-only', async () => {
  const view = await mount(h(ModeBadge, { mode: 'Edit', position: 'absolute' }))
  assert.equal(view.container.textContent, 'Editable')
  assert.match(view.container.firstChild.className, /absolute right-2 top-2/)
  await view.rerender(h(ModeBadge, { mode: 'something' }))
  assert.equal(view.container.firstChild.getAttribute('aria-label'), 'Message mode: Read-only')
  await view.unmount()
})

test('the waiting state draws at most three nodes and counts in words', async () => {
  const view = await mount(h(ConversationQueuedEmptyState, { queueCount: 7 }))
  assert.equal(view.container.querySelectorAll('.queue-empty-state__node').length, 3)
  assert.match(view.container.textContent, /7 messages received/)
  await view.rerender(h(ConversationQueuedEmptyState, { queueCount: 1 }))
  assert.match(view.container.textContent, /1 message received/)
  await view.unmount()
})

test('the queue sheet keeps its motion behind the reduced motion preference', () => {
  const css = readFileSync(new URL('../queue.css', import.meta.url), 'utf8')
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*\/\*[^*]*\*\/\s*\.queue-row\[data-phase='enter'\]/)
})
