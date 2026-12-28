// Mounting the rail must not read layout: each read restyles the page, which a dialog that mounts it pays in full.
import { act, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { ChoiceRail } = await import('../dist/choice-rail.js')

const reads = []
const fake = (prototype, property, value) =>
  Object.defineProperty(prototype, property, {
    configurable: true,
    get() {
      reads.push(property)
      return value
    },
  })

test('the rail measures when the observer reports, not while it mounts', async () => {
  fake(window.HTMLElement.prototype, 'clientWidth', 700)
  fake(window.HTMLElement.prototype, 'offsetWidth', 56)
  fake(window.HTMLElement.prototype, 'offsetLeft', 0)
  let report
  globalThis.ResizeObserver = class {
    constructor(callback) {
      report = callback
    }
    observe() {}
    disconnect() {}
  }

  const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, label: id }))
  const view = await mount(h(ChoiceRail, { items, value: 'a', onChange: () => {}, groupLabel: 'Project', moreLabel: (hidden) => `${hidden} more`, emptyLabel: 'None' }))
  const chips = () => view.container.querySelectorAll('[role="group"] button').length
  // Unmeasured, the rail renders every chip; the first report trims them to the room before the paint.
  assert.equal(chips(), items.length)
  assert.deepEqual(reads, [])

  await act(async () => report([]))
  assert.ok(reads.includes('clientWidth'))
  assert.equal(chips(), 5)
  assert.equal(view.container.querySelector('[data-testid="choice-rail-highlight"]').style.opacity, '1')

  await view.unmount()
})
