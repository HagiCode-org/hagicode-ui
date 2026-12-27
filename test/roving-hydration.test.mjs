// The merged roving focus and the break reminder views, moved from the web app.
import { act, h, keyDown, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DropletIcon, toLevelPercent } from '../dist/droplet-icon.js'
import { HydrationPopover } from '../dist/hydration-popover.js'
import { HydrationReminderChip } from '../dist/hydration-reminder-chip.js'
import { isActivationKey, moveFocusWithin, nextRovingIndex, useRovingFocus } from '../dist/roving-focus.js'
import { TooltipProvider } from '../dist/tooltip.js'

const click = (element) => act(async () => element.click())

test('a toolbar wraps, a list clamps, and each reads its own arrows', () => {
  const bar = { orientation: 'horizontal', loop: true }
  assert.equal(nextRovingIndex(2, 3, 'ArrowRight', bar), 0)
  assert.equal(nextRovingIndex(-1, 3, 'ArrowLeft', bar), 2)
  assert.equal(nextRovingIndex(0, 3, 'ArrowDown', bar), null)
  assert.equal(nextRovingIndex(2, 3, 'ArrowDown'), 2)
  assert.equal(nextRovingIndex(0, 3, 'ArrowUp'), 0)
  assert.equal(nextRovingIndex(1, 3, 'End'), 2)
  assert.equal(nextRovingIndex(0, 0, 'Home'), null)
  assert.ok(isActivationKey(' ') && isActivationKey('Enter') && !isActivationKey('a'))
})

function Row({ items, options }) {
  const ref = useRef(null)
  const handlers = useRovingFocus(ref, { selector: '[data-item]', ...options })
  return h(
    'div',
    { ref, ...handlers },
    h('input', { 'aria-label': 'search' }),
    items.map(({ id, ...props }) => h('button', { key: id, 'data-item': '', id, ...props }, id)),
  )
}

const stops = (container) => [...container.querySelectorAll('[data-item]')].filter((item) => item.tabIndex === 0).map((item) => item.id)
const find = (container, id) => container.querySelector(`#${id}`)

test('the Tab stop follows its position in a toolbar, and disabled actions are passed over', async () => {
  const options = { orientation: 'horizontal', loop: true, skipDisabled: true }
  const view = await mount(h(Row, { options, items: [{ id: 'a' }, { id: 'b', disabled: true }, { id: 'c' }] }))
  assert.deepEqual(stops(view.container), ['a'])
  await act(async () => find(view.container, 'a').focus())
  const event = await keyDown(find(view.container, 'a'), 'ArrowRight')
  assert.ok(event.defaultPrevented)
  assert.equal(document.activeElement.id, 'c')
  assert.deepEqual(stops(view.container), ['c'])
  await view.rerender(h(Row, { options, items: [{ id: 'new' }, { id: 'a' }, { id: 'b' }, { id: 'c' }] }))
  assert.deepEqual(stops(view.container), ['b'])
  const outside = await keyDown(view.container.querySelector('input'), 'ArrowRight')
  assert.equal(outside.defaultPrevented, false)
  await view.unmount()
})

test('the Tab stop follows its element in a list, starting on the item the app names', async () => {
  const options = { track: 'element', initialItem: (items) => items.find((item) => item.getAttribute('aria-pressed') === 'true') }
  const view = await mount(h(Row, { options, items: [{ id: 'a' }, { id: 'b', 'aria-pressed': true }] }))
  assert.deepEqual(stops(view.container), ['b'])
  await act(async () => find(view.container, 'a').focus())
  await view.rerender(h(Row, { options, items: [{ id: 'new' }, { id: 'a' }, { id: 'b', 'aria-pressed': true }] }))
  assert.deepEqual(stops(view.container), ['a'])
  await view.unmount()
})

test('a key pressed inside an item moves between the items', async () => {
  const view = await mount(h('div', null, h('div', { tabIndex: 0, 'data-card': '', id: 'one' }, h('span', { id: 'inner' })), h('div', { tabIndex: 0, 'data-card': '', id: 'two' })))
  assert.equal(moveFocusWithin(view.container, find(view.container, 'inner'), 'ArrowDown', { selector: '[data-card]' }), true)
  assert.equal(document.activeElement.id, 'two')
  assert.equal(moveFocusWithin(view.container, find(view.container, 'two'), 'x', { selector: '[data-card]' }), false)
  await view.unmount()
})

test('the droplet shows its level, and no lit layer when disabled', () => {
  assert.equal(toLevelPercent(1.4), 100)
  const half = renderToStaticMarkup(h(DropletIcon, { waterLevel: 0.5, color: 'red', ariaLabel: 'half' }))
  assert.match(half, /data-water-level="50"/)
  assert.match(half, /data-water-layer="lit"/)
  const off = renderToStaticMarkup(h(DropletIcon, { waterLevel: 0.5, color: 'red', isDisabled: true }))
  assert.doesNotMatch(off, /data-water-layer="lit"/)
  assert.match(off, /aria-label="Break reminder is off"/)
})

const summary = { minutes: 12, seconds: 5, todayCount: 3, themeName: 'Basic', previewMessage: 'm', previewBody: 'b' }

test('the status card reads the countdown, the soon state and an unreadable time', () => {
  const card = renderToStaticMarkup(h(HydrationPopover, { ...summary, nextReminderTime: 'nope' }))
  assert.match(card, /12 min 5 sec/)
  assert.match(card, />Disabled</)
  assert.doesNotMatch(card, /<button/)
  assert.match(renderToStaticMarkup(h(HydrationPopover, { ...summary, isSoon: true, labels: { soon: '马上' } })), /马上/)
})

test('the chip opens the reminder, and each action reports itself', async () => {
  const calls = []
  const props = {
    level: 0.02,
    emphasis: 'alert',
    label: 'reminder',
    summary: null,
    reminder: { title: 't', message: 'm', body: 'b', themeName: 'n', primaryAction: 'Drink', secondaryAction: 'Later' },
    onOpenChange: (open) => calls.push(open),
    onPrimaryAction: () => calls.push('primary'),
    onSecondaryAction: () => calls.push('secondary'),
    triggerProps: { 'data-tour': 'hydration-reminder' },
  }
  const view = await mount(h(TooltipProvider, null, h(HydrationReminderChip, { ...props, open: false })))
  const chip = view.container.querySelector('[data-testid="hydration-reminder-indicator"]')
  assert.equal(chip.dataset.tour, 'hydration-reminder')
  assert.equal(chip.dataset.emphasis, 'alert')
  await click(chip)
  assert.deepEqual(calls, [true])
  await view.rerender(h(TooltipProvider, null, h(HydrationReminderChip, { ...props, open: true })))
  const buttons = [...document.querySelectorAll('[data-testid="hydration-reminder-popover"] button')]
  await click(buttons[0])
  await click(buttons[1])
  assert.deepEqual(calls.slice(1), ['secondary', 'primary'])
  await view.unmount()
})
