// The remote input field moved from the web app: the floating controls, the page preview and the arrival marks.
import { act, click, h, hover, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { RemoteInputField } from '../dist/remote-input-field.js'

const field = (props) =>
  h(RemoteInputField, { value: '', openPageHref: '/remote', ...props, children: (slot) => h('textarea', { 'aria-label': 'field', readOnly: true, ...slot }) })

const controls = (container) => container.querySelector('[data-testid="remote-input-controls"]')

test('a field without controls has no button or link and reserves nothing', async () => {
  const view = await mount(field({ showControls: false }))
  assert.equal(view.container.querySelectorAll('button, a').length, 0)
  const textarea = view.container.querySelector('textarea')
  assert.equal(textarea.getAttribute('class'), null)
  assert.equal(textarea.dataset.reserveBottom, undefined)
  await view.unmount()
})

test('the toggle button is named by the state, takes the app’s texts and is disabled only while idle and unavailable', async () => {
  let toggles = 0
  const view = await mount(field({ onToggle: () => toggles++ }))
  const button = () => view.container.querySelector('button')
  assert.equal(button().getAttribute('aria-label'), 'Start remote input')
  assert.equal(button().title, 'Start remote input')
  await click(button())
  assert.equal(toggles, 1)
  await view.rerender(field({ available: false }))
  assert.equal(button().disabled, true)
  await view.rerender(field({ available: false, state: 'auto-listening' }))
  assert.equal(button().disabled, false)
  assert.equal(button().getAttribute('aria-label'), 'Stop remote input')
  await view.rerender(field({ state: 'error', buttonLabel: '连接失败' }))
  assert.equal(button().getAttribute('aria-label'), '连接失败')
  assert.match(button().className, /text-destructive/)
  await view.unmount()
})

test('the open-page link opens a new tab, and hovering it shows the address and the QR code outside the field', async () => {
  const view = await mount(field({ openPageUrl: 'https://host/remote', qrCode: h('svg', { 'data-qr': true }), openPageLabel: 'Open page' }))
  const link = view.container.querySelector('a')
  assert.deepEqual([link.getAttribute('href'), link.target, link.rel, link.getAttribute('aria-label')], ['/remote', '_blank', 'noreferrer', 'Open page'])
  const preview = () => document.querySelector('[data-hagicode-floating-layer="remote-input-qr-preview"]')
  await hover(view.container.querySelector('[data-testid="remote-input-open-page-trigger"]'), true)
  assert.match(preview().textContent, /Open page.*https:\/\/host\/remote/)
  assert.ok(preview().querySelector('[data-qr]'))
  assert.equal(view.container.contains(preview()), false)
  // The controls going away closes the preview, which gets no mouseleave then.
  await view.rerender(field({ showControls: false }))
  assert.equal(preview(), null)
  await view.rerender(field({}))
  assert.equal(preview(), null)
  await view.unmount()
})

test('a one-line field keeps the controls on its right edge and drops the corner chip', async () => {
  const view = await mount(field({ value: 'x' }))
  assert.equal(controls(view.container).dataset.placement, 'end')
  assert.match(view.container.querySelector('textarea').className, /pr-\[calc/)
  await view.rerender(field({ value: 'x', arrival: 1 }))
  assert.ok(view.container.querySelector('.remote-arrival-edge'))
  assert.equal(view.container.querySelector('.remote-arrival-chip'), null)
  assert.ok(view.container.querySelector('button .remote-arrival-ring[data-tone="link"]'))
  await view.unmount()
})

test('each arrival plays the marks once, announces it, and takes them down after 1.8s', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  const props = { showControls: false, receivedMessage: 'Got it' }
  const view = await mount(field(props))
  const marks = () => view.container.querySelector('.remote-arrival')
  const status = () => view.container.querySelector('[role="status"]').textContent
  assert.equal(marks(), null)
  assert.equal(status(), '')
  await view.rerender(field({ ...props, arrival: 1 }))
  const first = marks()
  assert.ok(first)
  assert.equal(first.getAttribute('aria-hidden'), 'true')
  assert.ok(view.container.querySelector('.remote-arrival-chip'))
  assert.equal(status(), 'Got it')
  await act(async () => mock.timers.tick(1000))
  await view.rerender(field({ ...props, arrival: 2 }))
  assert.notEqual(marks(), first)
  await act(async () => mock.timers.tick(1799))
  assert.ok(marks())
  await act(async () => mock.timers.tick(1))
  assert.equal(marks(), null)
  assert.equal(status(), '')
  await view.unmount()
  mock.timers.reset()
})
