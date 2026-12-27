// Batches twenty-eight to thirty from the web app: the board, the project list's cards and the project page.
import { act, click, fire, h, hover, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { FailedProjectsNotice } from '../dist/failed-projects-notice.js'
import { RepositoryDetailZone } from '../dist/repository-detail-zone.js'
import { RepositoryStatusZone, repositoryStatusZoneLabels } from '../dist/repository-status-zone.js'
import { Swimlane } from '../dist/swimlane.js'

const all = (root, selector) => [...root.querySelectorAll(selector)]
const row = (name, extra) => ({ key: `repos/${name}`, name, label: name, status: h('i', { 'data-status': name }), ...extra })
const doubleClick = (target) => fire(target, new window.MouseEvent('dblclick', { bubbles: true, cancelable: true }))

test('the failure notice names the projects and retries, and draws nothing without any', async () => {
  let retried = 0
  const view = await mount(h(FailedProjectsNotice, { projects: [{ name: 'a' }, { name: 'b' }], isRetrying: false, onRetry: () => retried++ }))
  assert.equal(view.container.querySelector('[role="alert"] p').textContent, 'Could not load: a, b')
  await click(view.container.querySelector('button'))
  assert.equal(retried, 1)
  await view.rerender(h(FailedProjectsNotice, { projects: [], isRetrying: false, onRetry: () => {} }))
  assert.equal(view.container.innerHTML, '')
  await view.unmount()
})

test('the project list keeps the collapsed rows behind More and reports hover', async () => {
  const entered = []
  const rows = [row('web', { onEnter: () => entered.push('web'), badge: 'AGENTS.md', branch: 'main' }), row('docs')]
  const view = await mount(h(RepositoryStatusZone, { mainRow: row('main-repo'), rows, visibleRows: rows.slice(0, 1), 'data-tour': 'repository-status' }))
  const names = () => all(view.container, '[data-repository-row]').map((element) => element.dataset.repositoryRow)
  assert.ok(view.container.querySelector('[data-tour="repository-status"]'))
  assert.deepEqual(names(), ['main-repo', 'web'])
  assert.match(view.container.querySelector('[data-repository-row="web"]').textContent, /webAGENTS\.mdmain/)
  await hover(view.container.querySelector('[data-repository-row="web"]'), true)
  assert.deepEqual(entered, ['web'])
  const more = view.container.querySelector('[data-testid="repository-status-more-toggle"]')
  assert.equal(more.getAttribute('aria-label'), 'Show 1 more repository')
  await click(more)
  assert.deepEqual(names(), ['main-repo', 'web', 'docs'])
  assert.equal(more.getAttribute('aria-expanded'), 'true')
  await view.unmount()
})

test('a double click shows the cue and only a submitted task gets the check', async () => {
  let finish
  const run = () => new Promise((resolve) => (finish = resolve))
  const view = await mount(h(RepositoryStatusZone, { mainRow: row('main-repo', { onDoubleClick: run }), rows: [], visibleRows: [] }))
  const target = view.container.querySelector('[data-repository-row]')
  const cue = () => view.container.querySelector('[data-testid="super-commit-row-cue"]')
  await doubleClick(target)
  assert.equal(target.getAttribute('data-super-commit'), 'pending')
  assert.equal(cue().textContent, 'Super Commit')
  await act(async () => finish('submitted'))
  await settle()
  assert.equal(target.getAttribute('data-super-commit'), 'done')
  assert.equal(cue().textContent, 'Super CommitStarted')
  await doubleClick(target)
  await act(async () => finish('blocked'))
  await settle()
  assert.equal(target.hasAttribute('data-super-commit'), false)
  assert.equal(cue(), null)
  await view.unmount()
})

test('the merged list is a list of named rows, and the zone covers loading, error and empty', async () => {
  const rows = [row('web', { owner: { id: 'p1', name: 'Orbit' }, hasDetail: true })]
  const view = await mount(h(RepositoryStatusZone, { layout: 'merged', rows, visibleRows: rows }))
  const item = view.container.querySelector('[role="listitem"]')
  assert.equal(item.getAttribute('aria-label'), 'Orbit · web')
  assert.equal(item.tabIndex, 0)
  assert.equal(item.dataset.repositoryProject, 'p1')
  await view.rerender(h(RepositoryStatusZone, { layout: 'merged', rows: [], visibleRows: [], emptyState: 'nothing' }))
  assert.match(view.container.textContent, /nothing/)
  await view.rerender(h(RepositoryStatusZone, { rows: [], visibleRows: [], isLoading: true }))
  assert.equal(all(view.container, '.animate-pulse').length, 6)
  let retried = 0
  await view.rerender(h(RepositoryStatusZone, { rows: [], visibleRows: [], error: 'boom', onRetry: () => retried++, labels: { ...repositoryStatusZoneLabels, retry: '重试' } }))
  assert.match(view.container.textContent, /boom重试/)
  await click(view.container.querySelector('button'))
  assert.equal(retried, 1)
  await view.unmount()
})

test('the detail puts actions first in a popover and draws nothing there without a repository', async () => {
  const repository = { title: 'web', path: 'repos/web', dirty: true, dirtyLabel: 'dirty', syncLabel: 'Ahead', syncCountLabel: '2 ahead', tag: 'AGENTS.md', branch: 'main' }
  let clicked = 0
  const actions = [{ key: 'git', label: 'Git', onClick: () => clicked++ }]
  const view = await mount(h(RepositoryDetailZone, { repository, actions, variant: 'popover' }))
  const popover = view.container.querySelector('[data-testid="repository-detail-popover"]')
  assert.equal(popover.getAttribute('role'), 'dialog')
  assert.equal(popover.textContent, 'Gitwebrepos/webdirtyAhead2 aheadAGENTS.mdmain')
  await click(popover.querySelector('button'))
  assert.equal(clicked, 1)
  await view.rerender(h(RepositoryDetailZone, { repository: null, actions, variant: 'popover' }))
  assert.equal(view.container.innerHTML, '')
  await view.rerender(h(RepositoryDetailZone, { repository: null, actions, hint: 'Pick one' }))
  assert.equal(view.container.textContent, 'Pick one')
  await view.unmount()
})

test('a lane counts, collapses, keeps a footer and styles its classes', async () => {
  const changes = []
  const lane = (count, extra) => h(Swimlane, { title: 'Doing', count, tone: 'execution', onCollapsedChange: (value) => changes.push(value), ...extra }, ...Array.from({ length: count }, (_, index) => h('p', { key: `c${index}` }, `card ${index}`)))
  const view = await mount(lane(0, { footer: 'ambient' }))
  assert.match(view.container.textContent, /No sessions/)
  assert.match(view.container.textContent, /ambient/)
  await view.rerender(lane(1))
  assert.equal(view.container.querySelector('.kanban-lane__numeral').dataset.dir, 'up')
  assert.equal(view.container.querySelector('.kanban-lane__card').dataset.entry, 'arrival')
  const toggle = view.container.querySelector('button[aria-label="Collapse Doing"]')
  await click(toggle)
  assert.deepEqual(changes, [true])
  assert.equal(toggle.getAttribute('aria-label'), 'Expand Doing')
  assert.ok(view.container.querySelector('.kanban-lane__scroll').classList.contains('hidden'))
  await view.unmount()

  const css = readFileSync(new URL('../swimlane.css', import.meta.url), 'utf8') + readFileSync(new URL('../repository-status-zone.css', import.meta.url), 'utf8')
  for (const name of ['kanban-lane', 'kanban-rail', 'kanban-lane__count', 'kanban-lane__numeral', 'kanban-lane__card', 'kanban-lane__scroll', 'kanban-repo-row', 'kanban-repo-cue', 'kanbanCardIn', 'kanbanCardWash']) assert.ok(css.includes(name), name)
})

// Batch twenty-nine: the project card, its status line and the section strip.
const { ProjectCard } = await import('../dist/project-card.js')
const { ProjectCardMeta } = await import('../dist/project-card-meta.js')
const { ProjectWorkspaceNav } = await import('../dist/project-workspace-nav.js')

test('a project card is a button that opens on Enter and Space and passes its attributes on', async () => {
  let opened = 0
  const view = await mount(h(ProjectCard, { name: 'orbit', color: '#112233', mark: 'OR', isSelected: true, onClick: () => opened++, meta: h('small', null, 'meta'), indicator: h('b', null, '2'), 'data-tour': 'project-card-1', 'data-project-list-item': '' }))
  const card = view.container.querySelector('[role="button"]')
  assert.equal(card.getAttribute('aria-current'), 'true')
  assert.equal(card.dataset.tour, 'project-card-1')
  assert.equal(card.getAttribute('data-project-list-item'), '')
  assert.equal(card.textContent, 'OR' + 'orbit' + '2' + 'meta')
  await keyDown(card, 'Enter')
  await keyDown(card, ' ')
  await keyDown(card, 'a')
  await click(card)
  assert.equal(opened, 3)
  await view.unmount()
})

test('the round variant names itself and keeps its context menu to the project', async () => {
  let menus = 0
  let outer = 0
  const view = await mount(h('div', { onContextMenu: () => outer++ }, h(ProjectCard, { variant: 'avatar', name: 'orbit', accessibleName: 'orbit, 2 running', color: '#112233', mark: 'OR', isSelected: false, onClick: () => {}, onContextMenu: () => menus++, id: 'project-list-item-1' })))
  const button = view.container.querySelector('button')
  assert.equal(button.id, 'project-list-item-1')
  assert.equal(button.getAttribute('aria-label'), 'orbit, 2 running')
  await fire(button, new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
  assert.deepEqual([menus, outer], [1, 0])
  await view.unmount()
})

test('the status line shows loading, a message or the status with the sub-repository count', async () => {
  const view = await mount(h(ProjectCardMeta, { isLoading: true }))
  assert.ok(view.container.querySelector('[data-slot="skeleton"]'))
  await view.rerender(h(ProjectCardMeta, { message: 'No status' }))
  assert.equal(view.container.textContent, 'No status')
  await view.rerender(h(ProjectCardMeta, { status: '●', subRepositories: { uncommitted: 1, total: 3, label: 'Sub', ariaLabel: 'one of three' } }))
  assert.equal(view.container.textContent, '●Sub 1/3')
  assert.ok(view.container.querySelector('[aria-label="one of three"]').classList.contains('text-destructive'))
  await view.unmount()
})

test('the section strip opens a section and keeps the arrow keys', async () => {
  const chosen = []
  let outer = 0
  const items = [{ value: 'git', label: 'Git', icon: () => null, 'data-tour': 'project-workspace-git', testId: 'nav-git' }]
  const view = await mount(h('div', { onKeyDown: () => outer++ }, h(ProjectWorkspaceNav, { items, onSelect: (value) => chosen.push(value) })))
  const button = view.container.querySelector('[data-testid="nav-git"]')
  assert.equal(button.dataset.tour, 'project-workspace-git')
  await click(button)
  await keyDown(button, 'ArrowDown')
  await keyDown(button, 'a')
  assert.deepEqual(chosen, ['git'])
  assert.equal(outer, 1)
  await view.unmount()
})
