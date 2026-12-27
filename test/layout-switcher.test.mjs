// The view switcher drawer and its storyboard, moved from the web app.
import { act, h, keyDown, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { LAYOUT_STORYBOARD, LayoutOptionPreview } from '../dist/layout-preview.js'
import { LayoutStoryboardStage } from '../dist/layout-storyboard-stage.js'
import { createLayoutToneStyle, LayoutSwitcher } from '../dist/layout-switcher.js'

const click = (element) => act(async () => element.click())
const Icon = () => null
const option = (value, over = {}) => ({
  value,
  preview: value,
  label: value,
  badge: 'b',
  description: 'd',
  bestFor: 'f',
  tradeoff: 't',
  icon: Icon,
  active: false,
  accent: 'var(--status-info)',
  steps: LAYOUT_STORYBOARD[value],
  attributes: { 'data-tour': `layout-option-${value}` },
  ...over,
})

test('every storyboard step has a piece that arrives or is spotlit on it, and no piece waits for a missing step', () => {
  for (const [view, steps] of Object.entries(LAYOUT_STORYBOARD)) {
    const html = renderToStaticMarkup(h(LayoutOptionPreview, { variant: view, step: 0 }))
    const host = document.createElement('div')
    host.innerHTML = html
    const nodes = [...host.querySelectorAll('[data-lo]')]
    const value = (node, name) => Number(node.getAttribute('style').match(new RegExp(`${name}:(\\d+)`))?.[1] ?? NaN)
    const arrivals = new Set(nodes.map((node) => value(node, '--s')))
    const spots = new Set(nodes.map((node) => (Number.isNaN(value(node, '--k')) ? value(node, '--s') : value(node, '--k'))))
    for (let step = 1; step <= steps.length; step += 1) assert.ok(arrivals.has(step) || spots.has(step), `${view} step ${step}`)
    assert.ok(Math.max(...arrivals) <= steps.length, view)
  }
})

test('choosing a step pauses on it and the last one offers Replay', async () => {
  const view = await mount(h(LayoutStoryboardStage, { option: option('kanban-full'), startHoldMs: 10_000, labels: { replay: '重播' } }))
  const stage = view.container.querySelector('[data-testid="layout-switcher-storyboard"]')
  const steps = stage.querySelectorAll('li button')
  assert.equal(steps.length, 4)
  await click(steps[1])
  assert.equal(stage.dataset.step, '2')
  assert.equal(steps[1].getAttribute('aria-current'), 'step')
  await click(steps[3])
  assert.equal(view.container.querySelector('[data-testid="layout-switcher-storyboard-play"]').textContent, '重播')
  await view.unmount()
})

test('the drawer opens on the active view, moves with the arrows and switches on a click', async () => {
  const chosen = []
  const groups = [
    { id: 'a', label: 'Sessions', options: [option('classic'), option('kanban-full', { active: true })] },
    { id: 'b', label: 'Panels', options: [option('cadence')] },
  ]
  const view = await mount(h(LayoutSwitcher, { groups, onSelect: (value) => chosen.push(value), triggerProps: { 'data-tour': 'layout-switcher' } }))
  const trigger = view.container.querySelector('[data-tour="layout-switcher"]')
  assert.equal(trigger.getAttribute('aria-label'), 'Layout mode switcher')
  await click(trigger)
  await settle()
  const rows = () => [...document.querySelectorAll('[role="radio"]')]
  assert.deepEqual(rows().map((row) => row.dataset.tour), ['layout-option-classic', 'layout-option-kanban-full', 'layout-option-cadence'])
  assert.equal(rows()[1].tabIndex, 0)
  await act(async () => rows()[1].focus())
  await keyDown(rows()[1], 'ArrowDown')
  assert.equal(document.activeElement, rows()[2])
  assert.equal(document.querySelector('.lo-rows').style.getPropertyValue('--lo-heads'), '2')
  await keyDown(rows()[2], 'ArrowDown')
  assert.equal(document.activeElement, rows()[0])
  await click(rows()[2])
  assert.deepEqual(chosen, ['cadence'])
  await view.unmount()
})

test('a tone is mixed from the accent alone', () => {
  const style = createLayoutToneStyle('var(--signal-gold)')
  assert.equal(style['--lo-accent'], 'var(--signal-gold)')
  assert.ok(Object.values(style).every((value) => value.includes('var(--signal-gold)')))
})
