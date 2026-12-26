// Batch five from the web app: repository status words and marks, the sync lane and the project list's small parts.
import { click, h, keyDown, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { GlobalViewCard } from '../dist/global-view-card.js'
import { ProjectListHeader } from '../dist/project-list-header.js'
import { formatRunningCount, ProjectRunningIndicator } from '../dist/project-running-indicator.js'
import { RepositoryChangeMarker } from '../dist/repository-change-marker.js'
import { RepositoryStatusIndicator, RepositoryStatusUnavailable } from '../dist/repository-status-indicator.js'
import { getRepositoryChangeMarker, getRepositoryDirtySummary, getRepositoryStatusAriaLabel, getRepositorySyncSummary, repositoryStatusLabels } from '../dist/repository-status.js'
import { RepositorySyncLane, repositorySyncLaneLabels } from '../dist/repository-sync-lane.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}

test('each sync state has its symbol, words and colour, and counts are cleaned', () => {
  const sync = (repository) => getRepositorySyncSummary(repository)
  assert.deepEqual(sync({ syncState: 'synced', trackingBranch: ' origin/main ' }), {
    state: 'synced',
    symbol: '✓',
    compactText: '✓',
    shortLabel: 'Synced',
    longLabel: 'Synced with origin/main',
    countLabel: null,
    className: 'text-emerald-800 dark:text-emerald-400',
  })
  assert.equal(sync({ syncState: 'ahead', aheadCount: 2 }).compactText, '▲2')
  assert.equal(sync({ syncState: 'ahead', unpushedCommitCount: 4 }).longLabel, '4 ahead')
  assert.equal(sync({ syncState: 'behind', behindCount: -1, trackingBranch: 'origin/main' }).longLabel, '0 behind origin/main')
  assert.equal(sync({ syncState: 'diverged', aheadCount: 1, behindCount: 3 }).countLabel, '1 ahead · 3 behind')
  assert.equal(sync({ syncState: 'no_upstream' }).longLabel, 'No tracked upstream branch')
  // The state is not derived from the counts: the app normalizes it.
  for (const repository of [{}, { syncState: 'weird' }, { aheadCount: 3 }]) assert.equal(sync(repository).state, null)
})

test('dirty, change and accessible name follow the flag and the app’s texts', () => {
  assert.equal(getRepositoryDirtySummary({ hasUncommittedChanges: true }).symbol, '●')
  assert.equal(getRepositoryDirtySummary({ hasUncommittedChanges: null }).shortLabel, 'Clean')
  assert.deepEqual(getRepositoryChangeMarker({}), { marker: 'unchanged', label: 'Unchanged', className: 'text-emerald-800 dark:text-emerald-400' })
  assert.equal(getRepositoryChangeMarker({ hasUncommittedChanges: true }).marker, 'changed')
  assert.equal(getRepositoryStatusAriaLabel({ hasUncommittedChanges: true, syncState: 'diverged', aheadCount: 1, behindCount: 2 }), 'Uncommitted changes, Diverged (1 ahead · 2 behind)')
  assert.equal(getRepositoryStatusAriaLabel({ syncState: 'synced' }, { ...repositoryStatusLabels, workingTreeClean: '干净', synced: '已同步' }), '干净, 已同步')
})

test('the status indicator is one named image, compact or with words', () => {
  const compact = render(h(RepositoryStatusIndicator, { hasUncommittedChanges: false, syncState: 'ahead', aheadCount: 2 })).firstElementChild
  assert.equal(compact.getAttribute('role'), 'img')
  assert.equal(compact.getAttribute('aria-label'), 'Working tree clean, no uncommitted changes, 2 ahead')
  assert.equal(compact.textContent, '○▲2')
  const worded = render(h(RepositoryStatusIndicator, { hasUncommittedChanges: true, syncState: 'diverged', aheadCount: 1, behindCount: 2, showLabels: true, ariaLabel: 'repo' })).firstElementChild
  assert.equal(worded.getAttribute('aria-label'), 'repo')
  assert.equal(worded.textContent, '●dirty⇅Diverged1 ahead · 2 behind')
})

test('the unavailable line says when git is missing', () => {
  const plain = render(h(RepositoryStatusUnavailable, { className: 'text-xs' })).firstElementChild
  assert.equal(plain.outerHTML, '<p class="text-xs">Git status unavailable</p>')
  const missing = render(h(RepositoryStatusUnavailable, { gitMissing: true })).firstElementChild
  assert.equal(missing.dataset.gitMissing, 'true')
  assert.match(missing.textContent, /not installed/)
})

test('the change marker is a badge or a text-free dot with the same name and data attribute', () => {
  const badge = render(h(RepositoryChangeMarker, { changed: true })).firstElementChild
  assert.equal(badge.dataset.variant, 'destructive')
  assert.equal(badge.dataset.changeMarker, 'changed')
  assert.equal(badge.getAttribute('aria-label'), 'Changed')
  assert.ok(badge.querySelector('svg[data-icon="inline-start"]'))
  assert.equal(render(h(RepositoryChangeMarker, { changed: false, hideIcon: true })).querySelector('svg'), null)
  const dot = render(h(RepositoryChangeMarker, { changed: false, variant: 'dot', labels: { changed: '有改动', unchanged: '无改动' } })).firstElementChild
  assert.equal(dot.getAttribute('role'), 'img')
  assert.equal(dot.title, '无改动')
  assert.equal(dot.textContent, '')
  assert.ok(dot.classList.contains('bg-transparent'))
})

test('the sync lane shows both branches, the counts and the working tree, and styles its classes', () => {
  const lane = render(h(RepositorySyncLane, { repository: { branch: 'main', trackingBranch: 'origin/main', syncState: 'diverged', aheadCount: 2, behindCount: 5, hasUncommittedChanges: true } })).firstElementChild
  assert.equal(lane.dataset.syncState, 'diverged')
  assert.equal(lane.getAttribute('aria-label'), 'Status')
  assert.equal(lane.querySelector('.rsl-count').textContent, '25')
  assert.match(lane.querySelector('[data-testid="repository-fact-tracking"]').textContent, /Remoteorigin\/main/)
  assert.match(lane.querySelector('dl').textContent, /Diverged from origin\/main.*Uncommitted changes/)

  const bare = render(h(RepositorySyncLane, { repository: {}, labels: { ...repositorySyncLaneLabels, noBranch: '未设置' } })).firstElementChild
  assert.equal(bare.dataset.syncState, 'unknown')
  assert.match(bare.querySelector('[data-testid="repository-fact-branch"]').textContent, /未设置/)

  const css = readFileSync(new URL('../repository-sync-lane.css', import.meta.url), 'utf8')
  for (const name of ['.rsl-line', '.rsl-count', 'prefers-reduced-motion']) assert.ok(css.includes(name), name)
})

test('the project list header puts the tour anchor on its new-project button and runs both actions', async () => {
  const calls = []
  const view = await mount(h(ProjectListHeader, { 'data-tour': 'project-add', onNewProject: () => calls.push('new'), onCollapse: () => calls.push('collapse') }))
  assert.equal(view.container.querySelector('h3').textContent, 'Projects')
  const add = view.container.querySelector('[data-tour="project-add"]')
  assert.equal(add.getAttribute('aria-label'), 'New Project')
  await click(add)
  await click(view.container.querySelector('[aria-label="Collapse project list"]'))
  assert.deepEqual(calls, ['new', 'collapse'])
  await view.unmount()
})

test('the running indicator caps the number and keeps the exact count in words', () => {
  assert.equal(formatRunningCount(99), '99')
  assert.equal(formatRunningCount(100), '99+')
  assert.equal(renderToStaticMarkup(h(ProjectRunningIndicator, { count: 0, variant: 'inline' })), '')
  const inline = render(h(ProjectRunningIndicator, { count: 150, variant: 'inline' })).firstElementChild
  assert.equal(inline.querySelector('.sr-only').textContent, '150 running')
  assert.ok(inline.textContent.startsWith('99+'))
  const badge = render(h(ProjectRunningIndicator, { count: 7, variant: 'badge' })).firstElementChild
  assert.equal(badge.getAttribute('aria-hidden'), 'true')
  assert.equal(badge.textContent, '7')
})

test('the all-projects card is a list item that click, Enter and Space activate', async () => {
  let clicks = 0
  const view = await mount(h(GlobalViewCard, { isActive: true, onClick: () => clicks++ }))
  const card = view.container.firstElementChild
  assert.equal(card.getAttribute('aria-current'), 'true')
  assert.equal(card.getAttribute('data-project-list-item'), '')
  assert.match(card.textContent, /All SessionsView sessions from all projects/)
  await click(card)
  assert.equal((await keyDown(card, 'Enter')).defaultPrevented, true)
  await keyDown(card, ' ')
  await keyDown(card, 'a')
  await keyDown(card.querySelector('p'), 'Enter')
  assert.equal(clicks, 3)
  await view.unmount()
})
