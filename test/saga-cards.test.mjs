// Batch seven from the web app: the Saga meter, chip, row and header popover, and the two group cards of a session list.
import { act, click, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MotionGlobalConfig } from 'framer-motion'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { HeaderSagaStatus } from '../dist/header-saga-status.js'
import { LoopGroupCard } from '../dist/loop-group-card.js'
import { SAGA_METER_ITEM_LIMIT, sagaMeterSegments, SagaProgressMeter } from '../dist/saga-progress-meter.js'
import { SagaStateChip } from '../dist/saga-state-chip.js'
import { SagaStatusRow } from '../dist/saga-status-row.js'
import { SagaWorkerGroupCard } from '../dist/saga-worker-group-card.js'
import { SESSION_BUCKET_TONE } from '../dist/session-bucket.js'

// The test DOM cancels a running animation with an error when its element goes away.
MotionGlobalConfig.skipAnimations = true

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const css = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')

test('the meter gives each item a segment up to the limit, then three proportional parts', () => {
  assert.deepEqual(
    sagaMeterSegments(1, 3, 1).map((segment) => segment.kind),
    ['done', 'blocked', 'pending'],
  )
  assert.deepEqual(sagaMeterSegments(0, 0, 0), [{ kind: 'pending', weight: 1 }])
  assert.deepEqual(sagaMeterSegments(SAGA_METER_ITEM_LIMIT + 1, 40, 0), [
    { kind: 'done', weight: 25 },
    { kind: 'pending', weight: 15 },
  ])
})

test('the meter is a progressbar with its figures written out, and compact rows drop the pending count', () => {
  const meter = render(h(SagaProgressMeter, { done: 2, total: 5, blocked: 1 })).firstElementChild
  assert.equal(meter.dataset.tier, 'mid')
  assert.equal(meter.querySelector('[role="progressbar"]').getAttribute('aria-label'), '2 of 5 items done')
  assert.equal(meter.querySelector('p').textContent, '2 of 5 done1 blocked2 pending')
  assert.equal(render(h(SagaProgressMeter, { done: 2, total: 5, density: 'compact' })).querySelector('p').textContent, '2 of 5 done')
  for (const name of ['.saga-progress[data-tier="done"]', '.saga-progress__seg[data-kind="blocked"]', 'prefers-reduced-motion']) assert.ok(css('saga-progress.css').includes(name), name)
  assert.doesNotMatch(css('saga-progress.css'), /saga-beat|saga-step/)
})

test('the state chip names the state in words', () => {
  const chip = render(h(SagaStateChip, { state: 'paused' })).firstElementChild
  assert.equal(chip.dataset.sagaState, 'paused')
  assert.equal(chip.textContent, 'Paused')
  assert.equal(render(h(SagaStateChip, { state: 'unknown', label: '未知' })).textContent, '未知')
})

test('a row has three shapes and keeps its actions off an unreadable Saga', () => {
  const row = (props) => render(h('ul', null, h(SagaStatusRow, { sagaId: 's', onOpenSession: () => {}, ...props }))).querySelector('li')
  const snapshot = row({ kind: 'snapshot', state: 'running', counts: { done: 1, total: 2, blocked: 0 }, goal: 'Goal', stale: true, revisionText: 'Revision 3' })
  assert.equal(snapshot.dataset.sagaKind, 'snapshot')
  assert.ok(snapshot.querySelector('[data-saga-state="running"]'))
  assert.ok(snapshot.querySelector('[data-testid="saga-progress-ring"]'))
  assert.match(snapshot.textContent, /Snapshot may be stale.*Revision 3Goal.*Open session/)
  assert.equal(snapshot.querySelector('[data-saga-open-session]').getAttribute('aria-label'), 'Open session for Saga s')
  assert.doesNotMatch(row({ kind: 'snapshot', density: 'compact', revisionText: 'Revision 3' }).textContent, /Revision/)

  const bare = row({ kind: 'no-snapshot' })
  assert.match(bare.textContent, /No runtime snapshot yet.*No goal recorded/)
  assert.equal(bare.querySelector('[data-saga-state]'), null)

  const broken = row({ kind: 'error', errorText: 'Its state file is malformed.', goal: 'Goal' })
  assert.match(broken.textContent, /malformed/)
  assert.doesNotMatch(broken.textContent, /Goal|Open session/)
})

test('the header popover opens, filters the rows, moves between them and closes from a row', async () => {
  let refreshes = 0
  const onRefresh = () => refreshes++
  const groups = [
    {
      projectId: 'p',
      projectName: 'Project',
      entries: [
        { key: 'a', group: 'running', counts: { done: 1, total: 4, blocked: 0 } },
        { key: 'b', group: 'paused' },
      ],
    },
  ]
  const view = await mount(
    h(HeaderSagaStatus, {
      count: 2,
      badgeText: '2',
      groups,
      onRefresh,
      renderEntry: (entry, group, close) => h('li', null, h('button', { 'data-saga-choose': '', onClick: close }, `${group.projectName}/${entry.key}`)),
    }),
  )
  const trigger = view.container.querySelector('button')
  assert.equal(trigger.getAttribute('aria-label'), 'Unfinished Sagas: 2')
  await keyDown(trigger, 'ArrowDown')
  await settle()
  const panel = () => document.querySelector('[data-testid="header-saga-status-panel"]')
  assert.equal(trigger.getAttribute('aria-expanded'), 'true')
  assert.equal(refreshes, 1)
  assert.match(panel().textContent, /1 of 4 done/)
  const rows = () => [...panel().querySelectorAll('[data-saga-choose]')]
  assert.equal(rows().length, 2)
  rows()[0].focus()
  await keyDown(rows()[0], 'ArrowDown')
  assert.equal(document.activeElement, rows()[1])
  await click(panel().querySelector('[data-saga-filter="paused"]'))
  assert.deepEqual(
    rows().map((row) => row.textContent),
    ['Project/b'],
  )
  await click(rows()[0])
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
  await view.unmount()
  assert.equal(renderToStaticMarkup(h(HeaderSagaStatus, { count: 0, badgeText: '0', groups: [], onRefresh, renderEntry: () => null })), '')
  assert.ok(css('header-saga-status.css').includes('.header-saga-status-arrival'))
})

test('the worker group card counts its buckets, stacks avatars and selects apart from opening', async () => {
  const calls = []
  const props = {
    sagaId: 'SAGA-1',
    total: 4,
    buckets: [
      { bucket: 'running', label: 'Running', count: 3 },
      { bucket: 'waiting', label: 'Waiting', count: 0 },
      { bucket: 'archived', label: 'Archived', count: 1 },
    ],
    master: { bucket: 'completed', label: 'Orchestrator: Completed' },
    stack: ['m', 'w1'],
    renderAvatar: (key, avatar) => h('i', { 'data-key': key, 'data-size': avatar.size }),
    items: { done: 1, total: 2, blocked: 0 },
    recordedState: 'paused',
    projectName: 'Project',
    projectAvatar: h('b'),
    time: h('time'),
    onOpen: () => calls.push('open'),
  }
  const view = await mount(h(SagaWorkerGroupCard, { ...props, isCurrent: true }))
  const card = view.container.querySelector('[data-testid="saga-worker-group-card"]')
  assert.equal(card.getAttribute('role'), 'button')
  assert.equal(card.getAttribute('aria-label'), 'Saga Workers SAGA-1')
  assert.equal(card.dataset.running, 'true')
  assert.deepEqual(
    [...card.querySelectorAll('li')].map((li) => li.dataset.bucket ?? li.dataset.masterBucket),
    ['completed', 'running', 'archived'],
  )
  assert.deepEqual(
    [...card.querySelectorAll('i')].map((i) => [i.dataset.key, i.dataset.size]),
    [
      ['m', '24'],
      ['w1', '24'],
    ],
  )
  assert.match(card.textContent, /4 Workers.*Open session is in this Saga/)
  assert.ok(card.querySelector('[data-saga-state="paused"]'))
  await click(card)
  await keyDown(card, ' ')
  assert.deepEqual(calls, ['open', 'open'])

  await view.rerender(h(SagaWorkerGroupCard, { ...props, compact: true, isSelectionMode: true, selectionState: 'partial', onToggleSelection: () => calls.push('toggle') }))
  const checkbox = view.container.querySelector('[role="checkbox"]')
  assert.equal(checkbox.getAttribute('aria-checked'), 'mixed')
  assert.equal(view.container.querySelector('time'), null)
  assert.equal(view.container.querySelector('i').dataset.size, '20')
  await click(checkbox)
  assert.deepEqual(calls, ['open', 'open', 'toggle'])
  await view.unmount()
  assert.match(render(h(SagaWorkerGroupCard, { ...props, onOpen: undefined })).querySelector('[data-testid="saga-worker-group-card"]').getAttribute('role'), /group/)
})

test('the loop group card shows its attention in words and tone, and opens its head and members', async () => {
  const opened = []
  const view = await mount(
    h(LoopGroupCard, {
      name: 'Nightly',
      attention: 'dormant',
      roundLabel: 'Round 2',
      decisionsLabel: 'Decisions: 1',
      facts: ['a', 'b'],
      errorMessage: 'boom',
      phaseRail: h('span', { 'data-rail': '' }),
      onOpen: () => opened.push('head'),
      members: [
        { id: 'c', title: 'Controller session', bucket: 'waiting', statusLabel: 'Waiting', isController: true, isCurrent: true, onOpen: () => opened.push('c') },
        { id: 'w', title: 'Child session', bucket: 'completed', statusLabel: 'Completed', onOpen: () => opened.push('w') },
      ],
      moreLabel: '2 more',
    }),
  )
  const card = view.container.querySelector('[data-testid="loop-group-card"]')
  assert.equal(card.getAttribute('aria-label'), 'Loop Nightly')
  assert.equal(card.dataset.attention, 'dormant')
  assert.match(card.querySelector('[data-slot="badge"]').className, /border-dotted/)
  assert.ok(SESSION_BUCKET_TONE.other)
  assert.match(card.textContent, /NightlyRound 2AsleepDecisions: 1a · bboom.*2 more/)
  const [head, controller, child] = card.querySelectorAll('button')
  assert.ok(head.querySelector('[data-rail]'))
  assert.equal(controller.getAttribute('aria-current'), 'true')
  for (const button of [head, controller, child]) await click(button)
  assert.deepEqual(opened, ['head', 'c', 'w'])
  await view.unmount()
  assert.equal(render(h(LoopGroupCard, { name: 'x', attention: 'error', roundLabel: 'r' })).querySelector('button').disabled, true)
})
