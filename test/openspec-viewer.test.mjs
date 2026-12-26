// The file views of a proposal and of the OpenSpec history: viewer, quote action, change list, reading pane, skeletons.
import { act, click, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { FileContentSkeleton } from '../dist/file-content-skeleton.js'
import { resolveSelectionLineRange } from '../dist/markdown/selection-line-range.js'
import { RenderedSourceLines } from '../dist/markdown/rendered-source-lines.js'
import { getNodeSourceRange } from '../dist/markdown/source-range-block.js'
import { MessageListSkeleton } from '../dist/message-list-skeleton.js'
import { OpenSpecChangeList } from '../dist/openspec/openspec-change-list.js'
import { OpenSpecDocumentFiles, OpenSpecDocumentPane, OpenSpecDocumentPreview } from '../dist/openspec/openspec-document-pane.js'
import { OpenSpecFileViewer } from '../dist/openspec/openspec-file-viewer.js'
import { ProjectDetailSkeleton } from '../dist/project-detail-skeleton.js'
import { RepositoryCardSkeleton } from '../dist/repository-card-skeleton.js'

const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)
const buttons = (root) => [...root.querySelectorAll('button')]
const button = (root, text) => buttons(root).find((entry) => entry.textContent === text)

test('line ranges combine the blocks that have lines', () => {
  assert.deepEqual(resolveSelectionLineRange([{ start: 9, end: 10 }, { start: null }, { start: 3, end: 2 }]), { startLine: 3, endLine: 10 })
  assert.equal(resolveSelectionLineRange([]), null)
  assert.deepEqual(getNodeSourceRange({ position: { start: { line: 2 } } }), { start: 2, end: 2 })
  assert.equal(getNodeSourceRange({}), undefined)
})

test('source lines carry their numbers', async () => {
  const view = await mount(h(RenderedSourceLines, { content: 'a\n\nc' }))
  assert.deepEqual([...view.container.querySelectorAll('[data-source-start-line]')].map((node) => node.dataset.sourceStartLine), ['1', '2', '3'])
  await view.unmount()
})

const viewer = (props) =>
  h(OpenSpecFileViewer, { fileKey: 'a', label: 'proposal.md', filePath: 'changes/x/proposal.md', isMarkdown: true, status: 'ready', content: '# T', onRetry: () => undefined, renderMarkdown: (content) => h('article', null, content), ...props })

test('the viewer shows one state at a time and names a file that has no title of its own', async () => {
  const calls = []
  const view = await mount(viewer({ status: 'loading' }))
  assert.ok(document.querySelector('[aria-label="Loading file content"]'))
  await view.rerender(viewer({ status: 'error', errorMessage: 'gone', onRetry: () => calls.push('retry') }))
  assert.match(view.container.textContent, /gone/)
  await click(button(view.container, 'Retry'))
  await view.rerender(viewer({ status: 'empty' }))
  assert.match(view.container.textContent, /No file content available/)
  await view.rerender(viewer({ isArchived: true, isReadOnly: true }))
  assert.match(view.container.textContent, /proposal\.md.*Archived.*Read-only Mode/)
  assert.ok(view.container.querySelector('.openspec-file-content article'))
  await view.rerender(viewer({ documentKind: 'proposal' }))
  assert.doesNotMatch(view.container.textContent, /changes\/x/)
  assert.ok(button(view.container, 'Expand all'))
  await view.rerender(viewer({ isMarkdown: false, content: 'k: v' }))
  assert.ok(view.container.querySelector('[data-source-start-line="1"]'))
  assert.deepEqual(calls, ['retry'])
  await view.unmount()
})

test('a selection inside the file can be quoted with its lines', async () => {
  const quoted = []
  const view = await mount(viewer({ isMarkdown: false, content: 'one\ntwo', quoteEnabled: true, onQuoteSelection: (selection) => quoted.push(selection) }))
  const blocks = [...view.container.querySelectorAll('[data-source-start-line]')]
  const container = view.container.querySelector('.max-w-\\[96rem\\]')
  const range = { commonAncestorContainer: container, intersectsNode: (node) => blocks.includes(node), getBoundingClientRect: () => ({ top: 10, left: 10, width: 4 }) }
  const original = document.getSelection
  document.getSelection = () => ({ rangeCount: 1, isCollapsed: false, toString: () => ' one two ', getRangeAt: () => range, removeAllRanges: () => undefined })
  await act(async () => document.dispatchEvent(new window.Event('selectionchange')))
  await click(button(document.body, 'Quote in chat'))
  document.getSelection = original
  assert.deepEqual(quoted, [{ text: 'one two', startLine: 1, endLine: 2 }])
  await view.unmount()
})

const list = (props) =>
  h(OpenSpecChangeList, {
    status: 'ready',
    entries: [],
    statusFilter: 'all',
    onStatusFilterChange: () => undefined,
    query: '',
    onQueryChange: () => undefined,
    onClearFilters: () => undefined,
    onSelect: () => undefined,
    onLoadMore: () => undefined,
    onRetry: () => undefined,
    ...props,
  })

test('the change list groups, selects, pages and explains itself', async () => {
  const calls = []
  const entries = [
    { folderName: 'b', name: 'b', isArchived: true, archiveDate: '2026-01-01', completedTaskCount: 0, totalTaskCount: 0, taskWarnings: ['zero-tasks'] },
    { folderName: 'a', name: 'a', title: 'Alpha', isArchived: false, completedTaskCount: 1, totalTaskCount: 2, metadata: { schema: 'spec-driven' } },
  ]
  const view = await mount(list({ entries, totalCount: 9, hasMore: true, selectedFolderName: 'a', loadMoreErrorText: 'no more', onSelect: (entry) => calls.push(entry.name), onLoadMore: () => calls.push('more') }))
  assert.deepEqual([...view.container.querySelectorAll('h4')].map((node) => node.textContent), ['Active changes', 'Archived changes'])
  assert.equal(view.container.querySelector('[aria-current="true"]').textContent, 'AlphaaActive1 of 2 tasksspec-driven')
  assert.ok(document.querySelector('[role="img"][aria-label^="No checkbox"]'))
  assert.match(view.container.textContent, /Archived 2026-01-01.*Load more.*no more.*Showing 2 of 9/)
  await click(view.container.querySelector('[aria-current="true"]'))
  await click(button(view.container, 'Load more'))
  await view.rerender(list({ query: 'zz' }))
  assert.match(view.container.textContent, /No change matches.*Clear filter/)
  await view.rerender(list({ status: 'error', errorText: 'list failed', onRetry: () => calls.push('retry') }))
  await click(button(view.container, 'Retry'))
  assert.match(view.container.textContent, /list failed/)
  assert.deepEqual(calls, ['a', 'more', 'retry'])
  await view.unmount()
})

test('the reading pane orders the documents and explains a preview it cannot show', async () => {
  const picked = []
  const view = await mount(h(OpenSpecDocumentPane, { empty: true }))
  assert.match($('openspec-document-pane').textContent, /Select a change or spec/)
  const files = [
    { relativePath: 'specs/queue-views/spec.md', kind: 'spec' },
    { relativePath: 'tasks.md', kind: 'tasks' },
    { relativePath: 'proposal.md', kind: 'proposal' },
  ]
  await view.rerender(h(OpenSpecDocumentFiles, { status: 'ready', files, selectedFile: 'tasks.md', tasks: { completed: 1, total: 2 }, onSelectFile: (path) => picked.push(path), onRetry: () => undefined }))
  assert.deepEqual(buttons(view.container).map((entry) => entry.textContent), ['Proposal', 'Tasks (1/2)', 'Queue Views'])
  await click(buttons(view.container)[0])
  assert.deepEqual(picked, ['proposal.md'])
  await view.rerender(h(OpenSpecDocumentFiles, { status: 'ready', files: [], onSelectFile: () => undefined, onRetry: () => undefined }))
  assert.match(view.container.textContent, /no Markdown documents/)
  await view.rerender(h(OpenSpecDocumentPreview, { status: 'refused', reason: 'tooLarge', path: 'design.md' }))
  assert.match(view.container.textContent, /too large.*design\.md/)
  await view.rerender(h(OpenSpecDocumentPreview, { status: 'ready', path: 'design.md' }, h('article', null, 'body')))
  assert.ok(view.container.querySelector('.openspec-file-content article'))
  await view.unmount()
})

test('the skeletons announce what is loading', async () => {
  for (const [component, name] of [
    [FileContentSkeleton, 'Loading file content'],
    [MessageListSkeleton, 'Loading conversation'],
    [ProjectDetailSkeleton, 'Loading project details'],
    [RepositoryCardSkeleton, 'Loading repository'],
  ]) {
    const view = await mount(h(component))
    assert.equal(view.container.firstChild.getAttribute('aria-label'), name)
    await view.rerender(h(component, { label: '加载中' }))
    assert.equal(view.container.firstChild.getAttribute('aria-label'), '加载中')
    await view.unmount()
    await settle()
  }
})

test('the viewer sheet keeps the reading profile openspec.css builds on', () => {
  const css = readFileSync(new URL('../openspec-viewer.css', import.meta.url), 'utf8')
  assert.match(css, /@import '\.\/semantic-marks\.css';/)
  assert.match(css, /\.openspec-document-compact/)
  assert.match(css, /\[data-slot='scroll-area-viewport'\] \.openspec-file-content/)
})
