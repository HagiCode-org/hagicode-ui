// Batch eighteen from the web app: the repository row and card with their access zones, and the "All" scope.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { AllScopeOption } from '../dist/all-scope-option.js'
import { RepositoryCard, RepositoryCardSkeleton } from '../dist/repository-card.js'
import { RepositoryCardErrorBoundary } from '../dist/repository-card-error-boundary.js'
import { OtherProjectCard, OtherProjectRepository, OtherProjectRow } from '../dist/other-project-row.js'
import { OtherProjectsSelector } from '../dist/other-projects-selector.js'
import { RepositoryRow } from '../dist/repository-row.js'
import { RepositorySelectionPanel } from '../dist/repository-selection-panel.js'
import { ScopeSummaryLine } from '../dist/scope-summary-line.js'
import { describeScopeRepository } from '../dist/repository-scope.js'
import { galaxyOrbits, galaxyPlacement } from '../dist/scope-galaxy-orbits.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, testId) => root.querySelector(`[data-testid="${testId}"]`)
const repository = { name: 'core', displayName: 'Core service', code: 'C', path: 'repos/core', tags: ['backend', 'dotnet', 'api'] }

test('a repository is named by its display name, with the rest in the hover text', () => {
  const details = describeScopeRepository(repository)
  assert.equal(details.name, 'Core service')
  assert.equal(details.secondaryName, 'core')
  assert.equal(details.title, 'Core service C\ncore\nrepos/core\nbackend, dotnet, api')
  assert.equal(describeScopeRepository({ name: 'web', path: '' }).title, 'web\n.')
})

test('a row selects, re-permissions and deselects, and shows two tags', async () => {
  const changes = []
  const row = (access) => h(RepositoryRow, { repository, access, onAccessChange: (next) => changes.push(next), icon: h('i'), imageIcon: true, link: h('a', { href: '#repo' }) })
  const view = await mount(row(null))
  await click(one(view.container, 'repository-row-toggle'))
  await click(one(view.container, 'repository-row-read'))
  await view.rerender(row('read'))
  assert.equal(one(view.container, 'repository-row').dataset.state, 'read')
  assert.equal(one(view.container, 'repository-row-read').getAttribute('aria-pressed'), 'true')
  await click(one(view.container, 'repository-row-toggle'))
  await click(one(view.container, 'repository-row-read'))
  await click(one(view.container, 'repository-row-write'))
  assert.deepEqual(changes, ['write', 'read', null, null, 'write'])
  assert.equal(one(view.container, 'repository-row-icon-tile').dataset.iconKind, 'image')
  assert.equal(one(view.container, 'repository-row-icon-tile').dataset.flightKey, 'repos/core')
  assert.match(one(view.container, 'repository-row').textContent, /backenddotnet\+1/)
  assert.ok(view.container.querySelector('a[href="#repo"]'))
  await view.unmount()
})

test('a card splits into a read and a write half, and hints only when asked', async () => {
  const changes = []
  const card = (props) => h(RepositoryCard, { repository, onAccessChange: (next) => changes.push(next), icon: h('i', { 'data-glyph': '' }), ...props })
  const view = await mount(card({ showActionHints: true }))
  const root = view.container.firstElementChild
  assert.ok(root.classList.contains('monospecs-repository-card--invite'))
  assert.equal(root.hasAttribute('title'), false)
  assert.ok(one(view.container, 'repository-card-hint-read'))
  await click(one(view.container, 'repository-card-zone-write'))
  assert.equal(one(view.container, 'repository-card-sweep').dataset.side, 'write')
  await view.rerender(card({ access: 'write' }))
  assert.ok(view.container.firstElementChild.classList.contains('monospecs-repository-card--write'))
  assert.match(view.container.textContent, /\[Editable\]/)
  assert.equal(view.container.querySelector('[data-glyph]'), null)
  await click(one(view.container, 'repository-card-zone-write'))
  assert.deepEqual(changes, ['write', null])
  await view.unmount()
})

test('a card with an avatar keeps the glyph slot for the state, and colours the avatar once selected', () => {
  const renderAvatar = (style) => h('i', { 'data-avatar': style?.color ?? 'own' })
  const idle = render(h(RepositoryCard, { repository, onAccessChange() {}, renderAvatar, avatarBackground: 'var(--muted)' }))
  assert.equal(idle.querySelector('[data-avatar]').dataset.avatar, 'own')
  assert.equal(idle.querySelector('.monospecs-repository-card__icon'), null)
  assert.equal(idle.querySelector('.monospecs-repository-card__avatar-tile').getAttribute('style'), 'background:var(--muted)')
  const read = render(h(RepositoryCard, { repository, access: 'read', onAccessChange() {}, renderAvatar, avatarBackground: 'var(--muted)' }))
  assert.equal(read.querySelector('[data-avatar]').dataset.avatar, 'var(--repo-access-read)')
  assert.equal(read.querySelector('.monospecs-repository-card__avatar-tile').hasAttribute('style'), false)
  assert.ok(read.querySelector('.monospecs-repository-card__icon'))
  assert.equal(render(h(RepositoryCardSkeleton, { label: '加载中' })).querySelector('[role="status"]').getAttribute('aria-label'), '加载中')
})

test('a broken card shows the message in its place', async (t) => {
  t.mock.method(console, 'error', () => {})
  const Broken = () => {
    throw new Error('boom')
  }
  const view = await mount(h(RepositoryCardErrorBoundary, { componentName: 'core', message: '卡片出错' }, h(Broken)))
  assert.equal(view.container.querySelector('[role="alert"]').textContent, '卡片出错')
  await view.unmount()
})

test('the All option chooses, switches and clears, and covers its items while active', async () => {
  const changes = []
  const option = (access) => h(AllScopeOption, { access, onChange: (next) => changes.push(next), items: [{ flightKey: 'a', name: 'alpha', icon: h('i') }], coveredLabel: '1 repository', testIdPrefix: 'all' })
  const view = await mount(option(null))
  assert.equal(one(view.container, 'all-covered'), null)
  await click(one(view.container, 'all-edit'))
  await view.rerender(option('write'))
  assert.equal(one(view.container, 'all-option').dataset.access, 'write')
  assert.equal(one(view.container, 'all-covered').querySelectorAll('.all-scope__body').length, 1)
  await click(one(view.container, 'all-read'))
  await click(one(view.container, 'all-edit'))
  assert.deepEqual(changes, ['write', 'read', null])
  await act(async () => view.unmount())
})

test('the galaxy spreads more items over more rings', () => {
  assert.equal(new Set(galaxyOrbits(6).map((orbit) => orbit.reach)).size, 1)
  const orbits = galaxyOrbits(50)
  assert.equal(orbits.length, 50)
  assert.equal(new Set(orbits.map((orbit) => orbit.reach)).size, 4)
  assert.equal(typeof galaxyPlacement(orbits[0], { x: 100, y: 80 }, 0).near, 'boolean')
})

// Batch nineteen: the picker views around those cards and rows.
const panel = (props) =>
  h(RepositorySelectionPanel, {
    scopeKey: 'p',
    repositories: [
      { name: 'main-repo', path: '.' },
      { name: 'web', path: 'repos/web' },
      { name: 'core', path: 'repos/core' },
      { name: 'docs', path: 'repos/docs', collapseToMore: true },
    ],
    selectedRepositories: [],
    onSelect() {},
    onDeselect() {},
    filterRepositories: (list, query) => list.filter((item) => item.name.includes(query)),
    renderCoveredIcon: () => h('i'),
    renderRepository: (item, state) =>
      h('button', { type: 'button', 'data-repo': item.path, 'data-access': state.access ?? '', 'data-hint': String(state.showActionHints), onClick: () => state.onAccessChange(state.access ? null : 'write') }, item.name),
    ...props,
  })
const paths = (root) => [...root.querySelectorAll('[data-repo]')].map((node) => node.dataset.repo)

test('the panel folds the More group, keeps the frequent row out of the list and hints one card', async () => {
  const view = await mount(panel({ frequentSlotCount: 2, frequentPaths: ['repos/core', 'repos/gone'], latestSlotCount: 1, latestPaths: ['repos/core'] }))
  assert.deepEqual(paths(one(view.container, 'repository-selector-latest-grid')), ['repos/core'])
  assert.deepEqual(paths(one(view.container, 'repository-selector-frequent-grid')), ['repos/core'])
  assert.ok(one(view.container, 'repository-selector-frequent-empty-2'))
  assert.deepEqual(paths(one(view.container, 'repository-selector-default-grid')), ['repos/web'])
  assert.equal(one(view.container, 'repository-selector-main-context'), null)
  assert.equal(view.container.querySelector('[data-repo="repos/core"]').dataset.hint, 'true')
  await click(one(view.container, 'repository-selector-more-toggle'))
  assert.deepEqual(paths(one(view.container, 'repository-selector-default-grid')), ['repos/web', 'repos/docs'])
  await view.unmount()
})

test('choosing a repository ends the All scope, and the summary counts what is selected', async () => {
  const calls = []
  const props = { onSelect: (item, access) => calls.push([item.path, access]), onDeselect: (item) => calls.push([item.path, null]), onAllSelectionChange: (next) => calls.push(['all', next]) }
  const view = await mount(panel(props))
  await click(view.container.querySelector('[data-repo="repos/web"]'))
  assert.deepEqual(calls, [['all', null], ['repos/web', 'write']])
  await view.rerender(panel({ ...props, selectedRepositories: [{ path: 'repos/docs', accessType: 'read' }] }))
  assert.match(one(view.container, 'repository-selector-summary').textContent, /1 reference repositories.*1 selected repositories are currently hidden/)
  await view.rerender(panel({ ...props, allSelection: 'write' }))
  assert.equal(one(view.container, 'repository-all-option').dataset.access, 'write')
  assert.equal(one(view.container, 'repository-selector-default-grid'), null)
  await view.unmount()
})

test('a lone repository is selected once, and its main repository is context', async () => {
  const selected = []
  const props = { repositories: [{ name: 'main-repo', path: '.' }, { name: 'web', path: 'repos/web' }], onSelect: (item) => selected.push(item.path) }
  const view = await mount(panel(props))
  await view.rerender(panel({ ...props, selectedRepositories: [{ path: 'repos/web', accessType: 'write' }] }))
  assert.deepEqual(selected, ['repos/web'])
  assert.ok(one(view.container, 'repository-selector-main-context'))
  await view.unmount()
})

test('a project row opens its repositories, reports a failed load and scopes them all', async () => {
  const scopes = []
  const row = (props) =>
    h(OtherProjectRow, { projectId: 'p1', name: 'shop', path: '/shop', icon: h('i'), expanded: true, onToggleExpanded() {}, onScopeChange: (next) => scopes.push(next), onRetry: () => scopes.push('retry'), repositoryCount: 2, visibleCount: 0, ...props })
  const view = await mount(row({ scopeAccess: 'write', canClear: true, failed: true }))
  assert.match(view.container.textContent, /No repositories match/)
  await click(one(view.container, 'other-project-edit-all-p1'))
  await click(one(view.container, 'other-project-reference-all-p1'))
  await click(view.container.querySelector('[role="alert"] button'))
  assert.deepEqual(scopes, [null, 'read', 'retry'])
  await view.rerender(row({ expanded: false }))
  assert.equal(view.container.querySelector('#other-project-repositories-p1'), null)
  assert.equal(one(view.container, 'other-project-clear-p1').disabled, true)
  await view.unmount()

  const item = render(h(OtherProjectRepository, { path: 'repos/api', access: 'read' }, 'api'))
  assert.equal(one(item, 'other-project-repository').dataset.access, 'read')
  assert.equal(one(item, 'other-project-repository-badge').textContent, 'Reference')
})

test('a whole-project card toggles its access', async () => {
  const changes = []
  const view = await mount(h(OtherProjectCard, { projectId: 'p2', name: 'blog', icon: h('i'), access: 'read', onAccessChange: (next) => changes.push(next) }))
  await click(one(view.container, 'other-project-reference-p2'))
  await click(one(view.container, 'other-project-edit-p2'))
  assert.deepEqual(changes, [null, 'write'])
  await view.unmount()
})

test('the other-projects picker locks its controls and says why the list is empty', () => {
  const picker = (props) => render(h(OtherProjectsSelector, { query: '', onQueryChange() {}, onBatch() {}, tags: ['a', 'b'], activeTags: ['b'], ...props }, h('i', { 'data-row': '' })))
  const open = picker({ searchingCount: 3 })
  assert.equal(open.querySelectorAll('[data-row]').length, 1)
  assert.equal(one(open, 'other-projects-searching').textContent, 'Searching 3 projects…')
  assert.deepEqual([...open.querySelectorAll('[aria-pressed]')].map((node) => node.getAttribute('aria-pressed')), ['false', 'true'])
  const locked = picker({ readOnly: true, batchDisabled: true, empty: true })
  assert.equal(one(locked, 'other-projects-search').disabled, true)
  assert.equal(one(locked, 'other-projects-batch-edit').disabled, true)
  assert.ok(one(locked, 'other-projects-empty'))
  assert.ok(one(picker({ noMatches: true }), 'other-projects-no-matches'))
})

test('the summary line names the scope, and keeps the clear button when it has nothing to say', () => {
  assert.equal(render(h(ScopeSummaryLine, { lines: [] })).innerHTML, '')
  const line = render(h(ScopeSummaryLine, { lines: ['web: 1 edit', 'shop: whole project'], 'data-tour': 'scope-summary-line', className: 'flex-1' }))
  assert.equal(line.querySelector('p').title, 'web: 1 edit  ·  shop: whole project')
  assert.equal(line.querySelector('p').dataset.tour, 'scope-summary-line')
  assert.match(line.querySelector('p').className, /flex-1/)
  const clearable = render(h(ScopeSummaryLine, { lines: [], onClear() {} }))
  assert.ok(one(clearable, 'scope-clear-selection'))
  assert.equal(one(clearable, 'scope-summary-line'), null)
})
