// Batch twelve from the web app: the project × status matrix's header, row, cell, lines and tones.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MatrixCell, getMatrixCellComposition } from '../dist/matrix-cell.js'
import { MatrixGroupLine, MatrixLineBar } from '../dist/matrix-group-line.js'
import { MatrixHeader } from '../dist/matrix-header.js'
import { MatrixRow } from '../dist/matrix-row.js'
import { MatrixSessionLine } from '../dist/matrix-session-line.js'
import { STATUS_TONES, toneBackgroundClass, toneDotClass } from '../dist/status-tone.js'
import { MATRIX_SETTLE_MS, useMatrixCue } from '../dist/use-matrix-cue.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, testId) => root.querySelector(`[data-testid="${testId}"]`)
const member = (id, extra) => ({ id, tone: STATUS_TONES.blue, statusLabel: 'New', ...extra })
const cell = (members, props) =>
  h(MatrixCell, {
    category: 'pending',
    members,
    urgent: members[0] ?? null,
    density: 'detail',
    lineCapacity: 3,
    ariaLabel: 'Pending',
    renderLine: (item) => h('i', { 'data-line': item.id }),
    onClick: () => undefined,
    ...props,
  })

test('tones join their dot and accent, and keep the background apart', () => {
  assert.equal(toneDotClass(STATUS_TONES.amber), 'bg-amber-500 dark:bg-amber-500 text-amber-700 dark:text-amber-500')
  assert.equal(toneBackgroundClass(STATUS_TONES.faded), 'bg-gray-400 dark:bg-gray-400')
})

test('an empty cell is inert; a filled one names its make-up and folds the overflow into one line', () => {
  const empty = render(cell([], { emptyLabel: '空' }))
  assert.equal(one(empty, 'matrix-cell-empty').textContent, '—空')

  const members = [member('a', { tone: STATUS_TONES.amber, statusLabel: 'Waiting' }), member('b'), member('c'), member('d', { scheduled: true })]
  assert.deepEqual(
    getMatrixCellComposition(members).map(({ statusLabel, count }) => [statusLabel, count]),
    [['Waiting', 1], ['New', 3]],
  )
  const full = render(cell(members, { locale: 'en', 'data-tour': 'matrix-cell-r-pending', dataRowKey: 'r', scheduledLabel: (n) => `${n} due`, moreLabel: (n) => `+${n}` }))
  const button = one(full, 'matrix-cell')
  assert.equal(button.dataset.tour, 'matrix-cell-r-pending')
  assert.equal(button.dataset.rowKey, 'r')
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(button.querySelectorAll('[data-line]').length, 2)
  assert.equal(button.querySelector('.matrix-cell__more').textContent, '+2')
  assert.equal(one(full, 'matrix-cell-scheduled').textContent, '1 due')
  assert.match(one(full, 'matrix-cell-makeup').textContent, /Waiting 1.*New 3/)

  const compact = render(cell(members, { density: 'compact', opensMember: true }))
  assert.equal(one(compact, 'matrix-cell').hasAttribute('aria-expanded'), false)
  assert.equal(compact.querySelectorAll('[data-testid="matrix-cell-dot-clock"]').length, 1)

  // One line of room shows the urgent member and a short line under it.
  const single = render(cell(members, { lineCapacity: 1 }))
  assert.equal(single.querySelectorAll('[data-line]').length, 1)
  assert.ok(single.querySelector('.matrix-cell__more--short'))
})

test('the header counts and toggles its columns, and has a settings button only when it can open one', async () => {
  const toggled = []
  const view = await mount(h(MatrixHeader, { columns: [{ category: 'pending', label: 'Pending', count: 2 }], focusedColumn: 'pending', onToggleColumn: (c) => toggled.push(c), gridTemplateColumns: '1fr' }))
  const toggle = view.container.querySelector('button[data-category="pending"]')
  assert.equal(toggle.getAttribute('aria-pressed'), 'true')
  await click(toggle)
  assert.deepEqual(toggled, ['pending'])
  assert.equal(one(view.container, 'matrix-settings-button'), null)
  await view.unmount()
})

test('a row shows the bell only when something waits, and settles after its entrance', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  window.setTimeout = globalThis.setTimeout
  window.clearTimeout = globalThis.clearTimeout
  const props = { rowKey: 'r', name: '', unnamedLabel: 'No project', categories: ['pending'], renderCell: () => 'x', gridTemplateColumns: '1fr', entryMode: 'arrival' }
  const view = await mount(h(MatrixRow, props))
  const row = view.container.querySelector('[data-matrix-row-key="r"]')
  assert.equal(row.dataset.entry, 'arrival')
  assert.equal(row.querySelector('.matrix-row__name').textContent, 'No project')
  assert.equal(one(view.container, 'matrix-row-attention'), null)
  await view.rerender(h(MatrixRow, { ...props, attentionCount: 2, attentionLabel: '2 waiting' }))
  assert.equal(one(view.container, 'matrix-row-attention').title, '2 waiting')
  await act(async () => t.mock.timers.tick(MATRIX_SETTLE_MS))
  assert.equal(row.dataset.entry, 'settled')
  await view.unmount()
})

test('a count cues only when it changes', async () => {
  const seen = []
  const Probe = ({ count }) => {
    seen.push(useMatrixCue(count))
    return null
  }
  const view = await mount(h(Probe, { count: 1 }))
  assert.equal(seen.at(-1).ring, false)
  await view.rerender(h(Probe, { count: 2 }))
  assert.deepEqual([seen.at(-1).dir, seen.at(-1).ring], ['up', true])
  await view.rerender(h(Probe, { count: 1 }))
  assert.deepEqual([seen.at(-1).dir, seen.at(-1).ring], ['down', false])
  await view.unmount()
})

test('a session line draws its progress only for a checklist, and a group line names its kind', () => {
  const line = render(h(MatrixSessionLine, { tone: STATUS_TONES.blue, code: 7, title: 'T', statusLabel: 'New', progress: { completed: 1, total: 4, label: '1 of 4' } }))
  assert.equal(one(line, 'matrix-session-line-track').firstElementChild.getAttribute('style'), 'width:25%')
  assert.equal(line.querySelector('.matrix-session-line__code').textContent, '#7')
  const bare = render(h(MatrixSessionLine, { tone: STATUS_TONES.blue, title: 'T', statusLabel: 'New', progress: { completed: 0, total: 0, label: '' } }))
  assert.equal(one(bare, 'matrix-session-line-track'), null)

  const group = render(h(MatrixGroupLine, { kind: 'saga', title: 'S', tone: STATUS_TONES.blue }, h(MatrixLineBar, { label: 'bar', segments: [{ key: 'done', className: 'x', grow: 2 }] })))
  assert.equal(one(group, 'matrix-session-line').dataset.sagaGroup, 'true')
  assert.equal(group.querySelector('.matrix-session-line__tag').textContent, 'Saga')
  assert.equal(one(group, 'matrix-line-bar').getAttribute('aria-label'), 'bar')
})

test('the matrix stylesheet keeps the crosshair columns, the roomy tier and reduced motion', () => {
  const css = readFileSync(new URL('../matrix.css', import.meta.url), 'utf8')
  for (const rule of ['[data-category="in-progress"]', '@media (min-width: 128rem)', 'prefers-reduced-motion: reduce', '@keyframes matrixCueRing']) {
    assert.ok(css.includes(rule), rule)
  }
})
