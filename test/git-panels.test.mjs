// The Git strip, cue, dialogs, repository list and changed files moved from the web app.
import { act, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { createAiCommitReadyCueState, nextAiCommitReadyCue } from '../dist/ai-commit-ready-cue.js'
import { CommitExclusionsDrawer } from '../dist/commit-exclusions-drawer.js'
import { GitChangedFiles } from '../dist/git-changed-files.js'
import { GitRepositoryList } from '../dist/git-repository-list.js'
import { ShortcutHelpDialog } from '../dist/shortcut-help-dialog.js'
import { SuperCommitRunStrip } from '../dist/super-commit-run-strip.js'

const click = (element) => act(async () => element.click())
const wait = (ms) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)))
const byTestId = (id, root = document) => root.querySelector(`[data-testid="${id}"]`)

test('the run strip names the repository by stage and dismisses itself after the hand-over', async () => {
  const checking = renderToStaticMarkup(h(SuperCommitRunStrip, { stage: 'checking', repositoryLabel: 'web', onDismissed: () => {} }))
  assert.match(checking, /Checking web/)
  assert.match(checking, /data-stage="checking"/)
  let dismissed = 0
  const view = await mount(h(SuperCommitRunStrip, { stage: 'launching', onDismissed: () => dismissed++ }))
  await wait(300)
  assert.equal(byTestId('super-commit-run-strip').dataset.leaving, 'true')
  await wait(240)
  assert.equal(dismissed, 1)
  await view.unmount()
})

test('the ready cue plays on a gain, not on a move of the selection', () => {
  let state = createAiCommitReadyCueState({ available: false, repositoryKey: 'a' })
  state = nextAiCommitReadyCue(state, { available: true, repositoryKey: 'a' })
  assert.equal(state.key, 1)
  state = nextAiCommitReadyCue(state, { available: true, repositoryKey: 'b' })
  assert.equal(state.key, 1)
  state = nextAiCommitReadyCue(state, { available: false, repositoryKey: 'c' })
  state = nextAiCommitReadyCue(state, { available: true, repositoryKey: 'c' })
  assert.equal(state.key, 1)
})

test('the shortcut dialog leaves out empty groups and carries the app attribute', async () => {
  const groups = [
    { id: 'general', title: 'General', items: [{ id: 'a', label: 'Palette', bindings: [[{ kind: 'mac', symbol: '⌘' }, { kind: 'key', value: 'K' }], [{ kind: 'key', value: '/' }]] }] },
    { id: 'empty', title: 'Nothing here', items: [] },
  ]
  const view = await mount(h(ShortcutHelpDialog, { open: true, onOpenChange: () => {}, groups, contentProps: { 'data-shortcut-overlay': 'help' } }))
  const dialog = byTestId('shortcut-help-panel')
  assert.equal(dialog.dataset.shortcutOverlay, 'help')
  assert.match(dialog.textContent, /⌘ K\s*or\s*\//)
  assert.doesNotMatch(dialog.textContent, /Nothing here/)
  await view.unmount()
})

test('the exclusions drawer reports each tick', async () => {
  const toggled = []
  const view = await mount(
    h(CommitExclusionsDrawer, {
      open: true,
      onOpenChange: () => {},
      repositories: [{ path: '/r', name: 'main-repo', label: 'Main', isMain: true, excluded: true, isDefaultExclusion: true }],
      onToggle: (path, excluded) => toggled.push([path, excluded]),
      notes: ['kept here'],
    }),
  )
  await settle()
  await click(byTestId('commit-exclusion-toggle-main-repo'))
  assert.deepEqual(toggled, [['/r', false]])
  assert.match(byTestId('commit-exclusions-drawer').textContent, /kept here.*Main.*Default/)
  await view.unmount()
})

const repository = (name, over = {}) => ({ path: `/${name}`, name, label: name, active: false, selected: false, ...over })
const listProps = {
  totalCount: 2,
  changedCount: 0,
  selectedCount: 0,
  searchQuery: '',
  onSearchQueryChange: () => {},
  onSelect: () => {},
  onToggleSelection: () => {},
  onSelectChanged: () => {},
  onClearSelection: () => {},
  onSelectAll: () => {},
  onRefresh: () => {},
}

test('the repository list is one Tab stop on the active row and moves with the arrows', async () => {
  const chosen = []
  const view = await mount(
    h(GitRepositoryList, {
      ...listProps,
      repositories: [repository('a'), repository('b', { active: true, sync: { state: 'ahead', className: 'x', shortLabel: 'Ahead' }, unpushedCommitCount: 3 })],
      onSelect: (name) => chosen.push(name),
      listProps: { 'data-tour': 'git-repository-list' },
    }),
  )
  const items = [...view.container.querySelectorAll('[data-git-repository-item]')]
  assert.equal(items.length, 4)
  assert.deepEqual(items.map((item) => item.tabIndex), [-1, -1, -1, 0])
  await act(async () => items[3].focus())
  await keyDown(items[3], 'ArrowUp')
  assert.equal(document.activeElement, items[2])
  await click(items[1])
  assert.deepEqual(chosen, ['a'])
  assert.ok(byTestId('git-repository-list', view.container).dataset.tour)
  assert.match(items[3].textContent, /3/)
  assert.equal(byTestId('git-selection-hint', view.container).textContent, 'No repository has changes. Nothing is selected.')
  await view.rerender(h(GitRepositoryList, { ...listProps, repositories: [], searchQuery: 'zz' }))
  assert.ok(byTestId('git-repository-search-empty', view.container))
  await view.unmount()
})

test('changed files count by kind, filter and sort', async () => {
  let refreshed = 0
  const entries = [
    { path: 'z.ts', unstagedReason: 'modified' },
    { path: 'a.md', stagedReason: 'added' },
    { path: 'm.ts', stagedReason: 'deleted' },
  ]
  const view = await mount(h(GitChangedFiles, { state: { phase: 'ready', entries }, onRefresh: () => refreshed++, sectionProps: { 'data-tour': 'git-changed-files' } }))
  const paths = () => [...view.container.querySelectorAll('[data-testid="git-changed-file-row"]')].map((row) => row.dataset.path)
  assert.deepEqual(paths(), ['m.ts', 'z.ts', 'a.md'])
  await click(byTestId('git-changed-files-sort-path', view.container))
  assert.deepEqual(paths(), ['a.md', 'm.ts', 'z.ts'])
  await click(byTestId('git-changed-files-reason-added', view.container))
  assert.deepEqual(paths(), ['a.md'])
  await click(byTestId('git-changed-files-side-unstaged', view.container))
  assert.deepEqual(paths(), [])
  await click(byTestId('git-changed-files-clear-filters', view.container))
  assert.equal(paths().length, 3)
  await click(byTestId('git-changed-files-refresh', view.container))
  assert.equal(refreshed, 1)
  assert.ok(byTestId('git-changed-files-panel', view.container).dataset.tour)
  await view.rerender(h(GitChangedFiles, { state: { phase: 'error', message: 'Timed out' }, onRefresh: () => {} }))
  assert.equal(view.container.querySelector('[role="alert"]').textContent, 'Timed out')
  await view.unmount()
})
