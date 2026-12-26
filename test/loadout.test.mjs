// Batches twenty and twenty-one from the web app: the pieces of the equipment loadout and the skill kit views.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Tabs } from 'radix-ui'
import { renderToStaticMarkup } from 'react-dom/server'
import { HeroEquipmentOption } from '../dist/hero-equipment-option.js'
import { HeroLoadoutSlot } from '../dist/hero-loadout-slot.js'
import { HeroPortraitStatus } from '../dist/hero-portrait-status.js'
import { KitEffects, KitFrame, KitGlobalMarker, KitPowerBar, KitSlotMeter } from '../dist/kit-parts.js'
import { LoadoutNotice, LoadoutPanelHeader, LoadoutSectionContext, useLanded } from '../dist/loadout-panel-parts.js'
import { SkillKitIcon } from '../dist/skill-icon.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, testId) => root.querySelector(`[data-testid="${testId}"]`)

test('a section header takes its pip from the container and its badge words from the caller', () => {
  const header = (value) => h(LoadoutSectionContext, { value }, h(LoadoutPanelHeader, { title: 'Engine', required: true, requiredLabel: '必填' }))
  const root = render(header({ status: 'blocked', statusLabel: 'Blocked', landed: false }))
  assert.equal(one(root, 'hero-loadout-pip').dataset.status, 'blocked')
  assert.match(root.textContent, /BlockedEngine必填/)
  assert.equal(one(render(h(LoadoutPanelHeader, { title: 'Engine' })), 'hero-loadout-pip'), null)
})

test('a section lands once when it becomes ready, never on first render', async () => {
  const seen = []
  const Probe = ({ status }) => {
    seen.push(useLanded(status))
    return null
  }
  const view = await mount(h(Probe, { status: 'ready' }))
  assert.equal(seen.at(-1), false)
  await view.rerender(h(Probe, { status: 'missing' }))
  await view.rerender(h(Probe, { status: 'ready' }))
  assert.equal(seen.at(-1), true)
  await act(async () => new Promise((resolve) => setTimeout(resolve, 720)))
  assert.equal(seen.at(-1), false)
  await view.unmount()
})

test('a notice offers its step only when it has both words and a handler', async () => {
  let clicks = 0
  const view = await mount(h(LoadoutNotice, { title: 'Pick an engine first', actionLabel: 'Go', onAction: () => clicks++ }))
  await click(view.container.querySelector('button'))
  assert.equal(clicks, 1)
  await view.rerender(h(LoadoutNotice, { title: 'Pick an engine first', actionLabel: 'Go' }))
  assert.equal(view.container.querySelector('button'), null)
  await view.unmount()
})

test('a slot is a tab that carries the hooks the app gives it', () => {
  const slot = h(HeroLoadoutSlot, { slot: 'kits', label: 'Kits', summary: 'None', status: 'empty', statusLabel: 'Empty', equippedId: '', icon: 'i', 'data-tour': 'agent-slot-kits', 'data-testid': 'slot' })
  const tab = one(render(h(Tabs.Root, { defaultValue: 'kits' }, h(Tabs.List, null, slot))), 'slot')
  assert.equal(tab.getAttribute('role'), 'tab')
  assert.equal(tab.dataset.tour, 'agent-slot-kits')
  assert.equal(tab.dataset.slotKey, 'kits')
  assert.equal(tab.dataset.status, 'empty')
  assert.equal(tab.title, 'Kits · None')
})

test('the portrait state says what it is, turns while busy and marks a failure', () => {
  const synced = render(h(HeroPortraitStatus, { label: 'Auto-saved' }))
  assert.equal(synced.querySelector('button').dataset.phase, 'synced')
  assert.equal(synced.querySelector('.hero-portrait-orbit'), null)
  assert.equal(synced.querySelectorAll('svg').length, 1)
  const failed = render(h(HeroPortraitStatus, { label: 'Save failed', failed: true, busy: true }))
  assert.equal(failed.querySelector('button').dataset.phase, 'failed')
  assert.ok(failed.querySelector('.hero-portrait-orbit'))
  assert.equal(failed.querySelector('[role="status"]').textContent, 'Save failed')
})

test('an equipment option picks only what is not picked yet', async () => {
  let picks = 0
  const option = (selected) => h(HeroEquipmentOption, { name: 'Codex', detail: 'codex', selected, onPick: () => picks++, icon: 'i', badge: h('b', null, 'Beta'), 'data-testid': 'option' })
  const view = await mount(option(false))
  await click(one(view.container, 'option'))
  await view.rerender(option(true))
  await click(one(view.container, 'option'))
  assert.equal(picks, 1)
  assert.equal(one(view.container, 'option').getAttribute('aria-pressed'), 'true')
  assert.equal(one(view.container, 'option').title, 'Codex · codex')
  assert.match(view.container.textContent, /CodexBetacodex/)
  await view.unmount()
})

test('the kit meter, bar, frame and marker read out what they draw', () => {
  const meter = render(h(KitSlotMeter, { used: 3 }))
  assert.equal(one(meter, 'hero-loadout-kit-meter').getAttribute('aria-label'), '3 of 10 kit slots used')
  assert.equal(meter.querySelectorAll('.hero-kit-seg[data-on]').length, 3)
  assert.equal(render(h(KitSlotMeter, { used: 1, max: 4, compact: true })).querySelectorAll('.hero-kit-seg').length, 4)
  const bar = render(h(KitPowerBar, { active: 1, total: 4 }))
  assert.match(bar.textContent, /Skills 1\/4 active/)
  assert.match(bar.querySelector('.hero-kit-power').getAttribute('style'), /scaleX\(0\.25\)/)
  const frame = render(h(KitFrame, { name: 'Core', state: 'core' }))
  assert.equal(frame.firstElementChild.dataset.state, 'core')
  assert.ok(frame.querySelector('[data-slot="letter-avatar"], svg'))
  assert.equal(one(render(h(KitFrame, { name: 'Web', state: 'equipped', slot: 2 })), 'hero-kit-frame-slot').textContent, '02')
  assert.equal(render(h(KitGlobalMarker, { label: 'Everyone' })).textContent, 'Everyone')
  assert.equal(render(h(SkillKitIcon, { name: 'web', icon: 'data:image/png;base64,AA==' })).querySelector('img').dataset.slot, 'skill-kit-icon')
})

test('kit effects put the active skills first and count the rest', () => {
  const skills = [
    { id: 'a', name: 'Audit', active: false },
    { id: 'b', name: 'Build', active: true },
    { id: 'c', name: 'Check', active: true },
  ]
  assert.equal(one(render(h(KitEffects, { skills, total: 3 })), 'hero-kit-effects').textContent, '+Build+Check+1')
  assert.equal(one(render(h(KitEffects, { skills, total: 3, variant: 'inline', limit: 3 })), 'hero-kit-effects').textContent, '+ Build · Check · Audit')
  assert.equal(render(h(KitEffects, { skills: [], total: 5 })).textContent, 'Skills 5')
})
