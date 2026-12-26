// The task list, tool tally, process rows, file diff and tool summary card.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseFileDiff, hiddenLinesBefore } from '../dist/conversation/file-diff-model.js'
import { FileDiffView } from '../dist/conversation/file-diff-view.js'
import { buildProcessTreeModel, formatMemoryBytes } from '../dist/conversation/process-tree-model.js'
import { ProcessTreeRow } from '../dist/conversation/process-tree-row.js'
import { TodoList } from '../dist/conversation/todo-list.js'
import { ToolSummaryCard } from '../dist/conversation/tool-summary-card.js'
import { buildTallyTicks, ToolTally } from '../dist/conversation/tool-tally.js'
import { UiTextProvider } from '../dist/ui-text.js'

const noop = () => {}

test('the task list reads its header and tasks in English without a translator', () => {
  const html = renderToStaticMarkup(h(TodoList, { isExpanded: true, onToggleExpand: noop, summary: { total: 2, completed: 1, runningTask: 'Testing' }, tasks: [{ activeForm: 'Testing', status: 'in_progress' }] }))
  assert.match(html, /aria-label="Tasks, 1 of 2 completed"/)
  assert.match(html, /aria-label="In progress: Testing"/)
})

test('a tally scales a long run and keeps every status that occurs', () => {
  const ticks = buildTallyTicks({ completed: 100, failed: 1, running: 1 })
  assert.equal(ticks.length, 12)
  assert.ok(ticks.includes('failed') && ticks.includes('running'))
  const html = renderToStaticMarkup(h(ToolTally, { testId: 'calls', summary: { count: 1, statusDistribution: { completed: 1, failed: 0, running: 0 } } }))
  assert.match(html, /data-testid="calls-badge"/)
  assert.match(html, />1 call</)
})

test('a process row shows its figures and why it cannot be stopped', () => {
  const node = { pid: 7, parentPid: 1, name: 'node', commandLineRedacted: false, commandLineTruncated: false, startedAtUtc: '2026-01-01T00:00:00Z', memoryBytes: 1024, status: 'exited', isOrphan: false }
  const [row] = buildProcessTreeModel({ nodes: [node], rootState: 'running' }).mainRows
  const html = renderToStaticMarkup(h(UiTextProvider, { t: (key) => key }, h(ProcessTreeRow, { row, variant: 'card', menuOpen: false, onToggleMenu: noop, onToggleChildren: noop, onRequestTerminate: noop })))
  assert.match(html, /data-testid="process-row-blocked-7"/)
  assert.match(html, /chat\.processTree\.commandLineUnavailable/)
  assert.equal(formatMemoryBytes(1024), '1 KB')
})

test('a diff is parsed, counted and drawn, and unreadable text says so', () => {
  const diff = 'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -3,1 +3,1 @@\n-old\n+new\n'
  assert.equal(hiddenLinesBefore(parseFileDiff(diff).hunks, 0), 2)
  assert.match(renderToStaticMarkup(h(FileDiffView, { path: 'a.ts', diff, viewType: 'unified' })), /2 unchanged lines hidden/)
  assert.match(renderToStaticMarkup(h(FileDiffView, { path: 'a.ts', diff: '', viewType: 'unified' })), /The diff could not be shown\./)
})

test('a compact summary card is one line and drops the title', () => {
  const props = { icon: null, iconColor: 'red', title: 'Shell', summary: 'one\ntwo', time: { display: '1', full: '1' } }
  assert.match(renderToStaticMarkup(h(ToolSummaryCard, { ...props, compact: true })), />one two</)
  assert.doesNotMatch(renderToStaticMarkup(h(ToolSummaryCard, { ...props, compact: true })), />Shell</)
  assert.match(renderToStaticMarkup(h(ToolSummaryCard, props)), />Shell</)
})

test('each stylesheet of the views is exported and published', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  for (const name of ['todo-list.css', 'process-tree.css', 'file-diff-view.css']) {
    assert.equal(pkg.exports[`./${name}`], `./${name}`)
    assert.ok(pkg.files.includes(name))
  }
})
