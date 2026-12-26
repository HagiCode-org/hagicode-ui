// Batches twenty and twenty-one from the web app: the pieces of the equipment loadout and the skill kit views.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Tabs } from 'radix-ui'
import { renderToStaticMarkup } from 'react-dom/server'
import { HagiWorkspacePanel } from '../dist/hagi-panel.js'
import { HeroBuiltInSkillsGroup } from '../dist/hero-built-in-skills-group.js'
import { HeroEquipmentOption } from '../dist/hero-equipment-option.js'
import { HeroKitBay } from '../dist/hero-kit-bay.js'
import { HeroKitLibrary } from '../dist/hero-kit-library.js'
import { HeroLoadoutSlot } from '../dist/hero-loadout-slot.js'
import { HeroPortraitStatus } from '../dist/hero-portrait-status.js'
import { KitEffects, KitFrame, KitGlobalMarker, KitPowerBar, KitSlotMeter } from '../dist/kit-parts.js'
import { LoadoutNotice, LoadoutPanelHeader, LoadoutSectionContext, useLanded } from '../dist/loadout-panel-parts.js'
import { SkillCard, SkillCardBadge } from '../dist/skill-card.js'
import { SkillKitIcon } from '../dist/skill-icon.js'
import { SkillKitTagFilter, collectSortedKitTags, matchesAnyKitTag, toggleKitTag } from '../dist/skill-kit-tag-filter.js'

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

const skill = (slug, name, active = true) => ({ id: slug, slug, name, active })
const entry = (id, name, over) => ({ id, name, builtIn: false, scan: false, core: false, global: false, slot: null, total: over.skills.length, ...over })
const coreKit = { id: 'core', name: 'Core' }
const kits = [
  { id: 'web', name: 'Web', builtIn: true, tags: ['frontend'] },
  { id: 'ops', name: 'Ops', memberKeys: ['builtIn:deploy'] },
]
const entries = [
  entry('core', 'Core', { core: true, global: true, builtIn: true, skills: [skill('git', 'Git')] }),
  entry('web', 'Web', { builtIn: true, slot: 1, tags: ['frontend'], skills: [skill('git', 'Git'), skill('react', 'React', false)] }),
  entry('ops', 'Ops', { skills: [skill('deploy', 'Deploy')] }),
]
const model = (calls = []) => ({
  value: ['web', 'gone'],
  kits,
  coreKit,
  loaded: true,
  onAdd: (id) => calls.push(['add', id]),
  onRemove: (id) => calls.push(['remove', id]),
  onMove: (id, direction) => calls.push(['move', id, direction]),
})

test('tags sort by how they are written and toggle in and out', () => {
  const items = [{ tags: ['zeta', 'pl'] }, { tags: ['beta'] }, {}]
  assert.deepEqual(collectSortedKitTags(items, (tag) => (tag === 'pl' ? 'Alpha' : tag)), ['pl', 'beta', 'zeta'])
  assert.equal(matchesAnyKitTag(undefined, ['a']), false)
  assert.equal(matchesAnyKitTag(['a'], []), true)
  assert.deepEqual(toggleKitTag(toggleKitTag(['a'], 'b'), 'a'), ['b'])
  assert.equal(render(h(SkillKitTagFilter, { availableTags: [], selectedTags: [], tagCounts: new Map(), onToggleTag() {}, onClearTags() {} })).innerHTML, '')
})

test('a skill switch row reports the choice and words both states', async () => {
  const changes = []
  const view = await mount(h(HeroBuiltInSkillsGroup, {
    heroName: 'Ada',
    rows: [{ slug: 'review', name: 'Review', globalEnabled: false }],
    loading: false,
    readOnly: false,
    value: { review: 'enabled' },
    onChange: (...change) => changes.push(change),
    labels: { title: '技能' },
  }))
  assert.match(view.container.textContent, /技能/)
  assert.match(view.container.textContent, /Global: disabled · Effective for this agent: enabled/)
  await click(one(view.container, 'hero-loadout-built-in-skill-review-disabled'))
  await click(one(view.container, 'hero-loadout-built-in-skill-review-follow-global'))
  assert.deepEqual(changes, [['review', 'disabled'], ['review', 'followGlobal']])
  assert.equal(view.container.querySelector('[role="group"], [role="radiogroup"]').getAttribute('aria-label'), 'Review for Ada')
  await view.unmount()
})

test('the bay lists equipped, missing and shelved kits and drives the model', async () => {
  const calls = []
  const view = await mount(h(HeroKitBay, { skillKit: model(calls), entries, sections: null, readOnly: false, listProps: { 'data-tour': 'list' }, shelfProps: { 'data-tour': 'shelf' } }))
  const root = view.container
  assert.equal(one(root, 'hero-loadout-skill-kit-list').dataset.tour, 'list')
  assert.equal(one(root, 'hero-loadout-kit-shelf').dataset.tour, 'shelf')
  assert.equal(one(root, 'hero-loadout-kit-breakdown').textContent, '1 global + 2 custom')
  assert.equal(one(root, 'hero-loadout-kit-summary'), null)
  assert.equal(one(root, 'hero-loadout-skill-kit-item-gone').dataset.unavailable, 'true')
  assert.match(one(root, 'hero-loadout-skill-kit-item-web').textContent, /Skills 1\/2 active/)
  await click(one(root, 'hero-loadout-kit-shelf-item-ops'))
  await click(one(root, 'hero-loadout-skill-kit-item-web').querySelector('[aria-label="Move Web down"]'))
  await click(one(root, 'hero-loadout-skill-kit-item-web').querySelector('[aria-label="Remove Web"]'))
  assert.deepEqual(calls, [['add', 'ops'], ['move', 'web', 'down'], ['remove', 'web']])
  await view.unmount()
})

test('the bay totals what the sections load', () => {
  const sections = [{ kitId: 'core', skills: [skill('git', 'Git')] }, { kitId: 'web', skills: [skill('react', 'React', false)] }]
  const root = render(h(HeroKitBay, { skillKit: model(), entries, sections, readOnly: true }))
  assert.equal(one(root, 'hero-loadout-kit-summary').textContent, '1 of 2 skills active')
  assert.equal(one(root, 'hero-loadout-skill-kit-empty-slot'), null)
  assert.match(one(root, 'hero-loadout-skill-kit-item-web').textContent, /Skills 0\/1 active/)
})

test('the library groups every kit and says what an earlier one already loads', async () => {
  const calls = []
  const view = await mount(h(HeroKitLibrary, { open: true, onOpenChange() {}, skillKit: model(calls), entries, readOnly: false, initialKitId: 'web' }))
  const page = document.body
  assert.equal(one(page, 'hero-kit-library-count').textContent, '3 of 3 kits')
  assert.ok(one(page, 'hero-kit-library-group-global'))
  assert.ok(one(page, 'hero-kit-library-group-equipped'))
  assert.equal(one(page, 'hero-kit-library-slot-status').textContent, 'Slot 01')
  assert.match(one(page, 'hero-kit-library-skill-git').textContent, /Already loaded from Core/)
  await click(one(page, 'hero-kit-library-remove'))
  await click(one(page, 'hero-kit-library-item-ops'))
  await click(one(page, 'hero-kit-library-equip'))
  assert.deepEqual(calls, [['remove', 'web'], ['add', 'ops']])
  await view.unmount()
})

test('a skill card is one button, with the switch beside it, or a checkbox', async () => {
  const picks = []
  const view = await mount(h('ul', null,
    h(SkillCard, { name: 'Review', testId: 'card', kitNames: ['A', 'B'], highlighted: true, action: h('i'), onClick: (trigger) => picks.push(trigger.tagName) }),
    h(SkillCard, { name: 'Notes', checked: true, gridItem: false, onClick() {} }),
  ))
  const [first, second] = view.container.querySelectorAll('li button')
  await click(first)
  assert.deepEqual(picks, ['BUTTON'])
  assert.ok(first.hasAttribute('data-library-row'))
  assert.equal(second.getAttribute('role'), 'checkbox')
  assert.equal(second.hasAttribute('data-library-row'), false)
  assert.match(one(view.container, 'library-kit-marker').textContent, /2 kits/)
  assert.match(view.container.textContent, /Needs attention/)
  await view.unmount()
  assert.equal(render(h(SkillCardBadge, { variant: 'info', 'data-kind': 'x' }, 'New')).firstElementChild.dataset.kind, 'x')
})

test('the workspace panel draws only the parts it is given', () => {
  const bare = render(h(HagiWorkspacePanel, null, 'body'))
  assert.equal(bare.querySelector('[data-slot="hagi-panel-header"]'), null)
  assert.equal(bare.querySelector('[data-slot="hagi-panel"]').dataset.variant, 'workspace')
  const full = render(h(HagiWorkspacePanel, { title: 'Skills', density: 'compact', actions: h('b', null, 'Add'), toolbar: h('i') }, 'body'))
  assert.match(full.querySelector('[data-slot="hagi-panel-header"]').textContent, /SkillsAdd/)
  assert.ok(full.querySelector('[data-slot="hagi-panel-title"]').className.includes('text-lg'))
})
