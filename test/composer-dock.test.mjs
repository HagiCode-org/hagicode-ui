// Batch nine from the web app: the composer's switch and send buttons, the side dock and its process figures.
import { act, click, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConversationModeSwitch } from '../dist/conversation-mode-switch.js'
import { ProcessTreeSummaryLine, ProcessTreeTabGlance } from '../dist/conversation/process-tree-glance.js'
import { QuickSendSteerButtons } from '../dist/quick-send-steer-buttons.js'
import { ConversationSendSteerButton, SENT_CUE_HOLD_MS } from '../dist/send-steer-button.js'
import { SessionSideDock } from '../dist/side-dock.js'
import { useDisclosurePresence } from '../dist/use-disclosure-presence.js'
import { resolveSideDockTab, useSideDockState } from '../dist/use-side-dock-state.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)

test('the mode switch names the state it is in', async () => {
  const seen = []
  const view = await mount(h(ConversationModeSwitch, { onCheckedChange: (next) => seen.push(next) }))
  const control = view.container.querySelector('[role="switch"]')
  assert.equal(control.getAttribute('aria-valuetext'), 'Read-only mode')
  await click(control)
  assert.deepEqual(seen, [true])
  assert.equal(control.dataset.conversationMode, 'edit')
  assert.equal(control.getAttribute('aria-valuetext'), 'Edit mode')
  await view.unmount()
})

test('send and steer share one control, a blocked part names its reason, and the tour anchor is the app’s', async () => {
  const calls = []
  const props = { sending: false, sendDisabled: false, onSend: () => calls.push('send'), 'data-tour': 'composer-send', sentCue: 0 }
  const view = await mount(h(ConversationSendSteerButton, props))
  assert.equal($('send-button').dataset.tour, 'composer-send')
  assert.equal($('steer-button'), null)
  await click($('send-button'))
  await view.rerender(h(ConversationSendSteerButton, { ...props, sentCue: 1 }))
  assert.equal($('send-glyph').dataset.state, 'sent')
  await act(async () => new Promise((resolve) => setTimeout(resolve, SENT_CUE_HOLD_MS + 50)))
  assert.equal($('send-glyph').dataset.state, 'send')

  const steer = { reasonText: 'No run', steering: false, disabled: false, onSteer: () => calls.push('steer') }
  await view.rerender(h(ConversationSendSteerButton, { ...props, sendDisabled: true, sendReasonText: 'Type first', defaultAction: 'steer', steer }))
  assert.equal($('send-steer-button').firstElementChild.dataset.testid, 'steer-button')
  assert.equal($('steer-button').getAttribute('aria-label'), 'Steer (No run)')
  assert.equal($('send-button').getAttribute('aria-disabled'), 'true')
  await click($('send-button'))
  await click($('steer-button'))
  assert.deepEqual(calls, ['send'])
  await view.unmount()
})

test('the quick pair drops Steer for an agent without it and words a block', () => {
  const alone = render(h(QuickSendSteerButtons, { sending: false, sendDisabled: false, onSend: () => {} }))
  assert.equal(alone.querySelectorAll('button').length, 1)
  const pair = (reason) => render(h(QuickSendSteerButtons, { sending: false, sendDisabled: false, onSend: () => {}, steer: { steering: false, reason, onSteer: () => {} } }))
  assert.equal(pair('empty').querySelector('[data-testid="quick-steer-button"]').getAttribute('aria-label'), 'Steer')
  assert.equal(pair('empty').querySelector('[data-testid="quick-steer-button"]').getAttribute('aria-disabled'), 'true')
  assert.match(pair('noRun').querySelector('[data-testid="quick-steer-button"]').getAttribute('aria-label'), /No run is active/)
})

test('the dock state is closed for every new session and falls back to an available tab', async () => {
  let controls
  const Probe = ({ id }) => {
    controls = useSideDockState(id)
    return null
  }
  const view = await mount(h(Probe, { id: 'a' }))
  await act(async () => controls.select('files'))
  assert.deepEqual([controls.open, controls.tab], [true, 'files'])
  await act(async () => controls.toggle())
  assert.deepEqual([controls.open, controls.tab], [false, 'files'])
  await view.rerender(h(Probe, { id: 'b' }))
  assert.deepEqual([controls.open, controls.tab], [false, null])
  await view.unmount()
  assert.equal(resolveSideDockTab('files', ['agents']), 'agents')
  assert.equal(resolveSideDockTab(null, []), null)
})

test('a closing body stays for its transition only where motion is allowed', async () => {
  let presence
  const Probe = ({ open }) => {
    presence = useDisclosurePresence(open, 10)
    return null
  }
  const reduced = window.matchMedia
  window.matchMedia = () => ({ matches: false })
  const view = await mount(h(Probe, { open: true }))
  await view.rerender(h(Probe, { open: false }))
  assert.deepEqual(presence, { mounted: true, state: 'closed' })
  await act(async () => new Promise((resolve) => setTimeout(resolve, 30)))
  assert.equal(presence.mounted, false)
  window.matchMedia = () => ({ matches: true })
  await view.rerender(h(Probe, { open: true }))
  await view.rerender(h(Probe, { open: false }))
  assert.equal(presence.mounted, false)
  window.matchMedia = reduced
  await view.unmount()
})

test('the dock reads as one banner and opens into tabs that the keyboard moves between', async () => {
  const calls = []
  const tab = (id) => ({ id, label: id, ariaLabel: `${id} tab`, glance: id, renderBody: (open) => `${id} body ${open}` })
  const props = { variant: 'card', tabs: [tab('agents'), tab('files')], activeTab: 'agents', open: false, onSelectTab: (id) => calls.push(id), onToggle: () => calls.push('toggle'), tabAttributes: (id) => ({ 'data-tour': `side-dock-${id}` }) }
  const view = await mount(h(SessionSideDock, props))
  const banner = $('side-dock-toggle')
  assert.equal(banner.getAttribute('aria-label'), 'Session activity: agents tab; files tab')
  assert.equal(document.querySelectorAll('[data-tour^="side-dock-"]').length, 2)
  await click(banner)
  await view.rerender(h(SessionSideDock, { ...props, open: true }))
  await settle()
  const tabs = () => [...document.querySelectorAll('[role="tab"]')]
  assert.equal(document.activeElement, tabs()[0])
  assert.equal(tabs()[1].dataset.tour, 'side-dock-files')
  await keyDown(tabs()[0], 'ArrowRight')
  assert.equal(document.activeElement, tabs()[1])
  await click(tabs()[1])
  await click(tabs()[0])
  assert.deepEqual(calls, ['toggle', 'files', 'toggle'])
  assert.match(document.querySelector('[role="tabpanel"]:not([hidden])').textContent, /agents body true/)
  await view.unmount()
  assert.equal(renderToStaticMarkup(h(SessionSideDock, { ...props, tabs: [] })), '')
})

test('the dock stylesheet keeps its motion finite and leaves the app’s own lists to the app', () => {
  const css = readFileSync(new URL('../side-dock.css', import.meta.url), 'utf8')
  for (const name of ['@container sdock', 'prefers-reduced-motion: reduce', '.side-dock-process-glance .process-tree-glance-main', '.agent-work-glance']) assert.ok(css.includes(name), name)
  assert.doesNotMatch(css, /infinite|changed-files|process-tree-panel/)
})

test('the process figures count live rows, warn of orphans and say why there are none', () => {
  const node = { pid: 1, parentPid: 0, name: 'claude', commandLineRedacted: false, commandLineTruncated: false, startedAtUtc: '2026-12-26T00:00:00Z', cpuPercent: 7.5, memoryBytes: 10240, status: 'running', isOrphan: false }
  const headline = { rootState: 'running', nodes: [node, { ...node, pid: 2, isOrphan: true }] }
  const tab = render(h(ProcessTreeTabGlance, { headline }))
  assert.equal(tab.querySelector('[data-testid="process-tree-count"]').textContent, '2')
  assert.equal(tab.querySelector('[data-testid="process-tree-glance-orphans"]').getAttribute('title'), 'orphan')
  const line = render(h(ProcessTreeSummaryLine, { headline, title: 'Sampled now' })).firstElementChild
  assert.equal(line.title, 'Sampled now')
  assert.match(line.textContent, /claudeCPU15\.0%Memory20 KB/)
  assert.equal(renderToStaticMarkup(h(ProcessTreeTabGlance, { headline: { ...headline, platform: 'unsupported' } })), '')
  assert.match(render(h(ProcessTreeSummaryLine, { headline: { rootState: 'none', nodes: [] } })).textContent, /No process is running/)
})

test('the composer buttons take the app’s test ids in place of the neutral ones', () => {
  const testIds = { group: 'app-group', send: 'app-send', steer: 'app-steer' }
  const steer = { reasonText: null, steering: false, disabled: false }
  const merged = render(h(ConversationSendSteerButton, { sending: false, sendDisabled: false, onSend: () => {}, steer, testIds: { ...testIds, glyph: 'app-glyph' } }))
  const pair = render(h(QuickSendSteerButtons, { sending: false, sendDisabled: false, onSend: () => {}, steer: { steering: false, reason: null, onSteer: () => {} }, testIds }))
  for (const id of ['app-group', 'app-send', 'app-steer', 'app-glyph']) assert.ok(merged.querySelector(`[data-testid="${id}"]`), id)
  for (const id of ['app-group', 'app-send', 'app-steer']) assert.ok(pair.querySelector(`[data-testid="${id}"]`), id)
  const neutral = render(h(QuickSendSteerButtons, { sending: false, sendDisabled: false, onSend: () => {} }))
  assert.equal(neutral.querySelector('button').dataset.testid, 'quick-send-button')
})

test('the side dock is named neutrally unless the app names it', () => {
  const tabs = [{ id: 'a', label: 'a', ariaLabel: 'a', glance: 'a', renderBody: () => null }]
  const props = { variant: 'card', tabs, activeTab: 'a', open: false, onSelectTab: () => {}, onToggle: () => {} }
  assert.equal(render(h(SessionSideDock, props)).firstElementChild.dataset.testid, 'side-dock')
  assert.equal(render(h(SessionSideDock, { ...props, testId: 'app-dock' })).firstElementChild.dataset.testid, 'app-dock')
})
