// Batch eleven from the web app: the hero card and its parts, the marks, motion and small model views around it.
import { act, click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bot } from 'lucide-react'
import { AgentAvatarCornerBadge, resolveAgentAvatarCornerSize } from '../dist/agent-avatar.js'
import { AgentCliFeatureIndicators } from '../dist/agent-cli-feature-indicators.js'
import { DropdownMenu } from '../dist/dropdown-menu.js'
import { HERO_EASE, captureHeroCommit, discardPendingHeroCommit, flyHeroToNewSessionCard, playHeroLock } from '../dist/hero-commit-motion.js'
import { captureRosterTransfer, playRosterTransfer } from '../dist/hero-roster-motion.js'
import { HeroSelectionCard } from '../dist/hero-selection-card.js'
import { COMPACT_HERO_CARD_STYLE } from '../dist/hero-selection-card-layout.js'
import { resolveHeroSelectionCardPresentation, splitAgentCliModelSummary } from '../dist/hero-selection-card-utils.js'
import { HeroSplitButton } from '../dist/hero-split-button.js'
import { HeroStatusMarkers } from '../dist/hero-status-markers.js'
import { ModelCapabilitySummary } from '../dist/model-capability-summary.js'
import { ModelCatalogStatus } from '../dist/model-catalog-status.js'
import { TooltipProvider } from '../dist/tooltip.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, selector) => root.querySelector(selector)
const card = (props) =>
  h(HeroSelectionCard, { heroId: 'aya', name: 'Aya', variant: 'avatar-only', renderAvatar: ({ size }) => h('i', { 'data-avatar': size }), ...props })

test('a card with a click handler is a toggle button, and one without is a plain frame', async () => {
  const clicks = []
  const view = await mount(card({ onClick: () => clicks.push(1), 'data-tour': 'agent-card-aya', spotlight: 'default' }))
  const button = view.container.querySelector('button')
  assert.equal(button.getAttribute('aria-pressed'), 'false')
  assert.equal(button.dataset.tour, 'agent-card-aya')
  assert.equal(button.dataset.heroId, 'aya')
  assert.equal(button.dataset.heroSpotlight, 'default')
  assert.equal(button.dataset.avatarSize, 'xl')
  await click(button)
  assert.equal(clicks.length, 1)
  await view.unmount()

  const frame = render(card({ 'data-tour': 'agent-card-aya' })).firstElementChild
  assert.equal(frame.tagName, 'DIV')
  assert.equal(frame.getAttribute('data-tour'), null)
})

test('loading hides the avatar and its corner mark; a committed card stays selected while disabled', () => {
  const corner = () => h('b', { 'data-corner-mark': '' })
  const loading = render(card({ loading: true, loadingLabel: '加载中', renderCornerBadge: corner }))
  assert.equal(one(loading, '[data-avatar]'), null)
  assert.equal(one(loading, '[data-corner-mark]'), null)
  assert.equal(one(loading, '[data-testid="hero-selection-card-loading"]').getAttribute('aria-label'), '加载中')

  const committed = render(card({ disabled: true, committed: true, onClick: () => undefined, renderCornerBadge: corner })).firstElementChild
  assert.equal(committed.getAttribute('data-hero-committed'), '')
  assert.equal(committed.getAttribute('aria-busy'), 'true')
  assert.ok(!committed.className.includes('opacity-65'))
  assert.ok(committed.querySelector('[data-corner-mark]'))

  const compact = render(card({ style: COMPACT_HERO_CARD_STYLE }))
  assert.equal(one(compact, '[data-avatar]').getAttribute('data-avatar'), 'thumbnail')
})

test('the card shows the model only in the model variant, and at most two tips', () => {
  const pair = render(card({ variant: 'agent-cli-model-pair', secondaryLabel: 'opus', subtitle: 'hidden' }))
  assert.equal(one(pair, '[data-testid="hero-selection-card-secondary-label"]').textContent, 'opus')
  assert.ok(!pair.textContent.includes('hidden'))
  const tips = render(card({ variant: 'two-tips', tips: [' one ', '', 'two', 'three'] }))
  assert.deepEqual(
    [...tips.querySelectorAll('[data-testid="hero-selection-card-tips"] > div')].map((node) => node.textContent),
    ['one', 'two'],
  )
})

test('the summary helpers split a CLI and model pair and fall back to the summary as subtitle', () => {
  assert.deepEqual(splitAgentCliModelSummary('Claude ／ opus'), { primaryLabel: 'Claude', secondaryLabel: 'opus' })
  assert.equal(resolveHeroSelectionCardPresentation({ summaries: ['Claude | opus'] }).variant, 'agent-cli-model-pair')
  const plain = resolveHeroSelectionCardPresentation({ summaries: ['  Reviews code '] })
  assert.deepEqual([plain.variant, plain.subtitle], ['avatar-only', 'Reviews code'])
})

test('marks, corner badge, feature slots and model views carry their states', () => {
  const markers = render(h(TooltipProvider, null, h(HeroStatusMarkers, { testId: 'marks', markers: [{ kind: 'default', label: 'Default', testId: 'mark' }] })))
  assert.ok(one(markers, '[data-testid="marks"][data-hero-commit-omit]'))
  assert.equal(one(markers, '[data-testid="mark"]').dataset.kind, 'default')

  const corner = render(h(AgentAvatarCornerBadge, null, 'x')).firstElementChild
  assert.equal(corner.dataset.corner, 'bottom-right')
  assert.equal(corner.dataset.slot, 'agent-cli-corner-badge')
  assert.deepEqual(['thumbnail', 'xl', '2xl', 'md', null].map(resolveAgentAvatarCornerSize), ['icon', 'xs', 'xs', 'icon', 'icon'])

  const slots = render(
    h(TooltipProvider, null, h(AgentCliFeatureIndicators, { slots: [{ id: 'image', icon: Bot, supported: false, label: 'Image: no', reason: 'Blind model' }] })),
  )
  const slot = one(slots, '[data-feature="image"]')
  assert.equal(slot.dataset.supported, 'false')
  assert.equal(slot.getAttribute('aria-label'), 'Image: no')
  assert.ok(slot.getAttribute('aria-describedby'))

  assert.equal(renderToStaticMarkup(h(ModelCapabilitySummary, { known: [], full: 'all unknown' })), '')
  assert.equal(one(render(h(ModelCapabilitySummary, { known: ['a', 'b'], full: 'f' })), 'p').title, 'f')
  assert.equal(render(h(ModelCatalogStatus, { messages: ['Connected', 'Stale'] })).textContent, 'Connected · Stale')
})

test('the split button draws the avatar until it is loading', () => {
  const props = { onPrimaryClick: () => undefined, primaryAriaLabel: 'start', triggerAriaLabel: 'choose', avatar: h('i', { 'data-avatar': '' }), primaryTestId: 'p', avatarTestId: 'a', triggerTestId: 't' }
  const idle = render(h(DropdownMenu, null, h(HeroSplitButton, props)))
  assert.ok(one(idle, '[data-testid="a"] [data-avatar]'))
  assert.equal(one(idle, '[data-testid="t"]').getAttribute('aria-haspopup'), 'menu')
  const busy = render(h(DropdownMenu, null, h(HeroSplitButton, { ...props, loading: true })))
  assert.equal(one(busy, '[data-avatar]'), null)
})

test('motion does nothing it cannot do: no animate, no captured card', async () => {
  const element = document.createElement('div')
  element.animate = undefined
  playHeroLock(element)
  captureHeroCommit('nobody')
  assert.equal(await flyHeroToNewSessionCard('s1', { findCards: () => [] }), false)
  discardPendingHeroCommit()
  assert.match(HERO_EASE, /cubic-bezier/)

  // A roster move whose receiving card is filtered out still answers for the area.
  const landed = []
  const root = document.createElement('div')
  const cleanup = playRosterTransfer(root, captureRosterTransfer(root, 'aya', 'assigned'), (zone) => landed.push(zone))
  cleanup()
  assert.deepEqual(landed, ['assigned'])
})

test('the flight lands where the app says the session’s card and hero slot are', async () => {
  const rect = (left, width) => ({ left, top: 0, width, height: width, right: left + width, bottom: width })
  const place = (element, box) => Object.assign(element, { getBoundingClientRect: () => box, animate: () => ({ finished: Promise.resolve() }) })
  const prototype = window.HTMLElement.prototype
  const { animate, getBoundingClientRect } = prototype
  const reduced = window.matchMedia
  window.matchMedia = () => ({ matches: false })
  prototype.animate = () => ({ finished: Promise.resolve() })
  prototype.getBoundingClientRect = () => rect(10, 40)

  const holder = document.createElement('div')
  holder.innerHTML = '<button data-hero-id="aya"><span data-hero-commit-avatar=""><img></span></button>'
  const slot = document.createElement('span')
  const hidden = place(document.createElement('div'), rect(0, 0))
  const card = place(document.createElement('div'), rect(200, 120))
  card.appendChild(place(slot, rect(210, 20)))
  let popped = 0
  slot.animate = () => ((popped += 1), { finished: Promise.resolve() })
  document.body.append(holder, hidden, card)

  try {
    const asked = []
    captureHeroCommit('aya')
    const flown = await flyHeroToNewSessionCard('s1', {
      findCards: (id) => (asked.push(id), [hidden, card]),
      findAvatarSlot: (found) => (assert.equal(found, card), slot),
    })
    assert.equal(flown, true)
    assert.deepEqual(asked, ['s1'])
    assert.equal(popped, 1)
    await act(async () => undefined)
    assert.equal(document.querySelector('[data-hero-flight]'), null)
  } finally {
    discardPendingHeroCommit()
    Object.assign(prototype, { animate, getBoundingClientRect })
    window.matchMedia = reduced
    holder.remove()
    hidden.remove()
    card.remove()
  }
})

test('the spotlight stylesheet keeps its states and stills them for reduced motion', () => {
  const css = readFileSync(new URL('../hero-spotlight.css', import.meta.url), 'utf8')
  for (const selector of ['button[data-hero-spotlight="quick-submit"]', '.hero-status-marker', 'button[data-hero-chip][data-hero-committed]', 'prefers-reduced-motion: reduce']) {
    assert.ok(css.includes(selector), selector)
  }
})
