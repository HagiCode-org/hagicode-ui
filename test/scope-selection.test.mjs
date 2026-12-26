// Batch eighteen from the web app: the repository row and card with their access zones, and the "All" scope.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { AllScopeOption } from '../dist/all-scope-option.js'
import { RepositoryCard, RepositoryCardSkeleton } from '../dist/repository-card.js'
import { RepositoryCardErrorBoundary } from '../dist/repository-card-error-boundary.js'
import { RepositoryRow } from '../dist/repository-row.js'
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
