// The version chips, release notes, avatar settings, filter pills and header parts moved from the web app.
import { act, fire, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AgentTypeFilterBar } from '../dist/agent-type-filter-bar.js'
import { getPillRowBreaks } from '../dist/balanced-pill-rows.js'
import { Firework } from '../dist/firework.js'
import { HeaderMobileQrCode } from '../dist/header-mobile-qr-code.js'
import { ProfileAvatarSettings } from '../dist/profile-avatar-settings.js'
import { ReleaseNotesList } from '../dist/release-notes-list.js'
import { RotatingMark } from '../dist/rotating-mark.js'
import { GamifiedVersionDisplay, PlainVersionDisplay } from '../dist/version-display.js'

const click = (element) => act(async () => element.click())

test('a version is plain text until it can be pressed', async () => {
  const view = await mount(h(PlainVersionDisplay, { version: 'v1', testId: 'version' }))
  assert.equal(view.container.querySelector('[data-testid="version"]').tagName, 'SPAN')
  await view.rerender(h(PlainVersionDisplay, { version: 'v1', testId: 'version', onClick: () => {} }))
  const button = view.container.querySelector('button')
  assert.equal(button.dataset.emphasis, 'quiet')
  assert.ok(button.classList.contains('statusbar-chip'))
  await view.unmount()
})

test('the update chip names both versions, and draws particles and urgency by intensity', async () => {
  let pressed = 0
  const view = await mount(h(GamifiedVersionDisplay, { version: '1.0', latestVersion: '1.1', intensity: 4, onClick: () => pressed++, urgencyMessage: 'Waiting 8 days.' }))
  const button = view.container.querySelector('button')
  assert.equal(button.getAttribute('aria-label'), 'Update available. Current version: 1.0, Latest version: 1.1. Click to view update information.')
  assert.equal(document.getElementById(button.getAttribute('aria-describedby')).textContent, 'Waiting 8 days.')
  assert.equal(button.querySelectorAll('.version-particle').length, 8)
  assert.equal(button.querySelector('circle').style.animationDuration, '0.75s')
  assert.equal(button.dataset.ambientMotion, 'on')
  await click(button)
  assert.equal(pressed, 1)
  await view.rerender(h(GamifiedVersionDisplay, { version: '1.0', intensity: 1, onClick: () => {}, ambientMotionEnabled: false }))
  assert.equal(button.getAttribute('aria-describedby'), null)
  assert.equal(button.dataset.ambientMotion, 'off')
  await view.unmount()
})

test('release notes collapse a long section and show the empty line when there is nothing', async () => {
  const entries = [1, 2, 3].map((n) => ({ scope: n === 1 ? 'ui' : '', description: `change ${n}`, sha: `s${n}`, url: `https://example.test/${n}` }))
  const view = await mount(h(ReleaseNotesList, { releaseNotes: { repositories: [{ name: 'o/r', features: entries, fixes: [], truncated: true }] }, previewLimit: 2, testId: 'notes' }))
  assert.equal(view.container.querySelectorAll('li').length, 2)
  assert.match(view.container.textContent, /This list is incomplete/)
  const toggle = view.container.querySelector('button[aria-expanded]')
  assert.equal(toggle.textContent, 'Show all 3')
  await click(toggle)
  assert.equal(view.container.querySelectorAll('li').length, 3)
  await view.rerender(h(ReleaseNotesList, { releaseNotes: { repositories: [{ name: 'o/r', features: [], fixes: [] }] }, labels: { empty: '无' } }))
  assert.equal(view.container.textContent, '无')
  await view.unmount()
})

test('a filter pill reports what it should become, and an error hides the bar', async () => {
  const toggled = []
  const options = [{ key: 'a', label: 'A' }, { key: 'b', label: 'B', accentColor: 'var(--primary)', testIdSuffix: 'bee' }]
  const view = await mount(h(AgentTypeFilterBar, { options, selectedKeys: ['a'], onToggle: (key, on) => toggled.push([key, on]) }))
  const pill = (id) => view.container.querySelector(`[data-testid="agent-type-filter-${id}"]`)
  assert.equal(pill('a').getAttribute('aria-pressed'), 'true')
  assert.equal(pill('bee').dataset.agentAccent, 'var(--primary)')
  await click(pill('a'))
  await click(pill('bee'))
  assert.deepEqual(toggled, [['a', false], ['b', true]])
  await view.rerender(h(AgentTypeFilterBar, { options, selectedKeys: [], onToggle: () => {}, error: 'no' }))
  assert.equal(view.container.innerHTML, '')
  await view.unmount()
})

test('pill rows hold nearly equal counts and never reorder', () => {
  const pills = Array(8).fill(40)
  assert.deepEqual(getPillRowBreaks(pills, 376, 8), [])
  assert.deepEqual(getPillRowBreaks(pills, 240, 8), [4])
  assert.deepEqual(getPillRowBreaks(pills.slice(1), 240, 8), [4])
  assert.deepEqual(getPillRowBreaks(pills, 136, 8), [3, 6])
  assert.deepEqual(getPillRowBreaks([65, 55, 30, 30, 30], 130, 8), [2])
})

test('removing a stored avatar saves at once when autoSave is on', async () => {
  const saved = []
  const view = await mount(h(ProfileAvatarSettings, { displayName: 'hagi', variant: 'avatar', autoSave: true, hasCustomAvatar: true, onSave: (change) => saved.push(change), testIdPrefix: 'p' }))
  assert.equal(view.container.querySelector('[data-testid="p-avatar-dropzone"]').getAttribute('aria-label'), 'Replace avatar')
  await click(view.container.querySelector('[data-testid="p-clear-avatar"]'))
  assert.deepEqual(saved, [{ removeAvatar: true, avatarFile: null }])
  await view.unmount()
})

test('a refused file shows why and leaves nothing to save', async () => {
  const view = await mount(h(ProfileAvatarSettings, { displayName: 'hagi', validateFile: () => 'Too large', onSave: () => assert.fail('saved'), testIdPrefix: 'p' }))
  const input = view.container.querySelector('input[type="file"]')
  const file = new window.File(['x'], 'a.png', { type: 'image/png' })
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  await fire(input, new window.Event('change', { bubbles: true }))
  assert.equal(view.container.querySelector('[data-testid="p-file-error"]').textContent, 'Too large')
  assert.equal(view.container.querySelector('[data-testid="p-save"]').disabled, true)
  await view.unmount()
})

test('a mark crossfades to the next one, and shows the fallback until it is ready', async () => {
  const renderMark = (key, className) => h('i', { className }, key)
  const view = await mount(h(RotatingMark, { markKey: 'a', ready: false, fallback: h('img', { alt: '' }), renderMark }))
  assert.ok(view.container.querySelector('img'))
  await view.rerender(h(RotatingMark, { markKey: 'a', renderMark, 'data-testid': 'brand' }))
  await view.rerender(h(RotatingMark, { markKey: 'b', renderMark, 'data-testid': 'brand' }))
  const marks = [...view.container.querySelectorAll('[data-testid="brand"] i')]
  assert.deepEqual(marks.map((mark) => mark.textContent), ['a', 'b'])
  assert.ok(marks[0].classList.contains('rotating-mark-leaving'))
  assert.ok(marks[1].classList.contains('rotating-mark-entering'))
  await act(async () => new Promise((resolve) => setTimeout(resolve, 350)))
  assert.deepEqual([...view.container.querySelectorAll('i')].map((mark) => mark.textContent), ['b'])
  await view.unmount()
})

test('the header QR button is named and the sparkle is decorative', async () => {
  const view = await mount(h('div', null, h(HeaderMobileQrCode, { renderQrCode: () => null, labels: { label: '手机打开' } }), h(Firework, { className: 'absolute' })))
  const button = view.container.querySelector('button')
  assert.equal(button.getAttribute('aria-label'), '手机打开')
  assert.equal(button.dataset.headerAction, 'mobile-qr')
  assert.equal(view.container.querySelector('.firework').getAttribute('aria-hidden'), 'true')
  await view.unmount()
})
